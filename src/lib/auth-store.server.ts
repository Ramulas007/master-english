import 'server-only';

import { pbkdf2, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { PaymentTransaction, SubscriptionPlan, UserAccount } from './types';
import { EXAM_CATALOG } from './exam-catalog';

interface StoredAccount {
  user: UserAccount;
  passwordHash: string | null;
}

interface AuthStore {
  users: StoredAccount[];
  transactions: PaymentTransaction[];
}

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
  }
}

const storePath = path.join(process.cwd(), 'data', 'auth', 'users.json');
const passwordIterations = 310_000;
let writeQueue: Promise<void> = Promise.resolve();

interface AuthUserDatabaseRow extends Record<string, unknown> {
  user_data: UserAccount;
  password_hash: string | null;
}

interface AuthTransactionDatabaseRow extends Record<string, unknown> {
  transaction_data: PaymentTransaction;
}

function isNodeError(error: unknown, code: string): boolean {
  return error instanceof Error && 'code' in error && error.code === code;
}

function usesNetlifyDatabase(): boolean {
  return Boolean(process.env.NETLIFY_DB_URL);
}

async function getNetlifyDatabase() {
  const { getDatabase } = await import('@netlify/database');
  return getDatabase();
}

function mapDatabaseStore(
  users: AuthUserDatabaseRow[],
  transactions: AuthTransactionDatabaseRow[],
): AuthStore {
  return {
    users: users.map((row) => ({ user: row.user_data, passwordHash: row.password_hash })),
    transactions: transactions.map((row) => row.transaction_data),
  };
}

async function readNetlifyStore(): Promise<AuthStore> {
  const database = await getNetlifyDatabase();
  const [users, transactions] = await Promise.all([
    database.sql<AuthUserDatabaseRow>`SELECT user_data, password_hash FROM academy_auth_users`,
    database.sql<AuthTransactionDatabaseRow>`SELECT transaction_data FROM academy_auth_transactions`,
  ]);
  return mapDatabaseStore(users, transactions);
}

async function readStore(): Promise<AuthStore> {
  if (usesNetlifyDatabase()) return readNetlifyStore();
  try {
    const contents = await readFile(storePath, 'utf8');
    const data = JSON.parse(contents) as Partial<AuthStore>;
    if (!Array.isArray(data.users) || !Array.isArray(data.transactions)) {
      throw new Error('The saved account store has an invalid format.');
    }
    return data as AuthStore;
  } catch (error) {
    if (isNodeError(error, 'ENOENT')) return { users: [], transactions: [] };
    throw error;
  }
}

async function writeStore(store: AuthStore): Promise<void> {
  if (usesNetlifyDatabase()) {
    throw new Error('Netlify account data must be written within a database transaction.');
  }
  const directory = path.dirname(storePath);
  await mkdir(directory, { recursive: true });
  const temporaryPath = `${storePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(store), { encoding: 'utf8', mode: 0o600 });
  await rename(temporaryPath, storePath);
}

async function updateNetlifyStore<T>(update: (store: AuthStore) => T | Promise<T>): Promise<T> {
  const database = await getNetlifyDatabase();
  const client = await database.pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('master-english-auth-store')::bigint)");
    const [users, transactions] = await Promise.all([
      client.query<AuthUserDatabaseRow>('SELECT user_data, password_hash FROM academy_auth_users'),
      client.query<AuthTransactionDatabaseRow>('SELECT transaction_data FROM academy_auth_transactions'),
    ]);
    const store = mapDatabaseStore(users.rows, transactions.rows);
    const result = await update(store);

    await client.query('DELETE FROM academy_auth_transactions');
    await client.query('DELETE FROM academy_auth_users');
    for (const account of store.users) {
      await client.query(
        `INSERT INTO academy_auth_users (id, email_normalized, phone_normalized, password_hash, user_data)
         VALUES ($1, $2, $3, $4, $5::jsonb)`,
        [
          account.user.id,
          normalizeIdentifier(account.user.email),
          account.user.phone ? normalizeIdentifier(account.user.phone) : null,
          account.passwordHash,
          JSON.stringify(account.user),
        ],
      );
    }
    for (const transaction of store.transactions) {
      await client.query(
        `INSERT INTO academy_auth_transactions (id, user_id, transaction_data)
         VALUES ($1, $2, $3::jsonb)`,
        [transaction.id, transaction.userId, JSON.stringify(transaction)],
      );
    }
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function updateStore<T>(update: (store: AuthStore) => T | Promise<T>): Promise<T> {
  if (usesNetlifyDatabase()) return updateNetlifyStore(update);
  const previous = writeQueue;
  let release: () => void = () => {};
  writeQueue = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    const store = await readStore();
    const result = await update(store);
    await writeStore(store);
    return result;
  } finally {
    release();
  }
}

function normalizeIdentifier(identifier: string): string {
  return identifier.trim().toLowerCase().replace(/[\s()-]/g, '');
}

function accountMatchesIdentifier(user: UserAccount, identifier: string): boolean {
  const normalized = normalizeIdentifier(identifier);
  return (
    normalizeIdentifier(user.email) === normalized ||
    (user.phone !== undefined && normalizeIdentifier(user.phone) === normalized)
  );
}

function derivePassword(password: string, salt: Buffer, iterations = passwordIterations): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    pbkdf2(password, salt, iterations, 32, 'sha256', (error, derived) => {
      if (error) reject(error);
      else resolve(derived);
    });
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await derivePassword(password, salt);
  return `pbkdf2$${passwordIterations}$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

async function verifyPassword(password: string, storedHash: string | null): Promise<boolean> {
  if (!storedHash) return false;
  const [algorithm, iterationsText, saltText, hashText, extra] = storedHash.split('$');
  const iterations = Number(iterationsText);
  if (
    algorithm !== 'pbkdf2' ||
    !Number.isInteger(iterations) ||
    iterations < 100_000 ||
    iterations > 1_000_000 ||
    !saltText ||
    !hashText ||
    extra !== undefined
  ) {
    throw new Error('The saved password record is invalid.');
  }
  const salt = Buffer.from(saltText, 'base64url');
  const expected = Buffer.from(hashText, 'base64url');
  const actual = await derivePassword(password, salt, iterations);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function publicUser(account: StoredAccount): UserAccount {
  return { ...account.user };
}

function validateIdentity(identifier: string): { email: string; phone?: string } {
  const normalized = normalizeIdentifier(identifier);
  if (normalized.includes('@')) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      throw new AuthError('Enter a valid email address.', 400);
    }
    return { email: normalized };
  }
  if (!/^\+?\d{7,15}$/.test(normalized)) {
    throw new AuthError('Enter a valid email address or phone number.', 400);
  }
  return {
    email: `${normalized}@student.masterenglish.com`,
    phone: normalized,
  };
}

function ensureUniqueIdentity(store: AuthStore, identity: { email: string; phone?: string }): void {
  if (identity.email === 'student@masterenglish.com' || identity.email === 'admin@masterenglish.com') {
    throw new AuthError('This email address is reserved for demo access.', 409);
  }
  const duplicate = store.users.some(
    ({ user }) =>
      user.email.toLowerCase() === identity.email.toLowerCase() ||
      (identity.phone !== undefined && user.phone === identity.phone),
  );
  if (duplicate) throw new AuthError('An account with this email or phone already exists.', 409);
}

function newStudentAccount(
  name: string,
  identity: { email: string; phone?: string },
  id = `usr_${randomUUID()}`,
): UserAccount {
  const now = new Date().toISOString();
  return {
    id,
    name,
    email: identity.email,
    phone: identity.phone,
    role: 'student',
    accountStatus: 'active',
    subscriptionPlan: 'free',
    subscriptionStatus: 'trial',
    onboardingStatus: 'not_started',
    onboardingVersion: 1,
    createdAt: now,
    updatedAt: now,
  };
}

export async function createStudentAccount(input: {
  name: string;
  identifier: string;
  password: string;
  legacyId?: string;
}): Promise<UserAccount> {
  const name = input.name.trim();
  if (name.length < 2 || name.length > 100) throw new AuthError('Enter a name between 2 and 100 characters.', 400);
  if (input.password.length < 8 || input.password.length > 256) {
    throw new AuthError('Password must be between 8 and 256 characters.', 400);
  }
  const identity = validateIdentity(input.identifier);
  const passwordHash = await hashPassword(input.password);
  const legacyIdIsValid =
    input.legacyId === undefined ||
    (/^usr_[A-Za-z0-9_-]{1,80}$/.test(input.legacyId) && !input.legacyId.startsWith('usr_demo_'));
  if (!legacyIdIsValid) throw new AuthError('The legacy account identifier is invalid.', 400);

  return updateStore((store) => {
    ensureUniqueIdentity(store, identity);
    if (input.legacyId && store.users.some(({ user }) => user.id === input.legacyId)) {
      throw new AuthError('This legacy account has already been migrated.', 409);
    }
    const user = newStudentAccount(name, identity, input.legacyId);
    store.users.push({ user, passwordHash });
    return user;
  });
}

export async function authenticateUser(identifier: string, password: string): Promise<UserAccount> {
  const store = await readStore();
  const account = store.users.find(({ user }) => accountMatchesIdentifier(user, identifier));
  if (!account) throw new AuthError('No account found with this email or phone number.', 404, 'ACCOUNT_NOT_FOUND');
  if (account.user.accountStatus !== 'active' || !(await verifyPassword(password, account.passwordHash))) {
    throw new AuthError('The email, phone number, or password is incorrect.', 401, 'AUTH_FAILED');
  }
  return publicUser(account);
}

export async function getStoredUser(userId: string): Promise<UserAccount | null> {
  const store = await readStore();
  const account = store.users.find(({ user }) => user.id === userId);
  return account ? publicUser(account) : null;
}

export async function getOrCreateDemoUser(role: 'student' | 'admin'): Promise<UserAccount> {
  if (process.env.NODE_ENV === 'production' && role === 'admin') {
    throw new AuthError('Demo admin sign-in is disabled in production.', 404);
  }
  const id = role === 'admin' ? 'usr_demo_admin' : 'usr_demo_student';
  return updateStore(async (store) => {
    const existing = store.users.find(({ user }) => user.id === id);
    if (existing) {
      if (!existing.passwordHash) {
        existing.passwordHash = await hashPassword(role === 'student' ? 'password123' : 'admin123');
      }
      return publicUser(existing);
    }
    const now = new Date().toISOString();
    const user: UserAccount = role === 'admin'
      ? {
        id,
        name: 'Editorial Admin',
        email: 'admin@masterenglish.com',
        role: 'admin',
        accountStatus: 'active',
        subscriptionPlan: 'pro',
        subscriptionStatus: 'active',
        onboardingStatus: 'completed',
        onboardingVersion: 1,
        createdAt: now,
        updatedAt: now,
      }
      : {
        id,
        name: 'Rahim Ahmed',
        email: 'student@masterenglish.com',
        role: 'student',
        accountStatus: 'active',
        subscriptionPlan: 'academy',
        subscriptionStatus: 'demo_active',
        currentPeriodStart: '2026-09-01T00:00:00.000Z',
        currentPeriodEnd: '2026-12-31T23:59:59.000Z',
        onboardingStatus: 'completed',
        onboardingVersion: 1,
        primaryExamGoalId: 'du_admission_kha',
        createdAt: now,
        updatedAt: now,
      };
    store.users.push({
      user,
      passwordHash: await hashPassword(role === 'student' ? 'password123' : 'admin123'),
    });
    return user;
  });
}

export async function completeOnboarding(
  userId: string,
  data: {
    primaryExamGoalId: string;
    targetExamDate?: string;
    dailyMinutes?: number;
    selfReportedLevel?: 'beginner' | 'intermediate' | 'advanced';
  },
): Promise<UserAccount> {
  if (!EXAM_CATALOG.some((exam) => exam.id === data.primaryExamGoalId)) {
    throw new AuthError('Select a valid target exam.', 400);
  }
  if (data.dailyMinutes !== undefined && ![15, 30, 45, 60].includes(data.dailyMinutes)) {
    throw new AuthError('Select a valid daily study duration.', 400);
  }
  if (
    data.selfReportedLevel !== undefined &&
    !['beginner', 'intermediate', 'advanced'].includes(data.selfReportedLevel)
  ) {
    throw new AuthError('Select a valid diagnostic level.', 400);
  }
  if (data.targetExamDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.targetExamDate)) {
    throw new AuthError('Enter a valid target date.', 400);
  }

  return updateStore((store) => {
    const account = store.users.find(({ user }) => user.id === userId);
    if (!account || account.user.role !== 'student') throw new AuthError('Student account not found.', 404);
    account.user.primaryExamGoalId = data.primaryExamGoalId;
    account.user.targetExamDate = data.targetExamDate;
    account.user.dailyStudyMinutes = data.dailyMinutes;
    account.user.selfReportedLevel = data.selfReportedLevel;
    account.user.onboardingStatus = 'completed';
    account.user.onboardingVersion = 1;
    account.user.updatedAt = new Date().toISOString();
    return publicUser(account);
  });
}

export async function processDemoPayment(
  userId: string,
  plan: SubscriptionPlan,
  provider: 'bKash' | 'Nagad' | 'SSLCommerz',
): Promise<{ success: true; transaction: PaymentTransaction; user: UserAccount }> {
  if (process.env.NODE_ENV === 'production') {
    throw new AuthError('Demo payments are disabled in production.', 403);
  }
  if (!['academy', 'pro'].includes(plan)) throw new AuthError('Select a valid demo plan.', 400);
  const now = new Date();
  const expiry = new Date(now);
  expiry.setMonth(expiry.getMonth() + 4);

  return updateStore((store) => {
    const account = store.users.find(({ user }) => user.id === userId);
    if (!account) throw new AuthError('User not found.', 404);
    const transaction: PaymentTransaction = {
      id: `tx_sim_${randomUUID()}`,
      userId,
      subscriptionPlan: plan,
      provider,
      providerTransactionId: `SIM-${randomBytes(5).toString('hex').toUpperCase()}`,
      amount: plan === 'pro' ? 2490 : 1490,
      currency: 'BDT',
      status: 'simulated',
      paymentMode: 'demo',
      createdAt: now.toISOString(),
      paidAt: now.toISOString(),
    };
    account.user.subscriptionPlan = plan;
    account.user.subscriptionStatus = 'demo_active';
    account.user.currentPeriodStart = now.toISOString();
    account.user.currentPeriodEnd = expiry.toISOString();
    account.user.updatedAt = now.toISOString();
    store.transactions.push(transaction);
    return { success: true, transaction, user: publicUser(account) };
  });
}

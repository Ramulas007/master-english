'use client';

import type { PaymentTransaction, SubscriptionPlan, UserAccount } from './types';

const USER_STORAGE_KEY = 'master_english_current_user';
const LEGACY_USERS_STORAGE_KEY = 'master_english_mock_users';

function removeLegacyDemoAccounts(): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(LEGACY_USERS_STORAGE_KEY);
    if (!raw) return;
    const users = JSON.parse(raw) as Record<string, { id?: string }>;
    let changed = false;
    for (const [key, user] of Object.entries(users)) {
      if (user?.id === 'usr_demo_student' || user?.id === 'usr_demo_admin') {
        delete users[key];
        changed = true;
      }
    }
    if (!changed) return;
    if (Object.keys(users).length === 0) window.localStorage.removeItem(LEGACY_USERS_STORAGE_KEY);
    else window.localStorage.setItem(LEGACY_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Unable to remove legacy demo credentials from this browser.', error);
  }
}

interface AuthResponse {
  user: UserAccount;
}

class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
  }
}

async function authRequest<T>(
  path: string,
  method: 'GET' | 'POST' | 'PATCH',
  body?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(path, {
    method,
    cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let payload: { error?: string; code?: string } & Record<string, unknown>;
  try {
    payload = await response.json() as typeof payload;
  } catch {
    throw new AuthApiError('The authentication service returned an invalid response.', response.status);
  }
  if (!response.ok) {
    throw new AuthApiError(
      payload.error || 'The authentication request could not be completed.',
      response.status,
      payload.code,
    );
  }
  return payload as T;
}

function cacheUser(user: UserAccount): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Unable to cache the account profile in this browser.', error);
  }
  removeLegacyDemoAccounts();
}

export function getAuthenticatedUser(): UserAccount | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<UserAccount>;
    if (
      typeof value.id !== 'string' ||
      typeof value.name !== 'string' ||
      typeof value.email !== 'string' ||
      typeof value.role !== 'string'
    ) {
      throw new TypeError('The cached account profile has an invalid shape.');
    }
    return value as UserAccount;
  } catch (error) {
    console.error('Unable to read the cached account profile.', error);
    return null;
  }
}

function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase().replace(/[\s()-]/g, '');
}

async function migrateLegacyStudent(identifier: string, password: string): Promise<UserAccount | null> {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(LEGACY_USERS_STORAGE_KEY);
  if (!raw) return null;

  let users: Record<string, (UserAccount & { passwordHash?: string }) | undefined>;
  try {
    users = JSON.parse(raw) as typeof users;
  } catch (error) {
    console.error('Unable to inspect the legacy local account store.', error);
    return null;
  }

  const normalized = normalizeIdentifier(identifier);
  const legacy = Object.values(users).find((candidate) =>
    candidate?.role === 'student' &&
    !candidate.id.startsWith('usr_demo_') &&
    candidate.passwordHash === password &&
    (
      normalizeIdentifier(candidate.email) === normalized ||
      (candidate.phone !== undefined && normalizeIdentifier(candidate.phone) === normalized)
    ),
  );
  if (!legacy) return null;

  const result = await authRequest<AuthResponse>('/api/auth/legacy-migrate', 'POST', {
    legacyId: legacy.id,
    name: legacy.name,
    identifier,
    password,
  });
  const legacyKey = Object.entries(users).find(([, candidate]) => candidate?.id === legacy.id)?.[0];
  if (!legacyKey) throw new Error('The legacy account could not be located for cleanup.');
  delete users[legacyKey];
  try {
    if (Object.keys(users).length === 0) window.localStorage.removeItem(LEGACY_USERS_STORAGE_KEY);
    else window.localStorage.setItem(LEGACY_USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Unable to remove the migrated legacy account from this browser.', error);
  }
  cacheUser(result.user);
  return result.user;
}

export async function loginUser(
  emailOrPhone: string,
  password: string,
): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  try {
    const result = await authRequest<AuthResponse>('/api/auth/login', 'POST', {
      identifier: emailOrPhone,
      password,
    });
    cacheUser(result.user);
    return { success: true, user: result.user };
  } catch (error) {
    if (error instanceof AuthApiError && error.code === 'ACCOUNT_NOT_FOUND') {
      try {
        const user = await migrateLegacyStudent(emailOrPhone, password);
        if (user) return { success: true, user };
      } catch (migrationError) {
        return {
          success: false,
          error: migrationError instanceof Error ? migrationError.message : 'The legacy account could not be migrated.',
        };
      }
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Sign-in failed. Please try again.',
    };
  }
}

export async function loginDemoStudent(): Promise<UserAccount> {
  const result = await authRequest<AuthResponse>('/api/auth/demo', 'POST', { role: 'student' });
  cacheUser(result.user);
  return result.user;
}

export async function loginDemoAdmin(): Promise<UserAccount> {
  const result = await authRequest<AuthResponse>('/api/auth/demo', 'POST', { role: 'admin' });
  cacheUser(result.user);
  return result.user;
}

export async function registerUser(
  name: string,
  emailOrPhone: string,
  password: string,
): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  try {
    const result = await authRequest<AuthResponse>('/api/auth/signup', 'POST', {
      name,
      identifier: emailOrPhone,
      password,
    });
    cacheUser(result.user);
    return { success: true, user: result.user };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Account creation failed. Please try again.',
    };
  }
}

export async function completeStudentOnboarding(data: {
  primaryExamGoalId: string;
  targetExamDate?: string;
  dailyMinutes?: number;
  selfReportedLevel?: 'beginner' | 'intermediate' | 'advanced';
}): Promise<UserAccount | null> {
  const result = await authRequest<AuthResponse>('/api/auth/onboarding', 'PATCH', data);
  cacheUser(result.user);
  return result.user;
}

/** In-page profile edit (name and exam date) — see updateStudentProfile. */
export async function updateStudentProfile(data: {
  name?: string;
  targetExamDate?: string | null;
}): Promise<UserAccount | null> {
  const result = await authRequest<AuthResponse>('/api/auth/profile', 'PATCH', data);
  cacheUser(result.user);
  return result.user;
}

export async function processSimulatedPayment(
  plan: SubscriptionPlan,
  provider: 'bKash' | 'Nagad' | 'SSLCommerz',
): Promise<{ success: boolean; transaction: PaymentTransaction }> {
  const result = await authRequest<{
    success: true;
    user: UserAccount;
    transaction: PaymentTransaction;
  }>('/api/auth/payment', 'POST', { plan, provider });
  cacheUser(result.user);
  return { success: result.success, transaction: result.transaction };
}

export async function logoutUser(): Promise<void> {
  await authRequest<{ success: true }>('/api/auth/logout', 'POST');
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    } catch (error) {
      console.error('Unable to clear the cached account profile.', error);
    }
    window.location.replace('/');
  }
}

import { UserAccount, PaymentTransaction, SubscriptionPlan } from './types';

export const SESSION_COOKIE_NAME = 'master_english_session';

// Pre-seeded Mock User Repository for Prototype Mode
const INITIAL_USERS: Record<string, UserAccount & { passwordHash: string }> = {
  'usr_demo_student': {
    id: 'usr_demo_student',
    name: 'Rahim Ahmed',
    email: 'student@masterenglish.com',
    phone: '+8801700000000',
    role: 'student',
    accountStatus: 'active',
    subscriptionPlan: 'academy',
    subscriptionStatus: 'demo_active',
    currentPeriodStart: '2026-09-01T00:00:00.000Z',
    currentPeriodEnd: '2026-12-31T23:59:59.000Z',
    onboardingStatus: 'completed',
    onboardingVersion: 1,
    primaryExamGoalId: 'du_admission_kha',
    createdAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-09-14T10:00:00.000Z',
    passwordHash: 'password123',
  },
  'usr_demo_admin': {
    id: 'usr_demo_admin',
    name: 'Editorial Admin',
    email: 'admin@masterenglish.com',
    phone: '+8801800000000',
    role: 'admin',
    accountStatus: 'active',
    subscriptionPlan: 'pro',
    subscriptionStatus: 'active',
    currentPeriodStart: '2026-01-01T00:00:00.000Z',
    currentPeriodEnd: '2027-01-01T00:00:00.000Z',
    onboardingStatus: 'completed',
    onboardingVersion: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-09-14T10:00:00.000Z',
    passwordHash: 'admin123',
  },
};

const USERS_STORAGE_KEY = 'master_english_mock_users';
const TRANSACTIONS_STORAGE_KEY = 'master_english_transactions';

function getMockUsers(): Record<string, UserAccount & { passwordHash: string }> {
  if (typeof window === 'undefined') return INITIAL_USERS;
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_USERS;
  }
}

function saveMockUsers(users: Record<string, UserAccount & { passwordHash: string }>) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch {
      // quota exceeded or SSR
    }
  }
}

// Cookie Helper strictly for Session Management
function setSessionCookie(userId: string, role: string, onboardingStatus: string) {
  if (typeof document !== 'undefined') {
    // Stores a compact payload: userId:role:onboardingStatus
    const val = encodeURIComponent(`${userId}:${role}:${onboardingStatus}`);
    // 30-day session cookie, SameSite=Lax, Secure in production
    const isSecure = window.location.protocol === 'https:';
    document.cookie = `${SESSION_COOKIE_NAME}=${val}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  }
}

function clearSessionCookie() {
  if (typeof document !== 'undefined') {
    document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  }
}

export function parseSessionCookieValue(cookieValue: string | undefined): {
  userId: string;
  role: string;
  onboardingStatus: string;
} | null {
  if (!cookieValue) return null;
  try {
    const decoded = decodeURIComponent(cookieValue);
    const parts = decoded.split(':');
    if (parts.length >= 3) {
      return {
        userId: parts[0],
        role: parts[1],
        onboardingStatus: parts[2],
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getClientSessionCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${SESSION_COOKIE_NAME}=`));
  return match ? match.split('=')[1] : null;
}

function sanitizeUser(user: UserAccount & { passwordHash: string }): UserAccount {
  const safeUser = { ...user };
  delete (safeUser as { passwordHash?: string }).passwordHash;
  return safeUser;
}

export function getAuthenticatedUser(): UserAccount | null {
  const cookieVal = getClientSessionCookie();
  const session = parseSessionCookieValue(cookieVal || undefined);
  if (!session) return null;

  const users = getMockUsers();
  const user = users[session.userId];
  if (!user) return null;

  return sanitizeUser(user);
}

export async function loginUser(emailOrPhone: string, password: string): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  const users = getMockUsers();
  const cleanIdentifier = emailOrPhone.trim().toLowerCase();

  const found = Object.values(users).find(
    (u) =>
      u.email.toLowerCase() === cleanIdentifier ||
      (u.phone && u.phone.toLowerCase() === cleanIdentifier)
  );

  if (!found) {
    return { success: false, error: 'No account found with this email or phone number.' };
  }

  if (found.passwordHash !== password) {
    return { success: false, error: 'Incorrect password. Please try again.' };
  }

  // Set session cookie
  setSessionCookie(found.id, found.role, found.onboardingStatus);

  return { success: true, user: sanitizeUser(found) };
}

export async function loginDemoStudent(): Promise<UserAccount> {
  const users = getMockUsers();
  const student = users['usr_demo_student'];
  setSessionCookie(student.id, student.role, student.onboardingStatus);
  return sanitizeUser(student);
}

export async function registerUser(name: string, emailOrPhone: string, password: string): Promise<{ success: boolean; user?: UserAccount; error?: string }> {
  const users = getMockUsers();
  const cleanIdentifier = emailOrPhone.trim().toLowerCase();
  const isEmail = cleanIdentifier.includes('@');

  const existing = Object.values(users).find((u) =>
    isEmail ? u.email.toLowerCase() === cleanIdentifier : u.phone === cleanIdentifier
  );

  if (existing) {
    return { success: false, error: 'An account with this email or phone already exists.' };
  }

  const newId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const newUser: UserAccount & { passwordHash: string } = {
    id: newId,
    name: name.trim(),
    email: isEmail ? cleanIdentifier : `${cleanIdentifier}@student.masterenglish.com`,
    phone: !isEmail ? cleanIdentifier : undefined,
    role: 'student',
    accountStatus: 'active',
    subscriptionPlan: 'free',
    subscriptionStatus: 'trial',
    onboardingStatus: 'not_started',
    onboardingVersion: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    passwordHash: password,
  };

  users[newId] = newUser;
  saveMockUsers(users);

  // Set session cookie with onboardingStatus = 'not_started'
  setSessionCookie(newUser.id, newUser.role, newUser.onboardingStatus);

  return { success: true, user: sanitizeUser(newUser) };
}

export async function completeStudentOnboarding(
  userId: string,
  data: {
    primaryExamGoalId: string;
    targetExamDate?: string;
    dailyMinutes?: number;
    selfReportedLevel?: string;
  }
): Promise<UserAccount | null> {
  const users = getMockUsers();
  const user = users[userId];
  if (!user) return null;

  user.primaryExamGoalId = data.primaryExamGoalId;
  user.onboardingStatus = 'completed';
  user.onboardingVersion = 1;
  user.updatedAt = new Date().toISOString();

  users[userId] = user;
  saveMockUsers(users);

  // Refresh cookie with completed status
  setSessionCookie(user.id, user.role, 'completed');

  return sanitizeUser(user);
}

export async function processSimulatedPayment(
  userId: string,
  plan: SubscriptionPlan,
  provider: 'bKash' | 'Nagad' | 'SSLCommerz'
): Promise<{ success: boolean; transaction: PaymentTransaction }> {
  const users = getMockUsers();
  const user = users[userId];
  if (!user) throw new Error('User not found');

  const now = new Date();
  const expiry = new Date();
  expiry.setMonth(expiry.getMonth() + 4); // 4-month season duration

  const tx: PaymentTransaction = {
    id: `tx_sim_${Date.now()}`,
    userId,
    subscriptionPlan: plan,
    provider,
    providerTransactionId: `SIM-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
    amount: plan === 'pro' ? 2490 : 1490,
    currency: 'BDT',
    status: 'simulated',
    paymentMode: 'demo',
    createdAt: now.toISOString(),
    paidAt: now.toISOString(),
  };

  // Save transaction
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(TRANSACTIONS_STORAGE_KEY) || '[]';
      const list = JSON.parse(raw);
      list.push(tx);
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // quota or SSR
    }
  }

  // Update user subscription state to demo_active
  user.subscriptionPlan = plan;
  user.subscriptionStatus = 'demo_active';
  user.currentPeriodStart = now.toISOString();
  user.currentPeriodEnd = expiry.toISOString();
  user.updatedAt = now.toISOString();

  users[userId] = user;
  saveMockUsers(users);

  return { success: true, transaction: tx };
}

export function logoutUser() {
  clearSessionCookie();
  if (typeof window !== 'undefined') {
    window.location.replace('/');
  }
}

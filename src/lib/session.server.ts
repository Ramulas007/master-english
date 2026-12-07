import { createHmac, timingSafeEqual } from 'node:crypto';
import type { UserAccount } from './types';

export const SESSION_COOKIE_NAME = 'master_english_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export interface SessionClaims {
  userId: string;
  role: UserAccount['role'];
  onboardingStatus: UserAccount['onboardingStatus'];
  expiresAt: number;
}

export class SessionConfigurationError extends Error {
  constructor() {
    super('Server authentication is not configured. Please contact the site administrator.');
  }
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new SessionConfigurationError();
  }
  return secret;
}

export function assertSessionSecretConfigured(): void {
  getSessionSecret();
}

function encode(value: string): string {
  return Buffer.from(value).toString('base64url');
}

function decode(value: string): string {
  return Buffer.from(value, 'base64url').toString('utf8');
}

export function createSessionToken(user: Pick<UserAccount, 'id' | 'role' | 'onboardingStatus'>): string {
  const claims: SessionClaims = {
    userId: user.id,
    role: user.role,
    onboardingStatus: user.onboardingStatus,
    expiresAt: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const payload = encode(JSON.stringify(claims));
  const signature = createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionClaims | null {
  if (!token) return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return null;

  const expected = createHmac('sha256', getSessionSecret()).update(payload).digest();
  const supplied = Buffer.from(signature, 'base64url');
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;

  try {
    const claims = JSON.parse(decode(payload)) as Partial<SessionClaims>;
    const validRoles = new Set(['student', 'teacher', 'editor', 'reviewer', 'admin', 'super_admin']);
    const validOnboardingStatuses = new Set(['not_started', 'in_progress', 'completed']);
    if (
      typeof claims.userId !== 'string' ||
      !claims.userId ||
      typeof claims.role !== 'string' ||
      !validRoles.has(claims.role) ||
      typeof claims.onboardingStatus !== 'string' ||
      !validOnboardingStatuses.has(claims.onboardingStatus) ||
      typeof claims.expiresAt !== 'number' ||
      claims.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return claims as SessionClaims;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request: Request): SessionClaims | null {
  const cookie = request.headers.get('cookie');
  if (!cookie) return null;
  const prefix = `${SESSION_COOKIE_NAME}=`;
  const value = cookie
    .split(';')
    .map((item) => item.trim())
    .find((item) => item.startsWith(prefix))
    ?.slice(prefix.length);
  return verifySessionToken(value);
}

export function setSessionCookie(
  response: import('next/server').NextResponse,
  user: Pick<UserAccount, 'id' | 'role' | 'onboardingStatus'>,
): void {
  response.cookies.set(SESSION_COOKIE_NAME, createSessionToken(user), {
    httpOnly: true,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

export function clearSessionCookie(response: import('next/server').NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    maxAge: 0,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

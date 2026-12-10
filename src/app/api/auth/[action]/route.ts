import { NextResponse } from 'next/server';
import {
  AuthError,
  authenticateUser,
  completeOnboarding,
  createStudentAccount,
  getOrCreateDemoUser,
  getStoredUser,
  processDemoPayment,
  updateStudentProfile,
} from '@/lib/auth-store.server';
import {
  assertSessionSecretConfigured,
  clearSessionCookie,
  getSessionFromRequest,
  SessionConfigurationError,
  setSessionCookie,
} from '@/lib/session.server';

async function readBody(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AuthError('Request body must be valid JSON.', 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AuthError('Request body must be a JSON object.', 400);
  }
  return body as Record<string, unknown>;
}

function authError(error: unknown): NextResponse {
  if (error instanceof SessionConfigurationError) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
  }
  console.error('Authentication API failure:', error);
  return NextResponse.json({ error: 'The authentication service could not complete this request.' }, { status: 500 });
}

function authenticatedResponse<T extends object>(
  user: Awaited<ReturnType<typeof authenticateUser>>,
  body: T,
): NextResponse {
  const response = NextResponse.json(body, { headers: { 'Cache-Control': 'no-store' } });
  setSessionCookie(response, user);
  return response;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ action: string }> },
) {
  try {
    const { action } = await context.params;
    if (action !== 'me') return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    const session = getSessionFromRequest(request);
    if (!session) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
    const user = await getStoredUser(session.userId);
    if (!user || user.accountStatus !== 'active') {
      return NextResponse.json({ error: 'Your account is unavailable.' }, { status: 401 });
    }
    return NextResponse.json({ user }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return authError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ action: string }> },
) {
  try {
    const { action } = await context.params;
    if (action === 'logout') {
      const response = NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
      clearSessionCookie(response);
      return response;
    }
    if (['login', 'signup', 'legacy-migrate', 'demo', 'payment'].includes(action)) {
      assertSessionSecretConfigured();
    }

    const body = await readBody(request);
    if (action === 'login') {
      if (typeof body.identifier !== 'string' || typeof body.password !== 'string') {
        throw new AuthError('Email or phone number and password are required.', 400);
      }
      const user = await authenticateUser(body.identifier, body.password);
      return authenticatedResponse(user, { user });
    }

    if (action === 'signup' || action === 'legacy-migrate') {
      if (
        typeof body.name !== 'string' ||
        typeof body.identifier !== 'string' ||
        typeof body.password !== 'string' ||
        (action === 'legacy-migrate' && typeof body.legacyId !== 'string')
      ) {
        throw new AuthError('Name, email or phone number, and password are required.', 400);
      }
      const accountInput = {
        name: body.name,
        identifier: body.identifier,
        password: body.password,
      };
      if (action === 'legacy-migrate') {
        if (typeof body.legacyId !== 'string') throw new AuthError('The legacy account identifier is invalid.', 400);
        const user = await createStudentAccount({ ...accountInput, legacyId: body.legacyId });
        return authenticatedResponse(user, { user });
      }
      const user = await createStudentAccount(accountInput);
      return authenticatedResponse(user, { user });
    }

    if (action === 'demo') {
      if (body.role !== 'student' && body.role !== 'admin') {
        throw new AuthError('Select a valid demo role.', 400);
      }
      if (process.env.NODE_ENV === 'production' && body.role === 'admin') {
        return NextResponse.json({ error: 'Demo admin sign-in is disabled in production.' }, { status: 404 });
      }
      const user = await getOrCreateDemoUser(body.role);
      return authenticatedResponse(user, { user });
    }

    if (action === 'payment') {
      const session = getSessionFromRequest(request);
      if (!session || session.role !== 'student') throw new AuthError('Sign in as a student to continue.', 401);
      if (
        (body.plan !== 'academy' && body.plan !== 'pro') ||
        (body.provider !== 'bKash' && body.provider !== 'Nagad' && body.provider !== 'SSLCommerz')
      ) {
        throw new AuthError('Select a valid demo plan and provider.', 400);
      }
      const plan = body.plan === 'academy' ? 'academy' : 'pro';
      const result = await processDemoPayment(session.userId, plan, body.provider);
      const response = NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
      setSessionCookie(response, result.user);
      return response;
    }

    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  } catch (error) {
    return authError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ action: string }> },
) {
  try {
    const { action } = await context.params;
    if (action !== 'onboarding' && action !== 'profile') return NextResponse.json({ error: 'Not found.' }, { status: 404 });
    const session = getSessionFromRequest(request);
    if (!session || session.role !== 'student') throw new AuthError('Sign in as a student to continue.', 401);
    const body = await readBody(request);
    if (action === 'profile') {
      if (
        (body.name !== undefined && typeof body.name !== 'string') ||
        (body.targetExamDate !== undefined && body.targetExamDate !== null && typeof body.targetExamDate !== 'string')
      ) {
        throw new AuthError('The profile information is invalid.', 400);
      }
      const user = await updateStudentProfile(session.userId, {
        name: typeof body.name === 'string' ? body.name : undefined,
        targetExamDate:
          body.targetExamDate === null
            ? null
            : typeof body.targetExamDate === 'string'
              ? body.targetExamDate
              : undefined,
      });
      const response = NextResponse.json({ user });
      setSessionCookie(response, user);
      return response;
    }
    if (
      typeof body.primaryExamGoalId !== 'string' ||
      (body.targetExamDate !== undefined && typeof body.targetExamDate !== 'string') ||
      (body.dailyMinutes !== undefined && typeof body.dailyMinutes !== 'number') ||
      (body.selfReportedLevel !== undefined &&
        body.selfReportedLevel !== 'beginner' &&
        body.selfReportedLevel !== 'intermediate' &&
        body.selfReportedLevel !== 'advanced')
    ) {
      throw new AuthError('The onboarding information is invalid.', 400);
    }
    const user = await completeOnboarding(session.userId, {
      primaryExamGoalId: body.primaryExamGoalId,
      targetExamDate: body.targetExamDate,
      dailyMinutes: body.dailyMinutes,
      selfReportedLevel: body.selfReportedLevel,
    });
    const response = NextResponse.json({ user });
    setSessionCookie(response, user);
    return response;
  } catch (error) {
    return authError(error);
  }
}

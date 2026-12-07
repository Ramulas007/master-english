import { NextResponse } from 'next/server';
import { McqExamError } from './mcq-exams.server';
import { getSessionFromRequest } from './session.server';

export function mcqApiError(error: unknown): NextResponse {
  if (error instanceof McqExamError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error('MCQ exam API failure:', error);
  return NextResponse.json({ error: 'The exam service could not complete this request.' }, { status: 500 });
}

export function requireMcqSession(request: Request): string {
  const session = getSessionFromRequest(request);
  if (!session) throw new McqExamError('Sign in to use the exam system.', 401);
  if (session.onboardingStatus === 'not_started') {
    throw new McqExamError('Complete onboarding before starting an exam.', 403);
  }
  return session.userId;
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  let value: unknown;
  try {
    value = await request.json();
  } catch {
    throw new McqExamError('Request body must be valid JSON.', 400);
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new McqExamError('Request body must be a JSON object.', 400);
  }
  return value as Record<string, unknown>;
}

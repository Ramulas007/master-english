// TODO: Replace with a database before real exams: answers must be checked server-side from the DB, and attempts must persist across restarts.
import { NextResponse } from 'next/server';
import { mcqApiError, requireMcqSession } from '@/lib/mcq-api.server';
import { submitMcqAttempt } from '@/lib/mcq-exams.server';

export async function POST(
  _request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(_request);
    const { attemptId } = await context.params;
    const result = await submitMcqAttempt(attemptId, userId);
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return mcqApiError(error);
  }
}

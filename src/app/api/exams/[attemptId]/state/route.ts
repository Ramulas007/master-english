import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { getMcqAttemptState, McqExamError, setMcqCurrentIndex } from '@/lib/mcq-exams.server';

export async function GET(
  _request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(_request);
    const { attemptId } = await context.params;
    return NextResponse.json(await getMcqAttemptState(attemptId, userId), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return mcqApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(request);
    const { attemptId } = await context.params;
    const body = await readJsonBody(request);
    if (typeof body.currentIndex !== 'number') {
      throw new McqExamError('currentIndex is required.', 400);
    }
    return NextResponse.json(await setMcqCurrentIndex(attemptId, userId, body.currentIndex));
  } catch (error) {
    return mcqApiError(error);
  }
}

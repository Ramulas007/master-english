import { NextResponse } from 'next/server';
import { mcqApiError, requireMcqSession } from '@/lib/mcq-api.server';
import { getMcqAttemptQuestion, McqExamError } from '@/lib/mcq-exams.server';

export async function GET(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(request);
    const { attemptId } = await context.params;
    const rawIndex = new URL(request.url).searchParams.get('index');
    if (rawIndex === null || !/^\d+$/.test(rawIndex)) {
      throw new McqExamError('A numeric question index is required.', 400);
    }
    return NextResponse.json(await getMcqAttemptQuestion(attemptId, userId, Number(rawIndex)), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return mcqApiError(error);
  }
}

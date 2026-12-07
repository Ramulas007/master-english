import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { logMcqExamEvent, McqExamError, type ExamEventType } from '@/lib/mcq-exams.server';

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(request);
    const { attemptId } = await context.params;
    const body = await readJsonBody(request);
    if (
      typeof body.eventType !== 'string' ||
      !['focus', 'blur', 'visibility-hidden', 'visibility-visible'].includes(body.eventType)
    ) {
      throw new McqExamError('Invalid eventType.', 400);
    }
    return NextResponse.json(await logMcqExamEvent(attemptId, userId, body.eventType as ExamEventType));
  } catch (error) {
    return mcqApiError(error);
  }
}

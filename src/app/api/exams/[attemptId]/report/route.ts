import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { McqExamError, reportMcqQuestion } from '@/lib/mcq-exams.server';

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(request);
    const { attemptId } = await context.params;
    const body = await readJsonBody(request);
    if (typeof body.serial !== 'string' || typeof body.note !== 'string') {
      throw new McqExamError('serial and note are required.', 400);
    }
    return NextResponse.json(await reportMcqQuestion(attemptId, userId, body.serial, body.note));
  } catch (error) {
    return mcqApiError(error);
  }
}

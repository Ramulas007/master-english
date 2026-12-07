import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { McqExamError, setMcqReviewFlag } from '@/lib/mcq-exams.server';

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(request);
    const { attemptId } = await context.params;
    const body = await readJsonBody(request);
    if (typeof body.serial !== 'string' || typeof body.marked !== 'boolean') {
      throw new McqExamError('serial and marked are required.', 400);
    }
    return NextResponse.json(await setMcqReviewFlag(attemptId, userId, body.serial, body.marked));
  } catch (error) {
    return mcqApiError(error);
  }
}

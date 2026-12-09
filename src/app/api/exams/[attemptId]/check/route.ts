// Learn mode only: instant feedback for one answered question.
// Rejected in exam mode so answers are never revealed before submit.
import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { checkMcqAnswer, McqExamError } from '@/lib/mcq-exams.server';

export async function POST(
  request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(request);
    const { attemptId } = await context.params;
    const body = await readJsonBody(request);
    if (typeof body.serial !== 'string' || typeof body.selectedIndex !== 'number') {
      throw new McqExamError('serial and selectedIndex are required.', 400);
    }
    return NextResponse.json(
      await checkMcqAnswer(attemptId, userId, body.serial, body.selectedIndex),
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return mcqApiError(error);
  }
}

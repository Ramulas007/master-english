import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { McqExamError, saveMcqAnswer } from '@/lib/mcq-exams.server';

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
    return NextResponse.json(await saveMcqAnswer(attemptId, userId, body.serial, body.selectedIndex), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return mcqApiError(error);
  }
}

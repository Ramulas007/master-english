import { NextResponse } from 'next/server';
import { mcqApiError, requireMcqSession } from '@/lib/mcq-api.server';
import { getSubmittedMcqResult } from '@/lib/mcq-exams.server';

export async function GET(
  _request: Request,
  context: { params: Promise<{ attemptId: string }> },
) {
  try {
    const userId = requireMcqSession(_request);
    const { attemptId } = await context.params;
    return NextResponse.json(await getSubmittedMcqResult(attemptId, userId), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return mcqApiError(error);
  }
}

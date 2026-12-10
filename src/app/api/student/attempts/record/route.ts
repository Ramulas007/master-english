import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { recordExternalAttempt } from '@/lib/mcq-exams.server';

/**
 * Record a submitted attempt from a flow that is not the MCQ engine
 * (the 9-question model tests). The summary and wrong answers go into
 * the same per-user index and mistake store as MCQ attempts, so the
 * dashboard counts them exactly once.
 */
export async function POST(request: Request) {
  try {
    const userId = requireMcqSession(request);
    const body = await readJsonBody(request);
    if (typeof body.attemptId !== 'string' || !Array.isArray(body.results)) {
      throw new Error('attemptId and results are required.');
    }
    const stats = await recordExternalAttempt(userId, {
      attemptId: body.attemptId,
      label: 'model-test',
      topics: Array.isArray(body.topics) ? (body.topics as string[]) : [],
      total: Number(body.total) || body.results.length,
      negativeMarking: typeof body.negativeMarking === 'number' ? body.negativeMarking : 0,
      results: body.results as never,
    });
    return NextResponse.json(stats, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return mcqApiError(error);
  }
}

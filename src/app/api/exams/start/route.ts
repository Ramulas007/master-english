import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { McqExamError, startMcqAttempt } from '@/lib/mcq-exams.server';

export async function POST(request: Request) {
  try {
    const userId = requireMcqSession(request);
    const body = await readJsonBody(request);
    if (!Array.isArray(body.topics) || body.topics.some((topic) => typeof topic !== 'string')) {
      throw new McqExamError('topics must be an array of topic names.', 400);
    }
    const started = await startMcqAttempt({
      userId,
      topics: body.topics,
      count: body.count as number | 'all',
      durationMinutes: body.durationMinutes === undefined ? 30 : body.durationMinutes as number | null,
      questionOrder: body.questionOrder === undefined ? 'shuffled' : body.questionOrder as 'shuffled' | 'topic',
      shuffleOptions: body.shuffleOptions === undefined ? true : body.shuffleOptions as boolean,
      mode: body.mode === undefined ? 'exam' : body.mode as 'exam' | 'learn',
      negativeMarking: body.negativeMarking === undefined ? 0 : body.negativeMarking as number,
      serials: body.serials === undefined ? undefined : body.serials as string[],
      label:
        body.label === 'diagnostic' || body.label === 'challenge' || body.label === 'mock' || body.label === 'learn' || body.label === 'practice'
          ? (body.label as 'diagnostic' | 'challenge' | 'mock' | 'learn' | 'practice')
          : undefined,
    });
    return NextResponse.json(started, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return mcqApiError(error);
  }
}

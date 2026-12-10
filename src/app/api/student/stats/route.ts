import { NextResponse } from 'next/server';
import { mcqApiError, requireMcqSession } from '@/lib/mcq-api.server';
import { getStudentStats } from '@/lib/mcq-exams.server';

/** Real student stats, computed server-side from submitted attempts only. */
export async function GET(request: Request) {
  try {
    const userId = requireMcqSession(request);
    const stats = await getStudentStats(userId);
    return NextResponse.json(stats, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return mcqApiError(error);
  }
}

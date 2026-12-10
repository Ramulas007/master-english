import { NextResponse } from 'next/server';
import { mcqApiError, readJsonBody, requireMcqSession } from '@/lib/mcq-api.server';
import { getStudentMistakes, resolveStudentMistake } from '@/lib/mcq-exams.server';

/** The student's real mistakes, recorded server-side when an attempt is submitted. */
export async function GET(request: Request) {
  try {
    const userId = requireMcqSession(request);
    return NextResponse.json(await getStudentMistakes(userId), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return mcqApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const userId = requireMcqSession(request);
    const body = await readJsonBody(request);
    if (typeof body.serial !== 'string' || !body.serial) {
      throw new Error('serial must be a non-empty string.');
    }
    if (body.action !== 'resolve') throw new Error('action must be "resolve".');
    return NextResponse.json(await resolveStudentMistake(userId, body.serial), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    return mcqApiError(error);
  }
}

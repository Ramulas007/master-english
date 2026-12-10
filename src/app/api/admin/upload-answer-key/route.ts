import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { writeBlobJson } from '@/lib/blob-store.server';

// TEMPORARY one-time route: uploads the rebuilt answer key to Blob.
// Delete this route (and its directory) immediately after a successful
// upload. The answer key must never be committed to the repo or shipped
// to the browser.
const EXPECTED_ENTRIES = 11362;

function tokensMatch(supplied: string | null, expected: string | undefined): boolean {
  if (!supplied || !expected) return false;
  const suppliedBytes = Buffer.from(supplied);
  const expectedBytes = Buffer.from(expected);
  if (suppliedBytes.length !== expectedBytes.length) return false;
  return timingSafeEqual(suppliedBytes, expectedBytes);
}

export async function POST(request: Request) {
  if (!tokensMatch(request.headers.get('x-seed-token'), process.env.SEED_TOKEN)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  let entries: unknown;
  try {
    entries = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }
  if (!Array.isArray(entries) || entries.length !== EXPECTED_ENTRIES) {
    return NextResponse.json(
      { error: `Expected exactly ${EXPECTED_ENTRIES} key entries.` },
      { status: 400 },
    );
  }
  for (const entry of entries) {
    const candidate = entry as { serial?: unknown; correctAnswer?: unknown; answerText?: unknown };
    if (
      !candidate ||
      typeof candidate !== 'object' ||
      typeof candidate.serial !== 'string' ||
      !candidate.serial ||
      typeof candidate.correctAnswer !== 'string' ||
      !/^[A-D]$/.test(candidate.correctAnswer) ||
      typeof candidate.answerText !== 'string' ||
      !candidate.answerText.trim()
    ) {
      return NextResponse.json({ error: 'Invalid key entry.' }, { status: 400 });
    }
  }
  const serials = new Set(entries.map((entry) => (entry as { serial: string }).serial));
  if (serials.size !== EXPECTED_ENTRIES) {
    return NextResponse.json({ error: 'Duplicate serials in key.' }, { status: 400 });
  }
  await writeBlobJson('mcq/answer-key-server-full.json', entries);
  return NextResponse.json({ ok: true, entries: entries.length });
}

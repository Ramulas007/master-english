// One-time seed for the server answer key on Vercel.
// The key must never be committed to the repo, so it is uploaded once to
// the private Blob store through this route, then this route (and the
// SEED_TOKEN env var) must be removed. Protected by SEED_TOKEN; the route
// refuses every request when SEED_TOKEN is unset.
import { NextResponse } from 'next/server';
import { readBlobJson, usesBlobStore, writeBlobJson } from '@/lib/blob-store.server';

const BLOB_PATH = 'mcq/answer-key-server-full.json';

interface AnswerKeyEntry {
  serial: string;
  correctAnswer: string;
  answerText: string;
}

function isValidKey(entries: unknown): entries is AnswerKeyEntry[] {
  if (!Array.isArray(entries) || entries.length !== 11211) return false;
  const serials = new Set<string>();
  for (const entry of entries) {
    if (
      typeof entry !== 'object' ||
      entry === null ||
      typeof (entry as AnswerKeyEntry).serial !== 'string' ||
      !/^[A-D]$/.test((entry as AnswerKeyEntry).correctAnswer) ||
      typeof (entry as AnswerKeyEntry).answerText !== 'string' ||
      !(entry as AnswerKeyEntry).answerText.trim() ||
      serials.has((entry as AnswerKeyEntry).serial)
    ) {
      return false;
    }
    serials.add((entry as AnswerKeyEntry).serial);
  }
  return true;
}

export async function POST(request: Request) {
  const seedToken = process.env.SEED_TOKEN;
  if (!seedToken || request.headers.get('x-seed-token') !== seedToken) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }
  if (!usesBlobStore()) {
    return NextResponse.json({ error: 'Blob store is not configured.' }, { status: 500 });
  }
  const existing = await readBlobJson(BLOB_PATH);
  if (existing) {
    return NextResponse.json({ error: 'Answer key is already uploaded.' }, { status: 409 });
  }
  let entries: unknown;
  try {
    entries = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be JSON.' }, { status: 400 });
  }
  if (!isValidKey(entries)) {
    return NextResponse.json(
      { error: 'Answer key must contain exactly 11,211 valid entries.' },
      { status: 400 },
    );
  }
  await writeBlobJson(BLOB_PATH, entries);
  return NextResponse.json({ ok: true, entries: entries.length });
}

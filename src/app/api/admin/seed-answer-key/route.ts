import { NextResponse } from 'next/server';
import { writeBlobJson } from '@/lib/blob-store.server';

// TEMPORARY one-time route to upload the rebuilt 11,361-entry answer key
// to Blob. DELETE AFTER USE. The key itself must never be committed.
// Protected by SEED_TOKEN; the header must match process.env.SEED_TOKEN.
export async function POST(request: Request) {
  const token = process.env.SEED_TOKEN;
  if (!token || request.headers.get('x-seed-token') !== token) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  const entries = (await request.json()) as unknown;
  if (!Array.isArray(entries) || entries.length !== 11361) {
    return NextResponse.json({ error: 'Expected exactly 11,361 entries.' }, { status: 400 });
  }
  await writeBlobJson('mcq/answer-key-server-full.json', entries);
  return NextResponse.json({ ok: true, entries: entries.length });
}

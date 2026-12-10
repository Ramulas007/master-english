import { NextResponse } from 'next/server';

import { writeBlobJson } from '@/lib/blob-store.server';

// One-time route to upload the server answer key to private Blob.
// Delete this route immediately after the upload succeeds. The key must
// never be committed to the repo.
export async function POST(request: Request) {
  const token = request.headers.get('x-seed-token');
  if (!process.env.SEED_TOKEN || token !== process.env.SEED_TOKEN) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.' }, { status: 401 });
  }
  const entries = await request.json();
  if (!Array.isArray(entries) || entries.length !== 11055) {
    return NextResponse.json(
      { ok: false, error: 'The answer key must contain exactly 11,055 entries.' },
      { status: 400 },
    );
  }
  await writeBlobJson('mcq/answer-key-server-full.json', entries);
  return NextResponse.json({ ok: true, entries: entries.length });
}

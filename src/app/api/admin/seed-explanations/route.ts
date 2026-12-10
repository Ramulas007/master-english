import { NextResponse } from 'next/server';

import { writeBlobJson } from '@/lib/blob-store.server';

// One-time route to upload the server explanations store to private Blob.
// Only ready rows (verified explanations) are accepted; flagged rows have
// no explanation and the UI falls back to the topic rule link. Explanations
// are letter-free (no A/B/C/D references) so they stay correct when options
// are shuffled per attempt. Delete this route immediately after the upload
// succeeds. The store must never be committed to the repo.
export async function POST(request: Request) {
  const token = request.headers.get('x-seed-token');
  if (!process.env.SEED_TOKEN || token !== process.env.SEED_TOKEN) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.' }, { status: 401 });
  }
  const entries = await request.json();
  if (!Array.isArray(entries) || entries.length === 0) {
    return NextResponse.json(
      { ok: false, error: 'The explanations store must be a non-empty array.' },
      { status: 400 },
    );
  }
  const serials = new Set<string>();
  for (const entry of entries) {
    if (
      typeof entry?.serial !== 'string' ||
      typeof entry?.explanation !== 'string' ||
      !entry.explanation.trim() ||
      entry.explanation.trim().split(/\s+/).length > 100 ||
      serials.has(entry.serial)
    ) {
      return NextResponse.json(
        { ok: false, error: `Invalid explanation entry at ${entry?.serial ?? '(missing serial)'}.` },
        { status: 400 },
      );
    }
    serials.add(entry.serial);
  }
  await writeBlobJson('mcq/explanations-server-full.json', entries);
  return NextResponse.json({ ok: true, entries: entries.length });
}

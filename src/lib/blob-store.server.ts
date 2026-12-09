import 'server-only';

import { get as getBlob, put as putBlob } from '@vercel/blob';

// Shared Vercel Blob JSON store for server state that cannot live in a
// local file on Vercel serverless (the filesystem is read-only there).
// Auth uses Vercel OIDC when the store is connected to the project, or the
// BLOB_READ_WRITE_TOKEN the connection creates. Without BLOB_STORE_ID the
// callers fall back to their local JSON files (local development only).
// Interim until Supabase: concurrent writes from separate serverless
// instances are last-write-wins.

export function usesBlobStore(): boolean {
  return Boolean(process.env.BLOB_STORE_ID);
}

export async function readBlobJson<T>(blobPath: string): Promise<T | null> {
  const result = await getBlob(blobPath, { access: 'private', useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const contents = await new Response(result.stream).text();
  return JSON.parse(contents) as T;
}

export async function writeBlobJson(blobPath: string, value: unknown): Promise<void> {
  await putBlob(blobPath, JSON.stringify(value), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

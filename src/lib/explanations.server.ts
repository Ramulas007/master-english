import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { readBlobJson, usesBlobStore } from './blob-store.server';

/**
 * Per-question explanations, keyed by serial. Only rows the content review
 * judged ready ever ship here — flagged rows (wrong keys, broken stems,
 * judgement calls) have no explanation and the UI falls back to the topic
 * rule link. The store is server-side only, like the answer key: it must
 * never be committed to the repo or shipped to the browser in full.
 * Explanations are progressive enhancement — a missing or unreadable store
 * returns an empty map and must never break submitting or scoring.
 */
export interface ExplanationEntry {
  serial: string;
  explanation: string;
}

const BLOB_PATH = 'mcq/explanations-server-full.json';

let explanationsCache: Map<string, string> | undefined;

export async function getExplanations(): Promise<Map<string, string>> {
  if (explanationsCache) return explanationsCache;
  try {
    const entries = usesBlobStore()
      ? await readBlobJson<ExplanationEntry[]>(BLOB_PATH)
      : (JSON.parse(
          await readFile(
            process.env.MASTER_ENGLISH_EXPLANATIONS_PATH
              ? path.resolve(process.env.MASTER_ENGLISH_EXPLANATIONS_PATH)
              : path.join(process.cwd(), 'src', 'mcq-json', 'explanations-server-full.json'),
            'utf8',
          ),
        ) as ExplanationEntry[]);
    const map = new Map<string, string>();
    if (Array.isArray(entries)) {
      for (const entry of entries) {
        if (
          typeof entry?.serial === 'string' &&
          typeof entry?.explanation === 'string' &&
          entry.explanation.trim() &&
          entry.explanation.trim().split(/\s+/).length <= 100 &&
          !map.has(entry.serial)
        ) {
          map.set(entry.serial, entry.explanation.trim());
        }
      }
    }
    // Only a successful non-empty read is cached. A failed or empty read
    // is NOT cached: the old code stored an empty map on failure, so one
    // transient Blob read failure at cold start poisoned the instance
    // forever and every submit on it stored null explanations. An
    // uncached failure simply retries on the next call.
    if (map.size > 0) explanationsCache = map;
    return map;
  } catch {
    // A missing store (not uploaded yet) or an unreadable one disables
    // explanations only. Submits and scoring must keep working. The
    // failure is deliberately not cached (see above) so a transient
    // failure does not poison this instance.
    return new Map();
  }
}

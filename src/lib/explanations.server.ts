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
    explanationsCache = map;
    return explanationsCache;
  } catch {
    // A missing store (not uploaded yet) or an unreadable one disables
    // explanations only. Submits and scoring must keep working.
    explanationsCache = new Map();
    return explanationsCache;
  }
}

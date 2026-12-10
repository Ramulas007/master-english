'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import type { StudentMistake, StudentStats } from './mcq-exams.server';
import { useStudentStatsSeed } from '@/components/academy/StudentStatsProvider';
import { LEARN_TOPICS, type LearnTopic } from '@/lib/learn-groups';

export type { StudentMistake, StudentStats };

export const EMPTY_STATS: StudentStats = {
  answered: 0,
  correct: 0,
  wrong: 0,
  unanswered: 0,
  totalQuestions: 0,
  submittedAttempts: 0,
  mocksTaken: 0,
  xp: 0,
  xpFromAnswers: 0,
  xpFromMistakes: 0,
  level: 1,
  streakDays: 0,
  perTopic: {},
  activity: [],
  readiness: null,
  latestMock: null,
  challenge: { doneToday: false, totalDone: 0, streakDays: 0 },
  mistakesCount: 0,
};

/**
 * The one weakest-topic definition every page uses: lowest accuracy
 * among topics with at least 3 answered questions in submitted
 * attempts. Dashboard Focus Areas, the Practice Engine "weakest topic"
 * card and the Study Plan focus list all call this, so they can never
 * disagree about which topic is weakest or what its score is. A topic
 * with 1–2 answers is too thin to call weak — it is listed as
 * unpracticed on the Study Plan instead. (The old disagreement —
 * Dashboard showing Preposition 90% while Study Plan showed
 * Translation 50% — came from Study Plan scoring topics with a single
 * answer while Dashboard required 3.)
 */
export interface WeakestTopic {
  topic: LearnTopic;
  /** Accuracy percent across submitted attempts in this topic. */
  score: number;
  answered: number;
}

export function getWeakestTopics(stats: StudentStats, limit = 3): WeakestTopic[] {
  return Object.entries(stats.perTopic)
    .filter(([, split]) => split.answered >= 3)
    .map(([topicName, split]) => {
      const topic = LEARN_TOPICS.find((item) => item.topic === topicName);
      if (!topic) return null;
      return {
        topic,
        score: Math.round((split.correct / Math.max(1, split.answered)) * 100),
        answered: split.answered,
      };
    })
    .filter((item): item is WeakestTopic => item !== null)
    .sort((left, right) => left.score - right.score)
    .slice(0, limit);
}

/** XP is earned only from real submitted attempts: 10 XP per correct answer, +20 XP per mistake resolved. */
export const XP_RULE = '10 XP per correct answer · +20 XP per mistake resolved';

let cachedStats: StudentStats | null = null;
let fetchSequence = 0;
// One shared in-flight fetch: the sidebar, header and page all mount at
// once and would otherwise each run the full stats scan (a Blob list plus
// one read per attempt) in parallel. Callers after a submit must not
// reuse a pre-submit fetch, so invalidateStudentStats() abandons it.
let inFlightStats: Promise<StudentStats> | null = null;

export function invalidateStudentStats(): void {
  cachedStats = null;
  inFlightStats = null;
  // Bump the generation so a pre-submit fetch resolving late can neither
  // overwrite the shared cache nor be treated as fresh by its awaiters.
  fetchSequence += 1;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('master-english-stats-updated'));
  }
}

export async function fetchStudentStats(): Promise<StudentStats> {
  if (inFlightStats) return inFlightStats;
  const run = (async (): Promise<StudentStats> => {
    const sequence = ++fetchSequence;
    const response = await fetch('/api/student/stats', { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load your progress.');
    const stats = (await response.json()) as StudentStats;
    // Only the latest in-flight fetch may update the shared cache: an
    // older fetch resolving late must not overwrite fresher numbers.
    if (sequence === fetchSequence) {
      cachedStats = stats;
    }
    return stats;
  })();
  inFlightStats = run;
  try {
    return await run;
  } finally {
    if (inFlightStats === run) inFlightStats = null;
  }
}

/**
 * The one shared source for streak / XP / solved counts on every page.
 * Refetches on every mount and route change and whenever an attempt is
 * submitted or a mistake is resolved, so the sidebar, header, dashboard
 * and Progress can never show different numbers for the same student.
 *
 * There is deliberately NO "fresh cache, skip the fetch" early return
 * here. The old 30-second early return was a second dashboard-zero path:
 * a page that mounted while the shared cache still held the empty stats
 * written at login showed 0 and never refetched, even though the server
 * already had the submitted attempt.
 *
 * The first paint is seeded from the layout's server-computed stats
 * (see StudentStatsProvider): on a full load the numbers are already
 * real before the client fetch resolves, so the page never shows the
 * empty stats as if they were the student's actual progress. The seed
 * is only the first paint — the mount fetch below always runs, so a
 * seed that is one navigation stale is corrected immediately, and the
 * shared cache (from a fresher fetch) always wins over the seed.
 */
export function useStudentStats(): { stats: StudentStats; loading: boolean; error: string | null; refresh: () => Promise<void> } {
  const pathname = usePathname();
  const seed = useStudentStatsSeed();
  const [stats, setStats] = React.useState<StudentStats>(() => cachedStats ?? seed ?? EMPTY_STATS);
  // With a server seed (or a cached copy) the first paint already shows
  // real numbers, so loading starts false; without either, the page is
  // still waiting on the fetch and must not present empty stats as fact.
  const [loading, setLoading] = React.useState(() => !cachedStats && !seed);
  const [error, setError] = React.useState<string | null>(null);
  // Guard against out-of-order fetches: only the latest fetch started by
  // this instance may set its state. Also records whether this instance
  // has ever received a real fetch result, so a late-arriving seed can
  // never overwrite fresher fetched numbers.
  const requestSeq = React.useRef(0);
  const fetchedRef = React.useRef(false);

  // Adopt a server seed that arrives after this instance mounted (the
  // layout streams it with the document; hydration can finish first).
  // Only when nothing fresher exists: the shared cache wins over the
  // seed, and a completed fetch always wins over both.
  React.useEffect(() => {
    if (seed && !cachedStats && !fetchedRef.current) {
      cachedStats = seed;
      setStats(seed);
    }
  }, [seed]);

  const refresh = React.useCallback(async () => {
    const sequence = ++requestSeq.current;
    try {
      const fresh = await fetchStudentStats();
      if (sequence !== requestSeq.current) return;
      fetchedRef.current = true;
      setStats(fresh);
      setError(null);
    } catch (refreshError) {
      if (sequence !== requestSeq.current) return;
      setError(refreshError instanceof Error ? refreshError.message : 'Could not load your progress.');
    } finally {
      if (sequence === requestSeq.current) setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    // Always fetch on mount and on route change — never trust a cached
    // copy to still be true after a submit on another page. A failed
    // fetch is retried once: a single transient failure used to leave
    // the page on the empty stats forever, with no error shown.
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const sequence = ++requestSeq.current;
    const load = async (attempt: number): Promise<void> => {
      try {
        const fresh = await fetchStudentStats();
        if (cancelled || sequence !== requestSeq.current) return;
        fetchedRef.current = true;
        setStats(fresh);
        setError(null);
        setLoading(false);
      } catch (fetchError) {
        if (cancelled || sequence !== requestSeq.current) return;
        if (attempt === 0) {
          retryTimer = setTimeout(() => {
            if (!cancelled && sequence === requestSeq.current) void load(1);
          }, 1500);
          return;
        }
        setError(fetchError instanceof Error ? fetchError.message : 'Could not load your progress.');
        setLoading(false);
      }
    };
    void load(0);
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [pathname]);

  React.useEffect(() => {
    const onUpdated = () => void refresh();
    window.addEventListener('master-english-stats-updated', onUpdated);
    return () => window.removeEventListener('master-english-stats-updated', onUpdated);
  }, [refresh]);

  return { stats, loading, error, refresh };
}

export async function fetchStudentMistakes(): Promise<StudentMistake[]> {
  const response = await fetch('/api/student/mistakes', { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load your mistakes.');
  return (await response.json()) as StudentMistake[];
}

export async function resolveStudentMistake(serial: string): Promise<StudentMistake> {
  const response = await fetch('/api/student/mistakes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'resolve', serial }),
  });
  if (!response.ok) throw new Error('Could not clear that mistake.');
  const mistake = (await response.json()) as StudentMistake;
  invalidateStudentStats();
  return mistake;
}

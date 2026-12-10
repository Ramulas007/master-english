'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import type { StudentMistake, StudentStats } from './mcq-exams.server';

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
  level: 1,
  streakDays: 0,
  perTopic: {},
  activity: [],
  readiness: null,
  latestMock: null,
  challenge: { doneToday: false, totalDone: 0, streakDays: 0 },
  mistakesCount: 0,
};

/** XP is earned only from real submitted attempts: 10 XP per correct answer, +20 XP per mistake resolved. */
export const XP_RULE = '10 XP per correct answer · +20 XP per mistake resolved';

let cachedStats: StudentStats | null = null;
let fetchSequence = 0;

export function invalidateStudentStats(): void {
  cachedStats = null;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('master-english-stats-updated'));
  }
}

export async function fetchStudentStats(): Promise<StudentStats> {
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
 * already had the submitted attempt. The cached copy is only the first
 * paint; every mount fetches the real numbers.
 */
export function useStudentStats(): { stats: StudentStats; loading: boolean; error: string | null; refresh: () => Promise<void> } {
  const pathname = usePathname();
  const [stats, setStats] = React.useState<StudentStats>(cachedStats ?? EMPTY_STATS);
  // A cached copy only seeds the first paint; loading starts false only
  // while that copy is shown, and the effect below always refetches.
  const [loading, setLoading] = React.useState(() => !cachedStats);
  const [error, setError] = React.useState<string | null>(null);
  // Guard against out-of-order fetches: only the latest fetch started by
  // this instance may set its state.
  const requestSeq = React.useRef(0);

  const refresh = React.useCallback(async () => {
    const sequence = ++requestSeq.current;
    try {
      const fresh = await fetchStudentStats();
      if (sequence !== requestSeq.current) return;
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
    // copy to still be true after a submit on another page.
    let cancelled = false;
    const sequence = ++requestSeq.current;
    fetchStudentStats()
      .then((fresh) => {
        if (!cancelled && sequence === requestSeq.current) {
          setStats(fresh);
          setError(null);
        }
      })
      .catch((fetchError: unknown) => {
        if (!cancelled && sequence === requestSeq.current) {
          setError(fetchError instanceof Error ? fetchError.message : 'Could not load your progress.');
        }
      })
      .finally(() => {
        if (!cancelled && sequence === requestSeq.current) setLoading(false);
      });
    return () => {
      cancelled = true;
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

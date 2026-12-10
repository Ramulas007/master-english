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
let cachedAt = 0;

export function invalidateStudentStats(): void {
  cachedStats = null;
  cachedAt = 0;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('master-english-stats-updated'));
  }
}

export async function fetchStudentStats(): Promise<StudentStats> {
  const response = await fetch('/api/student/stats', { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load your progress.');
  const stats = (await response.json()) as StudentStats;
  cachedStats = stats;
  cachedAt = Date.now();
  return stats;
}

/**
 * The one shared source for streak / XP / solved counts on every page.
 * Refetches on route change and whenever an attempt is submitted or a
 * mistake is resolved, so the sidebar, header, dashboard and Progress
 * can never show different numbers for the same student on the same day.
 */
export function useStudentStats(): { stats: StudentStats; loading: boolean; error: string | null; refresh: () => Promise<void> } {
  const pathname = usePathname();
  const [stats, setStats] = React.useState<StudentStats>(cachedStats ?? EMPTY_STATS);
  // If a fresh cached copy exists, the initial state above already holds it,
  // so loading starts false and the effect below can return early without
  // calling setState synchronously inside the effect.
  const [loading, setLoading] = React.useState(
    () => !cachedStats || Date.now() - cachedAt >= 30_000,
  );
  const [error, setError] = React.useState<string | null>(null);

  const refresh = React.useCallback(async () => {
    try {
      const fresh = await fetchStudentStats();
      setStats(fresh);
      setError(null);
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Could not load your progress.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    // A cached copy from this session is fine for the first paint; the
    // route-change refetch below keeps every page on the same numbers.
    if (cachedStats && Date.now() - cachedAt < 30_000) {
      return;
    }
    // Fetch in a promise callback (not via a setState-calling helper) so
    // state is only set after the fetch resolves, not in the effect body.
    let cancelled = false;
    fetchStudentStats()
      .then((fresh) => {
        if (!cancelled) {
          setStats(fresh);
          setError(null);
        }
      })
      .catch((fetchError: unknown) => {
        if (!cancelled) {
          setError(fetchError instanceof Error ? fetchError.message : 'Could not load your progress.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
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

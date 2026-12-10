'use client';

import * as React from 'react';
import type { StudentStats } from '@/lib/mcq-exams.server';

// The real stats for this student, computed server-side when the academy
// layout first renders (full load / reload / direct URL load) and passed
// down as props. The client hook seeds its first paint from this value
// instead of the empty stats, so a full load never shows a stale "0
// answered / 0 XP / Not measured yet" while the client fetch is still in
// flight — the numbers were already true when the document arrived. The
// hook still refetches on mount and on route change, so the seed can
// never go stale: it is only the first paint, never the source of truth.
const StudentStatsSeedContext = React.createContext<StudentStats | null>(null);

export function useStudentStatsSeed(): StudentStats | null {
  return React.useContext(StudentStatsSeedContext);
}

export function StudentStatsProvider({
  initialStats,
  children,
}: {
  initialStats: StudentStats | null;
  children: React.ReactNode;
}) {
  return <StudentStatsSeedContext.Provider value={initialStats}>{children}</StudentStatsSeedContext.Provider>;
}

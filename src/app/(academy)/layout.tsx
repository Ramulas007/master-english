import * as React from 'react';
import { cookies } from 'next/headers';
import { AcademyShell } from '@/components/academy/AcademyShell';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session.server';
import { getStudentStats, type StudentStats } from '@/lib/mcq-exams.server';

// The student's real stats, computed server-side for this request, so
// the academy pages paint the true numbers on a full load / reload /
// direct URL load instead of the empty stats the client hook used to
// start from. Verified live 2026-12-10: the API returns the right
// numbers (31 answered / 300 XP for the demo student) — the full-load
// zeros were the client first paint, not the server. The fetch runs
// inside a Suspense boundary (see the cookies() docs: reading cookies
// outside Suspense would block prerendering), so the page shell streams
// immediately and the seeded stats arrive with the same document;
// a failed or missing seed falls back to null and the client hook
// fetches as before, so the layout can never break a page.
async function loadLayoutStats(): Promise<StudentStats | null> {
  try {
    const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);
    if (!session) return null;
    return await getStudentStats(session.userId);
  } catch {
    return null;
  }
}

async function AcademyStatsShell({ children }: { children: React.ReactNode }) {
  const stats = await loadLayoutStats();
  return <AcademyShell initialStats={stats}>{children}</AcademyShell>;
}

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense fallback={<AcademyShell initialStats={null}>{children}</AcademyShell>}>
      <AcademyStatsShell>{children}</AcademyStatsShell>
    </React.Suspense>
  );
}

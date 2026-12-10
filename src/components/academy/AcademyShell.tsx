'use client';

import * as React from 'react';
import { AcademySidebar } from '@/components/academy/AcademySidebar';
import { AcademyBottomNav } from '@/components/academy/AcademyBottomNav';
import { StudentStatsProvider } from '@/components/academy/StudentStatsProvider';
import type { StudentStats } from '@/lib/mcq-exams.server';

// Client shell for the academy section: the same layout structure as
// before (sidebar, main, bottom nav), wrapped in the server-seeded stats
// provider so the sidebar, header and every academy page paint the
// student's real numbers on a full load, not the empty stats.
export function AcademyShell({
  initialStats,
  children,
}: {
  initialStats: StudentStats | null;
  children: React.ReactNode;
}) {
  return (
    <StudentStatsProvider initialStats={initialStats}>
      <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F5F5] text-[#181818]">
        <AcademySidebar />
        <main className="flex-1 min-w-0 pb-24 lg:pb-12 animate-in">{children}</main>
        <AcademyBottomNav />
      </div>
    </StudentStatsProvider>
  );
}

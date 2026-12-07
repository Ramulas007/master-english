'use client';

import * as React from 'react';
import Link from 'next/link';
import { Target, ArrowUpRight } from 'lucide-react';
import { getExamConfig } from '@/lib/exam-catalog';
import { getAuthenticatedUser } from '@/lib/auth';
import { useHasHydrated } from '@/lib/use-hydrated';

export function GoalIndicator() {
  const isHydrated = useHasHydrated();
  const [user] = React.useState(getAuthenticatedUser);

  const primaryExam = React.useMemo(() => {
    if (user?.primaryExamGoalId) {
      return getExamConfig(user.primaryExamGoalId);
    }
    return null;
  }, [user]);

  if (!isHydrated) return null;

  return (
    <Link
      href="/study-plan"
      className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors group cursor-pointer"
      title="View your study plan"
    >
      <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
        <Target className="h-3.5 w-3.5" />
        <span>{primaryExam?.shortName || 'Set exam goal'}</span>
      </div>

      <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}

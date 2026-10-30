'use client';

import * as React from 'react';
import Link from 'next/link';
import { Target, Clock, ArrowUpRight } from 'lucide-react';
import { getStoredProfile } from '@/lib/store';
import { getExamConfig } from '@/lib/exam-catalog';
import { getAuthenticatedUser } from '@/lib/auth';

export function GoalIndicator() {
  const [profile] = React.useState(getStoredProfile);
  const [user] = React.useState(getAuthenticatedUser);

  const primaryExam = React.useMemo(() => {
    if (user?.primaryExamGoalId) {
      return getExamConfig(user.primaryExamGoalId);
    }
    return getExamConfig('du_admission_kha');
  }, [user]);

  const daysRemaining = profile.goal?.daysRemaining ?? 74;
  const readiness = profile.goal?.readinessPercentage ?? 71;

  return (
    <Link
      href="/study-plan"
      className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors group cursor-pointer"
      title="View your personalized study roadmap"
    >
      <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
        <Target className="h-3.5 w-3.5" />
        <span>{primaryExam.shortName}</span>
      </div>

      <div className="h-3 w-[1px] bg-primary/20" />

      <div className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
        <Clock className="h-3 w-3" />
        <span>{daysRemaining}d remaining</span>
      </div>

      <div className="h-3 w-[1px] bg-primary/20" />

      <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
        <span>{readiness}% Ready</span>
        <ArrowUpRight className="h-3 w-3 opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </div>
    </Link>
  );
}

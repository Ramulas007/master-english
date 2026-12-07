'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  Target,
  Clock,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getStoredMastery, isDemoStudent } from '@/lib/store';
import { getAuthenticatedUser } from '@/lib/auth';
import { getExamConfig } from '@/lib/exam-catalog';
import { TOPICS } from '@/lib/mock-data';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function StudyPlanPage() {
  const isHydrated = useHasHydrated();
  const [user] = React.useState(getAuthenticatedUser);
  const [mastery] = React.useState<Record<string, number>>(getStoredMastery);
  const demoAccount = isDemoStudent();

  const primaryExam = React.useMemo(() => {
    if (user?.primaryExamGoalId) {
      return getExamConfig(user.primaryExamGoalId);
    }
    return null;
  }, [user]);

  const formattedTargetDate = user?.targetExamDate || null;
  const dailyMinutes = user?.dailyStudyMinutes;
  const practicedTopicCount = Object.keys(mastery).length;
  const focusTopics = [...TOPICS]
    .sort((left, right) => {
      const leftScore = mastery[left.id];
      const rightScore = mastery[right.id];
      if (leftScore === undefined && rightScore !== undefined) return -1;
      if (leftScore !== undefined && rightScore === undefined) return 1;
      return (leftScore ?? 0) - (rightScore ?? 0);
    })
    .slice(0, 5);

  if (!isHydrated) {
    return <div className="mx-auto max-w-5xl px-4 py-10 text-center text-sm text-muted-foreground">Loading your study plan...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="outline" className="text-[11px] font-bold uppercase tracking-wider text-primary border-primary/20 bg-primary/5">
              Personalized Study Plan
            </Badge>
            <Badge variant="secondary" className="text-[11px] font-semibold text-muted-foreground">
              {demoAccount ? 'Demo sample values' : 'Based on recorded practice'}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Your Study Plan
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {primaryExam
              ? <>Focused on <strong className="text-foreground">{primaryExam.name}</strong> and your recorded practice.</>
              : 'Choose a target exam in your profile to personalize your study plan.'}
          </p>
        </div>

        <Button asChild className="font-bold gap-2 cursor-pointer shadow-xs self-start sm:self-auto">
          <Link href={focusTopics[0] ? `/learn/${focusTopics[0].slug}` : '/learn'}>
            <span>Start a suggested topic</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Goal Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 bg-card border-border flex items-center gap-4 interactive-lift">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Target Examination
            </span>
            <p className="text-base font-black text-foreground mt-0.5 leading-tight">{primaryExam?.shortName || 'Not set'}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{primaryExam?.organization || 'Set a goal in your profile'}</p>
          </div>
        </Card>

        <Card className="p-5 bg-card border-border flex items-center gap-4 interactive-lift">
          <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Exam Date
            </span>
            <p className="text-xl font-black text-foreground mt-0.5">{formattedTargetDate || 'Not set'}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{user?.targetExamDate ? 'Saved during onboarding' : 'Add a target date during onboarding'}</p>
          </div>
        </Card>

        <Card className="p-5 bg-card border-border flex items-center gap-4 interactive-lift">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Topics Practiced
            </span>
            <p className="text-xl font-black text-foreground mt-0.5">{practicedTopicCount}/{TOPICS.length}</p>
            <p className="text-xs text-muted-foreground mt-1.5">Topics with recorded practice</p>
          </div>
        </Card>
      </div>

      {/* Daily Study Routine Recommendation */}
      <Card className="p-5 sm:p-6 bg-card border-border space-y-4 interactive-lift">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-foreground">Your Daily Study Commitment</h2>
          </div>
          <span className="text-xs font-semibold text-muted-foreground">
            {dailyMinutes ? `${dailyMinutes} minutes per day` : 'No daily target saved'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl border border-border bg-secondary/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">{dailyMinutes ? `${Math.max(1, Math.floor(dailyMinutes / 3))} mins · ` : ''}Lesson</span>
              <Badge variant="secondary" className="text-[9px]">Syllabus</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Study one topic lesson, then use its practice set to check your understanding.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-secondary/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">{dailyMinutes ? `${Math.max(1, Math.floor(dailyMinutes / 3))} mins · ` : ''}Practice</span>
              <Badge variant="secondary" className="text-[9px]">Transfer</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Complete a focused question set and review explanations for missed answers.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-secondary/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">{dailyMinutes ? `${Math.max(1, dailyMinutes - 2 * Math.floor(dailyMinutes / 3))} mins · ` : ''}Review</span>
              <Badge variant="secondary" className="text-[9px]">Retention</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Revisit saved vocabulary or resolve questions in your mistake list.
            </p>
          </div>
        </div>
      </Card>

      {/* 4-Phase Syllabus Roadmap */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">Suggested Topics</h2>

        <div className="space-y-3">
          {focusTopics.map((topic) => {
            const score = mastery[topic.id];
            return (
            <Card key={topic.id} className="border-border p-5 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-bold uppercase">{topic.category}</Badge>
                    <span className="text-xs font-semibold text-muted-foreground">
                      {score === undefined ? 'Not practiced yet' : `Practice mastery: ${score}%`}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-foreground">{topic.title}</h3>
                  <p className="text-xs text-muted-foreground">{topic.description}</p>
                </div>

                <Button size="sm" asChild className="shrink-0 font-bold text-xs">
                  <Link href={`/learn/${topic.slug}`}>Open lesson</Link>
                </Button>
              </div>
            </Card>
          );})}
        </div>
      </div>
    </div>
  );
}

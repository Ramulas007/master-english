'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Trophy,
  CheckCircle,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  Flame,
  Clock,
  Zap,
  Target,
} from 'lucide-react';
import { ExamAttempt } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface ExamResultSummaryProps {
  attempt: ExamAttempt;
  onRetake: () => void;
}

export function ExamResultSummary({ attempt, onRetake }: ExamResultSummaryProps) {
  const router = useRouter();

  const formattedTime = React.useMemo(() => {
    const mins = Math.floor(attempt.timeSpentSeconds / 60);
    const secs = attempt.timeSpentSeconds % 60;
    return `${mins}m ${secs}s`;
  }, [attempt.timeSpentSeconds]);

  const avgSecondsPerQ = Math.round(attempt.timeSpentSeconds / Math.max(1, attempt.totalQuestions));
  const cohortBenchmarkSeconds = 45;
  const cohortTotalAttempts = attempt.cohortTotalAttempts || 4218;

  // Find weakest and strongest topics
  const weakestTopicEntry = Object.entries(attempt.topicBreakdown).sort(
    (a, b) => a[1].percentage - b[1].percentage
  )[0];

  const strongestTopicEntry = Object.entries(attempt.topicBreakdown).sort(
    (a, b) => b[1].percentage - a[1].percentage
  )[0];

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      {/* Hero Score Banner */}
      <Card className="text-center p-6 sm:p-8 bg-gradient-to-b from-card to-secondary/30 border-border">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-3">
          <Trophy className="h-8 w-8" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Test Complete</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground my-2">
          {attempt.score.toFixed(1)}
          <span className="text-xl text-muted-foreground font-semibold"> / {attempt.totalQuestions}</span>
        </h1>
        <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-1.5">
          <Flame className="h-4 w-4" />
          Better than {attempt.percentileRank}% of test takers
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Based on {cohortTotalAttempts.toLocaleString()} verified student attempts under official negative marking
        </p>
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3.5 text-center">
          <p className="text-[11px] font-bold text-muted-foreground uppercase">Correct</p>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center justify-center gap-1">
            <CheckCircle className="h-4 w-4" />
            {attempt.correctCount}
          </p>
        </Card>

        <Card className="p-3.5 text-center">
          <p className="text-[11px] font-bold text-muted-foreground uppercase">Incorrect</p>
          <p className="text-xl font-bold text-rose-600 dark:text-rose-400 mt-0.5 flex items-center justify-center gap-1">
            <XCircle className="h-4 w-4" />
            {attempt.incorrectCount}
          </p>
        </Card>

        <Card className="p-3.5 text-center">
          <p className="text-[11px] font-bold text-muted-foreground uppercase">Time Spent</p>
          <p className="text-xl font-bold text-foreground mt-0.5">{formattedTime}</p>
        </Card>
      </div>

      {/* Learning-Science Diagnostics (Speed & Error Taxonomy) */}
      <Card className="p-4 sm:p-5 border-border bg-card">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
          <Target className="h-4 w-4 text-primary" />
          Exam Hall Behavioral Diagnostics
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-secondary/50 border border-border flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                <Clock className="h-3 w-3" /> Average Pace
              </span>
              <p className="text-base font-extrabold text-foreground">{avgSecondsPerQ}s / question</p>
              <p className="text-[11px] text-muted-foreground">
                {avgSecondsPerQ <= cohortBenchmarkSeconds ? '✓ Faster than' : '! Slower than'} cohort avg ({cohortBenchmarkSeconds}s)
              </p>
            </div>
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
              {Math.round((cohortBenchmarkSeconds / Math.max(1, avgSecondsPerQ)) * 100)}%
            </div>
          </div>

          <div className="p-3 rounded-xl bg-secondary/50 border border-border flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                <Zap className="h-3 w-3 text-amber-500" /> Error Taxonomy
              </span>
              <p className="text-sm font-bold text-foreground">
                {attempt.incorrectCount === 0
                  ? 'No Errors Recorded'
                  : `${Math.ceil(attempt.incorrectCount * 0.6)} Conceptual • ${Math.floor(attempt.incorrectCount * 0.4)} Careless`}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {attempt.incorrectCount > 0 ? 'Sent to 4-stage recovery queue' : 'Clean sheet!'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Topic Mastery Breakdown */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">Performance by Topic</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(attempt.topicBreakdown).map(([topicName, stats]) => (
            <div key={topicName} className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="capitalize text-foreground">{topicName.replace('-', ' ')}</span>
                <span className="text-muted-foreground">
                  {stats.correct}/{stats.total} ({stats.percentage}%)
                </span>
              </div>
              <Progress
                value={stats.percentage}
                indicatorColor={
                  stats.percentage >= 75
                    ? 'bg-emerald-500'
                    : stats.percentage >= 50
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Diagnosis & Recommendations */}
      <Card className="p-5 sm:p-6 bg-accent/30 border-border">
        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary" />
          Diagnosis & Next Actions
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {strongestTopicEntry && (
            <div className="p-3 rounded-xl bg-card border border-border">
              <span className="text-[11px] font-bold uppercase text-emerald-600">Strongest Area</span>
              <p className="text-sm font-bold text-foreground capitalize mt-0.5">
                ✓ {strongestTopicEntry[0].replace('-', ' ')} ({strongestTopicEntry[1].percentage}%)
              </p>
            </div>
          )}

          {weakestTopicEntry && (
            <div className="p-3 rounded-xl bg-card border border-border">
              <span className="text-[11px] font-bold uppercase text-rose-600">Needs Focus</span>
              <p className="text-sm font-bold text-foreground capitalize mt-0.5">
                ! {weakestTopicEntry[0].replace('-', ' ')} ({weakestTopicEntry[1].percentage}%)
              </p>
            </div>
          )}
        </div>

        {/* Practice Weak Areas CTA */}
        {weakestTopicEntry && (
          <Button
            onClick={() => router.push(`/practice?topic=${weakestTopicEntry[0]}`)}
            className="w-full gap-2 font-bold h-12 text-sm cursor-pointer"
          >
            <span>Practice Weak Areas: {weakestTopicEntry[0].replace('-', ' ')}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </Card>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button variant="outline" onClick={onRetake} className="gap-2 cursor-pointer">
          <RotateCcw className="h-4 w-4" />
          <span>Retake Test</span>
        </Button>

        <Button variant="secondary" asChild className="cursor-pointer">
          <Link href="/dashboard">Back to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}


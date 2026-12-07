'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Flame,
  Zap,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  Award,
  Calendar,
  Compass,
  Hourglass,
  Brain,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { getStoredMastery, getStoredProfile, getStoredMistakes, getPriorityStudyQueue, isDemoStudent, PriorityQueueItem } from '@/lib/store';
import { StudentProfile } from '@/lib/types';
import { MOCK_EXAMS, TOPICS } from '@/lib/mock-data';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function DashboardPage() {
  const isHydrated = useHasHydrated();
  const [profile] = React.useState<StudentProfile>(getStoredProfile);
  const [priorityQueue] = React.useState<PriorityQueueItem[]>(getPriorityStudyQueue);
  const [mastery] = React.useState<Record<string, number>>(getStoredMastery);
  const demoAccount = isDemoStudent();
  const [expandedWhy, setExpandedWhy] = React.useState<Record<string, boolean>>({});
  const [unresolvedMistakesCount] = React.useState<number>(() => {
    const mistakes = getStoredMistakes();
    return Object.values(mistakes).filter((item) => !item.resolved).length;
  });

  const goal = profile.goal;
  const readiness = goal?.readiness;
  const examDate = goal?.examDate ? new Date(goal.examDate) : null;
  const weakTopics = Object.entries(mastery)
    .map(([topicId, score]) => ({ topic: TOPICS.find((item) => item.id === topicId), score }))
    .filter((item): item is { topic: (typeof TOPICS)[number]; score: number } => !!item.topic)
    .sort((left, right) => left.score - right.score)
    .slice(0, 2);

  if (!isHydrated) {
    return <div className="mx-auto max-w-5xl px-4 py-10 text-center text-sm text-muted-foreground">Loading your learning dashboard...</div>;
  }

  const toggleWhy = (itemId: string) => {
    setExpandedWhy((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* 1. Student Greeting & Goal Banner with 5-Pillar Multidimensional Readiness */}
      {demoAccount && (
        <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
          Demo account: readiness, recommendation rationale, and starting profile values include sample data.
        </p>
      )}
      <Card className="p-5 sm:p-7 bg-linear-to-br from-indigo-500/15 via-card to-violet-500/10 border-primary/25 relative overflow-hidden shadow-xs interactive-lift">
        <div className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-violet-500/10 blur-2xl" aria-hidden="true" />
        <div className="absolute -bottom-24 left-1/3 h-44 w-44 rounded-full bg-cyan-400/10 blur-2xl" aria-hidden="true" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="default" className="text-[10px] uppercase font-bold tracking-wider">
                Target Exam Goal
              </Badge>
              {goal && (
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  {examDate && !Number.isNaN(examDate.getTime())
                    ? `Target date: ${examDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
                    : 'Target date unavailable'}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              {goal?.targetExam || profile.targetExam}
            </h1>

            {goal?.dreamInstitution && <p className="text-sm text-muted-foreground font-medium flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-primary" />
              Aiming for <strong className="text-foreground">{goal.dreamInstitution}</strong>
            </p>}
            {!goal && (
              <p className="text-sm text-muted-foreground">
                Choose a target exam in your profile to personalize your study plan.
              </p>
            )}

            {/* 5-Pillar Multidimensional Readiness Vector */}
            {readiness && (
              <div className="pt-2 max-w-2xl">
                <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-2">
                  5-Pillar Exam Readiness Profile
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <div className="p-2.5 rounded-xl bg-background/90 border border-border/70 text-center interactive-lift">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block">Knowledge</span>
                    <p className="text-base font-black text-foreground mt-0.5">{readiness.knowledgeDepth || readiness.knowledgeCoverage}%</p>
                    <span className="text-[9px] text-muted-foreground block">{readiness.syllabusCoverage ?? 0}% Syllabus Covered</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-background/90 border border-border/70 text-center interactive-lift">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block">Retention</span>
                    <p className="text-base font-black text-foreground mt-0.5">{readiness.memoryRetention}%</p>
                    <span className="text-[9px] text-muted-foreground block">Memory Decay</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-background/90 border border-border/70 text-center interactive-lift">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block">Speed</span>
                    <p className="text-base font-black text-foreground mt-0.5">{readiness.speedPacing}%</p>
                    <span className="text-[9px] text-muted-foreground block">Timed Pace</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-background/90 border border-border/70 text-center interactive-lift">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block">Accuracy</span>
                    <p className="text-base font-black text-foreground mt-0.5">{readiness.accuracyRate}%</p>
                    <span className="text-[9px] text-muted-foreground block">Observed Hit Rate</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-background/90 border border-border/70 text-center col-span-2 sm:col-span-1 interactive-lift">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block">Risk Control</span>
                    <p className="text-base font-black text-foreground mt-0.5">{readiness.riskControl}%</p>
                    <span className="text-[9px] text-muted-foreground block">Negative Mark Filter</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Readiness Composite Gauge */}
          <div className="flex min-w-52.5 flex-col items-center justify-center rounded-2xl border border-border bg-card p-5 text-center shadow-xs interactive-lift">
            {readiness ? (
              <>
                <span className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Sample readiness estimate</span>
                <div className="my-1 text-4xl font-black text-primary">{readiness.overallReadiness}%</div>
                <p className="text-xs font-semibold text-muted-foreground">Prototype estimate, not an admission probability</p>
                <Progress value={readiness.overallReadiness} className="mt-2 h-2 w-32" />
              </>
            ) : (
              <>
                <span className="mb-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Readiness</span>
                <div className="my-1 text-2xl font-black text-muted-foreground">Not measured</div>
                <p className="text-xs text-muted-foreground">Complete practice sets to build a progress history.</p>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Primary Study Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <Card className="p-4 flex items-center gap-3 interactive-lift">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 shrink-0">
            <Flame className="h-5 w-5 fill-amber-500" />
          </div>
          <div>
            <p className="text-lg font-black text-foreground">{profile.streakDays} Days</p>
            <p className="text-xs text-muted-foreground font-medium">Daily Streak</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 interactive-lift">
          <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0">
            <Zap className="h-5 w-5 fill-blue-500" />
          </div>
          <div>
            <p className="text-lg font-black text-foreground">{profile.xp.toLocaleString()} XP</p>
            <p className="text-xs text-muted-foreground font-medium">Earned Points</p>
          </div>
        </Card>

        <Card className="p-4 col-span-2 sm:col-span-1 flex items-center justify-between interactive-lift">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 shrink-0">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-lg font-black text-foreground">{unresolvedMistakesCount}</p>
              <p className="text-xs text-muted-foreground font-medium">Active Mistakes</p>
            </div>
          </div>
          {unresolvedMistakesCount > 0 && (
            <Button size="sm" variant="outline" asChild className="text-xs font-bold border-rose-200 text-rose-700 bg-rose-50 dark:bg-rose-950/40 cursor-pointer">
              <Link href="/practice/mistakes">Fix Now</Link>
            </Button>
          )}
        </Card>
      </div>

      {/* 2. TODAY'S ADAPTIVE PRIORITY QUEUE WITH EXPLAINABILITY */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <h2 className="text-base font-extrabold uppercase tracking-wide text-foreground">
              {demoAccount ? 'Sample Priority Suggestions' : 'Recommended Next Steps'}
            </h2>
          </div>
          <span className="text-xs text-muted-foreground hidden sm:inline">
            {demoAccount ? 'Demo recommendation examples' : 'Based on your recorded mistakes'}
          </span>
        </div>

        <div className="space-y-3">
          {priorityQueue.length === 0 && (
            <Card className="p-5">
              <p className="text-sm font-semibold text-foreground">No recovery tasks are waiting.</p>
              <p className="mt-1 text-xs text-muted-foreground">Start a lesson or practice set; missed questions will appear here for review.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button asChild size="sm"><Link href="/learn">Browse lessons</Link></Button>
                <Button asChild size="sm" variant="outline"><Link href="/practice">Start practice</Link></Button>
              </div>
            </Card>
          )}
          {priorityQueue.map((item, index) => {
            const isWhyOpen = !!expandedWhy[item.id];

            return (
              <Card
                key={item.id}
                className="p-4 sm:p-5 hover:border-primary/50 transition-all border-border bg-card flex flex-col justify-between gap-3 interactive-lift"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-muted-foreground">
                        #{index + 1}
                      </span>
                      <Badge variant={item.badgeVariant} className="text-[10px] font-bold uppercase">
                        {item.badge}
                      </Badge>
                      <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                        <Hourglass className="h-3 w-3" /> {item.estMinutes} mins
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleWhy(item.id)}
                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer ml-1"
                      >
                        {isWhyOpen ? 'Hide rationale' : 'Why this? (কেন এই প্রস্তাবনা?)'}
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-foreground">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-foreground/80 font-medium">{item.subtitle}</p>
                    <p className="text-xs text-muted-foreground italic bg-secondary/40 p-2 rounded-lg border border-border/40">
                      💡 {item.reason}
                    </p>
                  </div>

                  <Button
                    asChild
                    className="font-bold gap-2 shrink-0 self-start sm:self-center shadow-xs cursor-pointer"
                  >
                    <Link href={item.href}>
                      <span>Start Task</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>

                {/* "Why am I seeing this?" Expandable Explanation Box */}
                {isWhyOpen && item.whyAmISeeingThis && (
                  <div className="p-3.5 rounded-xl bg-secondary/60 border border-primary/20 text-xs space-y-2 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between border-b border-border/60 pb-1.5 font-bold text-foreground">
                      <span>🎯 Adaptive Engine Audit Trail</span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Model: {item.whyAmISeeingThis.modelVersion}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-foreground/90">
                      <div>
                        <strong className="text-primary block text-[11px]">Trigger Event:</strong>
                        <span>{item.whyAmISeeingThis.triggerEvent}</span>
                      </div>
                      <div>
                        <strong className="text-primary block text-[11px]">Memory Metric:</strong>
                        <span>{item.whyAmISeeingThis.stabilityMetric}</span>
                      </div>
                      <div>
                        <strong className="text-primary block text-[11px]">Exam Relevance:</strong>
                        <span>{item.whyAmISeeingThis.examWeight}</span>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>


      {/* 3. YOUR WEAK AREAS TO IMPROVE */}
      <Card className="p-5 sm:p-6 bg-card border-border interactive-lift">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
              Focus Areas & Knowledge Gaps
            </h3>
          </div>
          <Link href="/progress" className="text-xs font-semibold text-primary hover:underline">
            View Full Analytics →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {weakTopics.length > 0 ? weakTopics.map(({ topic, score }) => (
            <div key={topic.id} className="flex items-center justify-between rounded-xl border border-border/80 bg-secondary/50 p-3.5">
              <div className="space-y-1">
                <p className="text-sm font-bold text-foreground">{topic.title}</p>
                <p className="text-xs font-semibold text-rose-600">{score}% practice mastery</p>
              </div>
              <Button size="sm" variant="ghost" asChild className="text-xs font-bold text-primary">
                <Link href={`/practice?topic=${topic.id}`}>Practice</Link>
              </Button>
            </div>
          )) : (
            <p className="text-sm text-muted-foreground">
              No practice mastery is recorded yet. Start a topic set to identify your focus areas.
            </p>
          )}
        </div>
      </Card>

      {/* Quick Launch to Timed Mock Tests */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Award className="h-4 w-4 text-primary" />
            Model Tests & Past Year Papers
          </h3>
          <Link href="/exams" className="text-xs font-semibold text-primary hover:underline">
            All Tests →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {MOCK_EXAMS.map((exam) => (
            <Card key={exam.id} className="p-4 flex flex-col justify-between hover:border-primary/50 transition-colors">
              <div>
                <Badge variant="outline" className="text-[10px] uppercase font-mono mb-1.5">
                  {exam.category}
                </Badge>
                <h4 className="text-sm font-bold text-foreground line-clamp-1">{exam.title}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{exam.durationMinutes} mins • {exam.questionCount} Questions</p>
              </div>
              <Button size="sm" variant="outline" asChild className="mt-3 w-full font-bold text-xs cursor-pointer">
                <Link href={`/exams/${exam.id}`}>Take Test</Link>
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

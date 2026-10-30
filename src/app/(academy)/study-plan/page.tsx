'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Calendar,
  Target,
  Clock,
  CheckCircle2,
  Lock,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { getStoredProfile } from '@/lib/store';
import { getAuthenticatedUser } from '@/lib/auth';
import { getExamConfig } from '@/lib/exam-catalog';

export default function StudyPlanPage() {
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

  const milestones = [
    {
      phase: 'Phase 1 · Weeks 1 to 3',
      title: 'Grammar Foundations & Core Syntax',
      topics: 'Subject-Verb Agreement, Right Form of Verbs, Parts of Speech, Pronoun Reference',
      progress: 88,
      status: 'completed',
    },
    {
      phase: 'Phase 2 · Weeks 4 to 6',
      title: 'Advanced Clauses, Traps & Transformation',
      topics: 'Conditional Inversion, Subjunctive Mood, Parallelism, Modifiers, Voice Change',
      progress: 52,
      status: 'current',
    },
    {
      phase: 'Phase 3 · Weeks 7 to 9',
      title: 'Competitive Vocabulary & Appropriate Prepositions',
      topics: 'High-Yield Past Exam Prepositions, GRE/DU Synonyms-Antonyms, Idiomatic Collocations',
      progress: 25,
      status: 'upcoming',
    },
    {
      phase: 'Phase 4 · Weeks 10 to 12',
      title: 'Timed Mock Simulations & Negative-Mark Optimization',
      topics: 'Negative marking risk calibration, 25-minute exam hall simulations, speed pacing',
      progress: 0,
      status: 'locked',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="outline" className="text-[11px] font-bold uppercase tracking-wider text-primary border-primary/20 bg-primary/5">
              Personalized Syllabus Roadmap
            </Badge>
            <Badge variant="secondary" className="text-[11px] font-semibold text-muted-foreground">
              v1.2 Adaptive
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Your Exam Preparation Roadmap
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tailored specifically for the syllabus and scoring model of <strong className="text-foreground">{primaryExam.name}</strong>.
          </p>
        </div>

        <Button asChild className="font-bold gap-2 cursor-pointer shadow-xs self-start sm:self-auto">
          <Link href="/dashboard">
            <span>Today&apos;s Priority Queue</span>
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
            <p className="text-base font-black text-foreground mt-0.5 leading-tight">{primaryExam.shortName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{primaryExam.organization}</p>
          </div>
        </Card>

        <Card className="p-5 bg-card border-border flex items-center gap-4 interactive-lift">
          <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Countdown to Exam
            </span>
            <p className="text-xl font-black text-foreground mt-0.5">{daysRemaining} Days Left</p>
            <p className="text-xs text-muted-foreground mt-0.5">Target: 45 study mins / day</p>
          </div>
        </Card>

        <Card className="p-5 bg-card border-border flex items-center gap-4 interactive-lift">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Flame className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
              Readiness Forecast
            </span>
            <p className="text-xl font-black text-foreground mt-0.5">{readiness}% Ready</p>
            <Progress value={readiness} className="h-2 w-full mt-1.5" />
          </div>
        </Card>
      </div>

      {/* Daily Study Routine Recommendation */}
      <Card className="p-5 sm:p-6 bg-card border-border space-y-4 interactive-lift">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-foreground">Recommended 45-Minute Daily Routine</h2>
          </div>
          <span className="text-xs font-semibold text-muted-foreground">Optimal Retention Split</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl border border-border bg-secondary/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">15 mins · Atomic Lesson</span>
              <Badge variant="secondary" className="text-[9px]">Syllabus</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Master one new grammatical principle with 3-tier Bengali explanations.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-secondary/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">15 mins · Adaptive Practice</span>
              <Badge variant="secondary" className="text-[9px]">Transfer</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Solve 15-20 calibrated questions and verify isomorphic mistake variations.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-secondary/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">15 mins · Spaced Retrieval</span>
              <Badge variant="secondary" className="text-[9px]">Retention</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Review decaying vocabulary flashcards before they drop below 60% stability.
            </p>
          </div>
        </div>
      </Card>

      {/* 4-Phase Syllabus Roadmap */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-foreground">Curriculum Progression Milestones</h2>

        <div className="space-y-3">
          {milestones.map((m, idx) => (
            <Card
              key={idx}
              className={`p-5 sm:p-6 border transition-all ${
                m.status === 'current'
                  ? 'border-primary/50 bg-primary/5 shadow-xs'
                  : m.status === 'completed'
                  ? 'border-border bg-card'
                  : 'border-border/70 bg-secondary/20 opacity-80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {m.phase}
                    </span>
                    {m.status === 'completed' && (
                      <Badge variant="outline" className="text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                        Completed
                      </Badge>
                    )}
                    {m.status === 'current' && (
                      <Badge className="text-[10px] font-bold bg-primary text-primary-foreground">
                        Active Focus
                      </Badge>
                    )}
                    {m.status === 'locked' && (
                      <Badge variant="secondary" className="text-[10px] font-semibold text-muted-foreground">
                        Locked
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-foreground">{m.title}</h3>
                  <p className="text-xs text-muted-foreground">{m.topics}</p>
                </div>

                <div className="flex items-center gap-4 min-w-[160px] justify-between sm:justify-end">
                  <div className="text-right">
                    <span className="text-sm font-black text-foreground">{m.progress}%</span>
                    <Progress value={m.progress} className="h-1.5 w-24 mt-1" />
                  </div>

                  {m.status === 'completed' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  ) : m.status === 'current' ? (
                    <Button size="sm" asChild className="font-bold cursor-pointer shrink-0 text-xs">
                      <Link href="/learn">Continue</Link>
                    </Button>
                  ) : (
                    <Lock className="h-5 w-5 text-muted-foreground shrink-0" />
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

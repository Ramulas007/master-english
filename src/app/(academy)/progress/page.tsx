'use client';

import * as React from 'react';
import {
  Trophy,
  Flame,
  Target,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getStoredProfile } from '@/lib/store';
import { StudentProfile } from '@/lib/types';

export default function ProgressPage() {
  const [profile] = React.useState<StudentProfile>(getStoredProfile);

  const weeklyActivity = [
    { day: 'Mon', questions: 24, height: 'h-16' },
    { day: 'Tue', questions: 35, height: 'h-24' },
    { day: 'Wed', questions: 12, height: 'h-10' },
    { day: 'Thu', questions: 42, height: 'h-28' },
    { day: 'Fri', questions: 30, height: 'h-20' },
    { day: 'Sat', questions: 22, height: 'h-14' },
    { day: 'Sun', questions: 38, height: 'h-26' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          My Learning Progress
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Detailed metrics tracking your journey toward {profile.targetExam}.
        </p>
      </div>

      {/* Hero Stats Card (Section 17) */}
      <Card className="p-6 sm:p-7 bg-gradient-to-br from-indigo-500/10 via-card to-cyan-500/10 border-border interactive-lift">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center divide-y sm:divide-y-0 sm:divide-x divide-border/70">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Overall Mastery
            </span>
            <p className="text-3xl font-black text-foreground">{profile.overallMastery}%</p>
            <p className="text-xs text-emerald-600 font-semibold">+4% this week</p>
          </div>

          <div className="space-y-1 pt-3 sm:pt-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Study Streak
            </span>
            <p className="text-3xl font-black text-amber-500 flex items-center justify-center gap-1">
              <Flame className="h-6 w-6 fill-amber-500" />
              {profile.streakDays}
            </p>
            <p className="text-xs text-muted-foreground">Consecutive days</p>
          </div>

          <div className="space-y-1 pt-3 sm:pt-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Questions Solved
            </span>
            <p className="text-3xl font-black text-foreground">
              {profile.totalQuestionsPracticed}
            </p>
            <p className="text-xs text-muted-foreground">Across all modules</p>
          </div>

          <div className="space-y-1 pt-3 sm:pt-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Student Level
            </span>
            <p className="text-3xl font-black text-primary">Lvl {profile.level}</p>
            <p className="text-xs text-muted-foreground">{profile.xp.toLocaleString()} XP</p>
          </div>
        </div>
      </Card>

      {/* Subject-Wise Mastery Breakdown (Section 17) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <span>Mastery by Domain</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Grammar Foundations</span>
              <span>76%</span>
            </div>
            <Progress value={76} indicatorColor="bg-emerald-500" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Vocabulary & Antonyms</span>
              <span>52%</span>
            </div>
            <Progress value={52} indicatorColor="bg-amber-500" />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span>Sentence Correction & Idioms</span>
              <span>67%</span>
            </div>
            <Progress value={67} indicatorColor="bg-primary" />
          </div>
        </CardContent>
      </Card>

      {/* 7-Day Study Activity Chart (Section 17) */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span>Study Activity This Week</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-40 flex items-end justify-between gap-2 pt-6 px-2">
            {weeklyActivity.map((item) => (
              <div key={item.day} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[10px] font-bold text-muted-foreground">{item.questions}q</span>
                <div
                  className={`w-full max-w-[36px] rounded-t-lg bg-primary/80 hover:bg-primary transition-all ${item.height}`}
                />
                <span className="text-xs font-semibold text-foreground">{item.day}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Achievements & Badges (Section 17) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>Earned Achievements</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            {
              title: '100+ Questions Mastered',
              desc: 'Solved over a hundred verified competitive questions.',
              date: 'Yesterday',
            },
            {
              title: '7-Day Unbroken Streak',
              desc: 'Practiced consistently for seven consecutive days.',
              date: 'Today',
            },
            {
              title: 'Grammar Scholar Level 4',
              desc: 'Achieved greater than 75% accuracy in Subject-Verb Agreement.',
              date: '3 days ago',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3 rounded-xl bg-secondary/40 border border-border/70"
            >
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-muted-foreground">{item.date}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

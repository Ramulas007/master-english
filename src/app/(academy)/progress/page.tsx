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
import { getStoredMastery, getStoredProfile, getStudyActivity, isDemoStudent } from '@/lib/store';
import { StudentProfile } from '@/lib/types';
import { TOPICS } from '@/lib/mock-data';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function ProgressPage() {
  const isHydrated = useHasHydrated();
  const [profile] = React.useState<StudentProfile>(getStoredProfile);
  const [mastery] = React.useState<Record<string, number>>(getStoredMastery);
  const [weeklyActivity] = React.useState(getStudyActivity);
  const demoAccount = isDemoStudent();
  const maxDailyQuestions = Math.max(1, ...weeklyActivity.map((item) => item.questions));
  const masteryByCategory = ['grammar', 'vocabulary', 'sentence', 'reading']
    .map((category) => {
      const topics = TOPICS.filter((topic) => topic.category === category && mastery[topic.id] !== undefined);
      if (topics.length === 0) return null;
      const score = Math.round(topics.reduce((sum, topic) => sum + mastery[topic.id], 0) / topics.length);
      return { category, score, label: category === 'sentence' ? 'Sentence & Usage' : category[0].toUpperCase() + category.slice(1) };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);
  const achievements = [
    { title: '10 Questions Answered', desc: 'Answer ten practice questions.', earned: profile.totalQuestionsPracticed >= 10 },
    { title: '7-Day Study Streak', desc: 'Practice on seven consecutive days.', earned: profile.streakDays >= 7 },
    { title: '100 Questions Answered', desc: 'Answer one hundred practice questions.', earned: profile.totalQuestionsPracticed >= 100 },
  ].filter((item) => item.earned);

  if (!isHydrated) {
    return <div className="mx-auto max-w-4xl px-4 py-10 text-center text-sm text-muted-foreground">Loading your progress...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          My Learning Progress
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Practice totals and topic mastery for {profile.targetExam}.
        </p>
      </div>

      {demoAccount && (
        <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
          Demo account: profile totals and starting mastery include sample values. The activity chart reflects answers recorded in this browser.
        </p>
      )}

      {/* Hero Stats Card (Section 17) */}
      <Card className="p-6 sm:p-7 bg-linear-to-br from-indigo-500/10 via-card to-cyan-500/10 border-border interactive-lift">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center divide-y sm:divide-y-0 sm:divide-x divide-border/70">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Overall Mastery
            </span>
            <p className="text-3xl font-black text-foreground">
              {profile.totalQuestionsPracticed > 0 ? `${profile.overallMastery}%` : '—'}
            </p>
            <p className="text-xs text-muted-foreground font-semibold">
              {profile.totalQuestionsPracticed > 0 ? 'Based on practice mastery' : 'Answer questions to measure mastery'}
            </p>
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
            <p className="text-xs text-muted-foreground">Answers recorded on this account</p>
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
          {masteryByCategory.length === 0 ? (
            <p className="text-sm text-muted-foreground">No topic mastery recorded yet. Start a lesson, then answer its practice questions.</p>
          ) : masteryByCategory.map((item) => (
            <div key={item.category} className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>{item.label}</span>
                <span>{item.score}%</span>
              </div>
              <Progress value={item.score} indicatorColor="bg-primary" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 7-Day Study Activity Chart (Section 17) */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span>Practice Activity · Last 7 Days</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {weeklyActivity.some((item) => item.questions > 0) ? (
            <div className="h-40 flex items-end justify-between gap-2 pt-6 px-2">
              {weeklyActivity.map((item) => (
                <div key={item.date} className="flex-1 flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[10px] font-bold text-muted-foreground">{item.questions}q</span>
                  <div
                    className="w-full max-w-9 rounded-t-lg bg-primary/80 transition-all hover:bg-primary"
                    style={{ height: `${Math.max(item.questions ? 8 : 0, (item.questions / maxDailyQuestions) * 70)}%` }}
                    aria-label={`${item.questions} questions on ${item.date}`}
                  />
                  <span className="text-xs font-semibold text-foreground">
                    {new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No practice answers recorded in the last seven days.
            </p>
          )}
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
          {achievements.length === 0 ? (
            <p className="text-sm text-muted-foreground">No achievements earned yet. Keep practicing to unlock your first milestone.</p>
          ) : achievements.map((item) => (
            <div
              key={item.title}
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
              <span className="text-[11px] font-medium text-muted-foreground">Earned</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

'use client';

import * as React from 'react';
import { Trophy, Flame, Target, CheckCircle2, Calendar } from 'lucide-react';
import { getAuthenticatedUser } from '@/lib/auth';
import { getExamConfig } from '@/lib/exam-catalog';
import { LEARN_SUBJECTS } from '@/lib/learn-groups';
import { useStudentStats } from '@/lib/student-stats';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function ProgressPage() {
  const isHydrated = useHasHydrated();
  const [user] = React.useState(getAuthenticatedUser);
  // Every number here is computed from this student's real submitted
  // attempts. Nothing is seeded: with no attempts, solved is 0, the
  // activity chart is empty and no achievement shows as earned.
  const { stats, loading: statsLoading } = useStudentStats();
  const weeklyActivity = stats.activity;
  const maxDailyQuestions = Math.max(1, ...weeklyActivity.map((item) => item.questions));
  const goalName = user?.primaryExamGoalId ? getExamConfig(user.primaryExamGoalId).shortName : 'DU KHA Unit';

  // Mastery by subject, from real per-topic accuracy in submitted attempts.
  const masteryByCategory = LEARN_SUBJECTS.map((subject) => {
    const answered = subject.topics
      .map((topic) => stats.perTopic[topic.topic])
      .filter((split): split is NonNullable<typeof split> => !!split && split.answered > 0);
    if (answered.length === 0) return null;
    const correct = answered.reduce((sum, split) => sum + split.correct, 0);
    const total = answered.reduce((sum, split) => sum + split.answered, 0);
    return { category: subject.id, score: Math.round((correct / Math.max(1, total)) * 100), label: subject.title };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  // All achievements are shown, earned or not — an achievement is only
  // "earned" when the real count behind it has actually been reached.
  const achievements = [
    {
      title: '10 Questions Answered',
      desc: 'Answer ten practice questions.',
      earned: stats.answered >= 10,
    },
    {
      title: '7-Day Study Streak',
      desc: 'Practice on seven consecutive days.',
      earned: stats.streakDays >= 7,
    },
    {
      title: '100 Questions Answered',
      desc: 'Answer one hundred practice questions.',
      earned: stats.answered >= 100,
    },
  ];

  // While the stats are still loading and no real numbers exist yet,
  // show the loading state instead of the empty stats (same full-load
  // fault as the dashboard: a slow fetch painted "0 solved" as fact).
  // A student with genuinely no attempts still sees the honest zeros
  // once loading ends.
  const statsAreEmpty =
    stats.answered === 0 && stats.correct === 0 && stats.xp === 0 && stats.submittedAttempts === 0;
  if (!isHydrated || (statsLoading && statsAreEmpty)) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Loading your progress...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Two-Tone Header */}
      <div className="space-y-1">
        <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
          <span className="text-[#181818]">Learning </span>
          <span className="text-[#8E8E8E]">Progress</span>
        </h1>
        <p className="text-[14px] text-[#8E8E8E]">
          Practice totals and topic accuracy for {goalName} — counted from your submitted attempts only.
        </p>
      </div>

      {/* 4-Card Hero Stats Bento */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bg-[#181818] text-white p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-[#8E8E8E]">Overall Mastery</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] text-[#BBF451] leading-tight">
            {stats.readiness ? `${stats.readiness.overall}%` : '—'}
          </p>
          <p className="text-[12px] text-white/65">{stats.readiness ? '70% accuracy · 30% topic coverage' : 'Answer 10 questions to measure it'}</p>
        </div>

        <div className="rounded-[20px] bg-[#BBF451] text-[#181818] p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-[#181818]/70">Study Streak</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] leading-tight flex items-center gap-1.5">
            <Flame className="h-7 w-7" />
            <span>{stats.streakDays}d</span>
          </p>
          <p className="text-[12px] text-[#181818]/75">Consecutive days</p>
        </div>

        <div className="rounded-[20px] bg-white p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-[#8E8E8E]">Questions Solved</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] text-[#181818] leading-tight">
            {stats.answered}
          </p>
          <p className="text-[12px] text-[#8E8E8E]">{stats.correct} correct · {stats.wrong} wrong · {stats.mocksTaken} {stats.mocksTaken === 1 ? 'mock' : 'mocks'} taken</p>
        </div>

        <div className="rounded-[20px] bg-[#007AFF] text-white p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-white/75">Student Level</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] leading-tight">
            Lvl {stats.level}
          </p>
          <p className="text-[12px] text-white/80">{stats.xpFromAnswers.toLocaleString()} XP from {stats.correct} correct answers · {stats.xpFromMistakes.toLocaleString()} XP from {stats.xpFromMistakes / 20} resolved {stats.xpFromMistakes / 20 === 1 ? 'mistake' : 'mistakes'}</p>
        </div>
      </div>

      {/* 2-Column Domain Mastery + Weekly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Mastery by Domain */}
        <div className="rounded-[20px] bg-white p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] flex items-center justify-center text-[#007AFF]">
              <Target className="h-4 w-4" />
            </span>
            <h2 className="text-[17px] font-semibold text-[#181818]">Mastery by Domain</h2>
          </div>

          <div className="space-y-4">
            {masteryByCategory.length === 0 ? (
              <p className="text-[14px] text-[#8E8E8E]">
                No topic mastery recorded yet. Start a lesson, then answer its practice questions.
              </p>
            ) : (
              masteryByCategory.map((item) => (
                <div key={item.category} className="space-y-2">
                  <div className="flex justify-between text-[13px] font-semibold">
                    <span className="text-[#181818]">{item.label}</span>
                    <span className="font-mono text-[#007AFF]">{item.score}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F5F5F5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#007AFF]"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 7-Day Activity Chart */}
        <div className="rounded-[20px] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] flex items-center justify-center text-[#181818]">
              <Calendar className="h-4 w-4" />
            </span>
            <h2 className="text-[17px] font-semibold text-[#181818]">
              Practice Activity · Last 7 Days
            </h2>
          </div>

          {weeklyActivity.some((item) => item.questions > 0) ? (
            <div className="h-44 flex items-end justify-between gap-2.5 pt-6 px-2">
              {weeklyActivity.map((item) => (
                <div
                  key={item.date}
                  className="flex-1 flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-[11px] text-[#8E8E8E]">
                    {item.questions}q
                  </span>
                  <div
                    className="w-full max-w-10 rounded-t-[10px] bg-[#181818] hover:bg-[#007AFF] transition-colors"
                    style={{
                      height: `${Math.max(
                        item.questions ? 10 : 4,
                        (item.questions / maxDailyQuestions) * 72
                      )}%`,
                    }}
                    aria-label={`${item.questions} questions on ${item.date}`}
                  />
                  <span className="text-[12px] font-medium text-[#8E8E8E]">
                    {new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, {
                      weekday: 'short',
                    })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] bg-[#F5F5F5] py-12 text-center text-[14px] text-[#8E8E8E]">
              No practice answers recorded in the last seven days.
            </div>
          )}
        </div>
      </div>

      {/* Achievements */}
      <div className="rounded-[20px] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-[10px] bg-[#BBF451] flex items-center justify-center text-[#181818]">
            <Trophy className="h-4 w-4" />
          </span>
          <h2 className="text-[17px] font-semibold text-[#181818]">Earned Achievements</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {achievements.map((item) => (
            <div
              key={item.title}
              className="rounded-[16px] bg-[#F5F5F5] p-4 flex items-start gap-3"
            >
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                  item.earned ? 'bg-[#BBF451] text-[#181818]' : 'bg-white text-[#8E8E8E]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-[#181818]">{item.title}</p>
                <p className="text-[12px] text-[#8E8E8E] mt-0.5">{item.desc}</p>
                <p className={item.earned ? 'text-[11px] font-semibold mt-1 text-emerald-600' : 'text-[11px] font-semibold mt-1 text-[#8E8E8E]'}>
                  {item.earned ? 'Earned' : 'Not yet earned'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

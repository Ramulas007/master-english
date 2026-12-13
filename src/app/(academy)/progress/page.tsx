'use client';

import * as React from 'react';
import Link from 'next/link';
import { Trophy, Flame, Target, CheckCircle2, Calendar, History, ChevronRight } from 'lucide-react';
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
    stats.answered === 0 && stats.correct === 0 && stats.submittedAttempts === 0;
  if (!isHydrated || (statsLoading && statsAreEmpty)) {
    return (
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] app-state-loading">
        Loading your progress...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Two-Tone Header */}
      <div className="space-y-1 max-md:bg-[#0B3D2E] max-md:rounded-[28px] max-md:p-5 max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:gap-5">
        <h1 className="text-[28px] sm:text-[34px] font-semibold max-md:font-extrabold tracking-[-0.025em] leading-tight">
          <span className="text-[#181818] max-md:text-white">Learning </span>
          <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">Progress</span>
        </h1>
        <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-white/75">
          Practice totals and topic accuracy for {goalName} — counted from your submitted attempts only.
        </p>
      </div>

      {/* 4-Card Hero Stats Bento */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-[20px] bg-[#181818] max-md:bg-[#0B3D2E] text-white p-4 sm:p-6 space-y-1 min-w-0 max-md:rounded-3xl max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:p-5">
          <span className="font-mono text-[12px] sm:text-[11px] uppercase leading-snug text-[#8E8E8E] max-md:text-white/65">Overall Mastery</span>
          <p className="text-[32px] sm:text-[36px] font-semibold max-md:font-bold tracking-[-0.03em] text-[#BBF451] max-md:text-[#B8E62E] leading-tight">
            {stats.readiness ? `${stats.readiness.overall}%` : '—'}
          </p>
          <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-white/65">{stats.readiness ? '70% accuracy · 30% topic coverage' : 'Answer 10 questions to measure it'}</p>
        </div>

        <div className="rounded-[20px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#0B3D2E] p-4 sm:p-6 space-y-1 min-w-0 max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:p-5">
          <span className="font-mono text-[12px] sm:text-[11px] uppercase leading-snug text-[#181818]/70">Study Streak</span>
          <p className="text-[32px] sm:text-[36px] font-semibold max-md:font-bold tracking-[-0.03em] leading-tight flex items-center gap-1.5">
            <Flame className="h-7 w-7" />
            <span>{stats.streakDays}d</span>
          </p>
          <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#181818]/75">Consecutive days</p>
        </div>

        <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-1 min-w-0 max-md:p-5">
          <span className="font-mono text-[12px] sm:text-[11px] uppercase leading-snug text-[#8E8E8E] max-md:text-[#5C6B63]">Questions Solved</span>
          <p className="text-[32px] sm:text-[36px] font-semibold max-md:font-bold tracking-[-0.03em] text-[#181818] max-md:text-[#14201B] leading-tight">
            {stats.answered}
          </p>
          <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">{stats.correct} correct · {stats.wrong} wrong · {stats.mocksTaken} {stats.mocksTaken === 1 ? 'mock' : 'mocks'} taken</p>
        </div>

        <div className="rounded-[20px] bg-[#007AFF] max-md:bg-[#0B7A55] text-white p-4 sm:p-6 space-y-1 min-w-0 max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:p-5">
          <span className="font-mono text-[12px] sm:text-[11px] uppercase leading-snug text-white/75">Accuracy</span>
          <p className="text-[32px] sm:text-[36px] font-semibold max-md:font-bold tracking-[-0.03em] leading-tight">
            {stats.answered > 0 ? `${Math.round((stats.correct / stats.answered) * 100)}%` : '—'}
          </p>
          <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-white/80">{stats.correct} correct of {stats.answered} answered</p>
        </div>
      </div>

      {/* 2-Column Domain Mastery + Weekly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Mastery by Domain */}
        <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-[#007AFF] max-md:text-[#0B7A55]">
              <Target className="h-4 w-4" />
            </span>
            <h2 className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">Mastery by Domain</h2>
          </div>

          <div className="space-y-4">
            {masteryByCategory.length === 0 ? (
              <p className="app-state-empty text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
                No topic mastery recorded yet. Start a lesson, then answer its practice questions.
              </p>
            ) : (
              masteryByCategory.map((item) => (
                <div key={item.category} className="space-y-2">
                  <div className="flex justify-between gap-3 text-[14px] sm:text-[13px] font-semibold max-md:font-bold">
                    <span className="text-[#181818] max-md:text-[#14201B] leading-snug break-words min-w-0">{item.label}</span>
                    <span className="font-mono text-[#007AFF] max-md:text-[#0B7A55]">{item.score}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#F5F5F5] max-md:bg-[#E7EFE9] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#007AFF] max-md:bg-[#B8E62E]"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 7-Day Activity Chart */}
        <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-[#181818] max-md:text-[#14201B]">
              <Calendar className="h-4 w-4" />
            </span>
            <h2 className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">
              Practice Activity · Last 7 Days
            </h2>
          </div>

          {weeklyActivity.some((item) => item.questions > 0) ? (
            <div className="h-40 sm:h-44 flex items-end justify-between gap-1.5 sm:gap-2.5 pt-6 px-0 sm:px-2">
              {weeklyActivity.map((item) => (
                <div
                  key={item.date}
                  className="flex-1 flex h-full flex-col items-center justify-end gap-2"
                >
                  <span className="font-mono text-[12px] sm:text-[11px] text-[#8E8E8E] max-md:text-[#5C6B63]">
                    {item.questions}q
                  </span>
                  <div
                    className="w-full max-w-10 rounded-t-[10px] bg-[#181818] max-md:bg-[#0B3D2E] hover:bg-[#007AFF] max-md:hover:bg-[#0B7A55] transition-colors"
                    style={{
                      height: `${Math.max(
                        item.questions ? 10 : 4,
                        (item.questions / maxDailyQuestions) * 72
                      )}%`,
                    }}
                    aria-label={`${item.questions} questions on ${item.date}`}
                  />
                  <span className="text-[13px] sm:text-[12px] font-medium text-[#8E8E8E] max-md:text-[#5C6B63]">
                    {new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, {
                      weekday: 'short',
                    })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] px-4 py-10 sm:py-12 text-center text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
              No practice answers recorded in the last seven days.
            </div>
          )}
        </div>
      </div>

      {/* Attempt history: every submitted attempt links back to its
          results page, which existed but nothing in the app linked to. */}
      <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-[#181818] max-md:text-[#14201B]">
            <History className="h-4 w-4" />
          </span>
          <h2 className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">Recent Attempts</h2>
        </div>

        {stats.recentAttempts.length === 0 ? (
          <p className="app-state-empty text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
            No submitted attempts yet. Finish a mock or practice set and it will appear here.
          </p>
        ) : (
          <div className="space-y-2">
            {stats.recentAttempts.map((attempt) => (
              <Link
                key={attempt.attemptId}
                href={`/exams/mcq/results/${attempt.attemptId}`}
                className="flex min-h-[68px] sm:min-h-0 items-center gap-3 rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] px-4 py-3.5 sm:py-3 hover:bg-[#EFEFEF] transition-colors max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)]"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B] capitalize">
                    {attempt.label.replace('-', ' ')}
                    <span className="block sm:inline sm:ml-2 text-[13px] sm:text-[14px] font-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                      {new Date(attempt.submittedAt).toLocaleDateString('en-GB', {
                        timeZone: 'Asia/Dhaka',
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </p>
                  <p className="break-words sm:truncate text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] mt-1 sm:mt-0.5">
                    {attempt.topics.length > 0 ? attempt.topics.join(' · ') : 'Mixed topics'}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold whitespace-nowrap text-[#181818] max-md:text-[#14201B]">
                    {attempt.correct}/{attempt.total}
                    <span className="ml-1.5 text-[#007AFF] max-md:text-[#0B7A55]">{attempt.percentage}%</span>
                  </p>
                  <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                    {attempt.wrong} wrong{attempt.unanswered > 0 ? ` · ${attempt.unanswered} skipped` : ''}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#8E8E8E] max-md:text-[#5C6B63] shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Achievements */}
      <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="h-8 w-8 rounded-[10px] bg-[#BBF451] max-md:bg-[#B8E62E] flex items-center justify-center text-[#181818] max-md:text-[#14201B]">
            <Trophy className="h-4 w-4" />
          </span>
          <h2 className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">Earned Achievements</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {achievements.map((item) => (
            <div
              key={item.title}
              className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 flex items-start gap-3"
            >
              <div
                className={`h-9 w-9 sm:h-8 sm:w-8 rounded-full flex items-center justify-center shrink-0 ${
                  item.earned ? 'bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B]' : 'bg-white text-[#8E8E8E] max-md:text-[#5C6B63] max-md:border max-md:border-[#E7EFE9]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">{item.title}</p>
                <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] mt-0.5">{item.desc}</p>
                <p className={item.earned ? 'text-[12px] sm:text-[11px] font-semibold max-md:font-bold mt-1 text-emerald-600' : 'text-[12px] sm:text-[11px] font-semibold max-md:font-bold mt-1 text-[#8E8E8E] max-md:text-[#5C6B63]'}>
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

'use client';

import * as React from 'react';
import { Trophy, Flame, Target, CheckCircle2, Calendar } from 'lucide-react';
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
      return {
        category,
        score,
        label: category === 'sentence' ? 'Sentence & Usage' : category[0].toUpperCase() + category.slice(1),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const achievements = [
    {
      title: '10 Questions Answered',
      desc: 'Answer ten practice questions.',
      earned: profile.totalQuestionsPracticed >= 10,
    },
    {
      title: '7-Day Study Streak',
      desc: 'Practice on seven consecutive days.',
      earned: profile.streakDays >= 7,
    },
    {
      title: '100 Questions Answered',
      desc: 'Answer one hundred practice questions.',
      earned: profile.totalQuestionsPracticed >= 100,
    },
  ].filter((item) => item.earned);

  if (!isHydrated) {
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
          Practice totals and domain mastery for {profile.targetExam}.
        </p>
      </div>

      {demoAccount && (
        <div className="rounded-[14px] bg-white px-4 py-3 text-[13px] text-[#8E8E8E] flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[11px] font-semibold shrink-0">
            Demo
          </span>
          <span>Profile totals and starting mastery include sample values.</span>
        </div>
      )}

      {/* 4-Card Hero Stats Bento */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] bg-[#181818] text-white p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-[#8E8E8E]">Overall Mastery</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] text-[#BBF451] leading-tight">
            {profile.totalQuestionsPracticed > 0 ? `${profile.overallMastery}%` : '—'}
          </p>
          <p className="text-[12px] text-white/65">Based on practice sets</p>
        </div>

        <div className="rounded-[20px] bg-[#BBF451] text-[#181818] p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-[#181818]/70">Study Streak</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] leading-tight flex items-center gap-1.5">
            <Flame className="h-7 w-7" />
            <span>{profile.streakDays}d</span>
          </p>
          <p className="text-[12px] text-[#181818]/75">Consecutive days</p>
        </div>

        <div className="rounded-[20px] bg-white p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-[#8E8E8E]">Questions Solved</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] text-[#181818] leading-tight">
            {profile.totalQuestionsPracticed}
          </p>
          <p className="text-[12px] text-[#8E8E8E]">Recorded on account</p>
        </div>

        <div className="rounded-[20px] bg-[#007AFF] text-white p-6 space-y-1">
          <span className="font-mono text-[11px] uppercase text-white/75">Student Level</span>
          <p className="text-[36px] font-semibold tracking-[-0.03em] leading-tight">
            Lvl {profile.level}
          </p>
          <p className="text-[12px] text-white/80">{profile.xp.toLocaleString()} XP earned</p>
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

        {achievements.length === 0 ? (
          <p className="text-[14px] text-[#8E8E8E]">
            No achievements earned yet. Keep practicing to unlock your first milestone.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {achievements.map((item) => (
              <div
                key={item.title}
                className="rounded-[16px] bg-[#F5F5F5] p-4 flex items-start gap-3"
              >
                <div className="h-8 w-8 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[14px] font-semibold text-[#181818]">{item.title}</p>
                  <p className="text-[12px] text-[#8E8E8E] mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

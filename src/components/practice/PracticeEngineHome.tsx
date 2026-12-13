'use client';

import * as React from 'react';
import Link from 'next/link';
import { Flame, ArrowRight, Target, RotateCcw, FileText, Zap } from 'lucide-react';
import { localDateKey } from '@/lib/practice-engine';
import { getWeakestTopics, type StudentStats } from '@/lib/student-stats';

/**
 * Practice Engine home: the daily loop.
 * Diagnostic -> weak-topic drill -> full mock -> mistake re-test, all
 * sharing one per-topic mastery score. Shown on the Academy dashboard.
 */
export function PracticeEngineHome({
  stats,
  mistakesCount,
}: {
  stats: StudentStats;
  mistakesCount: number;
}) {
  // Everything here comes from the student's real submitted attempts
  // (server stats). The daily challenge is only "done" when a challenge
  // attempt was actually submitted today; the next mock is only "taken"
  // when a mock was actually submitted. Nothing is seeded.
  const [todayKey] = React.useState(() => localDateKey(new Date()));
  const challenge = stats.challenge;
  const challengeDone = challenge.doneToday;
  const lastMockAt = stats.latestMock?.submittedAt ?? null;

  // Weakest topic: lowest accuracy among topics with at least 3
  // answers — the same definition as the dashboard Focus Areas and
  // the Study Plan (see getWeakestTopics), so the three can never
  // disagree about which topic is weakest.
  const weakestEntry = React.useMemo(() => getWeakestTopics(stats, 1)[0] ?? null, [stats]);
  const weakest = weakestEntry?.topic ?? null;
  const weakestScore = weakestEntry?.score ?? null;
  // Next mock: computed from the last mock actually submitted. The
  // practice cadence is one mock every 2 days, and the card now shows
  // the real due date instead of a static "in 2 days" line: a mock
  // taken yesterday is due tomorrow, not "in 2 days" forever.
  const nextMock = React.useMemo(() => {
    if (!lastMockAt) return { label: 'Due now — no mock taken yet', sub: null as string | null };
    const lastDate = new Date(lastMockAt);
    const lastKey = localDateKey(lastDate);
    const daysSince = Math.floor(
      (new Date(`${todayKey}T00:00:00`).getTime() - new Date(`${lastKey}T00:00:00`).getTime()) / 86_400_000,
    );
    const lastLabel = lastDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (daysSince >= 2) return { label: 'Due today', sub: `Last mock ${lastLabel} · one mock every 2 days` };
    const due = new Date(`${todayKey}T00:00:00`);
    due.setDate(due.getDate() + (2 - daysSince));
    return {
      label: `Due ${due.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`,
      sub: `Last mock ${lastLabel} · one mock every 2 days`,
    };
  }, [lastMockAt, todayKey]);
  const nextMockDue = nextMock.label;

  const steps = [
    { n: '1', title: 'Diagnostic', text: '10 questions · 10 minutes' },
    { n: '2', title: 'Weak-topic drill', text: 'Fix your lowest topic first' },
    { n: '3', title: 'Full mock', text: 'DU / BCS / Bank, with negative marking' },
    { n: '4', title: 'Mistake re-test', text: 'Only the questions you missed' },
  ];

  return (
    <section className="rounded-[20px] bg-[#181818] max-md:bg-[#0B3D2E] text-white p-4 sm:p-7 space-y-5 max-md:rounded-[28px] max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:p-5" aria-label="Practice Engine">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-block px-3 py-1.5 sm:py-1 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[13px] sm:text-[12px] font-semibold max-md:font-bold">
            Practice Engine
          </span>
          <h2 className="text-[22px] sm:text-[26px] font-semibold max-md:font-bold tracking-[-0.02em] leading-snug break-words">
            Your daily loop — diagnose, drill, mock, fix
          </h2>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-white/70">
            One mastery score per topic, shared across Learn, Practice and Mock. 11,053 exam-ready questions.
          </p>
        </div>
        {/* One streak, everywhere: the Daily Study Streak from the
            server stats (consecutive days with a submitted attempt).
            This card used to show a separate localStorage "challenge
            streak", so the same dashboard read "0-day challenge streak"
            next to "1 Days Daily Study Streak". The challenge card now
            shows the shared streak; the server still computes the
            challenge-only streak but nothing displays it. */}
        <div className="flex items-center gap-2 text-[14px] sm:text-[13px] font-semibold max-md:font-bold shrink-0 max-md:bg-white/15 max-md:rounded-full max-md:px-3.5 max-md:py-2 max-md:self-start">
          <Flame className="h-4 w-4 text-[#BBF451] max-md:text-[#B8E62E]" />
          <span>{stats.streakDays}-day Daily Study Streak</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {steps.map((step) => (
          <div key={step.n} className="rounded-[14px] bg-white/[0.07] p-3.5 sm:p-4 min-w-0 max-md:rounded-[20px] max-md:bg-white/10">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[13px] font-bold">
              {step.n}
            </span>
            <p className="mt-2 text-[15px] sm:text-[14px] font-semibold max-md:font-bold leading-snug">{step.title}</p>
            <p className="text-[13px] sm:text-[12px] leading-snug text-white/60">{step.text}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-white max-md:rounded-[24px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] text-[#181818] max-md:text-[#14201B] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-[14px] sm:text-[13px] font-semibold max-md:font-bold">
            <Target className="h-4 w-4 text-[#007AFF] max-md:text-[#0B7A55]" />
            <span>Continue: weakest topic</span>
          </div>
          <p className="text-[18px] font-semibold max-md:font-bold leading-snug break-words">{weakest?.topic ?? 'Right Form of Verb'}</p>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
            {weakestScore === null
              ? 'No practice recorded yet — start with the largest topic.'
              : `${weakestScore}% accuracy · ${weakestEntry?.answered ?? 0} answered`}
          </p>
          <Link
            href={weakest ? `/exams/mcq/create?topic=${encodeURIComponent(weakest.topic)}` : '/exams/mcq/create'}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] max-md:h-12 max-md:rounded-[14px] text-white text-[14px] sm:text-[13px] font-semibold max-md:font-bold"
          >
            Drill this topic <ArrowRight className="h-3.5 w-3.5 text-[#BBF451] max-md:text-[#B8E62E]" />
          </Link>
        </div>

        <div className="rounded-[16px] bg-white max-md:rounded-[24px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] text-[#181818] max-md:text-[#14201B] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-[14px] sm:text-[13px] font-semibold max-md:font-bold">
            <Zap className="h-4 w-4 text-[#007AFF] max-md:text-[#0B7A55]" />
            <span>Today&apos;s 10-question challenge</span>
          </div>
          <p className="text-[18px] font-semibold max-md:font-bold leading-snug break-words">
            {challengeDone ? 'Done for today — well done' : '10 mixed questions · 10 minutes'}
          </p>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
            {challenge.totalDone} {challenge.totalDone === 1 ? 'challenge' : 'challenges'} completed · Daily Study Streak: {stats.streakDays} {stats.streakDays === 1 ? 'day' : 'days'}
          </p>
          <Link
            href="/exams/mcq/create?preset=challenge"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#BBF451] max-md:bg-[#B8E62E] max-md:h-12 max-md:rounded-[14px] text-[#181818] max-md:text-[#0B3D2E] text-[14px] sm:text-[13px] font-semibold max-md:font-bold"
          >
            {challengeDone ? 'Practice again' : 'Start challenge'} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-[16px] bg-white max-md:rounded-[24px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] text-[#181818] max-md:text-[#14201B] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-[14px] sm:text-[13px] font-semibold max-md:font-bold">
            <FileText className="h-4 w-4 text-[#007AFF] max-md:text-[#0B7A55]" />
            <span>Next mock</span>
          </div>
          <p className="text-[18px] font-semibold max-md:font-bold leading-snug break-words">{nextMockDue}</p>
          {nextMock.sub && <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">{nextMock.sub}</p>}
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] flex items-center gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" />
            {mistakesCount > 0 ? `${mistakesCount} active mistakes waiting for re-test` : 'No active mistakes — take a mock to find them'}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/exams/mcq/create?preset=diagnostic"
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] max-md:h-12 max-md:rounded-[14px] text-white text-[14px] sm:text-[13px] font-semibold max-md:font-bold"
            >
              10-min diagnostic <ArrowRight className="h-3.5 w-3.5 text-[#BBF451] max-md:text-[#B8E62E]" />
            </Link>
            <Link
              href="/practice/mistakes"
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#F5F5F5] max-md:bg-[#EFF7E4] max-md:h-12 max-md:rounded-[14px] text-[#181818] max-md:text-[#14201B] text-[14px] sm:text-[13px] font-semibold max-md:font-bold"
            >
              Re-test mistakes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

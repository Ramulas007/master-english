'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Flame,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  Award,
  Calendar,
  Compass,
  Hourglass,
  Brain,
  ChevronDown,
  ChevronUp,
  Timer,
  PencilLine,
  BookOpen,
} from 'lucide-react';
import {
  getStoredProfile,
  isDemoStudent,
  type PriorityQueueItem,
} from '@/lib/store';
import { getExamConfig } from '@/lib/exam-catalog';
import { useStudentStats, fetchStudentMistakes, getWeakestTopics, type StudentMistake } from '@/lib/student-stats';
import { getAuthenticatedUser } from '@/lib/auth';
import { StudentProfile } from '@/lib/types';
import { MOCK_EXAMS } from '@/lib/mock-data';
import { PracticeEngineHome } from '@/components/practice/PracticeEngineHome';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function DashboardPage() {
  const isHydrated = useHasHydrated();
  const [profile] = React.useState<StudentProfile>(getStoredProfile);
  const [user] = React.useState(getAuthenticatedUser);
  const demoAccount = isDemoStudent();
  const [expandedWhy, setExpandedWhy] = React.useState<Record<string, boolean>>({});
  // Every number on this page comes from the student's real submitted
  // attempts (server-side stats). Nothing here is seeded sample data.
  const { stats, loading: statsLoading } = useStudentStats();
  const [realMistakes, setRealMistakes] = React.useState<StudentMistake[]>([]);
  const [mistakesLoaded, setMistakesLoaded] = React.useState(false);
  React.useEffect(() => {
    let cancelled = false;
    fetchStudentMistakes()
      .then((mistakes) => {
        if (!cancelled) {
          setRealMistakes(mistakes.filter((m) => !m.resolved));
          setMistakesLoaded(true);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  // The count comes from the server-seeded stats until the mistake list
  // itself loads: the list fetch used to leave "0 Active Mistakes" on
  // the first paint even when the student had unresolved mistakes.
  const unresolvedMistakesCount = mistakesLoaded ? realMistakes.length : stats.mistakesCount;

  // One goal name everywhere: the exam the account actually chose
  // (DU KHA Unit for the demo student). The exam date is the one the
  // student set during onboarding — the demo account has none set, so
  // it shows "Not set" here and on every other page, never an invented
  // Dec 14, 2026.
  const primaryExam = user?.primaryExamGoalId ? getExamConfig(user.primaryExamGoalId) : null;
  const goalFullName = primaryExam?.name ?? 'No target exam set';
  const examDate = user?.targetExamDate ? new Date(`${user.targetExamDate}T00:00:00`) : null;
  const readiness = stats.readiness;
  // Greeting uses the full name, not the first word only: a test
  // account named "Phase Six Test" used to read "Welcome back, Phase".
  // Judgement call — see the Phase 6 change log.
  const displayName = user?.name || profile.name || 'Student';

  // Focus areas = real weakest topics, from submitted attempts only.
  // One shared definition (see getWeakestTopics): lowest accuracy
  // among topics with at least 3 answers, so this list, the Practice
  // Engine card and the Study Plan can never disagree.
  const weakTopics = getWeakestTopics(stats, 3);

  // Priority queue = the student's own unresolved mistakes, newest first.
  // No invented triggers, no "DU past paper Q14".
  const priorityQueue: PriorityQueueItem[] = realMistakes.slice(0, 3).map((mistake) => ({
    id: `queue-mistake-${mistake.serial}`,
    type: 'misconception',
    title: `Review ${mistake.topic}`,
    subtitle: `Missed ${mistake.count} ${mistake.count === 1 ? 'time' : 'times'} — ${mistake.question.slice(0, 80)}${mistake.question.length > 80 ? '…' : ''}`,
    reason: 'This question is still in your mistake-recovery list.',
    href: '/practice/mistakes',
    badge: 'Mistake review',
    badgeVariant: 'warning',
    estMinutes: 4,
    whyAmISeeingThis: {
      triggerEvent: `You answered "${mistake.question.slice(0, 60)}${mistake.question.length > 60 ? '…' : ''}" incorrectly.`,
      stabilityMetric: 'No retention score is calculated for this item.',
      examWeight: `Topic: ${mistake.topic}.`,
      modelVersion: 'recorded-from-your-submitted-attempts',
    },
  }));

  // While the stats are still loading and no real numbers exist yet,
  // show the loading state instead of the empty stats: a full load used
  // to paint "0 answered / Not measured yet" as if the student had done
  // nothing, and a slow or failed fetch left it there. A student with
  // genuinely no attempts still sees the honest zeros once loading ends.
  const statsAreEmpty =
    stats.answered === 0 && stats.correct === 0 && stats.submittedAttempts === 0;
  if (!isHydrated || (statsLoading && statsAreEmpty)) {
    return (
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] app-state-loading">
        Loading your learning dashboard...
      </div>
    );
  }

  const toggleWhy = (itemId: string) => {
    setExpandedWhy((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  // Readiness is only measured from real answers: accuracy across
  // submitted attempts, and how much of the 59-topic bank has been tried.
  // Speed, retention and risk-control pillars are not measured, so they
  // are not shown as numbers. Each pillar carries its own unit: the
  // "Questions answered" count is a plain count, not a percent — the
  // old render put a "%" after every value, so 186 answered showed as
  // "186%".
  const pillars = readiness
    ? [
        {
          label: 'Accuracy',
          value: readiness.accuracy,
          suffix: '%',
          sub: `${stats.correct} correct of ${stats.answered} answered`,
        },
        {
          label: 'Topics tried',
          value: Math.round((readiness.topicsAttempted / readiness.topicsTotal) * 100),
          suffix: '%',
          sub: `${readiness.topicsAttempted} of ${readiness.topicsTotal} topics`,
        },
        {
          label: 'Questions answered',
          value: stats.answered,
          suffix: '',
          sub: `${stats.correct} correct · ${stats.wrong} wrong`,
        },
      ]
    : [];


  // Phone app design (below md only; desktop markup below is untouched).
  // Countdown only from the student's own targetExamDate — omitted when
  // no date is set or the date has passed, never invented.
  const examDaysLeft =
    examDate && !Number.isNaN(examDate.getTime())
      ? Math.round((examDate.getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000)
      : null;
  const examCountdown =
    examDaysLeft === null || examDaysLeft < 0
      ? null
      : examDaysLeft === 0
        ? 'Exam today'
        : examDaysLeft === 1
          ? 'Exam in 1 day'
          : `Exam in ${examDaysLeft} days`;
  // Continue card: the most recent submitted attempt's topic (real
  // stats.recentAttempts), else the weakest topic, else an honest start
  // card. No lesson numbers or "questions left" are invented.
  const lastAttempt = stats.recentAttempts[0] ?? null;
  const continueTopic = lastAttempt?.topics[0] ?? weakTopics[0]?.topic.topic ?? null;
  const mistakeCountFor = (topicName: string) =>
    realMistakes.filter((m) => m.topic === topicName).reduce((sum, m) => sum + m.count, 0);

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5 max-md:bg-[#F7F5EF] max-md:text-[#14201B]">
      {/* Phone app hero: merges under the deep-green phone header.
          md:hidden — the desktop greeting below is unchanged. */}
      <section className="md:hidden -mx-4 -mt-5 rounded-b-[32px] bg-[#0B3D2E] px-5 pt-5 pb-7 text-white">
        <p className="mt-1 text-[15px] text-white/75">Assalamu alaikum,</p>
        <h1 className="mt-0.5 text-[27px] font-extrabold leading-tight break-words">{displayName}</h1>
        {demoAccount && (
          <p className="mt-1.5 text-[13px] leading-relaxed text-white/70">
            Demo mode — every number on this page is counted from your real attempts only.
          </p>
        )}
        <div className="mt-5 flex items-center gap-4 rounded-[22px] bg-white/[0.08] p-4">
          <div
            aria-hidden="true"
            className="flex h-[74px] w-[74px] shrink-0 items-center justify-center rounded-full"
            style={{
              background: `conic-gradient(#B8E62E 0 ${readiness ? Math.min(100, Math.max(0, readiness.overall)) : 0}%, rgba(255,255,255,0.18) ${readiness ? Math.min(100, Math.max(0, readiness.overall)) : 0}% 100%)`,
            }}
          >
            <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#0B3D2E] text-[17px] font-extrabold">
              {readiness ? `${readiness.overall}%` : '—'}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[16px] font-extrabold leading-snug">
              {primaryExam ? `${primaryExam.shortName} readiness` : 'Exam readiness'}
            </p>
            {readiness ? (
              <p className="mt-1 text-[13.5px] leading-relaxed text-white/75">
                70% accuracy · 30% topic coverage
                {examCountdown && <><br />{examCountdown}</>}
              </p>
            ) : (
              <p className="mt-1 text-[13.5px] leading-relaxed text-white/75">
                Not measured yet — answer 10 questions in submitted attempts to measure readiness.
                {examCountdown && <><br />{examCountdown}</>}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Phone: continue where you left, from real recent-attempt /
          weakest-topic data only. */}
      <section className="md:hidden space-y-3">
        <h2 className="px-0.5 text-[17px] font-extrabold text-[#14201B]">Continue where you left</h2>
        {continueTopic ? (
          <Link
            href={`/practice?topic=${encodeURIComponent(continueTopic)}`}
            className="block rounded-3xl bg-white p-[18px] shadow-[0_8px_24px_rgba(11,61,46,0.08)]"
          >
            <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#0B7A55]">{continueTopic}</p>
            <p className="mt-1.5 text-[19px] font-bold leading-snug text-[#14201B]">
              {lastAttempt ? 'Practice this topic again' : 'Your weakest topic right now'}
            </p>
            <p className="mt-1 text-[14px] leading-relaxed text-[#5C6B63]">
              {lastAttempt
                ? `Last attempt: ${lastAttempt.correct}/${lastAttempt.total} correct (${lastAttempt.percentage}%)`
                : `${weakTopics[0].score}% accuracy · ${weakTopics[0].answered} answered`}
            </p>
            <div className="mt-3.5 h-[9px] overflow-hidden rounded-full bg-[#E7EFE9]">
              <div
                className="h-full rounded-full bg-[#B8E62E]"
                style={{ width: `${Math.min(100, Math.max(0, lastAttempt ? lastAttempt.percentage : weakTopics[0].score))}%` }}
              />
            </div>
            <p className="mt-2 flex items-center justify-between text-[13px] font-semibold text-[#5C6B63]">
              <span>{lastAttempt ? `${lastAttempt.percentage}% on your last attempt` : `${weakTopics[0].score}% accuracy`}</span>
              <span className="font-bold text-[#0B7A55]">Continue →</span>
            </p>
          </Link>
        ) : (
          <div className="rounded-3xl bg-white p-[18px] shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
            <p className="text-[19px] font-bold leading-snug text-[#14201B]">Start your first topic</p>
            <p className="mt-1 text-[14px] leading-relaxed text-[#5C6B63]">
              No attempts yet — pick a lesson or a practice set and your progress will appear here.
            </p>
            <div className="mt-3.5 flex gap-2">
              <Link href="/learn" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-[#0B3D2E] px-4 text-[14px] font-bold text-white">
                Browse Lessons
              </Link>
              <Link href="/practice" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-[#F7F5EF] px-4 text-[14px] font-bold text-[#14201B]">
                Start Practice
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Phone: quick start */}
      <section className="md:hidden space-y-3">
        <h2 className="px-0.5 text-[17px] font-extrabold text-[#14201B]">Quick start</h2>
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { label: 'Mock', href: '/exams', icon: Timer, tile: 'bg-[#E3F2FD] text-[#1565C0]' },
            { label: 'Practice', href: '/practice', icon: PencilLine, tile: 'bg-[#EFF7E4] text-[#0B7A55]' },
            { label: 'Mistakes', href: '/practice/mistakes', icon: RotateCcw, tile: 'bg-[#FDECEA] text-[#C62828]' },
            { label: 'Vocab', href: '/vocabulary', icon: BookOpen, tile: 'bg-[#FFF4E0] text-[#E65100]' },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-[20px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] px-1 pb-[11px] pt-3.5 text-center text-[12.5px] font-bold text-[#14201B] shadow-[0_8px_24px_rgba(11,61,46,0.07)]"
            >
              <span className={`mx-auto mb-[7px] flex h-11 w-11 items-center justify-center rounded-[15px] ${item.tile}`}>
                <item.icon className="h-5 w-5" />
              </span>
              {item.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Phone: weak topics first (same getWeakestTopics data as the
          Focus Areas card below, which is preserved). */}
      <section className="md:hidden space-y-3">
        <h2 className="px-0.5 text-[17px] font-extrabold text-[#14201B]">Weak topics first</h2>
        {weakTopics.length > 0 ? (
          <div className="space-y-2.5">
            {weakTopics.map(({ topic, score, answered }) => (
              <Link
                key={topic.slug}
                href={`/practice?topic=${encodeURIComponent(topic.topic)}`}
                className="flex items-center gap-3 rounded-[20px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] px-4 py-[15px] shadow-[0_6px_18px_rgba(11,61,46,0.06)]"
              >
                <span aria-hidden="true" className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#EFF7E4] text-[15px] font-extrabold text-[#0B7A55]">
                  {topic.topic.split(/\s+/).slice(0, 2).map((w) => w.charAt(0)).join('')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15.5px] font-bold text-[#14201B]">{topic.topic}</span>
                  <span className="mt-0.5 block text-[12.5px] text-[#5C6B63]">
                    Accuracy {score}% · {answered} answered{mistakesLoaded ? ` · ${mistakeCountFor(topic.topic)} mistakes` : ''}
                  </span>
                </span>
                <span className="shrink-0 font-extrabold text-[#0B7A55]">{score}%</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-[20px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-4 text-[14px] leading-relaxed text-[#5C6B63] shadow-[0_6px_18px_rgba(11,61,46,0.06)]">
            No practice mastery recorded yet. Start a topic set to identify your weak areas.
          </p>
        )}
      </section>

      {/* Top Compact Greeting + Quick Actions (desktop/tablet; phone hero above) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:hidden max-md:mb-0!">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Welcome back, </span>
            <span className="text-[#8E8E8E]">{displayName}</span>
          </h1>
          {demoAccount ? (
            <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
Demo mode — every number on this page is counted from your real attempts only.
            </p>
          ) : (
            <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
              Your adaptive study plan and exam readiness overview.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/practice"
            className="inline-flex flex-1 sm:flex-none items-center justify-center h-12 sm:h-[42px] px-5 rounded-[14px] bg-[#007AFF] max-md:bg-[#0B7A55] hover:bg-[#0061D6] text-white text-[15px] sm:text-[14px] font-semibold transition-colors"
          >
            Start Practice
          </Link>
          <Link
            href="/exams"
            className="inline-flex flex-1 sm:flex-none items-center justify-center h-12 sm:h-[42px] px-5 rounded-[14px] bg-[#BBF451] max-md:bg-[#B8E62E] hover:bg-[#A6DB46] text-[#181818] text-[15px] sm:text-[14px] font-semibold transition-colors"
          >
            Mock Exams
          </Link>
        </div>
      </div>

      {/* Practice Engine: daily loop — diagnose, drill, mock, fix */}
      <PracticeEngineHome stats={stats} mistakesCount={unresolvedMistakesCount} />

      {/* 1. HERO BENTO ROW: Dark Target Goal Card + Lime Readiness Score Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Dark #181818 Target Goal & Readiness Pillars (real attempts only) */}
        <div className="xl:col-span-8 rounded-[20px] max-md:rounded-3xl bg-[#181818] max-md:bg-[#0B3D2E] max-md:bg-[#0B3D2E] text-white p-4 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-block px-3 py-1.5 sm:py-1 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] text-[13px] sm:text-[12px] font-semibold">
                Target Exam Goal
              </span>
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[#8E8E8E] font-medium">
                <Calendar className="h-3.5 w-3.5 text-[#BBF451]" />
                {examDate && !Number.isNaN(examDate.getTime())
                  ? `Target: ${examDate.toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}`
                  : 'Exam date: Not set'}
              </span>
            </div>

            <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-snug text-white break-words">
              {goalFullName}
            </h2>

            {/* The goal line reads the exam the account actually chose
                (primaryExamGoalId, set in onboarding). It used to read
                the localStorage profile's dream institution, which
                onboarding never writes — so a student who had chosen an
                exam and set a date still saw "Choose a target exam". */}
            {primaryExam ? (
              <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-white/75 flex items-center gap-1.5">
                <Compass className="h-4 w-4 text-[#BBF451] shrink-0" />
                <span>
                  Aiming for <strong className="text-white font-semibold">{primaryExam.shortName}</strong>
                </span>
              </p>
            ) : (
              <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
                Choose a target exam in your profile to personalize your study plan.
              </p>
            )}
          </div>

          {/* Readiness Tiles (accuracy, topics tried, questions answered) */}
          {pillars.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-[12px] sm:text-[11px] font-mono uppercase tracking-wider text-[#8E8E8E] block leading-relaxed sm:leading-normal">
                Exam Readiness — from your submitted attempts
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
                {pillars.map((pillar) => (
                  <div key={pillar.label} className="rounded-[14px] bg-white/[0.07] p-3.5 sm:p-3 min-w-0">
                    <span className="text-[12px] sm:text-[11px] font-medium text-[#8E8E8E] block">
                      {pillar.label}
                    </span>
                    <p className="text-[20px] font-semibold text-white mt-0.5 tracking-tight">
                      {pillar.value}
                      {pillar.suffix}
                    </p>
                    <span className="text-[12px] sm:text-[10px] leading-snug sm:leading-normal text-[#BBF451]/90 block break-words sm:truncate mt-0.5">
                      {pillar.sub}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Vibrant Lime #BBF451 Readiness Card */}
        <div className="xl:col-span-4 rounded-[20px] max-md:rounded-3xl bg-[#BBF451] max-md:bg-[#B8E62E] max-md:bg-[#B8E62E] text-[#181818] p-4 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <span className="inline-block px-3 py-1.5 sm:py-1 rounded-full bg-[#181818]/10 text-[#181818] text-[13px] sm:text-[12px] font-semibold">
              Overall Readiness
            </span>
            <span className="font-mono text-[13px] sm:text-[12px] text-[#181818]/70">INDEX</span>
          </div>

          {readiness ? (
            <div className="space-y-3">
              <div className="text-[56px] sm:text-[64px] font-semibold tracking-[-0.03em] leading-none text-[#181818]">
                {readiness.overall}%
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#181818]/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#181818] max-md:bg-[#0B3D2E] transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, readiness.overall))}%` }}
                />
              </div>
              <p className="text-[14px] sm:text-[13px] text-[#181818]/75 leading-relaxed sm:leading-snug">
                70% accuracy · 30% topic coverage — {readiness.accuracy}% correct across {stats.answered} answered questions in {readiness.topicsAttempted} of {readiness.topicsTotal} topics.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[28px] font-semibold text-[#181818]">Not measured yet</div>
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#181818]/75">
                Answer 10 questions in submitted attempts to measure readiness. Nothing is shown here until then.
              </p>
            </div>
          )}

          <Link
            href="/progress"
            className="inline-flex items-center justify-between h-12 sm:h-[44px] px-4 rounded-[14px] bg-[#181818] max-md:bg-[#0B3D2E] hover:bg-[#2A2A2A] text-white text-[14px] sm:text-[13px] font-semibold transition-colors"
          >
            <span>View Full Analytics</span>
            <ArrowRight className="h-4 w-4 text-[#BBF451]" />
          </Link>
        </div>
      </div>

      {/* 2. COMPACT KPI STRIP (3 Pure White Talkee Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[16px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-4 sm:p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-[14px] bg-[#BBF451] max-md:bg-[#B8E62E] flex items-center justify-center text-[#181818] shrink-0">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#181818] leading-tight">
              {stats.streakDays} Days
            </p>
            <p className="text-[14px] sm:text-[13px] text-[#8E8E8E]">Daily Study Streak</p>
          </div>
        </div>

        <div className="rounded-[16px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-4 sm:p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-[14px] bg-[#007AFF] max-md:bg-[#0B7A55] flex items-center justify-center text-white shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#181818] leading-tight">
              {stats.answered.toLocaleString()} answered
            </p>
            <p className="text-[14px] sm:text-[13px] text-[#8E8E8E]">
              {stats.correct} correct · {stats.wrong} wrong
            </p>
          </div>
        </div>

        <div className="rounded-[16px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="h-11 w-11 rounded-[14px] bg-[#181818] max-md:bg-[#0B3D2E] flex items-center justify-center text-[#BBF451] shrink-0">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#181818] leading-tight">
                {unresolvedMistakesCount}
              </p>
              <p className="text-[14px] sm:text-[13px] text-[#8E8E8E]">Active Mistakes</p>
            </div>
          </div>

          {unresolvedMistakesCount > 0 && (
            <Link
              href="/practice/mistakes"
              className="inline-flex min-h-11 sm:min-h-0 items-center justify-center px-4 sm:px-3.5 py-2 rounded-[12px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] hover:bg-[#BBF451] text-[#181818] text-[14px] sm:text-[13px] font-semibold transition-colors shrink-0"
            >
              Fix Now
            </Link>
          )}
        </div>
      </div>

      {/* 3. PRIORITY QUEUE + FOCUS AREAS BENTO */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Adaptive Priority Study Queue */}
        <div className="xl:col-span-8 rounded-[20px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-[#007AFF] max-md:text-[#0B7A55]">
                <Brain className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[18px] sm:text-[17px] font-semibold tracking-[-0.01em] text-[#181818]">
Recommended Next Steps
                </h3>
                <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
Your unresolved mistakes, newest first
                </p>
              </div>
            </div>
            <Link
              href="/study-plan"
              className="inline-flex min-h-11 sm:min-h-0 items-center px-1 sm:px-0 text-[14px] sm:text-[13px] font-semibold text-[#007AFF] max-md:text-[#0B7A55] hover:underline shrink-0"
            >
              Study Plan →
            </Link>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] p-4 sm:p-6 space-y-3">
              <p className="text-[15px] font-semibold text-[#181818]">
                No recovery tasks are waiting.
              </p>
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
                Start a lesson or practice set; missed questions will appear here for structured review.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/learn"
                  className="inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-4 py-2 rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] text-white text-[14px] sm:text-[13px] font-semibold"
                >
                  Browse Lessons
                </Link>
                <Link
                  href="/practice"
                  className="inline-flex flex-1 sm:flex-none min-h-11 sm:min-h-0 items-center justify-center px-4 py-2 rounded-[12px] bg-white text-[#181818] text-[14px] sm:text-[13px] font-semibold"
                >
                  Start Practice
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {priorityQueue.map((item, index) => {
                const isWhyOpen = !!expandedWhy[item.id];
                const badgeStyle =
                  item.badgeVariant === 'destructive'
                    ? 'bg-rose-100 text-rose-700'
                    : item.badgeVariant === 'warning'
                    ? 'bg-[#BBF451] text-[#181818]'
                    : 'bg-[#007AFF]/10 text-[#007AFF] max-md:text-[#0B7A55]';

                return (
                  <div
                    key={item.id}
                    className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] p-4 sm:p-5 space-y-3 transition-colors hover:bg-[#EFEFEF]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[13px] sm:text-[12px] text-[#8E8E8E]">
                            0{index + 1}
                          </span>
                          <span
                            className={`px-2.5 py-1 sm:py-0.5 rounded-full text-[12px] sm:text-[11px] font-semibold ${badgeStyle}`}
                          >
                            {item.badge}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[13px] sm:text-[12px] text-[#8E8E8E]">
                            <Hourglass className="h-3 w-3" />
                            {item.estMinutes} mins
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleWhy(item.id)}
                            className="inline-flex min-h-11 sm:min-h-0 items-center gap-1 px-1 sm:px-0 text-[13px] sm:text-[12px] font-semibold text-[#007AFF] max-md:text-[#0B7A55] hover:underline cursor-pointer"
                          >
                            <span>{isWhyOpen ? 'Hide rationale' : 'Why this?'}</span>
                            {isWhyOpen ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        <h4 className="text-[17px] sm:text-[16px] font-semibold text-[#181818] leading-snug break-words">
                          {item.title}
                        </h4>
                        <p className="text-[14px] sm:text-[13px] text-[#8E8E8E] leading-relaxed break-words">
                          {item.subtitle} — {item.reason}
                        </p>
                      </div>

                      <Link
                        href={item.href}
                        className="inline-flex items-center justify-center gap-1.5 h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] hover:bg-[#007AFF] text-white text-[14px] sm:text-[13px] font-semibold transition-colors shrink-0 self-stretch sm:self-center"
                      >
                        <span>Start</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {isWhyOpen && item.whyAmISeeingThis && (
                      <div className="rounded-[12px] bg-white p-4 sm:p-3.5 text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal break-words space-y-2 border border-[#E0E0E0]/70">
                        <div className="flex items-center justify-between border-b border-[#E0E0E0]/60 pb-1.5 font-semibold text-[#181818]">
                          <span>Adaptive Engine Audit Trail</span>
                          <span className="font-mono text-[12px] sm:text-[11px] text-[#8E8E8E] break-all sm:break-normal">
                            {item.whyAmISeeingThis.modelVersion}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[#181818]/85">
                          <div>
                            <strong className="text-[#007AFF] max-md:text-[#0B7A55] block text-[12px] sm:text-[11px]">Trigger</strong>
                            <span>{item.whyAmISeeingThis.triggerEvent}</span>
                          </div>
                          <div>
                            <strong className="text-[#007AFF] max-md:text-[#0B7A55] block text-[12px] sm:text-[11px]">Memory Metric</strong>
                            <span>{item.whyAmISeeingThis.stabilityMetric}</span>
                          </div>
                          <div>
                            <strong className="text-[#007AFF] max-md:text-[#0B7A55] block text-[12px] sm:text-[11px]">Exam Weight</strong>
                            <span>{item.whyAmISeeingThis.examWeight}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Focus Areas & Knowledge Gaps */}
        <div className="xl:col-span-4 rounded-[20px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-rose-600">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <h3 className="text-[18px] sm:text-[17px] font-semibold tracking-[-0.01em] text-[#181818]">
                Focus Areas
              </h3>
            </div>
            <Link
              href="/learn"
              className="inline-flex min-h-11 sm:min-h-0 items-center px-1 sm:px-0 text-[14px] sm:text-[13px] font-semibold text-[#007AFF] max-md:text-[#0B7A55] hover:underline shrink-0"
            >
              All Topics →
            </Link>
          </div>

          <div className="space-y-3">
            {weakTopics.length > 0 ? (
              weakTopics.map(({ topic, score, answered }) => (
                <div
                  key={topic.slug}
                  className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[15px] sm:text-[14px] font-semibold text-[#181818] leading-snug break-words">
                        {topic.topic}
                      </p>
                      <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] mt-0.5">
                        {score}% practice mastery · {answered} answered
                      </p>
                    </div>
                    <Link
                      href={`/practice?topic=${encodeURIComponent(topic.topic)}`}
                      className="inline-flex min-h-11 sm:min-h-0 items-center justify-center px-3.5 sm:px-3 py-1.5 rounded-[10px] bg-white hover:bg-[#181818] hover:text-white text-[#181818] text-[13px] sm:text-[12px] font-semibold transition-colors shrink-0"
                    >
                      Practice
                    </Link>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E0E0E0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#007AFF]"
                      style={{ width: `${Math.min(100, Math.max(5, score))}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] p-4">
                No practice mastery recorded yet. Start a topic set to identify your weak areas.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 4. MODEL TESTS & PAST YEAR PAPERS */}
      <div className="rounded-[20px] max-md:rounded-3xl bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-[#181818] shrink-0">
              <Award className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-[18px] sm:text-[17px] font-semibold tracking-[-0.01em] text-[#181818]">
                Model Tests &amp; Past Year Papers
              </h3>
              <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E]">
                Timed model tests with negative-mark scoring
              </p>
            </div>
          </div>
          <Link
            href="/exams"
            className="inline-flex min-h-11 sm:min-h-0 items-center px-1 sm:px-0 text-[14px] sm:text-[13px] font-semibold text-[#007AFF] max-md:text-[#0B7A55] hover:underline shrink-0"
          >
            All Tests →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {MOCK_EXAMS.map((exam) => (
            <div
              key={exam.id}
              className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-1 sm:py-0.5 rounded-full bg-white text-[#181818] text-[12px] sm:text-[11px] font-mono uppercase">
                  {exam.category}
                </span>
                <h4 className="text-[17px] sm:text-[16px] font-semibold text-[#181818] leading-snug break-words">
                  {exam.title}
                </h4>
                <p className="text-[14px] sm:text-[13px] text-[#8E8E8E]">
                  {exam.durationMinutes} mins • {exam.questionCount} Questions
                </p>
              </div>
              <Link
                href={`/exams/${exam.id}`}
                className="inline-flex items-center justify-center h-11 sm:h-[40px] w-full rounded-[12px] bg-white hover:bg-[#181818] hover:text-white text-[#181818] text-[14px] sm:text-[13px] font-semibold transition-colors"
              >
                Take Test
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

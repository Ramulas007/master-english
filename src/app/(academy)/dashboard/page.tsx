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
  ChevronDown,
  ChevronUp,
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
  // to paint "0 XP / Not measured yet" as if the student had done
  // nothing, and a slow or failed fetch left it there. A student with
  // genuinely no attempts still sees the honest zeros once loading ends.
  const statsAreEmpty =
    stats.answered === 0 && stats.correct === 0 && stats.xp === 0 && stats.submittedAttempts === 0;
  if (!isHydrated || (statsLoading && statsAreEmpty)) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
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

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Top Compact Greeting + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Welcome back, </span>
            <span className="text-[#8E8E8E]">{displayName}</span>
          </h1>
          {demoAccount ? (
            <p className="text-[13px] text-[#8E8E8E]">
Demo mode — every number on this page is counted from your real attempts only.
            </p>
          ) : (
            <p className="text-[14px] text-[#8E8E8E]">
              Your adaptive study plan and exam readiness overview.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/practice"
            className="inline-flex items-center justify-center h-[42px] px-5 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[14px] font-semibold transition-colors"
          >
            Start Practice
          </Link>
          <Link
            href="/exams"
            className="inline-flex items-center justify-center h-[42px] px-5 rounded-[14px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[14px] font-semibold transition-colors"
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
        <div className="xl:col-span-8 rounded-[20px] bg-[#181818] text-white p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[12px] font-semibold">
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

            <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-snug text-white">
              {goalFullName}
            </h2>

            {/* The goal line reads the exam the account actually chose
                (primaryExamGoalId, set in onboarding). It used to read
                the localStorage profile's dream institution, which
                onboarding never writes — so a student who had chosen an
                exam and set a date still saw "Choose a target exam". */}
            {primaryExam ? (
              <p className="text-[14px] text-white/75 flex items-center gap-1.5">
                <Compass className="h-4 w-4 text-[#BBF451] shrink-0" />
                <span>
                  Aiming for <strong className="text-white font-semibold">{primaryExam.shortName}</strong>
                </span>
              </p>
            ) : (
              <p className="text-[14px] text-[#8E8E8E]">
                Choose a target exam in your profile to personalize your study plan.
              </p>
            )}
          </div>

          {/* Readiness Tiles (accuracy, topics tried, questions answered) */}
          {pillars.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E8E8E] block">
                Exam Readiness — from your submitted attempts
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {pillars.map((pillar) => (
                  <div key={pillar.label} className="rounded-[14px] bg-white/[0.07] p-3">
                    <span className="text-[11px] font-medium text-[#8E8E8E] block">
                      {pillar.label}
                    </span>
                    <p className="text-[20px] font-semibold text-white mt-0.5 tracking-tight">
                      {pillar.value}
                      {pillar.suffix}
                    </p>
                    <span className="text-[10px] text-[#BBF451]/90 block truncate mt-0.5">
                      {pillar.sub}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Vibrant Lime #BBF451 Readiness Card */}
        <div className="xl:col-span-4 rounded-[20px] bg-[#BBF451] text-[#181818] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between">
            <span className="inline-block px-3 py-1 rounded-full bg-[#181818]/10 text-[#181818] text-[12px] font-semibold">
              Overall Readiness
            </span>
            <span className="font-mono text-[12px] text-[#181818]/70">INDEX</span>
          </div>

          {readiness ? (
            <div className="space-y-3">
              <div className="text-[56px] sm:text-[64px] font-semibold tracking-[-0.03em] leading-none text-[#181818]">
                {readiness.overall}%
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#181818]/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#181818] transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, readiness.overall))}%` }}
                />
              </div>
              <p className="text-[13px] text-[#181818]/75 leading-snug">
                70% accuracy · 30% topic coverage — {readiness.accuracy}% correct across {stats.answered} answered questions in {readiness.topicsAttempted} of {readiness.topicsTotal} topics.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[28px] font-semibold text-[#181818]">Not measured yet</div>
              <p className="text-[13px] text-[#181818]/75">
                Answer 10 questions in submitted attempts to measure readiness. Nothing is shown here until then.
              </p>
            </div>
          )}

          <Link
            href="/progress"
            className="inline-flex items-center justify-between h-[44px] px-4 rounded-[14px] bg-[#181818] hover:bg-[#2A2A2A] text-white text-[13px] font-semibold transition-colors"
          >
            <span>View Full Analytics</span>
            <ArrowRight className="h-4 w-4 text-[#BBF451]" />
          </Link>
        </div>
      </div>

      {/* 2. COMPACT KPI STRIP (3 Pure White Talkee Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[16px] bg-white p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-[14px] bg-[#BBF451] flex items-center justify-center text-[#181818] shrink-0">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#181818] leading-tight">
              {stats.streakDays} Days
            </p>
            <p className="text-[13px] text-[#8E8E8E]">Daily Study Streak</p>
          </div>
        </div>

        <div className="rounded-[16px] bg-white p-5 flex items-center gap-4">
          <div className="h-11 w-11 rounded-[14px] bg-[#007AFF] flex items-center justify-center text-white shrink-0">
            <Zap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#181818] leading-tight">
              {stats.xp.toLocaleString()} XP
            </p>
            <p className="text-[13px] text-[#8E8E8E]">
              {stats.xpFromAnswers.toLocaleString()} XP from {stats.correct} correct answers · {stats.xpFromMistakes.toLocaleString()} XP from {stats.xpFromMistakes / 20} resolved {stats.xpFromMistakes / 20 === 1 ? 'mistake' : 'mistakes'}
            </p>
          </div>
        </div>

        <div className="rounded-[16px] bg-white p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <div className="h-11 w-11 rounded-[14px] bg-[#181818] flex items-center justify-center text-[#BBF451] shrink-0">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[22px] font-semibold tracking-[-0.02em] text-[#181818] leading-tight">
                {unresolvedMistakesCount}
              </p>
              <p className="text-[13px] text-[#8E8E8E]">Active Mistakes</p>
            </div>
          </div>

          {unresolvedMistakesCount > 0 && (
            <Link
              href="/practice/mistakes"
              className="px-3.5 py-2 rounded-[12px] bg-[#F5F5F5] hover:bg-[#BBF451] text-[#181818] text-[13px] font-semibold transition-colors shrink-0"
            >
              Fix Now
            </Link>
          )}
        </div>
      </div>

      {/* 3. PRIORITY QUEUE + FOCUS AREAS BENTO */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Adaptive Priority Study Queue */}
        <div className="xl:col-span-8 rounded-[20px] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] flex items-center justify-center text-[#007AFF]">
                <Brain className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#181818]">
Recommended Next Steps
                </h3>
                <p className="text-[12px] text-[#8E8E8E]">
Your unresolved mistakes, newest first
                </p>
              </div>
            </div>
            <Link
              href="/study-plan"
              className="text-[13px] font-semibold text-[#007AFF] hover:underline shrink-0"
            >
              Study Plan →
            </Link>
          </div>

          {priorityQueue.length === 0 ? (
            <div className="rounded-[16px] bg-[#F5F5F5] p-6 space-y-3">
              <p className="text-[15px] font-semibold text-[#181818]">
                No recovery tasks are waiting.
              </p>
              <p className="text-[13px] text-[#8E8E8E]">
                Start a lesson or practice set; missed questions will appear here for structured review.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/learn"
                  className="px-4 py-2 rounded-[12px] bg-[#181818] text-white text-[13px] font-semibold"
                >
                  Browse Lessons
                </Link>
                <Link
                  href="/practice"
                  className="px-4 py-2 rounded-[12px] bg-white text-[#181818] text-[13px] font-semibold"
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
                    : 'bg-[#007AFF]/10 text-[#007AFF]';

                return (
                  <div
                    key={item.id}
                    className="rounded-[16px] bg-[#F5F5F5] p-4 sm:p-5 space-y-3 transition-colors hover:bg-[#EFEFEF]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[12px] text-[#8E8E8E]">
                            0{index + 1}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badgeStyle}`}
                          >
                            {item.badge}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[12px] text-[#8E8E8E]">
                            <Hourglass className="h-3 w-3" />
                            {item.estMinutes} mins
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleWhy(item.id)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#007AFF] hover:underline cursor-pointer"
                          >
                            <span>{isWhyOpen ? 'Hide rationale' : 'Why this?'}</span>
                            {isWhyOpen ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        <h4 className="text-[16px] font-semibold text-[#181818] leading-snug">
                          {item.title}
                        </h4>
                        <p className="text-[13px] text-[#8E8E8E] leading-relaxed">
                          {item.subtitle} — {item.reason}
                        </p>
                      </div>

                      <Link
                        href={item.href}
                        className="inline-flex items-center justify-center gap-1.5 h-[40px] px-4 rounded-[12px] bg-[#181818] hover:bg-[#007AFF] text-white text-[13px] font-semibold transition-colors shrink-0 self-start sm:self-center"
                      >
                        <span>Start</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {isWhyOpen && item.whyAmISeeingThis && (
                      <div className="rounded-[12px] bg-white p-3.5 text-[12px] space-y-2 border border-[#E0E0E0]/70">
                        <div className="flex items-center justify-between border-b border-[#E0E0E0]/60 pb-1.5 font-semibold text-[#181818]">
                          <span>Adaptive Engine Audit Trail</span>
                          <span className="font-mono text-[11px] text-[#8E8E8E]">
                            {item.whyAmISeeingThis.modelVersion}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[#181818]/85">
                          <div>
                            <strong className="text-[#007AFF] block text-[11px]">Trigger</strong>
                            <span>{item.whyAmISeeingThis.triggerEvent}</span>
                          </div>
                          <div>
                            <strong className="text-[#007AFF] block text-[11px]">Memory Metric</strong>
                            <span>{item.whyAmISeeingThis.stabilityMetric}</span>
                          </div>
                          <div>
                            <strong className="text-[#007AFF] block text-[11px]">Exam Weight</strong>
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
        <div className="xl:col-span-4 rounded-[20px] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] flex items-center justify-center text-rose-600">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#181818]">
                Focus Areas
              </h3>
            </div>
            <Link
              href="/learn"
              className="text-[13px] font-semibold text-[#007AFF] hover:underline"
            >
              All Topics →
            </Link>
          </div>

          <div className="space-y-3">
            {weakTopics.length > 0 ? (
              weakTopics.map(({ topic, score, answered }) => (
                <div
                  key={topic.slug}
                  className="rounded-[14px] bg-[#F5F5F5] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-semibold text-[#181818] leading-snug">
                        {topic.topic}
                      </p>
                      <p className="text-[12px] text-[#8E8E8E] mt-0.5">
                        {score}% practice mastery · {answered} answered
                      </p>
                    </div>
                    <Link
                      href={`/practice?topic=${encodeURIComponent(topic.topic)}`}
                      className="px-3 py-1.5 rounded-[10px] bg-white hover:bg-[#181818] hover:text-white text-[#181818] text-[12px] font-semibold transition-colors shrink-0"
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
              <p className="text-[13px] text-[#8E8E8E] rounded-[14px] bg-[#F5F5F5] p-4">
                No practice mastery recorded yet. Start a topic set to identify your weak areas.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 4. MODEL TESTS & PAST YEAR PAPERS */}
      <div className="rounded-[20px] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] flex items-center justify-center text-[#181818]">
              <Award className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#181818]">
                Model Tests &amp; Past Year Papers
              </h3>
              <p className="text-[12px] text-[#8E8E8E]">
                Timed model tests with negative-mark scoring
              </p>
            </div>
          </div>
          <Link
            href="/exams"
            className="text-[13px] font-semibold text-[#007AFF] hover:underline shrink-0"
          >
            All Tests →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {MOCK_EXAMS.map((exam) => (
            <div
              key={exam.id}
              className="rounded-[16px] bg-[#F5F5F5] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-[#181818] text-[11px] font-mono uppercase">
                  {exam.category}
                </span>
                <h4 className="text-[16px] font-semibold text-[#181818] leading-snug">
                  {exam.title}
                </h4>
                <p className="text-[13px] text-[#8E8E8E]">
                  {exam.durationMinutes} mins • {exam.questionCount} Questions
                </p>
              </div>
              <Link
                href={`/exams/${exam.id}`}
                className="inline-flex items-center justify-center h-[40px] w-full rounded-[12px] bg-white hover:bg-[#181818] hover:text-white text-[#181818] text-[13px] font-semibold transition-colors"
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

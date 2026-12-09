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
  getStoredMastery,
  getStoredProfile,
  getStoredMistakes,
  getPriorityStudyQueue,
  isDemoStudent,
  PriorityQueueItem,
} from '@/lib/store';
import { getAuthenticatedUser } from '@/lib/auth';
import { StudentProfile } from '@/lib/types';
import { MOCK_EXAMS, TOPICS } from '@/lib/mock-data';
import { PracticeEngineHome } from '@/components/practice/PracticeEngineHome';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function DashboardPage() {
  const isHydrated = useHasHydrated();
  const [profile] = React.useState<StudentProfile>(getStoredProfile);
  const [user] = React.useState(getAuthenticatedUser);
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
  const firstName = (user?.name || profile.name || 'Student').split(' ')[0];

  const weakTopics = Object.entries(mastery)
    .map(([topicId, score]) => ({
      topic: TOPICS.find((item) => item.id === topicId),
      score,
    }))
    .filter((item): item is { topic: (typeof TOPICS)[number]; score: number } => !!item.topic)
    .sort((left, right) => left.score - right.score)
    .slice(0, 3);

  if (!isHydrated) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Loading your learning dashboard...
      </div>
    );
  }

  const toggleWhy = (itemId: string) => {
    setExpandedWhy((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const pillars = readiness
    ? [
        {
          label: 'Knowledge',
          value: readiness.knowledgeDepth || readiness.knowledgeCoverage,
          sub: `${readiness.syllabusCoverage ?? 0}% Syllabus`,
        },
        {
          label: 'Retention',
          value: readiness.memoryRetention,
          sub: 'Memory Stability',
        },
        {
          label: 'Speed',
          value: readiness.speedPacing,
          sub: 'Timed Pace',
        },
        {
          label: 'Accuracy',
          value: readiness.accuracyRate,
          sub: 'Hit Rate',
        },
        {
          label: 'Risk Control',
          value: readiness.riskControl,
          sub: 'Neg. Filter',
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
            <span className="text-[#8E8E8E]">{firstName}</span>
          </h1>
          {demoAccount ? (
            <p className="text-[13px] text-[#8E8E8E]">
              Demo mode active — readiness metrics &amp; suggestions include sample study data.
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
      <PracticeEngineHome mastery={mastery} mistakesCount={unresolvedMistakesCount} />

      {/* 1. HERO BENTO ROW: Dark Target Goal Card + Lime Readiness Score Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Dark #181818 Target Goal & 5-Pillar Readiness */}
        <div className="xl:col-span-8 rounded-[20px] bg-[#181818] text-white p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[12px] font-semibold">
                Target Exam Goal
              </span>
              {goal && (
                <span className="inline-flex items-center gap-1.5 text-[13px] text-[#8E8E8E] font-medium">
                  <Calendar className="h-3.5 w-3.5 text-[#BBF451]" />
                  {examDate && !Number.isNaN(examDate.getTime())
                    ? `Target: ${examDate.toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}`
                    : 'Target date unavailable'}
                </span>
              )}
            </div>

            <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-snug text-white">
              {goal?.targetExam || profile.targetExam}
            </h2>

            {goal?.dreamInstitution ? (
              <p className="text-[14px] text-white/75 flex items-center gap-1.5">
                <Compass className="h-4 w-4 text-[#BBF451] shrink-0" />
                <span>
                  Aiming for <strong className="text-white font-semibold">{goal.dreamInstitution}</strong>
                </span>
              </p>
            ) : (
              <p className="text-[14px] text-[#8E8E8E]">
                Choose a target exam in your profile to personalize your study plan.
              </p>
            )}
          </div>

          {/* 5-Pillar Readiness Tiles */}
          {pillars.length > 0 && (
            <div className="space-y-2.5">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8E8E8E] block">
                5-Pillar Exam Readiness Profile
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {pillars.map((pillar, idx) => (
                  <div
                    key={pillar.label}
                    className={`rounded-[14px] bg-white/[0.07] p-3 ${
                      idx === pillars.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                    }`}
                  >
                    <span className="text-[11px] font-medium text-[#8E8E8E] block">
                      {pillar.label}
                    </span>
                    <p className="text-[20px] font-semibold text-white mt-0.5 tracking-tight">
                      {pillar.value}%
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
              {demoAccount ? 'Sample Readiness' : 'Overall Readiness'}
            </span>
            <span className="font-mono text-[12px] text-[#181818]/70">INDEX</span>
          </div>

          {readiness ? (
            <div className="space-y-3">
              <div className="text-[56px] sm:text-[64px] font-semibold tracking-[-0.03em] leading-none text-[#181818]">
                {readiness.overallReadiness}%
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#181818]/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#181818] transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, readiness.overallReadiness))}%` }}
                />
              </div>
              <p className="text-[13px] text-[#181818]/75 leading-snug">
                Composite estimate across mastery, memory stability, speed, and negative-mark risk.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-[28px] font-semibold text-[#181818]">Not measured</div>
              <p className="text-[13px] text-[#181818]/75">
                Complete practice sets to build your readiness history.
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
              {profile.streakDays} Days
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
              {profile.xp.toLocaleString()} XP
            </p>
            <p className="text-[13px] text-[#8E8E8E]">Total Earned Points</p>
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
                  {demoAccount ? 'Sample Priority Suggestions' : 'Recommended Next Steps'}
                </h3>
                <p className="text-[12px] text-[#8E8E8E]">
                  {demoAccount ? 'Adaptive engine queue examples' : 'Ordered by mistake urgency & decay'}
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
              weakTopics.map(({ topic, score }) => (
                <div
                  key={topic.id}
                  className="rounded-[14px] bg-[#F5F5F5] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-semibold text-[#181818] leading-snug">
                        {topic.title}
                      </p>
                      <p className="text-[12px] text-[#8E8E8E] mt-0.5">
                        {score}% practice mastery
                      </p>
                    </div>
                    <Link
                      href={`/practice?topic=${topic.id}`}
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
                Timed simulations calibrated with real negative marking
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

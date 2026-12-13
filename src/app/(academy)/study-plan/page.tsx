'use client';

import * as React from 'react';
import Link from 'next/link';
import { Calendar, Target, Clock, ArrowRight, BookOpen } from 'lucide-react';
import { getAuthenticatedUser } from '@/lib/auth';
import { getExamConfig } from '@/lib/exam-catalog';
import { LEARN_TOPICS } from '@/lib/learn-groups';
import { useStudentStats, getWeakestTopics } from '@/lib/student-stats';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function StudyPlanPage() {
  const isHydrated = useHasHydrated();
  const [user] = React.useState(getAuthenticatedUser);
  // Focus topics and practiced counts come from real submitted attempts.
  const { stats } = useStudentStats();

  const primaryExam = React.useMemo(() => {
    if (user?.primaryExamGoalId) {
      return getExamConfig(user.primaryExamGoalId);
    }
    return null;
  }, [user]);

  const formattedTargetDate = user?.targetExamDate || null;
  const dailyMinutes = user?.dailyStudyMinutes;
  // Topics with at least one answered question in a submitted attempt.
  const practicedTopicCount = Object.keys(stats.perTopic).length;
  // Focus list = real weakest topics first (lowest accuracy, at least
  // 3 answers — the same getWeakestTopics definition the dashboard
  // Focus Areas use, so the two pages can never disagree), then topics
  // with fewer than 3 answers, labelled as too thin to rank, then
  // unpracticed topics — never a made-up mastery score.
  const focusTopics = (() => {
    const weakest = getWeakestTopics(stats, 5).map((item) => ({
      ...item.topic,
      score: item.score as number | undefined,
      answered: item.answered,
    }));
    const thin = LEARN_TOPICS.filter((topic) => {
      const answered = stats.perTopic[topic.topic]?.answered ?? 0;
      return answered > 0 && answered < 3;
    }).map((topic) => ({
      ...topic,
      score: undefined as number | undefined,
      answered: stats.perTopic[topic.topic]?.answered ?? 0,
    }));
    const unpracticed = LEARN_TOPICS.filter((topic) => !(stats.perTopic[topic.topic]?.answered ?? 0))
      .map((topic) => ({ ...topic, score: undefined as number | undefined, answered: 0 }));
    return [...weakest, ...thin, ...unpracticed].slice(0, 5);
  })();
  const daysUntilExam = user?.targetExamDate
    ? Math.max(0, Math.ceil((new Date(`${user.targetExamDate}T00:00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) / 86_400_000))
    : null;

  if (!isHydrated) {
    return (
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] app-state-loading">
        Loading your study plan...
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:bg-[#0B3D2E] max-md:rounded-[28px] max-md:p-5 max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:gap-5">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold max-md:font-extrabold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818] max-md:text-white">Your </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">Study Plan</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/75">
            {primaryExam ? (
              <>
                Focused on <strong className="text-[#181818] max-md:text-[#B8E62E]">{primaryExam.shortName}</strong> and your recorded practice.
              </>
            ) : (
              'Choose a target exam in your profile to personalize your study plan.'
            )}
          </p>
        </div>

        <Link
          href={focusTopics[0] ? `/learn/${focusTopics[0].slug}` : '/learn'}
          className="inline-flex items-center justify-center gap-2 h-12 sm:h-[44px] px-5 rounded-[14px] bg-[#007AFF] max-md:bg-[#B8E62E] hover:bg-[#0061D6] max-md:hover:bg-[#B8E62E] text-white max-md:text-[#0B3D2E] max-md:rounded-[16px] max-md:h-[52px] text-[15px] sm:text-[14px] font-semibold max-md:font-bold transition-colors w-full sm:w-fit"
        >
          <span>Start Suggested Topic</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* 3-Column Summary Bento */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-[20px] bg-[#181818] max-md:bg-[#0B3D2E] text-white p-5 sm:p-6 flex items-center gap-4 max-md:rounded-[24px] max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)]">
          <div className="h-12 w-12 rounded-[14px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center shrink-0">
            <Target className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="font-mono text-[12px] sm:text-[11px] uppercase text-[#8E8E8E] max-md:text-white/65 block">
              Target Exam
            </span>
            <p className="text-[18px] font-semibold max-md:font-bold leading-snug text-white break-words sm:truncate">
              {primaryExam?.shortName || 'Not set'}
            </p>
            <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-white/65 break-words sm:truncate">
              {primaryExam?.organization || 'Set a goal in profile'}
            </p>
          </div>
        </div>

        <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#007AFF] max-md:text-[#0B7A55] flex items-center justify-center shrink-0">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <span className="font-mono text-[12px] sm:text-[11px] uppercase text-[#8E8E8E] max-md:text-[#5C6B63] block">
              Exam Date
            </span>
            <p className="text-[18px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
              {formattedTargetDate || 'Not set'}
            </p>
            <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
              {user?.targetExamDate
                ? `Saved during onboarding · ${daysUntilExam} ${daysUntilExam === 1 ? 'day' : 'days'} left`
                : 'Add during onboarding — no date is shown until you set one'}
            </p>
          </div>
        </div>

        <div className="rounded-[20px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#0B3D2E] p-5 sm:p-6 flex items-center gap-4 max-md:rounded-[24px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <div className="h-12 w-12 rounded-[14px] bg-[#181818] max-md:bg-[#0B3D2E] text-[#BBF451] max-md:text-[#B8E62E] flex items-center justify-center shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="font-mono text-[12px] sm:text-[11px] uppercase text-[#181818]/70 block">
              Topics Practiced
            </span>
            <p className="text-[22px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B] leading-tight">
              {practicedTopicCount} / {LEARN_TOPICS.length}
            </p>
            <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#181818]/75">With recorded practice</p>
          </div>
        </div>
      </div>

      {/* Daily Routine Commitment */}
      <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="h-8 w-8 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-[#007AFF] max-md:text-[#0B7A55]">
              <Calendar className="h-4 w-4" />
            </span>
            <h2 className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
              Daily Study Commitment
            </h2>
            {daysUntilExam === null && (
              <span className="basis-full sm:basis-auto text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">No exam date set, so this plan has no end date yet.</span>
            )}
          </div>
          <span className="px-3 py-1.5 sm:py-1 rounded-full bg-[#F5F5F5] max-md:bg-[#EFF7E4] text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#0B7A55] shrink-0">
            {dailyMinutes ? `${dailyMinutes} mins / day` : 'Flexible pace'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
                {dailyMinutes ? `${Math.max(1, Math.floor(dailyMinutes / 3))}m · ` : ''}Lesson
              </span>
              <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-white text-[12px] sm:text-[11px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
                Syllabus
              </span>
            </div>
            <p className="text-[14px] sm:text-[13px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
              Study one atomic topic lesson, then use its mini-check to confirm understanding.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
                {dailyMinutes ? `${Math.max(1, Math.floor(dailyMinutes / 3))}m · ` : ''}Practice
              </span>
              <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-[#007AFF] max-md:bg-[#0B3D2E] text-[12px] sm:text-[11px] font-semibold max-md:font-bold text-white">
                Transfer
              </span>
            </div>
            <p className="text-[14px] sm:text-[13px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
              Complete a focused question set and read distractor diagnostics for missed answers.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
                {dailyMinutes ? `${Math.max(1, dailyMinutes - 2 * Math.floor(dailyMinutes / 3))}m · ` : ''}Review
              </span>
              <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[12px] sm:text-[11px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
                Retention
              </span>
            </div>
            <p className="text-[14px] sm:text-[13px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
              Revisit saved vocabulary flashcards or clear items in your mistake recovery list.
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Topics Roadmap */}
      <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
        <h2 className="text-[19px] sm:text-[18px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">Suggested Topics</h2>

        <div className="space-y-3">
          {focusTopics.map((topic, index) => {
            const score = topic.score;
            return (
              <div
                key={topic.slug}
                className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#EFEFEF] transition-colors"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[13px] sm:text-[12px] text-[#8E8E8E] max-md:text-[#0B7A55] max-md:bg-[#EFF7E4] max-md:rounded-[12px] max-md:px-2.5 max-md:py-1.5 max-md:font-bold">0{index + 1}</span>
                    <span className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                      {score === undefined
                        ? topic.answered > 0
                          ? `${topic.answered} answered — too few to rank`
                          : 'Not practiced yet'
                        : `${score}% mastery · ${topic.answered} answered`}
                    </span>
                  </div>
                  <h3 className="text-[17px] sm:text-[16px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B]">{topic.topic}</h3>
                  <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">{topic.description}</p>
                </div>

                <Link
                  href={`/learn/${topic.slug}`}
                  className="inline-flex items-center justify-center gap-1.5 h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] hover:bg-[#007AFF] max-md:hover:bg-[#0B7A55] max-md:h-12 max-md:rounded-[14px] text-white text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors shrink-0 self-stretch sm:self-center"
                >
                  <span>Open Lesson</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

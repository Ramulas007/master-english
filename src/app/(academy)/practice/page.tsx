'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Dumbbell, RotateCcw, ArrowRight, Check } from 'lucide-react';
import { LEARN_TOPICS, LEARN_TOTAL_QUESTIONS } from '@/lib/learn-groups';
import { cn } from '@/lib/utils';

const SET_SIZES = [10, 20, 25, 50] as const;

function PracticeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get('topic') || 'all';
  const initialTopicValid =
    initialTopic === 'all' || LEARN_TOPICS.some((topic) => topic.topic === initialTopic);

  const [selectedTopic, setSelectedTopic] = React.useState<string>(
    initialTopicValid ? initialTopic : 'all',
  );
  const [questionCount, setQuestionCount] = React.useState<number>(10);
  const [topicQuery, setTopicQuery] = React.useState('');

  const visibleTopics = LEARN_TOPICS.filter((topic) =>
    topic.topic.toLowerCase().includes(topicQuery.trim().toLowerCase()),
  );
  const selectedCount =
    selectedTopic === 'all'
      ? LEARN_TOTAL_QUESTIONS
      : LEARN_TOPICS.find((topic) => topic.topic === selectedTopic)?.count ?? 0;

  function handleStartPractice() {
    // Practice runs on the real exam engine in Learn mode (answers
    // checked server-side, reviewed after submit), so a practice set is a
    // Learn-mode attempt, not a separate mock flow.
    const params = new URLSearchParams({
      topic: selectedTopic,
      count: String(questionCount),
      autostart: '1',
    });
    router.push(`/exams/mcq/create?${params.toString()}`);
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:bg-[#0B3D2E] max-md:rounded-[28px] max-md:p-5 max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:gap-5">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold max-md:font-extrabold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818] max-md:text-white">Practice </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">Lab</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/75">
            Focused sets from the real {LEARN_TOTAL_QUESTIONS.toLocaleString()}-question bank.
            Answer first, then review every question after you submit.
          </p>
        </div>

        <Link
          href="/practice/mistakes"
          className="inline-flex items-center justify-center gap-2 h-12 sm:h-[42px] px-5 rounded-[14px] bg-[#181818] max-md:bg-[#B8E62E] hover:bg-[#2A2A2A] max-md:hover:bg-[#B8E62E] text-white max-md:text-[#0B3D2E] max-md:rounded-[16px] max-md:h-[52px] text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors w-full sm:w-fit"
        >
          <RotateCcw className="h-4 w-4 text-[#BBF451] max-md:text-[#0B3D2E]" />
          <span>Practice My Mistakes</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Topic Picker — all 59 real topics with real counts */}
        <div className="xl:col-span-8 rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[12px] sm:text-[11px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#0B7A55]">
                Step 01
              </span>
              <h2 className="text-[19px] sm:text-[18px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">Select Topic</h2>
            </div>
          </div>

          <input
            type="search"
            value={topicQuery}
            onChange={(event) => setTopicQuery(event.target.value)}
            placeholder="Search 59 topics"
            aria-label="Search topics"
            className="w-full h-12 sm:h-auto rounded-[12px] border border-[#E0E0E0] max-md:border-[#E7EFE9] px-3.5 sm:px-3 py-2 text-[15px] sm:text-[14px] max-md:h-[54px] max-md:rounded-full max-md:bg-[#F7F5EF] max-md:px-5 max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63] max-md:outline-none max-md:focus:ring-2 max-md:focus:ring-[#0B7A55]/25"
          />

          <div role="group" aria-label="Select a practice topic" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={selectedTopic === 'all'}
              onClick={() => setSelectedTopic('all')}
              className={cn(
                'p-4 rounded-[14px] text-left transition-colors cursor-pointer select-none flex items-center justify-between gap-2 max-md:rounded-[20px] max-md:border-2 max-md:border-[#E7EFE9] max-md:p-[18px] max-md:gap-3 max-md:shadow-[0_6px_18px_rgba(11,61,46,0.05)]',
                selectedTopic === 'all'
                  ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-white max-md:border-[#0B3D2E]'
                  : 'bg-[#F5F5F5] max-md:bg-white hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4] text-[#181818] max-md:text-[#14201B]',
              )}
            >
              <span aria-hidden="true" className="hidden max-md:flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#EFF7E4] text-[13px] font-extrabold text-[#0B7A55]">All</span>
              <div className="max-md:flex-1">
                <div className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold">All Topics (Mixed)</div>
                <div className={cn('text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal', selectedTopic === 'all' ? 'text-white/70' : 'text-[#8E8E8E] max-md:text-[#5C6B63]')}>
                  {LEARN_TOTAL_QUESTIONS.toLocaleString()} questions · Competitive exam mix
                </div>
              </div>
              {selectedTopic === 'all' && (
                <span className="h-6 w-6 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center shrink-0">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
              )}
            </button>

            {visibleTopics.map((topic) => {
              const active = selectedTopic === topic.topic;
              return (
                <button
                  type="button"
                  aria-pressed={active}
                  key={topic.slug}
                  onClick={() => setSelectedTopic(topic.topic)}
                  className={cn(
                    'p-4 rounded-[14px] text-left transition-colors cursor-pointer select-none flex items-center justify-between gap-2 max-md:rounded-[20px] max-md:border-2 max-md:border-[#E7EFE9] max-md:p-[18px] max-md:gap-3 max-md:shadow-[0_6px_18px_rgba(11,61,46,0.05)]',
                    active
                      ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-white max-md:border-[#0B3D2E]'
                      : 'bg-[#F5F5F5] max-md:bg-white hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4] text-[#181818] max-md:text-[#14201B]',
                  )}
                >
                  <span aria-hidden="true" className="hidden max-md:flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] bg-[#EFF7E4] text-[15px] font-extrabold text-[#0B7A55]">{topic.topic.slice(0, 2)}</span>
                  <div className="min-w-0 max-md:flex-1">
                    <div className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold leading-snug break-words sm:truncate">{topic.topic}</div>
                    <div className={cn('text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal break-words sm:truncate', active ? 'text-white/70' : 'text-[#8E8E8E] max-md:text-[#5C6B63]')}>
                      {topic.bengaliTitle}
                    </div>
                  </div>
                  {active && (
                    <span className="h-6 w-6 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center shrink-0">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {visibleTopics.length === 0 && (
            <p className="app-state-empty text-[14px] sm:text-[13px] text-[#8E8E8E] max-md:text-[#5C6B63]">No topics match that search.</p>
          )}
        </div>

        {/* Right: Set Size & Launch Card */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-5">
            <div className="space-y-2.5">
              <span className="font-mono text-[12px] sm:text-[11px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#0B7A55] block">
                Step 02 · Set Size
              </span>
              <div role="group" aria-label="Select question count" className="grid grid-cols-4 gap-2">
                {SET_SIZES.map((num) => (
                  <button
                    type="button"
                    aria-pressed={questionCount === num}
                    key={num}
                    onClick={() => setQuestionCount(num)}
                    className={cn(
                      'inline-flex min-h-11 sm:min-h-0 items-center justify-center py-2.5 rounded-[12px] text-center text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors cursor-pointer select-none max-md:min-h-[52px] max-md:rounded-full max-md:border-2 max-md:border-[#E7EFE9]',
                      questionCount === num
                        ? 'bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#0B3D2E] max-md:border-[#0B7A55]'
                        : 'bg-[#F5F5F5] max-md:bg-white hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4] text-[#181818] max-md:text-[#14201B]',
                    )}
                  >
                    {num} Qs
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[14px] sm:text-[13px] leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63]">
              Questions come straight from the bank — difficulty levels
              aren&apos;t tagged yet, so every set is a mixed set. Answers are
              checked on the server and your mistakes are saved for re-testing.
            </p>

            <button
              type="button"
              onClick={handleStartPractice}
              className="w-full h-[52px] rounded-[16px] bg-[#007AFF] max-md:bg-[#0B3D2E] hover:bg-[#0061D6] max-md:hover:bg-[#0B7A55] text-white text-[16px] sm:text-[15px] font-semibold max-md:font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer max-md:h-[56px] max-md:rounded-[19px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)]"
            >
              <Dumbbell className="h-4 w-4" />
              <span>Start Session ({Math.min(questionCount, selectedCount)} Qs)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PracticePage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-[1160px] mx-auto p-5 sm:p-10 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] app-state-loading">
          Loading practice lab...
        </div>
      }
    >
      <PracticeContent />
    </React.Suspense>
  );
}

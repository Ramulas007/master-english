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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Practice </span>
            <span className="text-[#8E8E8E]">Lab</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Focused sets from the real {LEARN_TOTAL_QUESTIONS.toLocaleString()}-question bank.
            Answer first, then review every question after you submit.
          </p>
        </div>

        <Link
          href="/practice/mistakes"
          className="inline-flex items-center gap-2 h-[42px] px-5 rounded-[14px] bg-[#181818] hover:bg-[#2A2A2A] text-white text-[13px] font-semibold transition-colors w-fit"
        >
          <RotateCcw className="h-4 w-4 text-[#BBF451]" />
          <span>Practice My Mistakes</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Topic Picker — all 59 real topics with real counts */}
        <div className="xl:col-span-8 rounded-[20px] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E]">
                Step 01
              </span>
              <h2 className="text-[18px] font-semibold text-[#181818]">Select Topic</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#F5F5F5] text-[12px] font-medium text-[#181818]" aria-live="polite">
              {selectedCount.toLocaleString()} questions in this set&apos;s pool
            </span>
          </div>

          <input
            type="search"
            value={topicQuery}
            onChange={(event) => setTopicQuery(event.target.value)}
            placeholder="Search 59 topics"
            aria-label="Search topics"
            className="w-full rounded-[12px] border border-[#E0E0E0] px-3 py-2 text-[14px]"
          />

          <div role="group" aria-label="Select a practice topic" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={selectedTopic === 'all'}
              onClick={() => setSelectedTopic('all')}
              className={cn(
                'p-4 rounded-[14px] text-left transition-colors cursor-pointer select-none flex items-center justify-between gap-2',
                selectedTopic === 'all'
                  ? 'bg-[#181818] text-white'
                  : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]',
              )}
            >
              <div>
                <div className="text-[14px] font-semibold">All Topics (Mixed)</div>
                <div className={cn('text-[12px]', selectedTopic === 'all' ? 'text-white/70' : 'text-[#8E8E8E]')}>
                  {LEARN_TOTAL_QUESTIONS.toLocaleString()} questions · Competitive exam mix
                </div>
              </div>
              {selectedTopic === 'all' && (
                <span className="h-6 w-6 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0">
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
                    'p-4 rounded-[14px] text-left transition-colors cursor-pointer select-none flex items-center justify-between gap-2',
                    active
                      ? 'bg-[#181818] text-white'
                      : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]',
                  )}
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold truncate">{topic.topic}</div>
                    <div className={cn('text-[12px] truncate', active ? 'text-white/70' : 'text-[#8E8E8E]')}>
                      {topic.bengaliTitle} · {topic.count.toLocaleString()} questions
                    </div>
                  </div>
                  {active && (
                    <span className="h-6 w-6 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {visibleTopics.length === 0 && (
            <p className="text-[13px] text-[#8E8E8E]">No topics match that search.</p>
          )}
        </div>

        {/* Right: Set Size & Launch Card */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-[20px] bg-white p-6 space-y-5">
            <div className="space-y-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] block">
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
                      'py-2.5 rounded-[12px] text-center text-[13px] font-semibold transition-colors cursor-pointer select-none',
                      questionCount === num
                        ? 'bg-[#BBF451] text-[#181818]'
                        : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]',
                    )}
                  >
                    {num} Qs
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[#8E8E8E]">
              Questions come straight from the bank — difficulty levels
              aren&apos;t tagged yet, so every set is a mixed set. Answers are
              checked on the server and your mistakes are saved for re-testing.
            </p>

            <button
              type="button"
              onClick={handleStartPractice}
              className="w-full h-[52px] rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
        <div className="max-w-[1160px] mx-auto p-10 text-center text-[14px] text-[#8E8E8E]">
          Loading practice lab...
        </div>
      }
    >
      <PracticeContent />
    </React.Suspense>
  );
}

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { DIAGNOSTIC_TOPICS, DIAGNOSTIC_COUNT, DIAGNOSTIC_MINUTES, DAILY_CHALLENGE_COUNT } from '@/lib/practice-engine';

interface TopicSummary {
  topic: string;
  count: number;
}

const QUESTION_COUNTS: Array<number | 'all'> = [10, 20, 25, 50, 100, 'all'];
const DURATIONS: Array<number | null> = [10, 20, 25, 30, 35, 60, null];

/** Presets from the Practice Engine: diagnostic (10 Q / 10 min) and the daily challenge (10 mixed Q). */
const PRESETS: Record<string, { topics: string[]; count: number; durationMinutes: number; label: string }> = {
  diagnostic: {
    topics: DIAGNOSTIC_TOPICS,
    count: DIAGNOSTIC_COUNT,
    durationMinutes: DIAGNOSTIC_MINUTES,
    label: '10-minute diagnostic',
  },
  challenge: {
    topics: DIAGNOSTIC_TOPICS,
    count: DAILY_CHALLENGE_COUNT,
    durationMinutes: DIAGNOSTIC_MINUTES,
    label: "Today's 10-question challenge",
  },
};

export function McqExamBuilder({
  topics,
  initialTopic,
  preset,
  initialCount,
  autoStart,
}: {
  topics: TopicSummary[];
  initialTopic?: string;
  preset?: string;
  initialCount?: number | 'all';
  autoStart?: boolean;
}) {
  const router = useRouter();
  const presetConfig = preset ? PRESETS[preset] : undefined;
  const [selectedTopics, setSelectedTopics] = React.useState<string[]>(() => {
    if (presetConfig) return presetConfig.topics.filter((topic) => topics.some((item) => item.topic === topic));
    // topic=all (from the Practice Lab) means every topic in the bank.
    if (initialTopic === 'all') return topics.map((item) => item.topic);
    return initialTopic && topics.some((item) => item.topic === initialTopic) ? [initialTopic] : [];
  });
  const [topicQuery, setTopicQuery] = React.useState('');
  const [count, setCount] = React.useState<number | 'all'>(presetConfig?.count ?? initialCount ?? 20);
  const [durationMinutes, setDurationMinutes] = React.useState<number | null>(presetConfig?.durationMinutes ?? 30);
  const [questionOrder, setQuestionOrder] = React.useState<'shuffled' | 'topic'>('shuffled');
  const [shuffleOptions, setShuffleOptions] = React.useState(true);
  // Links from Learn (quick check / topic practice) auto-start in Learn
  // mode. The builder on its own still defaults to Exam mode.
  const [mode, setMode] = React.useState<'exam' | 'learn'>(autoStart ? 'learn' : 'exam');
  const [error, setError] = React.useState('');
  const [isStarting, setIsStarting] = React.useState(false);
  const autoStartAttempted = React.useRef(false);

  const availableCount = topics
    .filter((item) => selectedTopics.includes(item.topic))
    .reduce((sum, item) => sum + item.count, 0);
  const visibleTopics = topics.filter((item) =>
    item.topic.toLowerCase().includes(topicQuery.trim().toLowerCase()),
  );
  const selectedTopicDetails = topics.filter((item) => selectedTopics.includes(item.topic));
  const effectiveCount = count === 'all' ? availableCount : Math.min(count, availableCount);

  function toggleTopic(topic: string) {
    setSelectedTopics((current) =>
      current.includes(topic) ? current.filter((value) => value !== topic) : [...current, topic],
    );
  }

  function selectVisibleTopics() {
    setSelectedTopics((current) => Array.from(new Set([
      ...current,
      ...visibleTopics.map((item) => item.topic),
    ])));
  }

  async function startExam(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setError('');
    if (selectedTopics.length === 0) {
      setError('Choose at least one topic.');
      return;
    }

    setIsStarting(true);
    try {
      const response = await fetch('/api/exams/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topics: selectedTopics,
          count,
          durationMinutes,
          questionOrder,
          shuffleOptions,
          mode,
          negativeMarking: 0,
          label: preset ?? (mode === 'learn' ? 'learn' : 'mock'),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to start the exam.');
      router.push(`/exams/mcq/attempt/${payload.attemptId}`);
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Unable to start the exam.');
      setIsStarting(false);
    }
  }

  // Auto-start links (from Learn) go straight to the first question.
  // If starting fails, fall through to the builder with the error shown,
  // so the student can still start manually instead of being stuck.
  React.useEffect(() => {
    if (autoStart && !autoStartAttempted.current && selectedTopics.length > 0) {
      autoStartAttempted.current = true;
      void startExam();
    }
    // Run once on mount for an auto-start link; manual changes afterwards
    // use the form's own Start exam button.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (autoStart && isStarting && !error) {
    return (
      <div role="status" className="app-state-loading max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-center space-y-3">
        <p className="text-lg font-bold text-foreground max-md:text-[#14201B] max-md:font-extrabold">Starting your {count === 'all' ? '' : `${count}-question `}check…</p>
        <p className="text-[15px] sm:text-sm leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">
          Picking questions from{' '}
          {selectedTopics.length > 3
            ? `${selectedTopics.length} topics`
            : selectedTopics.join(', ')}
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={startExam} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 sm:py-8 space-y-5 sm:space-y-7">
      <header className="max-md:-mx-4 max-md:-mt-6 max-md:rounded-b-[32px] max-md:bg-[#0B3D2E] max-md:px-[22px] max-md:pt-6 max-md:pb-7 max-md:shadow-[0_12px_28px_rgba(11,61,46,0.22)]">
        <p className="text-sm font-semibold text-primary max-md:text-[#B8E62E] max-md:font-bold max-md:uppercase max-md:tracking-[0.08em] max-md:text-[12px]">Exam setup</p>
        <h1 className="text-[28px] sm:text-3xl font-extrabold leading-tight tracking-tight mt-1 max-md:text-white">Create an MCQ exam</h1>
        <p className="text-[15px] sm:text-sm leading-relaxed text-muted-foreground mt-2 max-md:text-white/75">
          Select topics and settings. The exam shows 30 questions per page, with a Submit button below each page.
        </p>
        {presetConfig && (
          <p className="mt-2 inline-block rounded-full bg-[#BBF451] px-3.5 sm:px-3 py-1.5 sm:py-1 text-[13px] sm:text-xs font-bold leading-relaxed text-[#181818] max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]">
            {presetConfig.label} — {presetConfig.count} questions · {presetConfig.durationMinutes} minutes
          </p>
        )}
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <h2 className="font-bold mb-2">Mode</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={`flex min-h-[64px] sm:min-h-0 cursor-pointer items-start gap-3 rounded-xl border p-4 max-md:rounded-[20px] max-md:border-2 ${mode === 'exam' ? 'border-primary bg-primary/5 max-md:border-[#0B7A55] max-md:bg-[#F2FAE9]' : 'border-border max-md:border-[#E7EFE9] max-md:bg-white'}`}>
            <input type="radio" name="exam-mode" checked={mode === 'exam'} onChange={() => setMode('exam')} className="mt-0.5 sm:mt-1 h-5 w-5 sm:h-auto sm:w-auto shrink-0 accent-primary max-md:accent-[#0B7A55]" />
            <span>
              <span className="block text-[15px] sm:text-sm font-bold">Exam mode</span>
              <span className="block text-[13px] sm:text-xs leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">No answers until you submit. Timed, like the real exam.</span>
            </span>
          </label>
          <label className={`flex min-h-[64px] sm:min-h-0 cursor-pointer items-start gap-3 rounded-xl border p-4 max-md:rounded-[20px] max-md:border-2 ${mode === 'learn' ? 'border-primary bg-primary/5 max-md:border-[#0B7A55] max-md:bg-[#F2FAE9]' : 'border-border max-md:border-[#E7EFE9] max-md:bg-white'}`}>
            <input type="radio" name="exam-mode" checked={mode === 'learn'} onChange={() => setMode('learn')} className="mt-0.5 sm:mt-1 h-5 w-5 sm:h-auto sm:w-auto shrink-0 accent-primary max-md:accent-[#0B7A55]" />
            <span>
              <span className="block text-[15px] sm:text-sm font-bold">Learn mode</span>
              <span className="block text-[13px] sm:text-xs leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">Untimed. Review every question after you submit.</span>
            </span>
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-bold">Topics</h2>
        </div>
        <div className="mb-4 space-y-3">
          <label htmlFor="mcq-topic-search" className="sr-only">Search topics</label>
          <input
            id="mcq-topic-search"
            type="search"
            value={topicQuery}
            onChange={(event) => setTopicQuery(event.target.value)}
            placeholder="Search topics"
            className="h-[52px] sm:h-auto w-full rounded-lg border border-input bg-background px-4 sm:px-3 py-3 sm:py-2 text-base sm:text-sm max-md:rounded-full max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:px-5 max-md:text-[#14201B] max-md:placeholder:text-[#8A978E]"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={selectVisibleTopics}
              disabled={visibleTopics.length === 0}
              className="min-h-[44px] sm:min-h-0 rounded-lg border border-border px-4 sm:px-3 py-2.5 sm:py-2 text-[13px] sm:text-xs font-semibold disabled:opacity-50 max-md:rounded-full max-md:border-[#E1E8E0] max-md:bg-white max-md:text-[#14201B]"
            >
              Select visible ({visibleTopics.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedTopics([])}
              disabled={selectedTopics.length === 0}
              className="min-h-[44px] sm:min-h-0 rounded-lg border border-border px-4 sm:px-3 py-2.5 sm:py-2 text-[13px] sm:text-xs font-semibold disabled:opacity-50 max-md:rounded-full max-md:border-[#E1E8E0] max-md:bg-white max-md:text-[#14201B]"
            >
              Clear selection
            </button>
          </div>
          <div>
            <p className="mb-2 text-[13px] sm:text-xs font-semibold text-muted-foreground max-md:text-[#5C6B63]">
              Selected topics ({selectedTopicDetails.length})
            </p>
            {selectedTopicDetails.length > 0 ? (
              <div className="max-h-32 sm:max-h-24 overflow-y-auto rounded-lg border border-border p-2.5 sm:p-2 max-md:rounded-[20px] max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF]" aria-label="Selected topics">
                <div className="flex flex-wrap gap-2">
                  {selectedTopicDetails.map((item) => (
                    <button
                      key={item.topic}
                      type="button"
                      onClick={() => toggleTopic(item.topic)}
                      aria-label={`Remove ${item.topic}`}
                      className="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-full bg-secondary px-3.5 sm:px-3 py-2 sm:py-1 text-left text-[13px] sm:text-xs font-medium leading-snug max-md:bg-[#EFF7E4] max-md:text-[#0B3D2E] max-md:font-semibold"
                    >
                      {item.topic} ×
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="app-state-empty text-[13px] sm:text-xs text-muted-foreground max-md:text-[#5C6B63]">No topics selected.</p>
            )}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTopics.map((item) => (
            <label
              key={item.topic}
              className="flex min-h-[52px] sm:min-h-0 cursor-pointer items-center sm:items-start gap-3 rounded-xl border border-border p-3.5 sm:p-3 hover:bg-secondary/50 max-md:rounded-[20px] max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:p-4"
            >
              <input
                type="checkbox"
                checked={selectedTopics.includes(item.topic)}
                onChange={() => toggleTopic(item.topic)}
                className="mt-0 sm:mt-1 h-5 w-5 sm:h-auto sm:w-auto shrink-0 accent-primary max-md:accent-[#0B7A55]"
              />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-[15px] sm:text-sm font-semibold leading-snug">{item.topic}</span>
              </span>
            </label>
          ))}
          {visibleTopics.length === 0 && (
            <p className="app-state-empty text-[15px] sm:text-sm leading-relaxed text-muted-foreground max-md:text-[#5C6B63] sm:col-span-2 lg:col-span-3">
              No topics match “{topicQuery}”.
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-3 sm:gap-4 sm:grid-cols-2">
        <label className="rounded-2xl border border-border bg-card p-4 sm:p-5 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <span className="block text-[15px] sm:text-sm font-bold mb-2">Number of questions</span>
          <select
            value={count}
            onChange={(event) => setCount(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            className="h-[52px] sm:h-auto w-full rounded-lg border border-input bg-background px-4 sm:px-3 py-3 sm:py-2 text-base sm:text-sm max-md:rounded-2xl max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:text-[#14201B]"
          >
            {QUESTION_COUNTS.map((value) => (
              <option key={value} value={value}>
                {value === 'all' ? `All (${availableCount.toLocaleString()})` : value}
              </option>
            ))}
          </select>
          <span className="mt-2 block text-[13px] sm:text-xs leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">
            The requested count is capped at the questions available for the selected topics.
          </span>
          <span className="mt-2 block text-base sm:text-sm font-semibold text-primary max-md:text-[#0B7A55]" aria-live="polite">
            Effective test size: {effectiveCount.toLocaleString()} questions
          </span>
        </label>

        <label className="rounded-2xl border border-border bg-card p-4 sm:p-5 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <span className="block text-[15px] sm:text-sm font-bold mb-2">Time limit</span>
          <select
            value={durationMinutes ?? 'none'}
            onChange={(event) => setDurationMinutes(event.target.value === 'none' ? null : Number(event.target.value))}
            className="h-[52px] sm:h-auto w-full rounded-lg border border-input bg-background px-4 sm:px-3 py-3 sm:py-2 text-base sm:text-sm max-md:rounded-2xl max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:text-[#14201B]"
          >
            {DURATIONS.map((value) => (
              <option key={value ?? 'none'} value={value ?? 'none'}>
                {value === null ? 'No limit' : `${value} minutes${value === 30 ? ' (default)' : ''}`}
              </option>
            ))}
          </select>
        </label>

        <label className="rounded-2xl border border-border bg-card p-4 sm:p-5 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <span className="block text-[15px] sm:text-sm font-bold mb-2">Question order</span>
          <select
            value={questionOrder}
            onChange={(event) => setQuestionOrder(event.target.value as 'shuffled' | 'topic')}
            className="h-[52px] sm:h-auto w-full rounded-lg border border-input bg-background px-4 sm:px-3 py-3 sm:py-2 text-base sm:text-sm max-md:rounded-2xl max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:text-[#14201B]"
          >
            <option value="shuffled">Shuffled (default)</option>
            <option value="topic">Topic order</option>
          </select>
        </label>

        <label className="flex min-h-[64px] sm:min-h-0 cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5 max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <input
            type="checkbox"
            checked={shuffleOptions}
            onChange={(event) => setShuffleOptions(event.target.checked)}
            className="h-5 w-5 sm:h-4 sm:w-4 shrink-0 accent-primary max-md:accent-[#0B7A55]"
          />
          <span>
            <span className="block text-[15px] sm:text-sm font-bold">Shuffle options</span>
            <span className="block text-[13px] sm:text-xs leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">Keep option order randomized for each question.</span>
          </span>
        </label>
      </section>

      {error && <p role="alert" className="app-state-error text-[15px] sm:text-sm leading-relaxed font-semibold text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={isStarting || selectedTopics.length === 0}
        className="min-h-[56px] sm:min-h-0 w-full sm:w-auto scroll-mb-28 sm:scroll-mb-0 rounded-xl bg-primary px-6 py-4 sm:py-3 text-base sm:text-sm font-bold text-primary-foreground max-md:min-h-[60px] max-md:rounded-[20px] max-md:bg-[#0B3D2E] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.25)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isStarting ? 'Starting…' : 'Start exam'}
      </button>
    </form>
  );
}

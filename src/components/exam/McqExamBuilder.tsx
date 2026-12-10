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
  // mode with instant feedback, as the Learn page promises. The builder
  // on its own still defaults to Exam mode.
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-3">
        <p className="text-lg font-bold text-foreground">Starting your {count === 'all' ? '' : `${count}-question `}check…</p>
        <p className="text-sm text-muted-foreground">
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
    <form onSubmit={startExam} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
      <header>
        <p className="text-sm font-semibold text-primary">Exam setup</p>
        <h1 className="text-3xl font-extrabold tracking-tight mt-1">Create an MCQ exam</h1>
        <p className="text-sm text-muted-foreground mt-2">
          Select topics and settings. The exam shows 30 questions per page, with a Submit button below each page.
        </p>
        {presetConfig && (
          <p className="mt-2 inline-block rounded-full bg-[#BBF451] px-3 py-1 text-xs font-bold text-[#181818]">
            {presetConfig.label} — {presetConfig.count} questions · {presetConfig.durationMinutes} minutes
          </p>
        )}
      </header>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="font-bold mb-2">Mode</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${mode === 'exam' ? 'border-primary bg-primary/5' : 'border-border'}`}>
            <input type="radio" name="exam-mode" checked={mode === 'exam'} onChange={() => setMode('exam')} className="mt-1 accent-primary" />
            <span>
              <span className="block text-sm font-bold">Exam mode</span>
              <span className="block text-xs text-muted-foreground">No answers until you submit. Timed, like the real exam.</span>
            </span>
          </label>
          <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${mode === 'learn' ? 'border-primary bg-primary/5' : 'border-border'}`}>
            <input type="radio" name="exam-mode" checked={mode === 'learn'} onChange={() => setMode('learn')} className="mt-1 accent-primary" />
            <span>
              <span className="block text-sm font-bold">Learn mode</span>
              <span className="block text-xs text-muted-foreground">Instant feedback with the rule after each question.</span>
            </span>
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-bold">Topics</h2>
          <span className="text-xs text-muted-foreground">
            {availableCount.toLocaleString()} questions available
          </span>
        </div>
        <div className="mb-4 space-y-3">
          <label htmlFor="mcq-topic-search" className="sr-only">Search topics</label>
          <input
            id="mcq-topic-search"
            type="search"
            value={topicQuery}
            onChange={(event) => setTopicQuery(event.target.value)}
            placeholder="Search topics"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={selectVisibleTopics}
              disabled={visibleTopics.length === 0}
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold disabled:opacity-50"
            >
              Select visible ({visibleTopics.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedTopics([])}
              disabled={selectedTopics.length === 0}
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold disabled:opacity-50"
            >
              Clear selection
            </button>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-muted-foreground">
              Selected topics ({selectedTopicDetails.length})
            </p>
            {selectedTopicDetails.length > 0 ? (
              <div className="max-h-24 overflow-y-auto rounded-lg border border-border p-2" aria-label="Selected topics">
                <div className="flex flex-wrap gap-2">
                  {selectedTopicDetails.map((item) => (
                    <button
                      key={item.topic}
                      type="button"
                      onClick={() => toggleTopic(item.topic)}
                      aria-label={`Remove ${item.topic}`}
                      className="rounded-full bg-secondary px-3 py-1 text-xs font-medium"
                    >
                      {item.topic} ×
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No topics selected.</p>
            )}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTopics.map((item) => (
            <label
              key={item.topic}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 hover:bg-secondary/50"
            >
              <input
                type="checkbox"
                checked={selectedTopics.includes(item.topic)}
                onChange={() => toggleTopic(item.topic)}
                className="mt-1 accent-primary"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{item.topic}</span>
                <span className="block text-xs text-muted-foreground">
                  {item.count.toLocaleString()} questions
                </span>
              </span>
            </label>
          ))}
          {visibleTopics.length === 0 && (
            <p className="text-sm text-muted-foreground sm:col-span-2 lg:col-span-3">
              No topics match “{topicQuery}”.
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <label className="rounded-2xl border border-border bg-card p-5">
          <span className="block text-sm font-bold mb-2">Number of questions</span>
          <select
            value={count}
            onChange={(event) => setCount(event.target.value === 'all' ? 'all' : Number(event.target.value))}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            {QUESTION_COUNTS.map((value) => (
              <option key={value} value={value}>
                {value === 'all' ? `All (${availableCount.toLocaleString()})` : value}
              </option>
            ))}
          </select>
          <span className="mt-2 block text-xs text-muted-foreground">
            The requested count is capped at the questions available for the selected topics.
          </span>
          <span className="mt-2 block text-sm font-semibold text-primary" aria-live="polite">
            Effective test size: {effectiveCount.toLocaleString()} questions
          </span>
        </label>

        <label className="rounded-2xl border border-border bg-card p-5">
          <span className="block text-sm font-bold mb-2">Time limit</span>
          <select
            value={durationMinutes ?? 'none'}
            onChange={(event) => setDurationMinutes(event.target.value === 'none' ? null : Number(event.target.value))}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            {DURATIONS.map((value) => (
              <option key={value ?? 'none'} value={value ?? 'none'}>
                {value === null ? 'No limit' : `${value} minutes${value === 30 ? ' (default)' : ''}`}
              </option>
            ))}
          </select>
        </label>

        <label className="rounded-2xl border border-border bg-card p-5">
          <span className="block text-sm font-bold mb-2">Question order</span>
          <select
            value={questionOrder}
            onChange={(event) => setQuestionOrder(event.target.value as 'shuffled' | 'topic')}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="shuffled">Shuffled (default)</option>
            <option value="topic">Topic order</option>
          </select>
        </label>

        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border bg-card p-5">
          <input
            type="checkbox"
            checked={shuffleOptions}
            onChange={(event) => setShuffleOptions(event.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>
            <span className="block text-sm font-bold">Shuffle options</span>
            <span className="block text-xs text-muted-foreground">Keep option order randomized for each question.</span>
          </span>
        </label>
      </section>

      {error && <p role="alert" className="text-sm font-semibold text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={isStarting || selectedTopics.length === 0}
        className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isStarting ? 'Starting…' : 'Start exam'}
      </button>
    </form>
  );
}

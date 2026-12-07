'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface AttemptState {
  total: number;
  durationMinutes: number | null;
  startedAt: string;
  currentIndex: number;
  answers: Record<number, number>;
  markedIndexes: number[];
}

interface McqQuestionView {
  serial: string;
  topic: string;
  question: string;
  options: string[];
  index: number;
  total: number;
}

interface ExamResult {
  attemptId: string;
  score: number;
  correct: number;
  wrong: number;
  unanswered: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number;
  settings: {
    topics: string[];
    count: number | 'all';
    durationMinutes: number | null;
    questionOrder: 'shuffled' | 'topic';
    shuffleOptions: boolean;
  };
  perTopic: Record<string, { correct: number; total: number }>;
  results: Array<{
    serial: string;
    topic: string;
    question: string;
    options: string[];
    selectedIndex: number | null;
    correctIndex: number;
    answerText: string;
  }>;
}

async function getPayload<T>(response: Response): Promise<T> {
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || 'The request could not be completed.');
  }
  return payload as T;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

function McqExamResults({
  result,
  onRetake,
}: {
  result: ExamResult;
  onRetake: (attemptId: string) => void;
}) {
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [reportStatuses, setReportStatuses] = React.useState<Record<string, string>>({});
  const [retaking, setRetaking] = React.useState(false);

  async function reportQuestion(serial: string) {
    setReportStatuses((current) => ({ ...current, [serial]: 'Sending report…' }));
    try {
      const response = await fetch(`/api/exams/${result.attemptId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serial, note: notes[serial] || '' }),
      });
      await getPayload<{ ok: true }>(response);
      setReportStatuses((current) => ({ ...current, [serial]: 'Report recorded.' }));
    } catch (error) {
      setReportStatuses((current) => ({
        ...current,
        [serial]: error instanceof Error ? error.message : 'Could not record the report.',
      }));
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="rounded-2xl border border-border bg-card p-6 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Exam submitted</p>
        <h1 className="mt-2 text-4xl font-extrabold">{result.score} / {result.total}</h1>
        <p className="mt-1 text-sm font-semibold text-primary">{result.percentage}%</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Correct {result.correct} · Wrong {result.wrong} · Unanswered {result.unanswered} ·
          {' '}Time {formatTime(result.timeTakenSeconds)}
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-bold mb-4">Performance by topic</h2>
        <div className="space-y-3">
          {Object.entries(result.perTopic).map(([topic, stats]) => (
            <div key={topic} className="flex items-center justify-between gap-4 text-sm">
              <span>{topic}</span>
              <span className="font-semibold text-muted-foreground">
                {stats.correct} / {stats.total} · {stats.total ? Math.round((stats.correct / stats.total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-bold">Review answers</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Expand a question to review it. Answers come from the printed key and have not been independently verified.
          </p>
        </div>
        {result.results.map((item) => (
          <details key={item.serial} className="rounded-2xl border border-border bg-card">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 p-5">
              <span className="text-xs font-semibold text-muted-foreground">
                {item.topic} · {item.serial}
              </span>
              <span className={item.selectedIndex === item.correctIndex ? 'text-xs font-bold text-emerald-600' : 'text-xs font-bold text-rose-600'}>
                {item.selectedIndex === null ? 'Unanswered' : item.selectedIndex === item.correctIndex ? 'Correct' : 'Incorrect'}
              </span>
            </summary>
            <div className="space-y-3 border-t border-border p-5">
              <p className="font-semibold leading-relaxed">{item.question}</p>
              <p className="text-sm text-muted-foreground">
                Your answer: {item.selectedIndex === null ? 'Unanswered' : item.options[item.selectedIndex]}
              </p>
              <p className="text-sm font-semibold">
                Printed key: {item.answerText} ({String.fromCharCode(65 + item.correctIndex)})
              </p>
              <div className="space-y-2 border-t border-border pt-3">
                <label className="block text-xs font-semibold" htmlFor={`report-${item.serial}`}>
                  Report a possible wrong question
                </label>
                <textarea
                  id={`report-${item.serial}`}
                  value={notes[item.serial] || ''}
                  onChange={(event) => setNotes((current) => ({ ...current, [item.serial]: event.target.value }))}
                  maxLength={1000}
                  placeholder="Describe the issue for the content reviewer."
                  className="min-h-20 w-full rounded-lg border border-input bg-background p-3 text-sm"
                />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => reportQuestion(item.serial)}
                    disabled={
                      !notes[item.serial]?.trim() ||
                      reportStatuses[item.serial] === 'Sending report…' ||
                      reportStatuses[item.serial] === 'Report recorded.'
                    }
                    className="rounded-lg border border-border px-3 py-2 text-xs font-bold disabled:opacity-50"
                  >
                    Submit report
                  </button>
                  {reportStatuses[item.serial] && (
                    <span role="status" className="text-xs text-muted-foreground">{reportStatuses[item.serial]}</span>
                  )}
                </div>
              </div>
            </div>
          </details>
        ))}
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={retaking}
          onClick={async () => {
            setRetaking(true);
            try {
              const response = await fetch('/api/exams/start', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(result.settings),
              });
              const started = await getPayload<{ attemptId: string }>(response);
              onRetake(started.attemptId);
            } catch (error) {
              setReportStatuses((current) => ({
                ...current,
                retake: error instanceof Error ? error.message : 'Could not start a retake.',
              }));
              setRetaking(false);
            }
          }}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
        >
          {retaking ? 'Starting…' : 'Retake with same settings'}
        </button>
        <Link href="/exams/mcq/create" className="rounded-xl border border-border px-5 py-3 text-sm font-bold">
          New exam
        </Link>
        {reportStatuses.retake && <p role="alert" className="w-full text-sm text-rose-600">{reportStatuses.retake}</p>}
      </div>
    </div>
  );
}

export function McqExamResultsPage({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [result, setResult] = React.useState<ExamResult | null>(null);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let active = true;
    async function loadResult() {
      try {
        const response = await fetch(`/api/exams/${attemptId}/result`, { cache: 'no-store' });
        const submitted = await getPayload<ExamResult>(response);
        if (active) setResult(submitted);
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Could not load this exam result.');
        }
      }
    }
    void loadResult();
    return () => {
      active = false;
    };
  }, [attemptId]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 p-8">
        <h1 className="text-xl font-bold">Result unavailable</h1>
        <p role="alert" className="text-sm text-rose-600">{error}</p>
        <Link href="/exams/mcq" className="text-sm font-semibold text-primary">Return to topics</Link>
      </div>
    );
  }

  if (!result) {
    return <div className="mx-auto max-w-4xl p-8 text-sm text-muted-foreground">Loading result…</div>;
  }

  return (
    <McqExamResults
      result={result}
      onRetake={(nextAttemptId) => router.push(`/exams/mcq/attempt/${nextAttemptId}`)}
    />
  );
}

export function McqExamEngine({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [attemptState, setAttemptState] = React.useState<AttemptState | null>(null);
  const [question, setQuestion] = React.useState<McqQuestionView | null>(null);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [remainingSeconds, setRemainingSeconds] = React.useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [savingReview, setSavingReview] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [error, setError] = React.useState('');
  const [eventWarning, setEventWarning] = React.useState('');
  const submissionLock = React.useRef(false);

  const answers = attemptState?.answers || {};
  const markedIndexes = attemptState?.markedIndexes || [];
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedIndexes.length;

  const submitExam = React.useCallback(async () => {
    if (submissionLock.current) return;
    submissionLock.current = true;
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/exams/${attemptId}/submit`, { method: 'POST' });
      await getPayload<ExamResult>(response);
      setSubmitDialogOpen(false);
      router.replace(`/exams/mcq/results/${attemptId}`);
    } catch (submitError) {
      submissionLock.current = false;
      setError(submitError instanceof Error ? submitError.message : 'Could not submit the exam.');
    } finally {
      setSubmitting(false);
    }
  }, [attemptId, router]);

  React.useEffect(() => {
    let active = true;
    async function loadAttempt() {
      try {
        const stateResponse = await fetch(`/api/exams/${attemptId}/state`, { cache: 'no-store' });
        if (stateResponse.ok) {
          const state = await getPayload<AttemptState>(stateResponse);
          if (!active) return;
          setAttemptState(state);
          setCurrentIndex(state.currentIndex);
          setLoading(false);
          return;
        }
        if (stateResponse.status === 409) {
          const resultResponse = await fetch(`/api/exams/${attemptId}/result`, { cache: 'no-store' });
          if (resultResponse.ok) {
            await getPayload<ExamResult>(resultResponse);
            if (active) router.replace(`/exams/mcq/results/${attemptId}`);
            setLoading(false);
            return;
          }
        }
        const payload = await stateResponse.json();
        throw new Error(payload.error || 'This exam attempt is unavailable.');
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'This exam attempt is unavailable.');
          setLoading(false);
        }
      }
    }
    void loadAttempt();
    return () => {
      active = false;
    };
  }, [attemptId, router]);

  React.useEffect(() => {
    if (!attemptState) return;
    const updateTime = () => {
      const elapsed = Math.max(0, Math.floor((Date.now() - new Date(attemptState.startedAt).getTime()) / 1000));
      setElapsedSeconds(elapsed);
      if (attemptState.durationMinutes !== null) {
        const remaining = Math.max(0, attemptState.durationMinutes * 60 - elapsed);
        setRemainingSeconds(remaining);
        if (remaining === 0) void submitExam();
      }
    };
    updateTime();
    const interval = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(interval);
  }, [attemptState, submitExam]);

  React.useEffect(() => {
    if (!attemptState) return;
    let active = true;
    async function loadQuestion() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`/api/exams/${attemptId}/question?index=${currentIndex}`, {
          cache: 'no-store',
        });
        const nextQuestion = await getPayload<McqQuestionView>(response);
        if (active) setQuestion(nextQuestion);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load this question.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadQuestion();
    return () => {
      active = false;
    };
  }, [attemptId, attemptState, currentIndex]);

  React.useEffect(() => {
    if (!attemptState) return;
    const sendEvent = async (eventType: string) => {
      try {
        const response = await fetch(`/api/exams/${attemptId}/event`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ eventType }),
        });
        await getPayload<{ ok: true }>(response);
      } catch {
        setEventWarning('A focus-change event could not be recorded. The exam continues, but event logging is unavailable.');
      }
    };
    const onFocus = () => void sendEvent('focus');
    const onBlur = () => void sendEvent('blur');
    const onVisibilityChange = () => {
      void sendEvent(document.visibilityState === 'hidden' ? 'visibility-hidden' : 'visibility-visible');
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [attemptId, attemptState]);

  async function selectOption(selectedIndex: number) {
    if (!question || saving) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/exams/${attemptId}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serial: question.serial, selectedIndex }),
      });
      await getPayload<{ ok: true }>(response);
      setAttemptState((current) =>
        current
          ? { ...current, answers: { ...current.answers, [currentIndex]: selectedIndex } }
          : current,
      );
    } catch (answerError) {
      setError(answerError instanceof Error ? answerError.message : 'Could not save your answer.');
    } finally {
      setSaving(false);
    }
  }

  async function navigateTo(index: number) {
    if (!attemptState || index < 0 || index >= attemptState.total) return;
    setError('');
    try {
      const response = await fetch(`/api/exams/${attemptId}/state`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentIndex: index }),
      });
      await getPayload<{ ok: true }>(response);
      setCurrentIndex(index);
    } catch (navigationError) {
      setError(navigationError instanceof Error ? navigationError.message : 'Could not change question.');
    }
  }

  async function toggleReview() {
    if (!question || savingReview) return;
    const marked = !markedIndexes.includes(currentIndex);
    setSavingReview(true);
    try {
      const response = await fetch(`/api/exams/${attemptId}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serial: question.serial, marked }),
      });
      await getPayload<{ ok: true }>(response);
      setAttemptState((current) => {
        if (!current) return current;
        const nextMarked = marked
          ? [...current.markedIndexes, currentIndex]
          : current.markedIndexes.filter((index) => index !== currentIndex);
        return { ...current, markedIndexes: nextMarked };
      });
    } catch (flagError) {
      setError(flagError instanceof Error ? flagError.message : 'Could not update review status.');
    } finally {
      setSavingReview(false);
    }
  }

  if (loading && !question) {
    return <div className="max-w-4xl mx-auto p-8 text-sm text-muted-foreground">Loading exam…</div>;
  }

  if (!attemptState || !question) {
    return (
      <div className="max-w-3xl mx-auto p-8 space-y-3">
        <h1 className="text-xl font-bold">Exam unavailable</h1>
        <p role="alert" className="text-sm text-rose-600">
          {error || 'This in-progress attempt may have been lost when the server restarted.'}
        </p>
        <Link href="/exams/mcq" className="text-sm font-semibold text-primary">Return to topics</Link>
      </div>
    );
  }

  const currentAnswer = answers[currentIndex];
  const currentMarked = markedIndexes.includes(currentIndex);
  const unansweredCount = attemptState.total - answeredCount;
  const timerLabel = attemptState.durationMinutes === null
    ? `Elapsed ${formatTime(elapsedSeconds)}`
    : `${formatTime(remainingSeconds ?? attemptState.durationMinutes * 60)} remaining`;

  return (
    <div className="min-h-[calc(100vh-7rem)] bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">Master English MCQ Exam</p>
            <p className="text-xs text-muted-foreground">
              Question {currentIndex + 1} of {attemptState.total} · {answeredCount} answered
            </p>
          </div>
          <div className="flex items-center gap-3">
            <p className="font-mono text-sm font-bold" aria-live="polite">{timerLabel}</p>
            <button
              type="button"
              onClick={() => setSubmitDialogOpen(true)}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              Submit
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <section className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-xs font-bold uppercase text-muted-foreground">
                  {question.topic} · {currentIndex + 1} of {attemptState.total}
                </p>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">{question.serial}</p>
              </div>
              <button
                type="button"
                onClick={toggleReview}
                disabled={savingReview}
                className={`rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-50 ${currentMarked ? 'border-amber-500 bg-amber-500/10 text-amber-700' : 'border-border'}`}
              >
                {currentMarked ? 'Marked for review' : 'Mark for review'}
              </button>
            </div>
            <h1 className="text-lg font-semibold leading-relaxed">{question.question}</h1>
            <div className="mt-6 space-y-3">
              {question.options.map((option, optionIndex) => {
                const isSelected = currentAnswer === optionIndex;
                return (
                  <button
                    key={`${question.serial}-option-${optionIndex}`}
                    type="button"
                    disabled={saving}
                    onClick={() => void selectOption(optionIndex)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition ${isSelected ? 'border-primary bg-primary/5 font-semibold' : 'border-border hover:bg-secondary/50'} disabled:opacity-60`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
                      {String.fromCharCode(65 + optionIndex)}
                    </span>
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
            {saving && <p className="mt-3 text-xs text-muted-foreground">Saving answer…</p>}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => void navigateTo(currentIndex - 1)}
              disabled={currentIndex === 0}
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => void navigateTo(currentIndex + 1)}
              disabled={currentIndex === attemptState.total - 1}
              className="rounded-lg border border-border px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </section>

        <aside className="space-y-4">
          <button
            type="button"
            aria-expanded={paletteOpen}
            aria-controls="mcq-question-palette"
            onClick={() => setPaletteOpen((open) => !open)}
            className="flex w-full items-center justify-between rounded-xl border border-border bg-card p-4 text-left text-sm font-bold lg:hidden"
          >
            <span>Question palette · {answeredCount} answered</span>
            <span aria-hidden="true">{paletteOpen ? '−' : '+'}</span>
          </button>
          <section
            id="mcq-question-palette"
            className={`rounded-2xl border border-border bg-card p-5 ${paletteOpen ? 'block' : 'hidden'} lg:block`}
          >
            <h2 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Question palette</h2>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {Array.from({ length: attemptState.total }, (_, index) => {
                const isAnswered = Object.hasOwn(answers, index);
                const isMarked = markedIndexes.includes(index);
                return (
                  <button
                    key={`question-${index}`}
                    type="button"
                    onClick={() => void navigateTo(index)}
                    aria-label={`Go to question ${index + 1}`}
                    className={`h-9 rounded-lg border text-xs font-bold ${index === currentIndex ? 'border-primary ring-2 ring-primary/40' : 'border-border'} ${isMarked ? 'bg-amber-500 text-white' : isAnswered ? 'bg-primary text-primary-foreground' : 'bg-background'}`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3" aria-label="Question status legend">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-primary" aria-hidden="true" />
                Answered
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-background ring-1 ring-border" aria-hidden="true" />
                Unanswered
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-amber-500" aria-hidden="true" />
                Marked for review
              </span>
            </div>
            <div className="mt-4 space-y-1 text-xs text-muted-foreground">
              <p>{answeredCount} answered · {unansweredCount} unanswered</p>
              <p>{markedCount} marked for review</p>
            </div>
          </section>
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
            Focus and visibility changes are logged for this attempt. This does not detect AI extensions.
          </p>
          {eventWarning && <p role="status" className="text-xs text-rose-600">{eventWarning}</p>}
        </aside>
      </main>

      {error && <p role="alert" className="fixed bottom-4 left-4 right-4 z-40 rounded-lg bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}

      {submitDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="mcq-submit-title"
            className="w-full max-w-md rounded-2xl bg-card p-6 shadow-xl"
          >
            <h2 id="mcq-submit-title" className="text-lg font-bold">Submit this exam?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              You answered {answeredCount} of {attemptState.total}; {unansweredCount} unanswered and {markedCount} marked for review.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSubmitDialogOpen(false)}
                className="rounded-lg border border-border px-4 py-2 text-sm font-semibold"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={() => void submitExam()}
                disabled={submitting}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground disabled:opacity-50"
              >
                {submitting ? 'Submitting…' : 'Confirm submit'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

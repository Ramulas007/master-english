'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { saveMissedWord, recordChallengeDone } from '@/lib/practice-engine';
import { invalidateStudentStats } from '@/lib/student-stats';
import { slugifyTopic } from '@/lib/learn-groups';

interface AttemptState {
  total: number;
  durationMinutes: number | null;
  startedAt: string;
  currentIndex: number;
  answers: Record<number, number>;
  markedIndexes: number[];
  mode: 'exam' | 'learn';
  negativeMarking: number;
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
  negativeScore: number;
  negativeMarking: number;
  mode: 'exam' | 'learn';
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
    mode: 'exam' | 'learn';
    negativeMarking: number;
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
  const [retesting, setRetesting] = React.useState(false);
  const router = useRouter();
  const missed = result.results.filter((item) => item.selectedIndex !== null && item.selectedIndex !== item.correctIndex);
  const missedSerials = missed.map((item) => item.serial);
  const vocabTopics = ['Synonym', 'Antonym', 'Substitution/Single Word', 'Vocabulary', 'Idioms & Phrases', 'Group Verbs/Phrasal verbs/Verbal Idioms'];

  // Auto-save words missed in a mock into the vocabulary deck.
  const savedForAttempt = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (savedForAttempt.current === result.attemptId) return;
    savedForAttempt.current = result.attemptId;
    for (const item of missed) {
      if (vocabTopics.includes(item.topic)) saveMissedWord(item.answerText);
    }
  }, [result.attemptId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function retestMistakes() {
    if (missedSerials.length === 0 || retesting) return;
    setRetesting(true);
    try {
      const response = await fetch('/api/exams/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topics: result.settings.topics,
          count: missedSerials.length,
          durationMinutes: null,
          questionOrder: 'topic',
          shuffleOptions: true,
          mode: 'exam',
          negativeMarking: result.negativeMarking,
          serials: missedSerials,
        }),
      });
      const started = await getPayload<{ attemptId: string }>(response);
      router.push(`/exams/mcq/attempt/${started.attemptId}`);
    } catch (error) {
      setReportStatuses((current) => ({
        ...current,
        retake: error instanceof Error ? error.message : 'Could not start the mistake re-test.',
      }));
      setRetesting(false);
    }
  }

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
        {result.negativeMarking > 0 && (
          <p className="mt-1 text-sm font-semibold text-rose-600">
            Score with negative marking (−{result.negativeMarking} per wrong): {result.negativeScore} / {result.total}
          </p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          Correct {result.correct} · Wrong {result.wrong} · Unanswered {result.unanswered} ·
          {' '}Time {formatTime(result.timeTakenSeconds)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Time analysis: average {result.total ? Math.round(result.timeTakenSeconds / result.total) : 0}s per question
          {result.timeTakenSeconds > 0 && result.total > 0 && ` · pace ${Math.round(result.timeTakenSeconds / result.total)}s/question`}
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
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/learn/${slugifyTopic(item.topic)}`}
                  className="rounded-lg bg-secondary px-3 py-2 text-xs font-bold"
                >
                  Learn the {item.topic} rule
                </Link>
                <Link
                  href={`/exams/mcq/create?topic=${encodeURIComponent(item.topic)}`}
                  className="rounded-lg border border-border px-3 py-2 text-xs font-bold"
                >
                  Try a similar question
                </Link>
                {vocabTopics.includes(item.topic) && item.selectedIndex !== item.correctIndex && (
                  <span className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800">
                    &ldquo;{item.answerText}&rdquo; saved to your vocabulary deck
                  </span>
                )}
              </div>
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
        {missedSerials.length > 0 && (
          <button
            type="button"
            disabled={retesting}
            onClick={() => void retestMistakes()}
            className="rounded-xl bg-[#BBF451] px-5 py-3 text-sm font-bold text-[#181818] disabled:opacity-50"
          >
            {retesting ? 'Starting…' : `Re-test only my ${missedSerials.length} mistake${missedSerials.length === 1 ? '' : 's'}`}
          </button>
        )}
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

const PAGE_SIZE = 30;

interface LearnFeedback {
  correct: boolean;
  correctIndex: number;
  answerText: string;
  rule: string;
}

export function McqExamEngine({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [attemptState, setAttemptState] = React.useState<AttemptState | null>(null);
  const [pageQuestions, setPageQuestions] = React.useState<McqQuestionView[]>([]);
  const [pageIndex, setPageIndex] = React.useState(0);
  const [pageLoading, setPageLoading] = React.useState(true);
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
  const [confidence, setConfidence] = React.useState<Record<number, 'sure' | 'guess'>>({});
  const [answeredSeconds, setAnsweredSeconds] = React.useState<Record<number, number>>({});
  const [feedback, setFeedback] = React.useState<Record<number, LearnFeedback>>({});
  const submissionLock = React.useRef(false);
  const pageLoadedAt = React.useRef<number>(0);
  const pendingScrollIndex = React.useRef<number | null>(null);

  const answers = attemptState?.answers || {};
  const markedIndexes = attemptState?.markedIndexes || [];
  const answeredCount = Object.keys(answers).length;
  const markedCount = markedIndexes.length;
  const totalPages = attemptState ? Math.max(1, Math.ceil(attemptState.total / PAGE_SIZE)) : 1;
  const pageStart = pageIndex * PAGE_SIZE;
  const pageEnd = attemptState ? Math.min(attemptState.total, pageStart + PAGE_SIZE) : pageStart;

  const submitExam = React.useCallback(async () => {
    if (submissionLock.current) return;
    submissionLock.current = true;
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/exams/${attemptId}/submit`, { method: 'POST' });
      await getPayload<ExamResult>(response);
      // The server has recorded this attempt in the per-user index; drop the
      // cached stats so the dashboard, sidebar, header and Progress show
      // the new counts on the next render instead of stale numbers.
      invalidateStudentStats();
      // A completed 10-question set counts as the daily challenge.
      if (attemptState?.total === 10) {
        recordChallengeDone();
      }
      setSubmitDialogOpen(false);
      router.replace(`/exams/mcq/results/${attemptId}`);
    } catch (submitError) {
      submissionLock.current = false;
      setError(submitError instanceof Error ? submitError.message : 'Could not submit the exam.');
    } finally {
      setSubmitting(false);
    }
  }, [attemptId, router, attemptState]);

  React.useEffect(() => {
    let active = true;
    async function loadAttempt() {
      try {
        const stateResponse = await fetch(`/api/exams/${attemptId}/state`, { cache: 'no-store' });
        if (stateResponse.ok) {
          const state = await getPayload<AttemptState>(stateResponse);
          if (!active) return;
          setAttemptState(state);
          // Resume on the page containing the last-visited question.
          setPageIndex(Math.floor(state.currentIndex / PAGE_SIZE));
          try {
            const saved = window.localStorage.getItem(`mcq-confidence:${attemptId}`);
            if (saved) setConfidence(JSON.parse(saved) as Record<number, 'sure' | 'guess'>);
          } catch {
            // Confidence is a nicety; a bad stored value must not block the exam.
          }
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

  // Load one page of 30 questions at a time. Answers are already saved
  // server-side per question, so reloading a page never loses progress.
  // NOTE: this effect depends on attemptState.total, not attemptState.
  // Depending on the whole attemptState re-ran this effect on every
  // answer (refetching all questions, flashing the loading skeleton and
  // jumping the student to the top). But depending on nothing broke
  // loading entirely: the effect fired once while attemptState was still
  // null and never again. total only changes once (undefined -> N) when
  // the attempt loads, so this runs on load and on page change, never on
  // answer.
  React.useEffect(() => {
    if (!attemptState) return;
    let active = true;
    async function loadPage() {
      setPageLoading(true);
      setError('');
      pageLoadedAt.current = Date.now();
      try {
        const start = pageIndex * PAGE_SIZE;
        const end = Math.min(attemptState!.total, start + PAGE_SIZE);
        const indexes = Array.from({ length: end - start }, (_, i) => start + i);
        const loaded = await Promise.all(
          indexes.map(async (index) => {
            const response = await fetch(`/api/exams/${attemptId}/question?index=${index}`, {
              cache: 'no-store',
            });
            return getPayload<McqQuestionView>(response);
          }),
        );
        if (active) setPageQuestions(loaded);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load this page of questions.');
      } finally {
        if (active) setPageLoading(false);
      }
    }
    void loadPage();
    return () => {
      active = false;
    };
    // Deliberately depending on total, not the whole attemptState: see the
    // note above the effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, pageIndex, attemptState?.total]);

  // After a palette jump, scroll to the requested question on its page.
  React.useEffect(() => {
    if (pageLoading || pendingScrollIndex.current === null) return;
    const target = document.getElementById(`mcq-question-${pendingScrollIndex.current}`);
    pendingScrollIndex.current = null;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pageLoading, pageQuestions]);

  // Focus/visibility logging is an Exam-mode anti-cheating measure only.
  // In Learn mode it only frightens students, so no listeners are attached.
  React.useEffect(() => {
    if (!attemptState || attemptState.mode !== 'exam') return;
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

  async function selectOption(question: McqQuestionView, selectedIndex: number) {
    if (saving) return;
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
          ? { ...current, answers: { ...current.answers, [question.index]: selectedIndex } }
          : current,
      );
      // Time to first answer for this question, in seconds.
      setAnsweredSeconds((current) => ({
        ...current,
        [question.index]: current[question.index] ?? Math.max(1, Math.round((Date.now() - pageLoadedAt.current) / 1000)),
      }));
      // Learn mode: instant feedback with the rule, right under the question.
      if (attemptState?.mode === 'learn') {
        try {
          const checkResponse = await fetch(`/api/exams/${attemptId}/check`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ serial: question.serial, selectedIndex }),
          });
          const result = await getPayload<LearnFeedback>(checkResponse);
          setFeedback((current) => ({ ...current, [question.index]: result }));
        } catch (checkError) {
          setError(checkError instanceof Error ? checkError.message : 'Could not check this answer.');
        }
      }
    } catch (answerError) {
      setError(answerError instanceof Error ? answerError.message : 'Could not save your answer.');
    } finally {
      setSaving(false);
    }
  }

  function setQuestionConfidence(index: number, value: 'sure' | 'guess') {
    setConfidence((current) => {
      const next = { ...current, [index]: value };
      try {
        window.localStorage.setItem(`mcq-confidence:${attemptId}`, JSON.stringify(next));
      } catch {
        // Confidence is a nicety; storage failure must not block the exam.
      }
      return next;
    });
  }

  async function navigateTo(index: number) {
    if (!attemptState || index < 0 || index >= attemptState.total) return;
    setError('');
    pendingScrollIndex.current = index;
    setPageIndex(Math.floor(index / PAGE_SIZE));
    try {
      const response = await fetch(`/api/exams/${attemptId}/state`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentIndex: index }),
      });
      await getPayload<{ ok: true }>(response);
    } catch (navigationError) {
      setError(navigationError instanceof Error ? navigationError.message : 'Could not change question.');
    }
  }

  async function toggleReview(question: McqQuestionView) {
    if (savingReview) return;
    const index = question.index;
    const marked = !markedIndexes.includes(index);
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
          ? [...current.markedIndexes, index]
          : current.markedIndexes.filter((item) => item !== index);
        return { ...current, markedIndexes: nextMarked };
      });
    } catch (flagError) {
      setError(flagError instanceof Error ? flagError.message : 'Could not update review status.');
    } finally {
      setSavingReview(false);
    }
  }

  if (loading && !attemptState) {
    return <div className="max-w-4xl mx-auto p-8 text-sm text-muted-foreground">Loading exam…</div>;
  }

  if (!attemptState) {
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

  const unansweredCount = attemptState.total - answeredCount;
  const timerLabel = attemptState.durationMinutes === null
    ? `Elapsed ${formatTime(elapsedSeconds)}`
    : `${formatTime(remainingSeconds ?? attemptState.durationMinutes * 60)} remaining`;
  const isLearnMode = attemptState.mode === 'learn';

  return (
    <div className="min-h-[calc(100vh-7rem)] bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold">
              Master English MCQ Exam{' '}
              <span className="ml-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
                {isLearnMode ? 'Learn mode — instant feedback' : 'Exam mode'}
              </span>
              {attemptState.negativeMarking > 0 && (
                <span className="ml-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
                  −{attemptState.negativeMarking} per wrong
                </span>
              )}
            </p>
            <p className="text-xs text-muted-foreground">
              Page {pageIndex + 1} of {totalPages} · Questions {pageStart + 1}–{pageEnd} of {attemptState.total} · {answeredCount} answered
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
          {pageLoading ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
              Loading questions {pageStart + 1}–{pageEnd}…
            </div>
          ) : (
            pageQuestions.map((pageQuestion) => {
              const qIndex = pageQuestion.index;
              const currentAnswer = answers[qIndex];
              const currentMarked = markedIndexes.includes(qIndex);
              const itemFeedback = feedback[qIndex];
              // No default: confidence is unset until the student picks
              // one. Defaulting to 'Sure' overstated every answer.
              const questionConfidence = confidence[qIndex];
              return (
                <article
                  key={pageQuestion.serial}
                  id={`mcq-question-${qIndex}`}
                  className="rounded-2xl border border-border bg-card p-5 sm:p-7 scroll-mt-24"
                >
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase text-muted-foreground">
                        {pageQuestion.topic} · Question {qIndex + 1} of {attemptState.total}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-muted-foreground">{pageQuestion.serial}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void toggleReview(pageQuestion)}
                      disabled={savingReview}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-50 ${currentMarked ? 'border-amber-500 bg-amber-500/10 text-amber-700' : 'border-border'}`}
                    >
                      {currentMarked ? 'Marked for review' : 'Mark for review'}
                    </button>
                  </div>
                  <h2 className="text-lg font-semibold leading-relaxed">{pageQuestion.question}</h2>
                  <div className="mt-6 space-y-3">
                    {pageQuestion.options.map((option, optionIndex) => {
                      const isSelected = currentAnswer === optionIndex;
                      const isCorrectOption = itemFeedback?.correctIndex === optionIndex;
                      return (
                        <button
                          key={`${pageQuestion.serial}-option-${optionIndex}`}
                          type="button"
                          disabled={saving}
                          onClick={() => void selectOption(pageQuestion, optionIndex)}
                          aria-pressed={isSelected}
                          className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition disabled:opacity-60 ${
                            itemFeedback && isCorrectOption
                              ? 'border-emerald-500 bg-emerald-50 font-semibold'
                              : itemFeedback && isSelected
                                ? 'border-rose-500 bg-rose-50 font-semibold'
                                : isSelected
                                  ? 'border-primary bg-primary/5 font-semibold'
                                  : 'border-border hover:bg-secondary/50'
                          }`}
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
                            {String.fromCharCode(65 + optionIndex)}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-muted-foreground">How sure are you?</span>
                    {(['sure', 'guess'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setQuestionConfidence(qIndex, level)}
                        aria-pressed={questionConfidence === level}
                        className={`rounded-full px-3 py-1.5 font-bold ${questionConfidence === level ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}
                      >
                        {level === 'sure' ? 'Sure' : 'Guess'}
                      </button>
                    ))}
                    <span className="text-muted-foreground">
                      {answeredSeconds[qIndex] !== undefined
                        ? `Answered in ${answeredSeconds[qIndex]}s`
                        : 'Not answered yet'}
                    </span>
                  </div>
                  {itemFeedback && (
                    <div className={`mt-4 rounded-xl border p-4 text-sm leading-relaxed ${itemFeedback.correct ? 'border-emerald-500/40 bg-emerald-50' : 'border-rose-500/40 bg-rose-50'}`} role="status">
                      <p className="font-bold">{itemFeedback.correct ? 'Correct.' : `Not quite — the answer is ${itemFeedback.answerText}.`}</p>
                      <p className="mt-1 text-muted-foreground">{itemFeedback.rule}</p>
                    </div>
                  )}
                </article>
              );
            })
          )}
          {saving && <p className="text-xs text-muted-foreground">Saving answer…</p>}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPageIndex((page) => Math.max(0, page - 1))}
              disabled={pageIndex === 0}
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Previous page
            </button>
            <span className="text-xs font-semibold text-muted-foreground">
              Page {pageIndex + 1} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPageIndex((page) => Math.min(totalPages - 1, page + 1))}
              disabled={pageIndex >= totalPages - 1}
              className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Next page
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSubmitDialogOpen(true)}
            disabled={submitting}
            className="w-full rounded-xl bg-[#BBF451] px-6 py-3.5 text-sm font-bold text-[#181818] hover:bg-[#A6DB46] disabled:opacity-50"
          >
            Submit mock test ({answeredCount}/{attemptState.total} answered)
          </button>
          <p className="text-center text-xs text-muted-foreground">
            Submitting ends this page and the whole test — answers on every page are included.
          </p>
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
                    className={`h-9 rounded-lg border text-xs font-bold ${index >= pageStart && index < pageEnd ? 'border-primary ring-2 ring-primary/40' : 'border-border'} ${isMarked ? 'bg-amber-500 text-white' : isAnswered ? 'bg-primary text-primary-foreground' : 'bg-background'}`}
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
          {attemptState.mode === 'exam' && (
            <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
              Focus and visibility changes are logged for this attempt. This does not detect AI extensions.
            </p>
          )}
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

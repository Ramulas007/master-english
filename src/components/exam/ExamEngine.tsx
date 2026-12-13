'use client';

import * as React from 'react';
import Link from 'next/link';
import { Clock, Flag, ChevronLeft, ChevronRight, AlertCircle, ArrowLeft } from 'lucide-react';
import { Exam, ExamAttempt } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { BrandLogo } from '@/components/BrandLogo';
import { cn } from '@/lib/utils';
import { invalidateStudentStats } from '@/lib/student-stats';
import { ExamResultSummary } from './ExamResultSummary';

interface ExamEngineProps {
  exam: Exam;
}

interface StoredModelExamProgress {
  answers: Record<string, string>;
  flaggedIds: string[];
  currentIndex: number;
  /** Wall-clock start, so a reload keeps the timer running instead of resetting it. */
  startedAt: number;
}

function modelExamStorageKey(examId: string): string {
  return `master-english-model-exam:${examId}`;
}

function readStoredModelExamProgress(examId: string): StoredModelExamProgress | null {
  try {
    const raw = window.localStorage.getItem(modelExamStorageKey(examId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredModelExamProgress>;
    if (!parsed || typeof parsed.startedAt !== 'number' || !parsed.answers || typeof parsed.answers !== 'object') {
      return null;
    }
    return {
      answers: parsed.answers as Record<string, string>,
      flaggedIds: Array.isArray(parsed.flaggedIds) ? parsed.flaggedIds.filter((id): id is string => typeof id === 'string') : [],
      currentIndex: typeof parsed.currentIndex === 'number' ? parsed.currentIndex : 0,
      startedAt: parsed.startedAt,
    };
  } catch {
    return null;
  }
}

export function ExamEngine({ exam }: ExamEngineProps) {
  // Answers, flags, position and start time live in localStorage as well
  // as in React state: a reload used to wipe every answer and reset the
  // timer to the full duration, so submitting after a reload scored 0/9.
  // Restoring from storage keeps the timer running and the answers given
  // before the reload count.
  const [storedProgress] = React.useState<StoredModelExamProgress | null>(() => readStoredModelExamProgress(exam.id));
  const [currentIndex, setCurrentIndex] = React.useState(() =>
    Math.max(0, Math.min(storedProgress?.currentIndex ?? 0, Math.max(0, exam.questions.length - 1))),
  );
  const [answers, setAnswers] = React.useState<Record<string, string>>(() => storedProgress?.answers ?? {});
  const [flaggedIds, setFlaggedIds] = React.useState<string[]>(() => storedProgress?.flaggedIds ?? []);
  // State, not a ref: the initialiser below reads it during render.
  const [startedAt, setStartedAt] = React.useState<number>(() => storedProgress?.startedAt ?? Date.now());
  const [secondsRemaining, setSecondsRemaining] = React.useState(() =>
    Math.max(0, exam.durationMinutes * 60 - Math.floor((Date.now() - startedAt) / 1000)),
  );
  const [isCompleted, setIsCompleted] = React.useState(false);
  const [attemptResult, setAttemptResult] = React.useState<ExamAttempt | null>(null);
  const [submitDialogOpen, setSubmitDialogOpen] = React.useState(false);
  // Guard the server record call: the timer and the button can both fire a
  // submit for the same attempt id. A retake gets a fresh id, so it records.
  const recordedAttemptIdRef = React.useRef<string | null>(null);

  // Save progress on every change, so a reload restores it (see above).
  React.useEffect(() => {
    if (isCompleted) return;
    try {
      window.localStorage.setItem(
        modelExamStorageKey(exam.id),
        JSON.stringify({ answers, flaggedIds, currentIndex, startedAt }),
      );
    } catch {
      // Browser storage is a nicety; a failure must not block the exam.
    }
  }, [answers, flaggedIds, currentIndex, exam.id, isCompleted, startedAt]);

  const questions = exam.questions;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  const handleSubmitExam = React.useCallback(() => {
    setSubmitDialogOpen(false);
    setIsCompleted(true);
    // The attempt is scored now; drop the saved progress so a later
    // visit to this exam starts fresh instead of restoring old answers.
    try {
      window.localStorage.removeItem(modelExamStorageKey(exam.id));
    } catch {
      // Ignore storage failures on submit.
    }

    const timeSpent = exam.durationMinutes * 60 - secondsRemaining;
    let correct = 0;
    let incorrect = 0;

    const topicStats: Record<string, { total: number; correct: number; percentage: number }> = {};

    questions.forEach((q) => {
      const topic = q.topicId;
      if (!topicStats[topic]) {
        topicStats[topic] = { total: 0, correct: 0, percentage: 0 };
      }
      topicStats[topic].total += 1;

      const studentAnswer = answers[q.id];
      if (studentAnswer) {
        if (studentAnswer === q.correctOptionId) {
          correct += 1;
          topicStats[topic].correct += 1;
        } else {
          incorrect += 1;
        }
      }
    });

    Object.keys(topicStats).forEach((topic) => {
      const item = topicStats[topic];
      item.percentage = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
    });

    const netScore = Math.max(0, correct - incorrect * exam.negativeMarkPerWrong);
    const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

    const attemptId = `attempt-${Date.now()}`;
    const attempt: ExamAttempt = {
      id: attemptId,
      examId: exam.id,
      examTitle: exam.title,
      completedAt: new Date().toISOString(),
      timeSpentSeconds: timeSpent,
      totalQuestions: questions.length,
      answers,
      score: netScore,
      correctCount: correct,
      incorrectCount: incorrect,
      unansweredCount: questions.length - (correct + incorrect),
      accuracyPercentage: accuracy,
      topicBreakdown: topicStats,
    };

    setAttemptResult(attempt);

    // Record this model test in the same server stats as MCQ attempts, so
    // the dashboard, Progress and Mistakes count it exactly once. The old
    // localStorage calls wrote numbers nothing reads anymore and would
    // disagree with the server totals.
    if (recordedAttemptIdRef.current !== attemptId) {
      recordedAttemptIdRef.current = attemptId;
      const results = questions.map((q) => {
        const selectedId = answers[q.id];
        const selectedIndex = selectedId ? q.options.findIndex((o) => o.id === selectedId) : -1;
        const correctOption = q.options.find((o) => o.id === q.correctOptionId);
        return {
          serial: q.id,
          topic: q.topicId,
          question: q.stem,
          options: q.options.map((o) => o.text),
          selectedIndex: selectedIndex >= 0 ? selectedIndex : null,
          correctIndex: Math.max(0, q.options.findIndex((o) => o.id === q.correctOptionId)),
          answerText: correctOption ? correctOption.text : '',
        };
      });
      void fetch('/api/student/attempts/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          attemptId,
          topics: [...new Set(questions.map((q) => q.topicId))],
          total: questions.length,
          negativeMarking: exam.negativeMarkPerWrong,
          results,
        }),
      })
        .then((response) => {
          if (response.ok) invalidateStudentStats();
        })
        .catch(() => {
          // Stats refresh on the next navigation; the attempt itself is scored locally above.
        });
    }
  }, [answers, exam, questions, secondsRemaining]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (optionId: string) => {
    if (isCompleted) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId]
    );
  };

  React.useEffect(() => {
    if (isCompleted) return;

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isCompleted, handleSubmitExam]);

  if (isCompleted && attemptResult) {
    return (
      <ExamResultSummary
        attempt={attemptResult}
        questions={questions}
        onRetake={() => {
          setAnswers({});
          setFlaggedIds([]);
          setStartedAt(Date.now());
          setSecondsRemaining(exam.durationMinutes * 60);
          setIsCompleted(false);
          setAttemptResult(null);
          setCurrentIndex(0);
          try {
            window.localStorage.removeItem(modelExamStorageKey(exam.id));
          } catch {
            // Ignore storage failures on retake.
          }
        }}
      />
    );
  }

  const isCurrentFlagged = flaggedIds.includes(currentQuestion.id);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#181818] max-md:text-[#14201B] flex flex-col max-md:bg-[#F7F5EF]">
      {/* Clean Sticky Exam Header */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E0E0E0]/70 bg-white/90 backdrop-blur-md px-4 sm:px-6 py-2.5 sm:py-3.5 max-md:border-0 max-md:bg-[#F7F5EF]/95 max-md:px-[18px] max-md:pt-4 max-md:pb-3">
        <div className="w-full flex items-center justify-between gap-2 sm:gap-4 max-md:flex-wrap max-md:gap-y-2.5">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link
              href="/exams"
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 items-center justify-center gap-1.5 px-3 py-2 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-sm sm:text-[13px] font-semibold text-[#181818] max-md:text-[#14201B] transition-colors shrink-0 max-md:rounded-full max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </Link>
            <div className="hidden md:block">
              <BrandLogo variant="light" className="h-7" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-[#181818] max-md:text-[#14201B] truncate max-md:font-extrabold">
                <span className="max-md:hidden">{exam.title}</span>
                <span className="md:hidden">Model Test</span>
              </h2>
              <p className="text-[13px] sm:text-[12px] leading-snug text-[#8E8E8E] max-md:text-[12px] max-md:text-[#5C6B63] max-md:whitespace-nowrap">
                <span className="max-md:hidden">Question {currentIndex + 1} of {questions.length} · {answeredCount} Answered · -{exam.negativeMarkPerWrong} penalty</span>
                <span className="md:hidden">Q{currentIndex + 1}/{questions.length} · {answeredCount} answered · −{exam.negativeMarkPerWrong}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 max-md:w-full max-md:justify-between">
            <div
              className={cn(
                'flex items-center gap-1.5 h-[44px] sm:h-[40px] px-3 sm:px-3.5 rounded-[12px] text-[13px] font-semibold font-mono max-md:rounded-full max-md:px-4',
                secondsRemaining < 180
                  ? 'bg-rose-100 text-rose-700 animate-pulse'
                  : secondsRemaining < 600
                    ? 'bg-[#181818] text-white max-md:bg-amber-100 max-md:text-amber-800'
                    : 'bg-[#181818] text-white max-md:bg-[#0B3D2E]'
              )}
            >
              <Clock className={cn('h-4 w-4', secondsRemaining < 180 ? 'text-rose-600' : secondsRemaining < 600 ? 'text-[#BBF451] max-md:text-amber-700' : 'text-[#BBF451] max-md:text-[#B8E62E]')} />
              <span>{formatTimer(secondsRemaining)}</span>
            </div>

            <button
              type="button"
              onClick={() => setSubmitDialogOpen(true)}
              className="h-[44px] sm:h-[40px] px-4 sm:px-5 rounded-[12px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-sm sm:text-[13px] font-semibold transition-colors cursor-pointer max-md:rounded-full max-md:bg-[#B8E62E] max-md:px-3.5 max-md:text-[#0B3D2E] max-md:font-bold max-md:whitespace-nowrap"
            >
              Submit Exam
            </button>
          </div>
        </div>
        {/* Phone app progress: answered count / total, same state as the
            header meta. Hidden at md and up (desktop untouched). */}
        <div className="mt-3 md:hidden" aria-hidden="true">
          <div className="h-2 overflow-hidden rounded-full bg-[#E7EFE9]">
            <div
              className="h-full rounded-full bg-[#0B7A55] transition-all duration-300"
              style={{ width: `${questions.length ? Math.round((answeredCount / questions.length) * 100) : 0}%` }}
            />
          </div>
        </div>
      </header>

      {/* Full-Width 12-Column Exam Workspace */}
      <div className="w-full flex-1 px-4 sm:px-6 pt-4 pb-28 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start max-md:px-[18px]">
        {/* Left: Active Question Card */}
        <div className="lg:col-span-8 space-y-4">
          <div className="min-w-0 rounded-[20px] bg-white p-4 sm:p-8 space-y-5 sm:space-y-6 max-md:rounded-3xl max-md:p-[22px] max-md:shadow-[0_10px_28px_rgba(11,61,46,0.09)]">
            <div className="flex items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-[#E0E0E0]/70 max-md:border-[#E7EFE9]">
              <span className="font-mono text-[13px] sm:text-[12px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#0B7A55] max-md:font-sans max-md:font-bold max-md:tracking-[0.08em]">
                Question {currentIndex + 1} / {questions.length}
              </span>

              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.id)}
                className={cn(
                  'inline-flex min-h-[44px] sm:min-h-0 shrink-0 items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-[10px] text-[13px] sm:text-[12px] font-semibold transition-colors cursor-pointer max-md:rounded-full',
                  isCurrentFlagged
                    ? 'bg-[#BBF451] text-[#181818] max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]'
                    : 'bg-[#F5F5F5] text-[#8E8E8E] hover:text-[#181818] max-md:bg-[#F7F5EF] max-md:text-[#5C6B63]'
                )}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{isCurrentFlagged ? 'Flagged' : 'Flag for Review'}</span>
              </button>
            </div>

            <h3 className="min-w-0 break-words text-[18px] sm:text-[22px] font-semibold text-[#181818] max-md:text-[#14201B] leading-relaxed tracking-[-0.01em] max-md:text-[21px] max-md:font-bold max-md:leading-[1.45]">
              {currentQuestion.stem}
            </h3>

            <div className="space-y-2.5">
              {currentQuestion.options.map((option) => {
                const isSelected = answers[currentQuestion.id] === option.id;

                return (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => handleSelectOption(option.id)}
                    className={cn(
                      'min-h-[56px] sm:min-h-0 w-full flex items-center gap-3.5 px-4 py-3.5 sm:py-4 rounded-[14px] text-left transition-colors cursor-pointer select-none max-md:min-h-[60px] max-md:rounded-[19px] max-md:border-2 max-md:p-4',
                      isSelected
                        ? 'bg-[#181818] text-white font-semibold max-md:border-[#0B7A55] max-md:bg-[#F2FAE9] max-md:text-[#14201B]'
                        : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] max-md:border-[#E7EFE9] max-md:bg-white max-md:text-[#14201B]'
                    )}
                  >
                    <span
                      className={cn(
                        'h-8 w-8 rounded-[10px] flex items-center justify-center text-[12px] font-semibold shrink-0 max-md:h-[34px] max-md:w-[34px] max-md:rounded-full max-md:text-[15px] max-md:font-extrabold',
                        isSelected
                          ? 'bg-[#BBF451] text-[#181818] max-md:bg-[#0B7A55] max-md:text-white'
                          : 'bg-white text-[#181818] max-md:bg-[#EFF7E4] max-md:text-[#0B7A55]'
                      )}
                    >
                      {option.label}
                    </span>
                    <span className="min-w-0 flex-1 break-words text-base sm:text-[15px] leading-relaxed sm:leading-snug">{option.text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Previous / Next Row */}
          <div className="flex items-center justify-between gap-3 max-md:sticky max-md:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] max-md:z-20 max-md:rounded-[24px] max-md:bg-[#F7F5EF]/95 max-md:p-2 max-md:shadow-[0_10px_28px_rgba(11,61,46,0.14)] max-md:backdrop-blur">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 h-[52px] sm:h-[46px] px-4 sm:px-5 rounded-[14px] bg-white hover:bg-[#EAEAEA] disabled:opacity-40 text-[#181818] max-md:text-[#14201B] text-[15px] sm:text-[14px] font-semibold transition-colors cursor-pointer max-md:h-[56px] max-md:rounded-[19px] max-md:font-bold max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIndex === questions.length - 1}
              className="inline-flex flex-1 sm:flex-none items-center justify-center gap-2 h-[52px] sm:h-[46px] px-4 sm:px-6 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-40 text-white text-[15px] sm:text-[14px] font-semibold transition-colors cursor-pointer max-md:h-[56px] max-md:flex-[1.4] max-md:rounded-[19px] max-md:bg-[#0B3D2E] max-md:font-bold"
            >
              <span>Next Question</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Phone only: Submit below the question, same confirmation
              dialog as the header button. Hidden at md and up. */}
          <button
            type="button"
            onClick={() => setSubmitDialogOpen(true)}
            className="min-h-[60px] w-full rounded-[19px] bg-[#0B3D2E] text-base font-bold text-white shadow-[0_10px_24px_rgba(11,61,46,0.25)] cursor-pointer md:hidden"
          >
            Submit Exam
          </button>
        </div>

        {/* Right: Question Palette */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-[20px] bg-white p-4 sm:p-6 space-y-4 sm:space-y-5 max-md:rounded-3xl max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
            <div className="flex items-center justify-between">
              <h4 className="text-base sm:text-[15px] font-semibold text-[#181818] max-md:text-[#14201B] max-md:font-extrabold">Question Palette</h4>
              <span className="font-mono text-[13px] sm:text-[12px] text-[#8E8E8E] max-md:text-[#5C6B63]">
                {answeredCount}/{questions.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 sm:gap-2 text-[13px] sm:text-[12px] leading-snug text-[#8E8E8E] max-md:text-[#5C6B63] pb-4 border-b border-[#E0E0E0]/70 max-md:border-[#E7EFE9]">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 sm:h-3 sm:w-3 shrink-0 rounded-full bg-[#181818] max-md:bg-[#0B3D2E]" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 sm:h-3 sm:w-3 shrink-0 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E]" />
                <span>Flagged ({flaggedIds.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 sm:h-3 sm:w-3 shrink-0 rounded-full bg-[#F5F5F5] border border-[#E0E0E0] max-md:bg-[#F7F5EF] max-md:border-[#E1E8E0]" />
                <span>Remaining ({questions.length - answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 sm:h-3 sm:w-3 shrink-0 rounded-full ring-2 ring-[#007AFF] bg-white max-md:ring-[#0B7A55]" />
                <span>Current</span>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.id]);
                const isFlagged = flaggedIds.includes(q.id);
                const isCurrent = idx === currentIndex;

                let btnStyle = 'bg-[#F5F5F5] text-[#181818] hover:bg-[#EAEAEA] max-md:bg-[#F7F5EF] max-md:text-[#14201B]';
                if (isAnswered) btnStyle = 'bg-[#181818] text-white max-md:bg-[#0B3D2E]';
                if (isFlagged) btnStyle = 'bg-[#BBF451] text-[#181818] max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]';

                return (
                  <button
                    type="button"
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={cn(
                      'h-11 sm:h-10 rounded-[11px] text-sm sm:text-[13px] font-semibold transition-all flex items-center justify-center cursor-pointer max-md:rounded-[12px]',
                      btnStyle,
                      isCurrent && 'ring-2 ring-[#007AFF] ring-offset-2 max-md:ring-[#0B7A55]'
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-[20px] bg-white border-0 p-5 sm:p-6 max-md:rounded-[24px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[20px] font-semibold text-[#181818] max-md:text-[#14201B]">
              <AlertCircle className="h-5 w-5 text-[#007AFF] max-md:text-[#0B7A55]" />
              <span>Finish and Submit Exam?</span>
            </DialogTitle>
            <DialogDescription className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] pt-2">
              You have answered <strong className="text-[#181818] max-md:text-[#14201B]">{answeredCount}</strong> of{' '}
              <strong className="text-[#181818] max-md:text-[#14201B]">{questions.length}</strong> questions.
              {questions.length - answeredCount > 0 && (
                <span className="block mt-1.5 text-rose-600 font-semibold">
                  {questions.length - answeredCount} questions remain unanswered.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 mt-4">
            <button
              type="button"
              onClick={() => setSubmitDialogOpen(false)}
              className="h-[52px] sm:h-[42px] w-full sm:w-auto px-4 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] max-md:text-[#14201B] text-[15px] sm:text-[13px] font-semibold cursor-pointer max-md:rounded-2xl max-md:bg-[#F7F5EF]"
            >
              Continue Answering
            </button>
            <button
              type="button"
              onClick={handleSubmitExam}
              className="h-[52px] sm:h-[42px] w-full sm:w-auto px-5 rounded-[12px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[15px] sm:text-[13px] font-semibold cursor-pointer max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:font-bold"
            >
              Confirm Submission
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

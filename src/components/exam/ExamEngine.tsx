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
    // localStorage calls (recordExamAttempt / addXP) wrote numbers nothing
    // reads anymore, and local XP would disagree with the server totals.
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
    <div className="min-h-screen bg-[#F5F5F5] text-[#181818] flex flex-col">
      {/* Clean Sticky Exam Header */}
      <header className="sticky top-0 z-40 w-full border-b border-[#E0E0E0]/70 bg-white/90 backdrop-blur-md px-4 sm:px-6 py-3.5">
        <div className="w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/exams"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[13px] font-semibold text-[#181818] transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </Link>
            <div className="hidden md:block">
              <BrandLogo variant="light" className="h-7" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold text-[#181818] truncate">
                {exam.title}
              </h2>
              <p className="text-[12px] text-[#8E8E8E]">
                Question {currentIndex + 1} of {questions.length} · {answeredCount} Answered · -{exam.negativeMarkPerWrong} penalty
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={cn(
                'flex items-center gap-1.5 h-[40px] px-3.5 rounded-[12px] text-[13px] font-semibold font-mono',
                secondsRemaining < 180
                  ? 'bg-rose-100 text-rose-700 animate-pulse'
                  : 'bg-[#181818] text-white'
              )}
            >
              <Clock className={cn('h-4 w-4', secondsRemaining < 180 ? 'text-rose-600' : 'text-[#BBF451]')} />
              <span>{formatTimer(secondsRemaining)}</span>
            </div>

            <button
              type="button"
              onClick={() => setSubmitDialogOpen(true)}
              className="h-[40px] px-5 rounded-[12px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              Submit Exam
            </button>
          </div>
        </div>
      </header>

      {/* Full-Width 12-Column Exam Workspace */}
      <div className="w-full flex-1 px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Active Question Card */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-[20px] bg-white p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E0E0E0]/70">
              <span className="font-mono text-[12px] uppercase tracking-wider text-[#8E8E8E]">
                Question {currentIndex + 1} / {questions.length}
              </span>

              <button
                type="button"
                onClick={() => toggleFlag(currentQuestion.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[10px] text-[12px] font-semibold transition-colors cursor-pointer',
                  isCurrentFlagged
                    ? 'bg-[#BBF451] text-[#181818]'
                    : 'bg-[#F5F5F5] text-[#8E8E8E] hover:text-[#181818]'
                )}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{isCurrentFlagged ? 'Flagged' : 'Flag for Review'}</span>
              </button>
            </div>

            <h3 className="text-[19px] sm:text-[22px] font-semibold text-[#181818] leading-relaxed tracking-[-0.01em]">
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
                      'w-full flex items-center gap-3.5 px-4 py-4 rounded-[14px] text-left transition-colors cursor-pointer select-none',
                      isSelected
                        ? 'bg-[#181818] text-white font-semibold'
                        : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]'
                    )}
                  >
                    <span
                      className={cn(
                        'h-8 w-8 rounded-[10px] flex items-center justify-center text-[12px] font-semibold shrink-0',
                        isSelected
                          ? 'bg-[#BBF451] text-[#181818]'
                          : 'bg-white text-[#181818]'
                      )}
                    >
                      {option.label}
                    </span>
                    <span className="text-[15px] leading-snug">{option.text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Previous / Next Row */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-2 h-[46px] px-5 rounded-[14px] bg-white hover:bg-[#EAEAEA] disabled:opacity-40 text-[#181818] text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIndex === questions.length - 1}
              className="inline-flex items-center gap-2 h-[46px] px-6 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-40 text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <span>Next Question</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: Question Palette */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-[20px] bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h4 className="text-[15px] font-semibold text-[#181818]">Question Palette</h4>
              <span className="font-mono text-[12px] text-[#8E8E8E]">
                {answeredCount}/{questions.length}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px] text-[#8E8E8E] pb-4 border-b border-[#E0E0E0]/70">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#181818]" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#BBF451]" />
                <span>Flagged ({flaggedIds.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#F5F5F5] border border-[#E0E0E0]" />
                <span>Remaining ({questions.length - answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full ring-2 ring-[#007AFF] bg-white" />
                <span>Current</span>
              </div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.id]);
                const isFlagged = flaggedIds.includes(q.id);
                const isCurrent = idx === currentIndex;

                let btnStyle = 'bg-[#F5F5F5] text-[#181818] hover:bg-[#EAEAEA]';
                if (isAnswered) btnStyle = 'bg-[#181818] text-white';
                if (isFlagged) btnStyle = 'bg-[#BBF451] text-[#181818]';

                return (
                  <button
                    type="button"
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={cn(
                      'h-10 rounded-[11px] text-[13px] font-semibold transition-all flex items-center justify-center cursor-pointer',
                      btnStyle,
                      isCurrent && 'ring-2 ring-[#007AFF] ring-offset-2'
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
        <DialogContent className="sm:max-w-md rounded-[20px] bg-white border-0 p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[20px] font-semibold text-[#181818]">
              <AlertCircle className="h-5 w-5 text-[#007AFF]" />
              <span>Finish and Submit Exam?</span>
            </DialogTitle>
            <DialogDescription className="text-[14px] text-[#8E8E8E] pt-2">
              You have answered <strong className="text-[#181818]">{answeredCount}</strong> of{' '}
              <strong className="text-[#181818]">{questions.length}</strong> questions.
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
              className="h-[42px] px-4 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[13px] font-semibold cursor-pointer"
            >
              Continue Answering
            </button>
            <button
              type="button"
              onClick={handleSubmitExam}
              className="h-[42px] px-5 rounded-[12px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[13px] font-semibold cursor-pointer"
            >
              Confirm Submission
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

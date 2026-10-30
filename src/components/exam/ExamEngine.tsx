'use client';

import * as React from 'react';
import { Clock, Flag, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { Exam, ExamAttempt } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { recordExamAttempt, recordQuestionMistake, addXP } from '@/lib/store';
import { ExamResultSummary } from './ExamResultSummary';

interface ExamEngineProps {
  exam: Exam;
}

export function ExamEngine({ exam }: ExamEngineProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = React.useState<string[]>([]);
  const [secondsRemaining, setSecondsRemaining] = React.useState(exam.durationMinutes * 60);
  const [isCompleted, setIsCompleted] = React.useState(false);
  const [attemptResult, setAttemptResult] = React.useState<ExamAttempt | null>(null);
  const [submitDialogOpen, setSubmitDialogOpen] = React.useState(false);

  const questions = exam.questions;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  const handleSubmitExam = React.useCallback(() => {
    setSubmitDialogOpen(false);
    setIsCompleted(true);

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
          recordQuestionMistake(q.id);
        }
      }
    });

    Object.keys(topicStats).forEach((topic) => {
      const item = topicStats[topic];
      item.percentage = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
    });

    const netScore = Math.max(0, correct - incorrect * exam.negativeMarkPerWrong);
    const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

    const attempt: ExamAttempt = {
      id: `attempt-${Date.now()}`,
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
      percentileRank: Math.min(96, Math.max(45, Math.round(accuracy * 0.9 + 12))),
      topicBreakdown: topicStats,
    };

    recordExamAttempt(attempt);
    addXP(Math.round(netScore * 10) + 20);
    setAttemptResult(attempt);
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

  // Real-time timer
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
        onRetake={() => {
          setAnswers({});
          setFlaggedIds([]);
          setSecondsRemaining(exam.durationMinutes * 60);
          setIsCompleted(false);
          setAttemptResult(null);
          setCurrentIndex(0);
        }}
      />
    );
  }

  const isCurrentFlagged = flaggedIds.includes(currentQuestion.id);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Sticky Exam Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-card/95 backdrop-blur-md px-4 py-3 shadow-xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-foreground line-clamp-1">{exam.title}</h2>
            <p className="text-xs text-muted-foreground">
              Question {currentIndex + 1} of {questions.length} • {answeredCount} Answered
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Real-time Timer (Section 15) */}
            <div
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold font-mono',
                secondsRemaining < 180
                  ? 'border-rose-500 text-rose-600 bg-rose-50 dark:bg-rose-950/40 animate-pulse'
                  : 'border-border bg-secondary text-foreground'
              )}
            >
              <Clock className="h-4 w-4" />
              <span>{formatTimer(secondsRemaining)} remaining</span>
            </div>

            <Button
              variant="default"
              size="sm"
              onClick={() => setSubmitDialogOpen(true)}
              className="font-bold bg-primary hover:bg-primary/90"
            >
              Submit Exam
            </Button>
          </div>
        </div>
      </header>

      {/* Main Exam Area: Question View + Question Palette */}
      <div className="max-w-6xl mx-auto w-full flex-1 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Question Card */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border/70">
              <span className="text-xs font-bold text-muted-foreground uppercase">
                Question {currentIndex + 1} / {questions.length}
              </span>

              <button
                onClick={() => toggleFlag(currentQuestion.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer',
                  isCurrentFlagged
                    ? 'border-amber-500 bg-amber-500/10 text-amber-600'
                    : 'border-border text-muted-foreground hover:bg-secondary'
                )}
              >
                <Flag className={cn('h-3.5 w-3.5', isCurrentFlagged && 'fill-amber-500')} />
                <span>{isCurrentFlagged ? 'Flagged' : 'Flag for Review'}</span>
              </button>
            </div>

            {/* Question Stem */}
            <h3 className="text-base sm:text-lg font-semibold text-foreground leading-relaxed mb-6">
              {currentQuestion.stem}
            </h3>

            {/* Multiple Choice Options */}
            <div className="space-y-3">
              {currentQuestion.options.map((option) => {
                const isSelected = answers[currentQuestion.id] === option.id;

                return (
                  <div
                    key={option.id}
                    onClick={() => handleSelectOption(option.id)}
                    className={cn(
                      'flex items-center gap-3.5 p-4 rounded-xl border transition-all cursor-pointer select-none',
                      isSelected
                        ? 'border-primary bg-primary/5 text-primary font-semibold ring-1 ring-primary'
                        : 'border-border bg-card hover:bg-secondary/60 text-foreground'
                    )}
                  >
                    <div
                      className={cn(
                        'h-7 w-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 transition-colors',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border text-muted-foreground'
                      )}
                    >
                      {option.label}
                    </div>
                    <span className="text-sm sm:text-base leading-snug">{option.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Buttons: Previous / Next */}
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="gap-1.5 font-bold"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>

            <Button
              variant="default"
              onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIndex === questions.length - 1}
              className="gap-1.5 font-bold"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Right: Question Palette Grid (Section 15) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
              Question Palette
            </h4>

            {/* Status Legend */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground pb-4 mb-4 border-b border-border/70">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-primary" />
                <span>Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                <span>Flagged ({flaggedIds.length})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full border border-border bg-card" />
                <span>Unvisited ({questions.length - answeredCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full ring-2 ring-primary bg-card" />
                <span>Current</span>
              </div>
            </div>

            {/* Question Grid Numbers (1..N) */}
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = Boolean(answers[q.id]);
                const isFlagged = flaggedIds.includes(q.id);
                const isCurrent = idx === currentIndex;

                let btnStyle = 'border-border text-foreground hover:bg-secondary';
                if (isAnswered) {
                  btnStyle = 'bg-primary text-primary-foreground border-primary';
                }
                if (isFlagged) {
                  btnStyle = 'bg-amber-500 text-white border-amber-500';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={cn(
                      'h-10 rounded-xl border text-xs font-bold transition-all flex items-center justify-center relative cursor-pointer',
                      btnStyle,
                      isCurrent && 'ring-2 ring-primary ring-offset-2'
                    )}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-card" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog Before Final Submit */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              <span>Finish and Submit Exam?</span>
            </DialogTitle>
            <DialogDescription className="text-sm pt-2">
              You have answered <strong>{answeredCount}</strong> of{' '}
              <strong>{questions.length}</strong> questions.
              {questions.length - answeredCount > 0 && (
                <span className="block mt-1 text-rose-600 font-semibold">
                  Warning: {questions.length - answeredCount} questions remain unanswered!
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button variant="outline" onClick={() => setSubmitDialogOpen(false)}>
              Continue Answering
            </Button>
            <Button variant="default" onClick={handleSubmitExam} className="font-bold">
              Confirm Submission
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

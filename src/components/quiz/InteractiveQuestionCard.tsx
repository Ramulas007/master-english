'use client';

import * as React from 'react';
import {
  CheckCircle2,
  XCircle,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  ArrowRight,
  Gauge,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, ConfidenceLevel, StudentConfirmedReason } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { recordCalibratedAnswer, confirmStudentErrorReason } from '@/lib/store';
import { RuleExplanationModal } from './RuleExplanationModal';

interface InteractiveQuestionCardProps {
  question: Question;
  questionNumber?: number;
  totalQuestions?: number;
  onNext?: () => void;
  onAnswered?: (result: { questionId: string; selectedOptionId: string; isCorrect: boolean }) => void;
  initialAnswer?: { selectedOptionId: string; isCorrect: boolean };
  showNextButton?: boolean;
}

export function InteractiveQuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onNext,
  onAnswered,
  initialAnswer,
  showNextButton = true,
}: InteractiveQuestionCardProps) {
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(initialAnswer?.selectedOptionId || null);
  const [confidence, setConfidence] = React.useState<ConfidenceLevel>('sure');
  const [isAnswerChecked, setIsAnswerChecked] = React.useState(!!initialAnswer);
  const [isSaved, setIsSaved] = React.useState(false);
  const [showBengali, setShowBengali] = React.useState(false);
  const [ruleModalOpen, setRuleModalOpen] = React.useState(false);
  const [activeTierTab, setActiveTierTab] = React.useState<'simple' | 'shortcut' | 'advanced'>('simple');
  const [confirmedReason, setConfirmedReason] = React.useState<StudentConfirmedReason | null>(null);
  const [calibrationResult, setCalibrationResult] = React.useState<{
    xpGained: number;
    stabilityMultiplier: number;
    recoveryStage: string;
  } | null>(null);

  const [prevQuestionId, setPrevQuestionId] = React.useState(question.id);
  if (prevQuestionId !== question.id) {
    setPrevQuestionId(question.id);
    setSelectedOptionId(initialAnswer?.selectedOptionId || null);
    setIsAnswerChecked(!!initialAnswer);
    setShowBengali(false);
    setCalibrationResult(null);
    setActiveTierTab('simple');
    setConfirmedReason(null);
  }

  const handleConfirmReason = (reason: StudentConfirmedReason) => {
    setConfirmedReason(reason);
    confirmStudentErrorReason(question.id, reason);
  };

  const isCorrect = selectedOptionId === question.correctOptionId;

  const handleSelectOption = (optionId: string) => {
    if (isAnswerChecked) return;
    setSelectedOptionId(optionId);
  };

  const handleCheckAnswer = () => {
    if (!selectedOptionId || isAnswerChecked) return;

    setIsAnswerChecked(true);

    const result = recordCalibratedAnswer({
      questionId: question.id,
      selectedOptionId,
      isCorrect,
      confidence,
    });
    setCalibrationResult(result);
    onAnswered?.({ questionId: question.id, selectedOptionId, isCorrect });

    if (isCorrect) {
      try {
        confetti({
          particleCount: 25,
          spread: 50,
          origin: { y: 0.8 },
          colors: ['#10b981', '#3b82f6', '#f59e0b'],
        });
      } catch {}
    }
  };

  const selectedOption = question.options.find((o) => o.id === selectedOptionId);
  const correctOption = question.options.find((o) => o.id === question.correctOptionId);

  return (
    <div className="w-full max-w-2xl mx-auto rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-sm interactive-lift">
      {/* Header with counter, difficulty, and IRT stats */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-border/70">
        <div className="flex items-center gap-2 flex-wrap">
          {questionNumber && (
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
              Question {questionNumber} {totalQuestions && `of ${totalQuestions}`}
            </span>
          )}
          <Badge
            variant={
              question.difficulty === 'easy'
                ? 'success'
                : question.difficulty === 'medium'
                ? 'warning'
                : 'destructive'
            }
            className="capitalize text-[10px]"
          >
            {question.difficulty}
          </Badge>

          {question.psychometrics && (
            <span className="text-[10px] font-mono text-muted-foreground hidden sm:inline-flex items-center gap-1 bg-secondary px-2 py-0.5 rounded-md border border-border/50">
              <Gauge className="h-3 w-3 text-primary" />
              Cohort: {question.psychometrics.cohortAccuracy}% Acc
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {question.bengaliStem && (
            <button
              onClick={() => setShowBengali(!showBengali)}
              className="text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              {showBengali ? 'Hide বাংলা' : 'বাংলা অনুবাদ'}
            </button>
          )}

          <button
            onClick={() => setIsSaved(!isSaved)}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            title={isSaved ? 'Remove Bookmark' : 'Save Question'}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4 text-primary fill-primary" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Question Stem */}
      <div className="mb-6 space-y-2">
        <h3 className="text-base sm:text-lg font-semibold text-foreground leading-relaxed">
          {question.stem}
        </h3>
        {showBengali && question.bengaliStem && (
          <p className="text-sm text-muted-foreground font-serif bg-secondary/50 p-2.5 rounded-xl border border-border/50">
            {question.bengaliStem}
          </p>
        )}
      </div>

      {/* Multiple Choice Options */}
      <div className="space-y-3 mb-6">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const isOptionCorrect = option.id === question.correctOptionId;

          let optionStyle = 'border-border bg-card hover:bg-secondary/60 text-foreground';
          let circleStyle = 'border-border text-muted-foreground bg-background';

          if (isAnswerChecked) {
            if (isOptionCorrect) {
              optionStyle =
                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500';
              circleStyle = 'border-emerald-500 bg-emerald-500 text-white';
            } else if (isSelected && !isOptionCorrect) {
              optionStyle =
                'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 font-semibold ring-1 ring-rose-500';
              circleStyle = 'border-rose-500 bg-rose-500 text-white';
            } else {
              optionStyle = 'border-border/50 opacity-60 bg-muted text-muted-foreground';
            }
          } else if (isSelected) {
            optionStyle =
              'border-primary bg-primary/5 text-primary font-semibold ring-1 ring-primary';
            circleStyle = 'border-primary bg-primary text-primary-foreground';
          }

          return (
            <div
              key={option.id}
              onClick={() => handleSelectOption(option.id)}
              className={cn(
                'flex items-center gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-all select-none',
                isAnswerChecked ? 'cursor-default' : 'cursor-pointer',
                optionStyle
              )}
            >
              <div
                className={cn(
                  'h-7 w-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 transition-colors',
                  circleStyle
                )}
              >
                {isAnswerChecked && isOptionCorrect ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : isAnswerChecked && isSelected && !isOptionCorrect ? (
                  <XCircle className="h-4 w-4" />
                ) : (
                  option.label
                )}
              </div>
              <span className="text-sm sm:text-base leading-snug flex-1">{option.text}</span>
            </div>
          );
        })}
      </div>

      {/* Confidence Selector & Check Answer CTA (Section 2.1 Calibration Matrix) */}
      {!isAnswerChecked && (
        <div className="space-y-4 pt-2 border-t border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                How sure are you? (Confidence Level)
              </span>
              <p className="text-[11px] text-muted-foreground">
                Calibrates memory retention and detects misconceptions.
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-secondary rounded-xl border border-border">
              <button
                type="button"
                onClick={() => setConfidence('sure')}
                className={cn(
                  'px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer',
                  confidence === 'sure'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                🎯 Sure (১০০%)
              </button>
              <button
                type="button"
                onClick={() => setConfidence('fifty_fifty')}
                className={cn(
                  'px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer',
                  confidence === 'fifty_fifty'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                🤔 50/50
              </button>
              <button
                type="button"
                onClick={() => setConfidence('guess')}
                className={cn(
                  'px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer',
                  confidence === 'guess'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                🎲 Guess
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleCheckAnswer}
              disabled={!selectedOptionId}
              className="w-full sm:w-auto font-bold px-8 h-12 cursor-pointer"
            >
              Check Answer
            </Button>
          </div>
        </div>
      )}

      {/* Immediate Educational Explanation Box with 3-Tier Pedagogy */}
      {isAnswerChecked && (
        <div
          className={cn(
            'p-4 sm:p-5 rounded-2xl border space-y-4 animate-in fade-in-50 duration-300',
            isCorrect
              ? 'bg-emerald-50/70 border-emerald-300 dark:bg-emerald-950/30 dark:border-emerald-800'
              : 'bg-rose-50/70 border-rose-300 dark:bg-rose-950/30 dark:border-rose-800'
          )}
        >
          {/* Status Header & Calibration Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-bold text-emerald-900 dark:text-emerald-200">
                    ✓ Correct Answer!
                  </span>
                  {calibrationResult && (
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-200/60 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" /> +{calibrationResult.xpGained} XP
                    </span>
                  )}
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  <span className="font-bold text-rose-900 dark:text-rose-200">
                    ✕ Not quite right
                  </span>
                </>
              )}
            </div>

            {/* Cognitive Matrix Feedback */}
            <div className="flex items-center gap-2">
              {isCorrect && confidence === 'sure' && (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 dark:bg-emerald-900/60 dark:text-emerald-200 px-2 py-0.5 rounded-md">
                  Solid Mastery (+120% Stability)
                </span>
              )}
              {isCorrect && confidence === 'guess' && (
                <span className="text-[11px] font-bold text-amber-700 bg-amber-100 dark:bg-amber-900/60 dark:text-amber-200 px-2 py-0.5 rounded-md">
                  Lucky Guess (Re-verify in 24h)
                </span>
              )}
              {!isCorrect && confidence === 'sure' && (
                <span className="text-[11px] font-bold text-rose-700 bg-rose-100 dark:bg-rose-900/60 dark:text-rose-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <Zap className="h-3 w-3" /> Deep Misconception (Stage 1)
                </span>
              )}
              {!isCorrect && confidence !== 'sure' && (
                <span className="text-[11px] font-bold text-muted-foreground bg-secondary px-2 py-0.5 rounded-md">
                  Knowledge Gap
                </span>
              )}

              {question.ruleSummary && (
                <button
                  onClick={() => setRuleModalOpen(true)}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Rule</span>
                </button>
              )}
            </div>
          </div>

          {/* Answer Diagnostic Comparison */}
          {!isCorrect && (
            <div className="text-xs sm:text-sm font-medium space-y-2 text-foreground/90 bg-card/70 p-3 rounded-xl border border-border/50">
              <div className="space-y-1">
                <p>
                  <strong className="text-rose-700 dark:text-rose-400">Your answer:</strong>{' '}
                  {selectedOption?.label}. {selectedOption?.text}
                </p>
                <p>
                  <strong className="text-emerald-700 dark:text-emerald-400">Correct answer:</strong>{' '}
                  {correctOption?.label}. {correctOption?.text}
                </p>
              </div>

              {question.tieredExplanation?.commonMisconception && (
                <p className="text-rose-600 dark:text-rose-400 pt-1 text-xs border-t border-border/40">
                  <strong>কমন ভুল কেন হয়:</strong> {question.tieredExplanation.commonMisconception}
                </p>
              )}

              {/* Student Self-Reflection / Reason Confirmation */}
              <div className="pt-2 border-t border-border/40">
                <span className="text-[11px] font-bold text-muted-foreground block mb-1.5">
                  ভুল হওয়ার মূল কারণ কী ছিল? (ঐচ্ছিক প্রতিক্রিয়া):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'careless_click', label: '⚡ অসাবধানতাবশত ক্লিক' },
                    { id: 'misread_stem', label: '🔍 প্রশ্ন ভুল পড়েছি' },
                    { id: 'unknown_rule', label: '📚 নিয়মটি জানা ছিল না' },
                    { id: 'confusing_distractor', label: '🌀 অপশনটি ট্রিকি ছিল' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleConfirmReason(item.id as StudentConfirmedReason)}
                      className={cn(
                        'text-[10px] px-2 py-1 rounded-md font-semibold border transition-all cursor-pointer',
                        confirmedReason === item.id
                          ? 'bg-primary text-primary-foreground border-primary font-bold shadow-xs'
                          : 'bg-secondary/70 border-border text-foreground hover:bg-secondary'
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3-Tiered Bengali Pedagogy Tabs */}
          <div className="bg-card rounded-xl border border-border/70 overflow-hidden shadow-xs">
            <div className="flex border-b border-border bg-secondary/40 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTierTab('simple')}
                className={cn(
                  'flex-1 py-2 px-3 text-center border-b-2 transition-all cursor-pointer',
                  activeTierTab === 'simple'
                    ? 'border-primary text-primary bg-card font-extrabold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                ১. সহজ বাংলা ব্যাখ্যা
              </button>
              <button
                type="button"
                onClick={() => setActiveTierTab('shortcut')}
                className={cn(
                  'flex-1 py-2 px-3 text-center border-b-2 transition-all cursor-pointer',
                  activeTierTab === 'shortcut'
                    ? 'border-primary text-primary bg-card font-extrabold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                ২. পরীক্ষার শর্টকাট ও ট্র্যাপ
              </button>
              <button
                type="button"
                onClick={() => setActiveTierTab('advanced')}
                className={cn(
                  'flex-1 py-2 px-3 text-center border-b-2 transition-all cursor-pointer',
                  activeTierTab === 'advanced'
                    ? 'border-primary text-primary bg-card font-extrabold'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                ৩. বিস্তারিত ব্যাকরণ
              </button>
            </div>

            <div className="p-3.5 text-xs sm:text-sm text-foreground/90 leading-relaxed font-sans">
              {activeTierTab === 'simple' && (
                <div className="space-y-1">
                  <p className="font-serif">
                    {question.tieredExplanation?.simpleBn ||
                      question.bengaliExplanation ||
                      question.explanation}
                  </p>
                </div>
              )}

              {activeTierTab === 'shortcut' && (
                <div className="space-y-1">
                  {question.tieredExplanation?.examTipBn ? (
                    <p className="font-serif text-foreground">
                      {question.tieredExplanation.examTipBn}
                    </p>
                  ) : (
                    <p className="font-serif text-muted-foreground">
                      {question.ruleSummary || 'নিয়মিত অনুশীলনের মাধ্যমে এই ধরনের প্রশ্ন দ্রুত সমাধান করা যায়।'}
                    </p>
                  )}
                </div>
              )}

              {activeTierTab === 'advanced' && (
                <div className="space-y-1 font-mono text-xs">
                  <p className="font-sans text-foreground/90">
                    {question.tieredExplanation?.advancedEn || question.explanation}
                  </p>
                  {question.ruleSummary && (
                    <p className="text-primary font-semibold pt-1 border-t border-border/40">
                      Grammar Formula: {question.ruleSummary}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Row & Provenance Details */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-muted-foreground space-y-0.5">
              {question.provenanceDetails ? (
                <span>
                  <strong>উৎস:</strong> {question.provenanceDetails.exam} ({question.provenanceDetails.year})
                  {question.provenanceDetails.pageNumber && (
                    <span> • Master English পৃ. {question.provenanceDetails.pageNumber}</span>
                  )}
                </span>
              ) : (
                question.provenance && (
                  <span>
                    Source: {question.provenance.source} ({question.provenance.year || 'Past Paper'})
                  </span>
                )
              )}
            </div>

            {showNextButton && onNext && (
              <Button onClick={onNext} size="sm" className="gap-1.5 font-bold ml-auto cursor-pointer">
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Grammar Rule Modal */}
      <RuleExplanationModal
        open={ruleModalOpen}
        onOpenChange={setRuleModalOpen}
        ruleTitle={question.subtopic || 'Grammar Rule'}
        ruleSummary={question.ruleSummary}
        bengaliExplanation={question.bengaliExplanation}
      />
    </div>
  );
}

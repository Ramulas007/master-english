'use client';

import * as React from 'react';
import {
  Check,
  X,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  Gauge,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, ConfidenceLevel, StudentConfirmedReason } from '@/lib/types';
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
  const [selectedOptionId, setSelectedOptionId] = React.useState<string | null>(
    initialAnswer?.selectedOptionId || null
  );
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
          particleCount: 24,
          spread: 50,
          origin: { y: 0.8 },
          colors: ['#BBF451', '#007AFF', '#181818'],
        });
      } catch {}
    }
  };

  const selectedOption = question.options.find((o) => o.id === selectedOptionId);
  const correctOption = question.options.find((o) => o.id === question.correctOptionId);

  const diffStyle =
    question.difficulty === 'easy'
      ? 'bg-[#BBF451] text-[#181818]'
      : question.difficulty === 'medium'
      ? 'bg-[#F5F5F5] text-[#181818]'
      : 'bg-[#181818] text-white';

  return (
    <div className="w-full rounded-[20px] bg-white p-6 sm:p-8 space-y-6">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E0E0E0]/70">
        <div className="flex items-center gap-2 flex-wrap">
          {questionNumber && (
            <span className="font-mono text-[12px] uppercase tracking-wider text-[#8E8E8E]">
              Question {questionNumber} {totalQuestions && `/ ${totalQuestions}`}
            </span>
          )}
          <span className={cn('px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize', diffStyle)}>
            {question.difficulty}
          </span>

          {question.psychometrics && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F5F5F5] font-mono text-[11px] text-[#8E8E8E]">
              <Gauge className="h-3 w-3 text-[#007AFF]" />
              {question.psychometrics.cohortAccuracy}% Cohort Acc
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {question.bengaliStem && (
            <button
              type="button"
              onClick={() => setShowBengali(!showBengali)}
              className="px-3 py-1.5 rounded-[10px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[12px] font-semibold text-[#181818] transition-colors cursor-pointer"
            >
              {showBengali ? 'Hide বাংলা' : 'বাংলা অনুবাদ'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className={cn(
              'h-9 w-9 rounded-[10px] flex items-center justify-center transition-colors cursor-pointer',
              isSaved
                ? 'bg-[#181818] text-[#BBF451]'
                : 'bg-[#F5F5F5] text-[#8E8E8E] hover:text-[#181818]'
            )}
            title={isSaved ? 'Remove Bookmark' : 'Save Question'}
          >
            {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Question Stem */}
      <div className="space-y-3">
        <h3 className="text-[18px] sm:text-[20px] font-semibold text-[#181818] leading-relaxed tracking-[-0.01em]">
          {question.stem}
        </h3>
        {showBengali && question.bengaliStem && (
          <p className="text-[14px] text-[#8E8E8E] bg-[#F5F5F5] px-4 py-3 rounded-[12px]">
            {question.bengaliStem}
          </p>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-2.5">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const isOptionCorrect = option.id === question.correctOptionId;

          let optionStyle = 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]';
          let circleStyle = 'bg-white text-[#181818]';

          if (isAnswerChecked) {
            if (isOptionCorrect) {
              optionStyle = 'bg-[#BBF451] text-[#181818] font-semibold';
              circleStyle = 'bg-[#181818] text-[#BBF451]';
            } else if (isSelected && !isOptionCorrect) {
              optionStyle = 'bg-rose-50 ring-1 ring-rose-300 text-rose-900 font-semibold';
              circleStyle = 'bg-rose-600 text-white';
            } else {
              optionStyle = 'bg-[#F5F5F5]/60 text-[#8E8E8E]';
              circleStyle = 'bg-white/70 text-[#8E8E8E]';
            }
          } else if (isSelected) {
            optionStyle = 'bg-[#181818] text-white font-semibold';
            circleStyle = 'bg-[#BBF451] text-[#181818]';
          }

          return (
            <button
              type="button"
              key={option.id}
              onClick={() => handleSelectOption(option.id)}
              disabled={isAnswerChecked}
              className={cn(
                'w-full flex items-center gap-3.5 px-4 py-3.5 rounded-[14px] text-left transition-colors select-none',
                isAnswerChecked ? 'cursor-default' : 'cursor-pointer',
                optionStyle
              )}
            >
              <span
                className={cn(
                  'h-8 w-8 rounded-[10px] flex items-center justify-center text-[12px] font-semibold shrink-0 transition-colors',
                  circleStyle
                )}
              >
                {isAnswerChecked && isOptionCorrect ? (
                  <Check className="h-4 w-4 stroke-[2.5]" />
                ) : isAnswerChecked && isSelected && !isOptionCorrect ? (
                  <X className="h-4 w-4 stroke-[2.5]" />
                ) : (
                  option.label
                )}
              </span>
              <span className="text-[15px] leading-snug flex-1">{option.text}</span>
            </button>
          );
        })}
      </div>

      {/* Confidence Selector & Check CTA */}
      {!isAnswerChecked && (
        <div className="pt-4 border-t border-[#E0E0E0]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[12px] font-semibold text-[#8E8E8E]">Confidence:</span>
            <div className="inline-flex items-center gap-1 p-1 rounded-[12px] bg-[#F5F5F5]">
              {[
                { id: 'sure', label: 'Sure (100%)' },
                { id: 'fifty_fifty', label: '50 / 50' },
                { id: 'guess', label: 'Guess' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setConfidence(item.id as ConfidenceLevel)}
                  className={cn(
                    'px-3 py-1.5 rounded-[9px] text-[12px] font-semibold transition-colors cursor-pointer',
                    confidence === item.id
                      ? 'bg-[#181818] text-white'
                      : 'text-[#8E8E8E] hover:text-[#181818]'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleCheckAnswer}
            disabled={!selectedOptionId}
            className="h-[46px] px-7 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-40 text-white text-[14px] font-semibold transition-colors cursor-pointer"
          >
            Check Answer
          </button>
        </div>
      )}

      {/* Diagnostic Explanation Panel */}
      {isAnswerChecked && (
        <div className="rounded-[18px] bg-[#F5F5F5] p-5 space-y-4 animate-in">
          {/* Status Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <>
                  <span className="px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[12px] font-semibold">
                    Correct Answer
                  </span>
                  {calibrationResult && (
                    <span className="px-2.5 py-1 rounded-full bg-[#181818] text-[#BBF451] font-mono text-[11px] font-semibold">
                      +{calibrationResult.xpGained} XP
                    </span>
                  )}
                </>
              ) : (
                <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-[12px] font-semibold">
                  Not quite right
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {isCorrect && confidence === 'sure' && (
                <span className="text-[12px] font-semibold text-[#181818]">
                  Solid Mastery (+120% Stability)
                </span>
              )}
              {isCorrect && confidence === 'guess' && (
                <span className="text-[12px] font-semibold text-[#8E8E8E]">
                  Lucky Guess · Re-verify in 24h
                </span>
              )}
              {!isCorrect && confidence === 'sure' && (
                <span className="text-[12px] font-semibold text-rose-600">
                  Deep Misconception · Stage 1
                </span>
              )}
              {question.ruleSummary && (
                <button
                  type="button"
                  onClick={() => setRuleModalOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[12px] font-semibold text-[#007AFF] hover:bg-[#007AFF] hover:text-white transition-colors cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Rule</span>
                </button>
              )}
            </div>
          </div>

          {/* Wrong Answer Comparison */}
          {!isCorrect && (
            <div className="rounded-[14px] bg-white p-4 space-y-3 text-[13px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <p className="text-rose-700">
                  <strong className="font-semibold">Your answer:</strong> {selectedOption?.label}. {selectedOption?.text}
                </p>
                <p className="text-[#181818]">
                  <strong className="font-semibold text-[#007AFF]">Correct:</strong> {correctOption?.label}. {correctOption?.text}
                </p>
              </div>

              {question.tieredExplanation?.commonMisconception && (
                <p className="pt-2 border-t border-[#E0E0E0]/60 text-[13px] text-[#8E8E8E]">
                  <strong className="text-[#181818]">কমন ভুল কেন হয়:</strong> {question.tieredExplanation.commonMisconception}
                </p>
              )}

              <div className="pt-2 border-t border-[#E0E0E0]/60 space-y-2">
                <span className="text-[12px] font-semibold text-[#8E8E8E] block">
                  ভুল হওয়ার মূল কারণ কী ছিল? (ঐচ্ছিক)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'careless_click', label: 'অসাবধানতাবশত ক্লিক' },
                    { id: 'misread_stem', label: 'প্রশ্ন ভুল পড়েছি' },
                    { id: 'unknown_rule', label: 'নিয়মটি জানা ছিল না' },
                    { id: 'confusing_distractor', label: 'অপশনটি ট্রিকি ছিল' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleConfirmReason(item.id as StudentConfirmedReason)}
                      className={cn(
                        'px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer',
                        confirmedReason === item.id
                          ? 'bg-[#181818] text-white'
                          : 'bg-[#F5F5F5] text-[#181818] hover:bg-[#EAEAEA]'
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
          <div className="rounded-[14px] bg-white p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5 p-1 rounded-[12px] bg-[#F5F5F5]">
              {[
                { id: 'simple', label: '১. সহজ বাংলা ব্যাখ্যা' },
                { id: 'shortcut', label: '২. পরীক্ষার শর্টকাট ও ট্র্যাপ' },
                { id: 'advanced', label: '৩. বিস্তারিত ব্যাকরণ' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTierTab(tab.id as 'simple' | 'shortcut' | 'advanced')}
                  className={cn(
                    'flex-1 py-2 px-3 rounded-[9px] text-[12px] font-semibold transition-colors cursor-pointer',
                    activeTierTab === tab.id
                      ? 'bg-[#181818] text-white'
                      : 'text-[#8E8E8E] hover:text-[#181818]'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="text-[14px] text-[#181818] leading-relaxed px-1">
              {activeTierTab === 'simple' && (
                <p>
                  {question.tieredExplanation?.simpleBn ||
                    question.bengaliExplanation ||
                    question.explanation}
                </p>
              )}

              {activeTierTab === 'shortcut' && (
                <p>
                  {question.tieredExplanation?.examTipBn ||
                    question.ruleSummary ||
                    'নিয়মিত অনুশীলনের মাধ্যমে এই ধরনের প্রশ্ন দ্রুত সমাধান করা যায়।'}
                </p>
              )}

              {activeTierTab === 'advanced' && (
                <div className="space-y-2">
                  <p>{question.tieredExplanation?.advancedEn || question.explanation}</p>
                  {question.ruleSummary && (
                    <p className="text-[13px] font-semibold text-[#007AFF] pt-2 border-t border-[#E0E0E0]/60">
                      Formula: {question.ruleSummary}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Provenance & Continue Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="text-[12px] text-[#8E8E8E]">
              {question.provenanceDetails ? (
                <span>
                  <strong className="text-[#181818]">উৎস:</strong> {question.provenanceDetails.exam} ({question.provenanceDetails.year})
                  {question.provenanceDetails.pageNumber && ` · পৃ. ${question.provenanceDetails.pageNumber}`}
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
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center justify-center gap-2 h-[42px] px-5 rounded-[12px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[13px] font-semibold transition-colors ml-auto cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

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

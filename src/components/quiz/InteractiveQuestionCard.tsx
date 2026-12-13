'use client';

import * as React from 'react';
import {
  Check,
  X,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Question, ConfidenceLevel, StudentConfirmedReason } from '@/lib/types';
import { cn } from '@/lib/utils';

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
  // Confidence starts unset everywhere — nothing is pre-selected.
  // The student must pick Sure, 50/50 or Guess before checking.
  const [confidence, setConfidence] = React.useState<ConfidenceLevel | null>(null);
  const [isAnswerChecked, setIsAnswerChecked] = React.useState(!!initialAnswer);
  const [isSaved, setIsSaved] = React.useState(false);
  const [showBengali, setShowBengali] = React.useState(false);
  const [ruleModalOpen, setRuleModalOpen] = React.useState(false);
  const [confirmedReason, setConfirmedReason] = React.useState<StudentConfirmedReason | null>(null);

  const [prevQuestionId, setPrevQuestionId] = React.useState(question.id);
  if (prevQuestionId !== question.id) {
    setPrevQuestionId(question.id);
    setSelectedOptionId(initialAnswer?.selectedOptionId || null);
    setIsAnswerChecked(!!initialAnswer);
    setShowBengali(false);
    setConfidence(null);
    setConfirmedReason(null);
  }

  const handleConfirmReason = (reason: StudentConfirmedReason) => {
    setConfirmedReason(reason);
  };

  const isCorrect = selectedOptionId === question.correctOptionId;

  const handleSelectOption = (optionId: string) => {
    if (isAnswerChecked) return;
    setSelectedOptionId(optionId);
  };

  const handleCheckAnswer = () => {
    if (!selectedOptionId || !confidence || isAnswerChecked) return;

    setIsAnswerChecked(true);
    // No local mastery is recorded here: dashboard numbers come only
    // from real submitted attempts (server stats), so a single practice
    // check cannot inflate them. The parent decides what a
    // correct answer means (for real mistakes: clear the record).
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
      ? 'bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B]'
      : question.difficulty === 'medium'
      ? 'bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#181818] max-md:text-[#14201B]'
      : 'bg-[#181818] max-md:bg-[#0B3D2E] text-white';

  return (
    <div className="w-full min-w-0 rounded-[20px] bg-white p-4 sm:p-8 space-y-5 sm:space-y-6 max-md:rounded-[26px] max-md:p-[22px] max-md:shadow-[0_10px_28px_rgba(11,61,46,0.09)] max-md:border max-md:border-[#E7EFE9]">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 pb-3 sm:pb-4 border-b border-[#E0E0E0]/70 max-md:border-[#E7EFE9]">
        <div className="flex items-center gap-2 flex-wrap">
          {questionNumber && (
            <span className="font-mono text-[13px] sm:text-[12px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#0B7A55]">
              Question {questionNumber} {totalQuestions && `/ ${totalQuestions}`}
            </span>
          )}
          <span className={cn('px-2.5 py-1 sm:py-0.5 rounded-full text-xs sm:text-[11px] font-semibold max-md:font-bold capitalize', diffStyle)}>
            {question.difficulty}
          </span>

        </div>

        <div className="flex shrink-0 items-center gap-2">
          {question.bengaliStem && (
            <button
              type="button"
              onClick={() => setShowBengali(!showBengali)}
              className="min-h-[44px] sm:min-h-0 px-3.5 sm:px-3 py-2 sm:py-1.5 rounded-[10px] bg-[#F5F5F5] max-md:bg-[#EFF7E4] hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4] max-md:rounded-full text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B] transition-colors cursor-pointer"
            >
              {showBengali ? 'Hide বাংলা' : 'বাংলা অনুবাদ'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSaved(!isSaved)}
            className={cn(
              'h-11 w-11 sm:h-9 sm:w-9 shrink-0 rounded-[10px] flex items-center justify-center transition-colors cursor-pointer max-md:rounded-[14px]',
              isSaved
                ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-[#BBF451] max-md:text-[#B8E62E]'
                : 'bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#8E8E8E] max-md:text-[#5C6B63] hover:text-[#181818]'
            )}
            title={isSaved ? 'Remove Bookmark' : 'Save Question'}
          >
            {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Question Stem */}
      <div className="space-y-3">
        <h3 className="min-w-0 break-words text-[18px] sm:text-[20px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B] leading-relaxed tracking-[-0.01em] max-md:text-[21px] max-md:leading-[1.45]">
          {question.stem}
        </h3>
        {showBengali && question.bengaliStem && (
          <p className="min-w-0 break-words text-[15px] sm:text-[14px] leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63] bg-[#F5F5F5] max-md:bg-[#EFF7E4] px-4 py-3.5 sm:py-3 rounded-[12px] max-md:rounded-[16px]">
            {question.bengaliStem}
          </p>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 gap-2.5">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const isOptionCorrect = option.id === question.correctOptionId;

          let optionStyle = 'bg-[#F5F5F5] max-md:bg-white hover:bg-[#EAEAEA] max-md:hover:bg-[#F2FAE9] text-[#181818] max-md:text-[#14201B] max-md:border-[#E7EFE9]';
          let circleStyle = 'bg-white max-md:bg-[#EFF7E4] text-[#181818] max-md:text-[#0B7A55]';

          if (isAnswerChecked) {
            if (isOptionCorrect) {
              optionStyle = 'bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#0B3D2E] font-semibold max-md:font-bold max-md:border-[#0B7A55]';
              circleStyle = 'bg-[#181818] max-md:bg-[#0B3D2E] text-[#BBF451] max-md:text-[#B8E62E]';
            } else if (isSelected && !isOptionCorrect) {
              optionStyle = 'bg-rose-50 ring-1 ring-rose-300 text-rose-900 font-semibold max-md:font-bold max-md:border-rose-300';
              circleStyle = 'bg-rose-600 text-white';
            } else {
              optionStyle = 'bg-[#F5F5F5]/60 max-md:bg-white text-[#8E8E8E] max-md:text-[#5C6B63] max-md:border-[#E7EFE9]';
              circleStyle = 'bg-white/70 text-[#8E8E8E] max-md:text-[#5C6B63]';
            }
          } else if (isSelected) {
            optionStyle = 'bg-[#181818] max-md:bg-[#F2FAE9] text-white max-md:text-[#14201B] font-semibold max-md:font-bold max-md:border-[#0B7A55]';
            circleStyle = 'bg-[#BBF451] max-md:bg-[#0B7A55] text-[#181818] max-md:text-white';
          }

          return (
            <button
              type="button"
              key={option.id}
              onClick={() => handleSelectOption(option.id)}
              disabled={isAnswerChecked}
              className={cn(
                'min-h-[56px] sm:min-h-0 w-full flex items-center gap-3.5 px-4 py-3.5 rounded-[14px] text-left transition-colors select-none max-md:min-h-[64px] max-md:rounded-[19px] max-md:border-2 max-md:gap-[13px] max-md:py-4 max-md:shadow-[0_6px_18px_rgba(11,61,46,0.05)]',
                isAnswerChecked ? 'cursor-default' : 'cursor-pointer',
                optionStyle
              )}
            >
              <span
                className={cn(
                  'h-8 w-8 rounded-[10px] flex items-center justify-center text-[12px] font-semibold shrink-0 transition-colors max-md:h-[34px] max-md:w-[34px] max-md:rounded-full max-md:text-[15px] max-md:font-extrabold',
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
              <span className="min-w-0 break-words text-base sm:text-[15px] leading-relaxed sm:leading-snug flex-1">{option.text}</span>
            </button>
          );
        })}
      </div>

      {/* Confidence Selector & Check CTA */}
      {!isAnswerChecked && (
        <div className="pt-4 border-t border-[#E0E0E0]/70 max-md:border-[#E7EFE9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63]">Confidence:{!confidence ? ' choose how sure you are' : ''}</span>
            <div className="flex w-full sm:inline-flex sm:w-auto items-center gap-1 p-1 rounded-[12px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-full max-md:p-1.5 max-md:border max-md:border-[#E7EFE9]">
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
                    'min-h-[44px] sm:min-h-0 flex-1 sm:flex-none px-3 py-2.5 sm:py-1.5 rounded-[9px] text-[13px] sm:text-[12px] font-semibold max-md:font-bold transition-colors cursor-pointer max-md:rounded-full',
                    confidence === item.id
                      ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-white'
                      : 'text-[#8E8E8E] max-md:text-[#5C6B63] hover:text-[#181818]'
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
            disabled={!selectedOptionId || !confidence}
            className="h-[52px] sm:h-[46px] w-full sm:w-auto px-7 rounded-[14px] bg-[#007AFF] max-md:bg-[#0B3D2E] hover:bg-[#0061D6] max-md:hover:bg-[#0B7A55] disabled:opacity-40 text-white max-md:h-[56px] max-md:rounded-[19px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] text-[15px] sm:text-[14px] font-semibold max-md:font-bold transition-colors cursor-pointer"
          >
            Check Answer
          </button>
        </div>
      )}

      {/* Diagnostic Explanation Panel */}
      {isAnswerChecked && (
        <div className="rounded-[18px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] p-4 sm:p-5 space-y-4 animate-in max-md:rounded-[24px] max-md:border max-md:border-[#E7EFE9]">
          {/* Status Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isCorrect ? (
                <span className="px-3.5 sm:px-3 py-1.5 sm:py-1 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[13px] sm:text-[12px] font-semibold max-md:font-bold">
                  Correct Answer
                </span>
              ) : (
                <span className="px-3.5 sm:px-3 py-1.5 sm:py-1 rounded-full bg-rose-100 text-rose-700 text-[13px] sm:text-[12px] font-semibold max-md:font-bold">
                  Not quite right
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {isCorrect && confidence === 'sure' && (
                <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold leading-relaxed text-[#181818] max-md:text-[#14201B]">
                  Solid Mastery (+120% Stability)
                </span>
              )}
              {isCorrect && confidence === 'guess' && (
                <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63]">
                  Lucky Guess · Re-verify in 24h
                </span>
              )}
              {!isCorrect && confidence === 'sure' && (
                <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold leading-relaxed text-rose-600">
                  Deep Misconception · Stage 1
                </span>
              )}
              {question.ruleSummary && (
                <button
                  type="button"
                  onClick={() => setRuleModalOpen(true)}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1 px-3.5 sm:px-3 py-2 sm:py-1 rounded-full bg-white text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#007AFF] max-md:text-[#0B7A55] hover:bg-[#007AFF] max-md:hover:bg-[#0B7A55] hover:text-white transition-colors cursor-pointer max-md:border max-md:border-[#E7EFE9]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Rule</span>
                </button>
              )}
            </div>
          </div>

          {/* Wrong Answer Comparison */}
          {!isCorrect && (
            <div className="rounded-[14px] bg-white max-md:rounded-[20px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] p-4 space-y-3 text-sm sm:text-[13px] leading-relaxed">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <p className="min-w-0 break-words text-rose-700">
                  <strong className="font-semibold max-md:font-bold">Your answer:</strong> {selectedOption?.label}. {selectedOption?.text}
                </p>
                <p className="min-w-0 break-words text-[#181818] max-md:text-[#14201B]">
                  <strong className="font-semibold max-md:font-bold text-[#007AFF] max-md:text-[#0B7A55]">Correct:</strong> {correctOption?.label}. {correctOption?.text}
                </p>
              </div>

              {question.tieredExplanation?.commonMisconception && (
                <p className="min-w-0 break-words pt-2 border-t border-[#E0E0E0]/60 max-md:border-[#E7EFE9] text-sm sm:text-[13px] leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63]">
                  <strong className="text-[#181818] max-md:text-[#14201B]">কমন ভুল কেন হয়:</strong> {question.tieredExplanation.commonMisconception}
                </p>
              )}

              <div className="pt-2 border-t border-[#E0E0E0]/60 max-md:border-[#E7EFE9] space-y-2">
                <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63] block">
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
                        'min-h-[44px] sm:min-h-0 px-3.5 sm:px-3 py-2 sm:py-1 rounded-full text-left text-[13px] sm:text-[11px] font-semibold max-md:font-bold leading-snug transition-colors cursor-pointer max-md:border max-md:border-[#E7EFE9]',
                        confirmedReason === item.id
                          ? 'bg-[#181818] max-md:bg-[#0B3D2E] text-white'
                          : 'bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#181818] max-md:text-[#14201B] hover:bg-[#EAEAEA] max-md:hover:bg-[#EFF7E4]'
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Why this is the answer — one honest explanation. The three
              Bengali tabs used to sit here, but no tiered Bengali,
              shortcut/trap or detailed-grammar content exists anywhere:
              all three tabs fell back to the same English paragraph, so
              the tab pretence is gone. When a per-question explanation
              exists it is shown; otherwise the topic rule; otherwise the
              card says plainly that no explanation is written yet. */}
          <div className="rounded-[14px] bg-white max-md:rounded-[20px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] p-4 space-y-2">
            <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#8E8E8E] max-md:text-[#0B7A55] block">
              Why this is the answer
            </span>
            {question.explanation ? (
              <p className="min-w-0 break-words text-[15px] sm:text-[14px] text-[#181818] max-md:text-[#14201B] leading-relaxed">{question.explanation}</p>
            ) : question.ruleSummary ? (
              <p className="min-w-0 break-words text-[15px] sm:text-[14px] text-[#181818] max-md:text-[#14201B] leading-relaxed">
                <span className="font-semibold max-md:font-bold">Topic rule: </span>
                {question.ruleSummary}
              </p>
            ) : (
              <p className="min-w-0 break-words text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed">
                No explanation is written for this question yet.
              </p>
            )}
          </div>

          {/* Provenance & Continue Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="min-w-0 break-words text-[13px] sm:text-[12px] leading-relaxed text-[#8E8E8E] max-md:text-[#5C6B63]">
              {question.provenanceDetails ? (
                <span>
                  <strong className="text-[#181818] max-md:text-[#14201B]">উৎস:</strong> {question.provenanceDetails.exam} ({question.provenanceDetails.year})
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
                className="inline-flex items-center justify-center gap-2 h-[52px] sm:h-[42px] w-full sm:w-auto px-5 rounded-[12px] bg-[#007AFF] max-md:bg-[#0B3D2E] hover:bg-[#0061D6] max-md:hover:bg-[#0B7A55] text-white max-md:h-[56px] max-md:rounded-[19px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] text-[15px] sm:text-[13px] font-semibold max-md:font-bold transition-colors sm:ml-auto cursor-pointer"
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

'use client';

import * as React from 'react';
import Link from 'next/link';
import { RotateCcw, CheckCircle, ArrowRight } from 'lucide-react';
import { getMistakeQuestions, getCalibratedMistakes, isDemoStudent } from '@/lib/store';
import { Question, MistakeRecord } from '@/lib/types';
import { InteractiveQuestionCard } from '@/components/quiz/InteractiveQuestionCard';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function MistakesPracticePage() {
  const isHydrated = useHasHydrated();
  const [mistakesData, setMistakesData] = React.useState<Question[]>(getMistakeQuestions);
  const [calibratedMistakes, setCalibratedMistakes] = React.useState<Record<string, MistakeRecord>>(
    getCalibratedMistakes
  );
  const [isPracticing, setIsPracticing] = React.useState(false);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const demoAccount = isDemoStudent();

  const groupedMistakes = React.useMemo(() => {
    const groups: Record<string, Question[]> = {};
    mistakesData.forEach((q) => {
      const t = q.topicId;
      if (!groups[t]) groups[t] = [];
      groups[t].push(q);
    });
    return groups;
  }, [mistakesData]);

  if (!isHydrated) {
    return (
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Loading your recovery list...
      </div>
    );
  }

  const handleStartAll = () => {
    if (mistakesData.length === 0) return;
    setCurrentIndex(0);
    setIsPracticing(true);
  };

  const handleNext = () => {
    if (currentIndex < mistakesData.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsPracticing(false);
      setMistakesData(getMistakeQuestions());
      setCalibratedMistakes(getCalibratedMistakes());
    }
  };

  if (isPracticing && mistakesData.length > 0) {
    const currentQ = mistakesData[currentIndex];
    const progress = Math.round(((currentIndex + 1) / mistakesData.length) * 100);

    return (
      <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        <div className="rounded-[20px] bg-white p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-[12px] bg-[#181818] text-[#BBF451] flex items-center justify-center">
              <RotateCcw className="h-4 w-4" />
            </span>
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E]">
                4-Stage Error Recovery
              </span>
              <h2 className="text-[17px] font-semibold text-[#181818]">
                Question {currentIndex + 1} of {mistakesData.length}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPracticing(false)}
            className="px-4 py-2 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[13px] font-semibold text-[#181818] cursor-pointer"
          >
            End Review
          </button>
        </div>

        <div className="h-2 w-full rounded-full bg-white overflow-hidden">
          <div
            className="h-full rounded-full bg-[#181818] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <InteractiveQuestionCard
          key={currentQ.id}
          question={currentQ}
          questionNumber={currentIndex + 1}
          totalQuestions={mistakesData.length}
          onNext={handleNext}
          showNextButton={true}
        />
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Mistake </span>
            <span className="text-[#8E8E8E]">Recovery Engine</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Every missed question enters a 4-stage pedagogical verification lifecycle until genuine mastery.
          </p>
        </div>

        {mistakesData.length > 0 && (
          <button
            type="button"
            onClick={handleStartAll}
            className="inline-flex items-center gap-2 h-[44px] px-5 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[14px] font-semibold transition-colors cursor-pointer w-fit"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Practice All ({mistakesData.length})</span>
          </button>
        )}
      </div>

      {demoAccount && (
        <div className="rounded-[14px] bg-white px-4 py-3 text-[13px] text-[#8E8E8E] flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[11px] font-semibold shrink-0">
            Demo
          </span>
          <span>The starting recovery ledger contains sample mistakes.</span>
        </div>
      )}

      {/* 4-Stage Recovery Protocol (Talkee 4-Color Strip) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-[16px] bg-white p-5 space-y-1">
          <span className="font-mono text-[11px] text-[#8E8E8E]">STAGE 01</span>
          <p className="text-[17px] font-semibold text-[#181818]">Misconception</p>
          <p className="text-[13px] text-[#8E8E8E]">Distractor trap identified</p>
        </div>
        <div className="rounded-[16px] bg-[#BBF451] p-5 space-y-1 text-[#181818]">
          <span className="font-mono text-[11px] text-[#181818]/70">STAGE 02</span>
          <p className="text-[17px] font-semibold">Pedagogy</p>
          <p className="text-[13px] text-[#181818]/80">3-tier bilingual rule walk</p>
        </div>
        <div className="rounded-[16px] bg-[#007AFF] p-5 space-y-1 text-white">
          <span className="font-mono text-[11px] text-white/75">STAGE 03</span>
          <p className="text-[17px] font-semibold">Isomorphic</p>
          <p className="text-[13px] text-white/85">Fresh variation re-test</p>
        </div>
        <div className="rounded-[16px] bg-[#181818] p-5 space-y-1 text-white">
          <span className="font-mono text-[11px] text-[#BBF451]">STAGE 04</span>
          <p className="text-[17px] font-semibold">Spaced Gate</p>
          <p className="text-[13px] text-white/75">Long-term retention verified</p>
        </div>
      </div>

      {mistakesData.length === 0 ? (
        <div className="rounded-[24px] bg-white p-10 text-center space-y-3">
          <div className="h-12 w-12 rounded-[14px] bg-[#BBF451] text-[#181818] flex items-center justify-center mx-auto">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h3 className="text-[20px] font-semibold text-[#181818]">
            {demoAccount ? 'Zero Unresolved Mistakes' : 'No missed questions yet'}
          </h3>
          <p className="text-[14px] text-[#8E8E8E] max-w-md mx-auto">
            {demoAccount
              ? 'You have cleared the sample recovery items. New mistakes from practice will appear here.'
              : 'Questions you miss during practice will appear here so you can review them.'}
          </p>
          <div className="pt-2">
            <Link
              href="/practice"
              className="inline-flex items-center gap-2 h-[44px] px-6 rounded-[14px] bg-[#181818] text-white text-[14px] font-semibold"
            >
              <span>Practice More Questions</span>
              <ArrowRight className="h-4 w-4 text-[#BBF451]" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left: Recovery Pipeline */}
          <div className="xl:col-span-8 rounded-[20px] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E]">
                  Active Recovery Ledger
                </span>
                <h3 className="text-[18px] font-semibold text-[#181818]">
                  {mistakesData.length} items undergoing remediation
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {mistakesData.map((q) => {
                const meta = calibratedMistakes[q.id];
                const errorType = meta?.errorType || 'conceptual';
                const stage = meta?.stage || 'stage1_triggered';

                return (
                  <div
                    key={q.id}
                    className="rounded-[16px] bg-[#F5F5F5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase ${
                            errorType === 'conceptual'
                              ? 'bg-rose-100 text-rose-700'
                              : errorType === 'vocabulary'
                              ? 'bg-[#BBF451] text-[#181818]'
                              : 'bg-white text-[#181818]'
                          }`}
                        >
                          {errorType === 'conceptual' ? 'Misconception' : errorType}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-[11px] font-mono text-[#8E8E8E] capitalize">
                          {stage.replace('_', ' ')}
                        </span>
                        {meta && meta.count > 1 && (
                          <span className="text-[11px] font-semibold text-rose-600">
                            Failed {meta.count}×
                          </span>
                        )}
                      </div>

                      <p className="text-[15px] font-semibold text-[#181818] line-clamp-2">
                        {q.stem}
                      </p>
                      <p className="text-[12px] text-[#8E8E8E]">
                        Topic: <span className="capitalize text-[#181818] font-medium">{q.topicId.replace('-', ' ')}</span>
                        {q.provenanceDetails && ` · ${q.provenanceDetails.exam}`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setMistakesData([q]);
                        setCurrentIndex(0);
                        setIsPracticing(true);
                      }}
                      className="h-[40px] px-4 rounded-[12px] bg-[#181818] hover:bg-[#007AFF] text-white text-[13px] font-semibold transition-colors shrink-0 cursor-pointer self-start sm:self-center"
                    >
                      Remediate
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Breakdown by Topic */}
          <div className="xl:col-span-4 rounded-[20px] bg-white p-6 space-y-4">
            <h3 className="text-[17px] font-semibold text-[#181818]">By Topic</h3>

            <div className="space-y-3">
              {Object.entries(groupedMistakes).map(([topicId, questions]) => {
                const percentage = Math.round((questions.length / mistakesData.length) * 100);
                return (
                  <div key={topicId} className="rounded-[14px] bg-[#F5F5F5] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#181818] capitalize">
                        {topicId.replace('-', ' ')}
                      </span>
                      <span className="text-[12px] font-semibold text-rose-600">
                        {questions.length} Qs
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E0E0E0] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-rose-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMistakesData(questions);
                        setCurrentIndex(0);
                        setIsPracticing(true);
                      }}
                      className="w-full h-[36px] rounded-[10px] bg-white hover:bg-[#181818] hover:text-white text-[#181818] text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      Practice Topic
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

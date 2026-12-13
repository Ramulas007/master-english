'use client';

import * as React from 'react';
import Link from 'next/link';
import { RotateCcw, CheckCircle, ArrowRight } from 'lucide-react';
import { fetchStudentMistakes, resolveStudentMistake, type StudentMistake } from '@/lib/student-stats';
import { Question } from '@/lib/types';
import { InteractiveQuestionCard } from '@/components/quiz/InteractiveQuestionCard';
import { useHasHydrated } from '@/lib/use-hydrated';

// Mistakes are recorded server-side when an attempt is submitted —
// every wrong answer in a submitted attempt lands here, and only those.
// There are no sample mistakes: with no real mistakes, this page is empty.
function mistakeToQuestion(mistake: StudentMistake): Question {
  return {
    id: mistake.serial,
    stem: mistake.question,
    options: mistake.options.map((text, index) => ({
      id: `opt-${index}`,
      label: String.fromCharCode(65 + index) as 'A' | 'B' | 'C' | 'D',
      text,
      isCorrect: index === mistake.correctIndex,
    })),
    correctOptionId: `opt-${mistake.correctIndex}`,
    // No "Correct answer: X." substitution here: the card treats a falsy
    // explanation as "no explanation written yet", and that honest text
    // must match the list card. (Question.explanation is a required
    // string, so the missing case is the empty string, not undefined.)
    explanation: mistake.explanation ?? '',
    topicId: mistake.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    difficulty: 'medium',
    examTypes: [],
    tags: [],
  };
}

export default function MistakesPracticePage() {
  const isHydrated = useHasHydrated();
  const [mistakes, setMistakes] = React.useState<StudentMistake[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [isPracticing, setIsPracticing] = React.useState(false);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [practiceList, setPracticeList] = React.useState<StudentMistake[]>([]);

  const refresh = React.useCallback(async () => {
    try {
      // Fetch first, then set state — no synchronous setState on invocation,
      // so calling refresh() from an effect does not set state in the effect.
      const data = await fetchStudentMistakes();
      setMistakes(data);
      setLoadError(null);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load your mistakes.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    // Fetch in a promise callback so state is only set after the fetch
    // resolves, not in the effect body.
    let cancelled = false;
    fetchStudentMistakes()
      .then((data) => {
        if (!cancelled) {
          setMistakes(data);
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : 'Could not load your mistakes.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const unresolved = mistakes.filter((m) => !m.resolved);
  const resolvedCount = mistakes.length - unresolved.length;

  const groupedMistakes = React.useMemo(() => {
    const groups: Record<string, StudentMistake[]> = {};
    unresolved.forEach((m) => {
      if (!groups[m.topic]) groups[m.topic] = [];
      groups[m.topic].push(m);
    });
    return groups;
  }, [unresolved]);

  if (!isHydrated) {
    return (
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-12 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] app-state-loading">
        Loading your recovery list...
      </div>
    );
  }

  const handleStartAll = () => {
    if (unresolved.length === 0) return;
    setPracticeList(unresolved);
    setCurrentIndex(0);
    setIsPracticing(true);
  };

  const handleNext = () => {
    if (currentIndex < practiceList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsPracticing(false);
      void refresh();
    }
  };

  // Answering a real mistake correctly clears that real record
  // server-side.
  const handleAnswered = async (result: { questionId: string; isCorrect: boolean }) => {
    if (!result.isCorrect) return;
    try {
      await resolveStudentMistake(result.questionId);
    } catch (error) {
      console.error('Unable to clear that mistake.', error);
    }
  };

  if (isPracticing && practiceList.length > 0) {
    const currentMistake = practiceList[currentIndex];
    const currentQ = mistakeToQuestion(currentMistake);
    const progress = Math.round(((currentIndex + 1) / practiceList.length) * 100);

    return (
      <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        <div className="rounded-[20px] bg-white max-md:rounded-3xl max-md:bg-[#0B3D2E] max-md:text-white max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:border max-md:border-[#0B3D2E] p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-[12px] bg-[#181818] max-md:bg-[#B8E62E] text-[#BBF451] max-md:text-[#0B3D2E] max-md:rounded-[14px] flex items-center justify-center">
              <RotateCcw className="h-4 w-4" />
            </span>
            <div>
              <span className="font-mono text-[12px] sm:text-[11px] uppercase tracking-wider text-[#8E8E8E] max-md:text-white/70">
                Mistake review
              </span>
              <h2 className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold text-[#181818] max-md:text-white">
                Question {currentIndex + 1} of {practiceList.length}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsPracticing(false);
              void refresh();
            }}
            className="inline-flex min-h-11 sm:min-h-0 items-center justify-center px-4 py-2 rounded-[12px] bg-[#F5F5F5] max-md:bg-white/15 hover:bg-[#EAEAEA] max-md:hover:bg-white/25 text-[14px] sm:text-[13px] shrink-0 font-semibold max-md:font-bold text-[#181818] max-md:text-white cursor-pointer max-md:rounded-full"
          >
            End Review
          </button>
        </div>

        <div className="h-2 w-full rounded-full bg-white overflow-hidden max-md:bg-[#E7EFE9] max-md:h-2.5">
          <div
            className="h-full rounded-full bg-[#181818] max-md:bg-[#0B3D2E] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <InteractiveQuestionCard
          key={currentQ.id}
          question={currentQ}
          questionNumber={currentIndex + 1}
          totalQuestions={practiceList.length}
          onNext={handleNext}
          onAnswered={handleAnswered}
          showNextButton={true}
        />
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-md:bg-[#0B3D2E] max-md:rounded-[28px] max-md:p-5 max-md:shadow-[0_10px_28px_rgba(11,61,46,0.18)] max-md:gap-5">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold max-md:font-extrabold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818] max-md:text-white">Mistake </span>
            <span className="text-[#8E8E8E] max-md:text-[#B8E62E]">Recovery</span>
          </h1>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-white/75">
            Questions you missed in submitted attempts. Answer one correctly and it leaves your list.
          </p>
        </div>

        {unresolved.length > 0 && (
          <button
            type="button"
            onClick={handleStartAll}
            className="inline-flex items-center justify-center gap-2 h-12 sm:h-[44px] px-5 rounded-[14px] bg-[#007AFF] max-md:bg-[#B8E62E] hover:bg-[#0061D6] max-md:hover:bg-[#B8E62E] text-white max-md:text-[#0B3D2E] max-md:rounded-[16px] max-md:h-[52px] text-[15px] sm:text-[14px] font-semibold max-md:font-bold transition-colors cursor-pointer w-full sm:w-fit"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Practice All ({unresolved.length})</span>
          </button>
        )}
      </div>

      {loadError && (
        <p role="alert" className="app-state-error rounded-[14px] bg-rose-50 border border-rose-200 p-4 sm:p-3.5 text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-rose-700 font-medium">
          {loadError}
        </p>
      )}

      {/* How recovery works — 3 real steps, not a 4-stage lifecycle */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-white max-md:rounded-[24px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 space-y-1">
          <span className="font-mono text-[12px] sm:text-[11px] text-[#8E8E8E] max-md:text-[#0B7A55]">STEP 1</span>
          <p className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">Review the rule</p>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">Read why the correct answer is correct.</p>
        </div>
        <div className="rounded-[16px] bg-[#BBF451] max-md:bg-[#B8E62E] p-4 sm:p-5 space-y-1 text-[#181818] max-md:text-[#0B3D2E] max-md:rounded-[24px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)]">
          <span className="font-mono text-[12px] sm:text-[11px] text-[#181818]/70">STEP 2</span>
          <p className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold">Answer it correctly</p>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-[#181818]/80">Re-test the same question — get it right to clear it.</p>
        </div>
        <div className="rounded-[16px] bg-[#181818] max-md:bg-[#0B3D2E] p-4 sm:p-5 space-y-1 text-white max-md:rounded-[24px] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)]">
          <span className="font-mono text-[12px] sm:text-[11px] text-[#BBF451] max-md:text-[#B8E62E]">STEP 3</span>
          <p className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold">It leaves your list</p>
          <p className="text-[14px] sm:text-[13px] leading-relaxed sm:leading-normal text-white/75">Cleared mistakes stay cleared unless you miss the question again.</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[24px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-10 text-center text-[15px] sm:text-[14px] text-[#8E8E8E] max-md:text-[#5C6B63] max-md:animate-pulse max-md:font-bold" role="status">
          Loading your mistakes...
        </div>
      ) : unresolved.length === 0 ? (
        <div className="rounded-[24px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-5 sm:p-10 text-center space-y-3">
          <div className="h-12 w-12 rounded-[14px] bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] flex items-center justify-center mx-auto">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h3 className="text-[20px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">No missed questions yet</h3>
          <p className="text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63] max-w-md mx-auto">
            {resolvedCount > 0
              ? `You have cleared ${resolvedCount} ${resolvedCount === 1 ? 'mistake' : 'mistakes'}. Questions you miss in submitted attempts will appear here.`
              : 'Questions you miss during practice will appear here so you can review them.'}
          </p>
          <div className="pt-2">
            <Link
              href="/practice"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-12 sm:h-[44px] px-6 rounded-[14px] bg-[#181818] max-md:bg-[#0B3D2E] max-md:rounded-[16px] max-md:h-[52px] text-white text-[15px] sm:text-[14px] font-semibold max-md:font-bold"
            >
              <span>Practice More Questions</span>
              <ArrowRight className="h-4 w-4 text-[#BBF451] max-md:text-[#B8E62E]" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left: Recovery Pipeline */}
          <div className="xl:col-span-8 rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[12px] sm:text-[11px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#5C6B63]">
                  Your mistakes
                </span>
                <h3 className="text-[19px] sm:text-[18px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">
                  {unresolved.length} {unresolved.length === 1 ? 'item' : 'items'} to review
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {unresolved.map((mistake) => (
                <div
                  key={mistake.serial}
                  className="rounded-[16px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 sm:py-0.5 rounded-full bg-white text-[12px] sm:text-[11px] font-mono text-[#8E8E8E] max-md:text-[#0B7A55] max-md:border max-md:border-[#E7EFE9]">
                        {mistake.serial}
                      </span>
                      {mistake.count > 1 && (
                        <span className="text-[12px] sm:text-[11px] font-semibold max-md:font-bold text-rose-600">
                          Missed {mistake.count}×
                        </span>
                      )}
                    </div>

                    <p className="text-[16px] sm:text-[15px] font-semibold max-md:font-bold leading-relaxed sm:leading-normal break-words text-[#181818] max-md:text-[#14201B] line-clamp-none sm:line-clamp-2">
                      {mistake.question}
                    </p>
                    <p className="text-[13px] sm:text-[12px] leading-relaxed sm:leading-normal break-words text-[#8E8E8E] max-md:text-[#5C6B63]">
                      Topic: <span className="text-[#181818] max-md:text-[#14201B] font-medium">{mistake.topic}</span>
                      {' · '}Correct answer: {mistake.answerText}
                    </p>
                    {/* Why this is the answer — the same single explanation
                        block the Remediate flow shows. No topic-rule tier
                        exists for real mistakes (ruleSummary only lives on
                        sample questions), so a row with no explanation says
                        so plainly instead of repeating the correct answer. */}
                    <div className="rounded-[12px] bg-white max-md:rounded-[16px] max-md:shadow-[0_4px_14px_rgba(11,61,46,0.05)] p-4 sm:p-3.5 space-y-1.5 sm:space-y-1">
                      <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-[#8E8E8E] max-md:text-[#0B7A55] block">
                        Why this is the answer
                      </span>
                      {mistake.explanation ? (
                        <p className="text-[15px] sm:text-[13px] text-[#181818] max-md:text-[#14201B] leading-relaxed break-words">{mistake.explanation}</p>
                      ) : (
                        <p className="text-[15px] sm:text-[13px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-relaxed break-words">
                          No explanation is written for this question yet.
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPracticeList([mistake]);
                      setCurrentIndex(0);
                      setIsPracticing(true);
                    }}
                    className="h-11 sm:h-[40px] px-4 rounded-[12px] bg-[#181818] max-md:bg-[#0B3D2E] hover:bg-[#007AFF] max-md:hover:bg-[#0B7A55] max-md:h-12 max-md:rounded-[14px] text-white text-[14px] sm:text-[13px] font-semibold max-md:font-bold transition-colors shrink-0 cursor-pointer self-stretch sm:self-center"
                  >
                    Remediate
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Breakdown by Topic */}
          <div className="xl:col-span-4 rounded-[20px] bg-white max-md:rounded-3xl max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:border max-md:border-[#E7EFE9] p-4 sm:p-6 space-y-4">
            <h3 className="text-[18px] sm:text-[17px] font-semibold max-md:font-bold text-[#181818] max-md:text-[#14201B]">By Topic</h3>

            <div className="space-y-3">
              {Object.entries(groupedMistakes).map(([topic, questions]) => {
                const percentage = Math.round((questions.length / unresolved.length) * 100);
                return (
                  <div key={topic} className="rounded-[14px] bg-[#F5F5F5] max-md:bg-[#F7F5EF] max-md:rounded-[20px] max-md:border max-md:border-[#E7EFE9] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] sm:text-[14px] font-semibold max-md:font-bold leading-snug break-words text-[#181818] max-md:text-[#14201B] min-w-0">{topic}</span>
                      <span className="text-[13px] sm:text-[12px] font-semibold max-md:font-bold text-rose-600 shrink-0">
                        {questions.length} Qs
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#E0E0E0] overflow-hidden max-md:bg-[#E7EFE9] max-md:h-2">
                      <div
                        className="h-full rounded-full bg-rose-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPracticeList(questions);
                        setCurrentIndex(0);
                        setIsPracticing(true);
                      }}
                      className="w-full h-11 sm:h-[36px] rounded-[10px] bg-white max-md:rounded-[14px] hover:bg-[#181818] max-md:hover:bg-[#0B3D2E] hover:text-white text-[#181818] max-md:text-[#14201B] max-md:h-12 max-md:rounded-[14px] max-md:border max-md:border-[#E7EFE9] text-[14px] sm:text-[12px] font-semibold max-md:font-bold transition-colors cursor-pointer"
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

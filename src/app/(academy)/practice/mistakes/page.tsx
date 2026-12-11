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
      <div className="max-w-[1160px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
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
  // server-side (+20 XP, counted in the same stats as the dashboard).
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
        <div className="rounded-[20px] bg-white p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-[12px] bg-[#181818] text-[#BBF451] flex items-center justify-center">
              <RotateCcw className="h-4 w-4" />
            </span>
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E]">
                Mistake review
              </span>
              <h2 className="text-[17px] font-semibold text-[#181818]">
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Mistake </span>
            <span className="text-[#8E8E8E]">Recovery</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Questions you missed in submitted attempts. Answer one correctly and it leaves your list.
          </p>
        </div>

        {unresolved.length > 0 && (
          <button
            type="button"
            onClick={handleStartAll}
            className="inline-flex items-center gap-2 h-[44px] px-5 rounded-[14px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[14px] font-semibold transition-colors cursor-pointer w-fit"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Practice All ({unresolved.length})</span>
          </button>
        )}
      </div>

      {loadError && (
        <p role="alert" className="rounded-[14px] bg-rose-50 border border-rose-200 p-3.5 text-[13px] text-rose-700 font-medium">
          {loadError}
        </p>
      )}

      {/* How recovery works — 3 real steps, not a 4-stage lifecycle */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-white p-5 space-y-1">
          <span className="font-mono text-[11px] text-[#8E8E8E]">STEP 1</span>
          <p className="text-[17px] font-semibold text-[#181818]">Review the rule</p>
          <p className="text-[13px] text-[#8E8E8E]">Read why the correct answer is correct.</p>
        </div>
        <div className="rounded-[16px] bg-[#BBF451] p-5 space-y-1 text-[#181818]">
          <span className="font-mono text-[11px] text-[#181818]/70">STEP 2</span>
          <p className="text-[17px] font-semibold">Answer it correctly</p>
          <p className="text-[13px] text-[#181818]/80">Re-test the same question — +20 XP when you get it right.</p>
        </div>
        <div className="rounded-[16px] bg-[#181818] p-5 space-y-1 text-white">
          <span className="font-mono text-[11px] text-[#BBF451]">STEP 3</span>
          <p className="text-[17px] font-semibold">It leaves your list</p>
          <p className="text-[13px] text-white/75">Cleared mistakes stay cleared unless you miss the question again.</p>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[24px] bg-white p-6 sm:p-10 text-center text-[14px] text-[#8E8E8E]">
          Loading your mistakes...
        </div>
      ) : unresolved.length === 0 ? (
        <div className="rounded-[24px] bg-white p-6 sm:p-10 text-center space-y-3">
          <div className="h-12 w-12 rounded-[14px] bg-[#BBF451] text-[#181818] flex items-center justify-center mx-auto">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h3 className="text-[20px] font-semibold text-[#181818]">No missed questions yet</h3>
          <p className="text-[14px] text-[#8E8E8E] max-w-md mx-auto">
            {resolvedCount > 0
              ? `You have cleared ${resolvedCount} ${resolvedCount === 1 ? 'mistake' : 'mistakes'}. Questions you miss in submitted attempts will appear here.`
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
                  Your mistakes
                </span>
                <h3 className="text-[18px] font-semibold text-[#181818]">
                  {unresolved.length} {unresolved.length === 1 ? 'item' : 'items'} to review
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {unresolved.map((mistake) => (
                <div
                  key={mistake.serial}
                  className="rounded-[16px] bg-[#F5F5F5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-[11px] font-mono text-[#8E8E8E]">
                        {mistake.serial}
                      </span>
                      {mistake.count > 1 && (
                        <span className="text-[11px] font-semibold text-rose-600">
                          Missed {mistake.count}×
                        </span>
                      )}
                    </div>

                    <p className="text-[15px] font-semibold text-[#181818] line-clamp-2">
                      {mistake.question}
                    </p>
                    <p className="text-[12px] text-[#8E8E8E]">
                      Topic: <span className="text-[#181818] font-medium">{mistake.topic}</span>
                      {' · '}Correct answer: {mistake.answerText}
                    </p>
                    {/* Why this is the answer — the same single explanation
                        block the Remediate flow shows. No topic-rule tier
                        exists for real mistakes (ruleSummary only lives on
                        sample questions), so a row with no explanation says
                        so plainly instead of repeating the correct answer. */}
                    <div className="rounded-[12px] bg-white p-3.5 space-y-1">
                      <span className="text-[12px] font-semibold text-[#8E8E8E] block">
                        Why this is the answer
                      </span>
                      {mistake.explanation ? (
                        <p className="text-[13px] text-[#181818] leading-relaxed">{mistake.explanation}</p>
                      ) : (
                        <p className="text-[13px] text-[#8E8E8E] leading-relaxed">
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
                    className="h-[40px] px-4 rounded-[12px] bg-[#181818] hover:bg-[#007AFF] text-white text-[13px] font-semibold transition-colors shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    Remediate
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Breakdown by Topic */}
          <div className="xl:col-span-4 rounded-[20px] bg-white p-6 space-y-4">
            <h3 className="text-[17px] font-semibold text-[#181818]">By Topic</h3>

            <div className="space-y-3">
              {Object.entries(groupedMistakes).map(([topic, questions]) => {
                const percentage = Math.round((questions.length / unresolved.length) * 100);
                return (
                  <div key={topic} className="rounded-[14px] bg-[#F5F5F5] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-[#181818]">{topic}</span>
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
                        setPracticeList(questions);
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

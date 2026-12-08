'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Dumbbell, RotateCcw, ArrowRight, Check } from 'lucide-react';
import { TOPICS, QUESTIONS } from '@/lib/mock-data';
import { Question } from '@/lib/types';
import { InteractiveQuestionCard } from '@/components/quiz/InteractiveQuestionCard';
import { cn } from '@/lib/utils';
import {
  clearPracticeSession,
  getStoredPracticeSession,
  savePracticeSession,
  StoredPracticeSession,
} from '@/lib/store';

interface PracticeSummary {
  total: number;
  correct: number;
  topicId: string;
}

const subscribeToHydration = () => () => {};
const getHydrationSnapshot = () => true;
const getHydrationServerSnapshot = () => false;

function getRestorableSession(): StoredPracticeSession | null {
  if (typeof window === 'undefined') return null;
  const session = getStoredPracticeSession();
  if (
    !session ||
    !Array.isArray(session.questionIds) ||
    session.questionIds.length === 0 ||
    !Number.isInteger(session.currentIndex) ||
    session.currentIndex < 0 ||
    session.currentIndex >= session.questionIds.length ||
    !Number.isInteger(session.questionCount) ||
    session.questionCount < 1 ||
    !['all', 'easy', 'medium', 'hard'].includes(session.difficulty) ||
    (session.topicId !== 'all' && !TOPICS.some((topic) => topic.id === session.topicId)) ||
    !session.answers ||
    typeof session.answers !== 'object'
  ) {
    return null;
  }
  const availableIds = new Set(QUESTIONS.map((question) => question.id));
  if (session.questionIds.some((id) => !availableIds.has(id))) return null;
  for (const [questionId, answer] of Object.entries(session.answers)) {
    const question = QUESTIONS.find((item) => item.id === questionId);
    if (
      !question ||
      !answer ||
      typeof answer !== 'object' ||
      typeof answer.selectedOptionId !== 'string' ||
      typeof answer.isCorrect !== 'boolean' ||
      !question.options.some((option) => option.id === answer.selectedOptionId)
    )
      return null;
  }
  return session;
}

function PracticeContent() {
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get('topic') || 'all';
  const isHydrated = React.useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getHydrationServerSnapshot
  );
  const [restoredSession] = React.useState(getRestorableSession);

  const [selectedTopic, setSelectedTopic] = React.useState<string>(restoredSession?.topicId || initialTopic);
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<'all' | 'easy' | 'medium' | 'hard'>(
    restoredSession?.difficulty || 'all'
  );
  const [questionCount, setQuestionCount] = React.useState<number>(restoredSession?.questionCount || 10);
  const [isSessionActive, setIsSessionActive] = React.useState<boolean>(!!restoredSession);
  const [currentIndex, setCurrentIndex] = React.useState<number>(restoredSession?.currentIndex || 0);
  const [sessionQuestions, setSessionQuestions] = React.useState<Question[]>(() =>
    restoredSession
      ? restoredSession.questionIds.map((id) => QUESTIONS.find((question) => question.id === id)!)
      : []
  );
  const [sessionAnswers, setSessionAnswers] = React.useState<StoredPracticeSession['answers']>(
    restoredSession?.answers || {}
  );
  const [sessionSummary, setSessionSummary] = React.useState<PracticeSummary | null>(null);
  const [startError, setStartError] = React.useState<string | null>(null);

  const matchingQuestions = React.useMemo(
    () =>
      QUESTIONS.filter(
        (question) =>
          (selectedTopic === 'all' || question.topicId === selectedTopic) &&
          (selectedDifficulty === 'all' || question.difficulty === selectedDifficulty)
      ),
    [selectedTopic, selectedDifficulty]
  );

  const handleStartPractice = () => {
    if (matchingQuestions.length === 0) {
      setStartError('No questions match these filters. Choose a different topic or difficulty.');
      return;
    }

    const shuffled = [...matchingQuestions].sort(() => 0.5 - Math.random()).slice(0, questionCount);
    setStartError(null);
    setSessionSummary(null);
    setSessionAnswers({});
    setSessionQuestions(shuffled);
    setCurrentIndex(0);
    setIsSessionActive(true);
    savePracticeSession({
      topicId: selectedTopic,
      difficulty: selectedDifficulty,
      questionCount,
      questionIds: shuffled.map((question) => question.id),
      currentIndex: 0,
      answers: {},
    });
  };

  const handleNextQuestion = () => {
    if (currentIndex < sessionQuestions.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      savePracticeSession({
        topicId: selectedTopic,
        difficulty: selectedDifficulty,
        questionCount,
        questionIds: sessionQuestions.map((question) => question.id),
        currentIndex: nextIndex,
        answers: sessionAnswers,
      });
    } else {
      setSessionSummary({
        total: sessionQuestions.length,
        correct: Object.values(sessionAnswers).filter((answer) => answer.isCorrect).length,
        topicId: selectedTopic,
      });
      setIsSessionActive(false);
      clearPracticeSession();
    }
  };

  if (!isHydrated) {
    return (
      <div className="max-w-[960px] mx-auto px-6 py-12 text-center text-[14px] text-[#8E8E8E]">
        Restoring your practice session...
      </div>
    );
  }

  // Active practice session
  if (isSessionActive && sessionQuestions.length > 0) {
    const currentQ = sessionQuestions[currentIndex];
    const progressPercent = Math.round(((currentIndex + 1) / sessionQuestions.length) * 100);

    return (
      <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        <div className="rounded-[20px] bg-white p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E]">
              Practice Session
            </span>
            <h2 className="text-[18px] font-semibold text-[#181818]">
              Question {currentIndex + 1} of {sessionQuestions.length}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              clearPracticeSession();
              setIsSessionActive(false);
            }}
            className="px-4 py-2 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[13px] font-semibold text-[#181818] cursor-pointer transition-colors"
          >
            End Session
          </button>
        </div>

        <div className="h-2 w-full rounded-full bg-white overflow-hidden">
          <div
            className="h-full rounded-full bg-[#007AFF] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <InteractiveQuestionCard
          key={currentQ.id}
          question={currentQ}
          questionNumber={currentIndex + 1}
          totalQuestions={sessionQuestions.length}
          onNext={handleNextQuestion}
          initialAnswer={sessionAnswers[currentQ.id]}
          onAnswered={({ questionId, selectedOptionId, isCorrect }) => {
            const answers = { ...sessionAnswers, [questionId]: { selectedOptionId, isCorrect } };
            setSessionAnswers(answers);
            savePracticeSession({
              topicId: selectedTopic,
              difficulty: selectedDifficulty,
              questionCount,
              questionIds: sessionQuestions.map((question) => question.id),
              currentIndex,
              answers,
            });
          }}
          showNextButton={true}
        />
      </div>
    );
  }

  if (sessionSummary) {
    const percentage = Math.round((sessionSummary.correct / sessionSummary.total) * 100);
    const topic = TOPICS.find((item) => item.id === sessionSummary.topicId);

    return (
      <div className="max-w-[640px] mx-auto px-4 py-10">
        <div className="rounded-[24px] bg-white p-8 text-center space-y-6">
          <div className="space-y-1.5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[12px] font-semibold">
              Practice Complete
            </span>
            <h1 className="text-[30px] font-semibold tracking-[-0.025em] text-[#181818]">
              Your session summary
            </h1>
            <p className="text-[14px] text-[#8E8E8E]">
              {topic ? topic.title : 'Mixed topics'} · {sessionSummary.total} questions
            </p>
          </div>

          <div className="rounded-[20px] bg-[#181818] text-white p-6 space-y-1">
            <p className="text-[48px] font-semibold tracking-[-0.03em] text-[#BBF451] leading-none">
              {sessionSummary.correct}/{sessionSummary.total}
            </p>
            <p className="text-[14px] text-white/75">{percentage}% accuracy</p>
          </div>

          <p className="text-[14px] text-[#8E8E8E] leading-relaxed">
            {percentage >= 80
              ? 'Strong work. Keep the momentum with another topic or a timed exam.'
              : 'Review your missed questions, then try this topic again to reinforce the rules.'}
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {topic && (
              <Link
                href={`/learn/${topic.slug}`}
                className="inline-flex items-center justify-center h-[46px] rounded-[14px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[14px] font-semibold transition-colors"
              >
                Review {topic.title}
              </Link>
            )}
            {sessionSummary.correct < sessionSummary.total ? (
              <Link
                href="/practice/mistakes"
                className="inline-flex items-center justify-center h-[46px] rounded-[14px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[14px] font-semibold transition-colors"
              >
                Review missed questions
              </Link>
            ) : (
              <Link
                href="/exams"
                className="inline-flex items-center justify-center h-[46px] rounded-[14px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[14px] font-semibold transition-colors"
              >
                Try a mock exam
              </Link>
            )}
            <button
              type="button"
              onClick={() => setSessionSummary(null)}
              className="sm:col-span-2 inline-flex items-center justify-center h-[50px] rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[15px] font-semibold transition-colors cursor-pointer"
            >
              Start another practice set
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
            <span className="text-[#181818]">Practice </span>
            <span className="text-[#8E8E8E]">Lab</span>
          </h1>
          <p className="text-[14px] text-[#8E8E8E]">
            Customize focused sets by topic, difficulty, and size to build exam endurance.
          </p>
        </div>

        <Link
          href="/practice/mistakes"
          className="inline-flex items-center gap-2 h-[42px] px-5 rounded-[14px] bg-[#181818] hover:bg-[#2A2A2A] text-white text-[13px] font-semibold transition-colors w-fit"
        >
          <RotateCcw className="h-4 w-4 text-[#BBF451]" />
          <span>Practice My Mistakes</span>
        </Link>
      </div>

      {/* 2-Column Talkee Bento Configurator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Topic Picker */}
        <div className="xl:col-span-8 rounded-[20px] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E]">
                Step 01
              </span>
              <h2 className="text-[18px] font-semibold text-[#181818]">Select Topic</h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#F5F5F5] text-[12px] font-medium text-[#181818]" aria-live="polite">
              {matchingQuestions.length} matching Qs
            </span>
          </div>

          <div role="group" aria-label="Select a practice topic" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={selectedTopic === 'all'}
              onClick={() => setSelectedTopic('all')}
              className={cn(
                'p-4 rounded-[14px] text-left transition-colors cursor-pointer select-none flex items-center justify-between gap-2',
                selectedTopic === 'all'
                  ? 'bg-[#181818] text-white'
                  : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]'
              )}
            >
              <div>
                <div className="text-[14px] font-semibold">All Topics (Mixed)</div>
                <div className={cn('text-[12px]', selectedTopic === 'all' ? 'text-white/70' : 'text-[#8E8E8E]')}>
                  Competitive exam mix
                </div>
              </div>
              {selectedTopic === 'all' && (
                <span className="h-6 w-6 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
              )}
            </button>

            {TOPICS.map((topic) => {
              const active = selectedTopic === topic.id;
              return (
                <button
                  type="button"
                  aria-pressed={active}
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic.id)}
                  className={cn(
                    'p-4 rounded-[14px] text-left transition-colors cursor-pointer select-none flex items-center justify-between gap-2',
                    active
                      ? 'bg-[#181818] text-white'
                      : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]'
                  )}
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold truncate">{topic.title}</div>
                    <div className={cn('text-[12px] truncate', active ? 'text-white/70' : 'text-[#8E8E8E]')}>
                      {topic.bengaliTitle}
                    </div>
                  </div>
                  {active && (
                    <span className="h-6 w-6 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Difficulty, Count & Launch Card */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-[20px] bg-white p-6 space-y-5">
            {/* Step 2: Difficulty */}
            <div className="space-y-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] block">
                Step 02 · Difficulty
              </span>
              <div role="group" aria-label="Select difficulty" className="grid grid-cols-2 gap-2">
                {[
                  { id: 'all', label: 'Adaptive' },
                  { id: 'easy', label: 'Easy' },
                  { id: 'medium', label: 'Medium' },
                  { id: 'hard', label: 'Hard' },
                ].map((diff) => (
                  <button
                    type="button"
                    aria-pressed={selectedDifficulty === diff.id}
                    key={diff.id}
                    onClick={() => setSelectedDifficulty(diff.id as 'all' | 'easy' | 'medium' | 'hard')}
                    className={cn(
                      'py-2.5 rounded-[12px] text-center text-[13px] font-semibold transition-colors cursor-pointer select-none',
                      selectedDifficulty === diff.id
                        ? 'bg-[#181818] text-white'
                        : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]'
                    )}
                  >
                    {diff.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Question Count */}
            <div className="space-y-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] block">
                Step 03 · Set Size
              </span>
              <div role="group" aria-label="Select question count" className="grid grid-cols-3 gap-2">
                {[5, 10, 20].map((num) => (
                  <button
                    type="button"
                    aria-pressed={questionCount === num}
                    key={num}
                    onClick={() => setQuestionCount(num)}
                    className={cn(
                      'py-2.5 rounded-[12px] text-center text-[13px] font-semibold transition-colors cursor-pointer select-none',
                      questionCount === num
                        ? 'bg-[#BBF451] text-[#181818]'
                        : 'bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818]'
                    )}
                  >
                    {num} Qs
                  </button>
                ))}
              </div>
            </div>

            {startError && (
              <p role="alert" className="rounded-[12px] bg-rose-50 border border-rose-200 p-3 text-[13px] font-medium text-rose-700">
                {startError}
              </p>
            )}

            <button
              type="button"
              onClick={handleStartPractice}
              disabled={matchingQuestions.length === 0}
              className="w-full h-[52px] rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-50 text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Dumbbell className="h-4 w-4" />
              <span>Start Session ({Math.min(questionCount, matchingQuestions.length)} Qs)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PracticePage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-[1160px] mx-auto p-10 text-center text-[14px] text-[#8E8E8E]">
          Loading practice lab...
        </div>
      }
    >
      <PracticeContent />
    </React.Suspense>
  );
}

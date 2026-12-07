'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Dumbbell, RotateCcw } from 'lucide-react';
import { TOPICS, QUESTIONS } from '@/lib/mock-data';
import { Question } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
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
    ) return null;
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
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<'all' | 'easy' | 'medium' | 'hard'>(restoredSession?.difficulty || 'all');
  const [questionCount, setQuestionCount] = React.useState<number>(restoredSession?.questionCount || 10);
  const [isSessionActive, setIsSessionActive] = React.useState<boolean>(!!restoredSession);
  const [currentIndex, setCurrentIndex] = React.useState<number>(restoredSession?.currentIndex || 0);
  const [sessionQuestions, setSessionQuestions] = React.useState<Question[]>(() => (
    restoredSession
      ? restoredSession.questionIds.map((id) => QUESTIONS.find((question) => question.id === id)!)
      : []
  ));
  const [sessionAnswers, setSessionAnswers] = React.useState<StoredPracticeSession['answers']>(restoredSession?.answers || {});
  const [sessionSummary, setSessionSummary] = React.useState<PracticeSummary | null>(null);
  const [startError, setStartError] = React.useState<string | null>(null);

  const matchingQuestions = React.useMemo(() => QUESTIONS.filter((question) => (
    (selectedTopic === 'all' || question.topicId === selectedTopic) &&
    (selectedDifficulty === 'all' || question.difficulty === selectedDifficulty)
  )), [selectedTopic, selectedDifficulty]);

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
    return <Card className="mx-auto max-w-2xl p-8 text-center text-sm text-muted-foreground">Restoring your practice session...</Card>;
  }

  // If in active practice session:
  if (isSessionActive && sessionQuestions.length > 0) {
    const currentQ = sessionQuestions[currentIndex];
    const progressPercent = Math.round(((currentIndex + 1) / sessionQuestions.length) * 100);

    return (
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        {/* Session Progress Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Practice Session
            </span>
            <h2 className="text-sm font-bold text-foreground">
              Question {currentIndex + 1} of {sessionQuestions.length}
            </h2>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearPracticeSession();
              setIsSessionActive(false);
            }}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            End Session
          </Button>
        </div>

        <Progress value={progressPercent} indicatorColor="bg-primary" />

        {/* Interactive Question Card */}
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
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
        <Card className="p-6 sm:p-8 text-center space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Practice complete</p>
            <h1 className="mt-1 text-2xl font-black text-foreground">Your session summary</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {topic ? topic.title : 'Mixed topics'} · {sessionSummary.total} questions
            </p>
          </div>
          <div className="rounded-2xl bg-primary/5 p-5">
            <p className="text-4xl font-black text-primary">{sessionSummary.correct}/{sessionSummary.total}</p>
            <p className="text-sm font-semibold text-muted-foreground">{percentage}% correct</p>
          </div>
          <p className="text-sm text-muted-foreground">
            {percentage >= 80
              ? 'Strong work. Keep the momentum with another topic or a timed exam.'
              : 'Review your missed questions, then try this topic again to reinforce the rules.'}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {topic && (
              <Button asChild variant="outline">
                <Link href={`/learn/${topic.slug}`}>Review {topic.title}</Link>
              </Button>
            )}
            {sessionSummary.correct < sessionSummary.total ? (
              <Button asChild variant={topic ? 'default' : 'outline'}>
                <Link href="/practice/mistakes">Review missed questions</Link>
              </Button>
            ) : (
              <Button asChild variant={topic ? 'default' : 'outline'}>
                <Link href="/exams">Try an exam</Link>
              </Button>
            )}
            <Button onClick={() => setSessionSummary(null)} className="sm:col-span-2">
              Start another practice set
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Practice Mode
          </h1>
          <Button variant="outline" size="sm" asChild className="gap-1.5 border-rose-200 text-rose-700 bg-rose-50/50 hover:bg-rose-100 font-bold">
            <Link href="/practice/mistakes">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Practice My Mistakes</span>
            </Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          Customize focused sets by topic, difficulty, and size to build exam endurance.
        </p>
      </div>

      {/* Configuration Form (Section 13) */}
      <Card className="p-5 sm:p-7 space-y-6 bg-card border-border">
        {/* 1. Select Topic */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            1. Select Topic
          </label>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {matchingQuestions.length} matching questions available; this set will include up to {Math.min(questionCount, matchingQuestions.length)}.
          </p>
          <div role="group" aria-label="Select a practice topic" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={selectedTopic === 'all'}
              onClick={() => setSelectedTopic('all')}
              className={cn(
                'p-3 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer select-none',
                selectedTopic === 'all'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card hover:bg-secondary text-foreground'
              )}
            >
              All Topics (Mixed Competitive)
            </button>
            {TOPICS.map((topic) => (
              <button
                type="button"
                aria-pressed={selectedTopic === topic.id}
                key={topic.id}
                onClick={() => setSelectedTopic(topic.id)}
                className={cn(
                  'p-3 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer select-none',
                  selectedTopic === topic.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card hover:bg-secondary text-foreground'
                )}
              >
                <div className="line-clamp-1">{topic.title}</div>
                <div className="text-[11px] text-muted-foreground font-normal font-serif">
                  {topic.bengaliTitle}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Select Difficulty */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            2. Difficulty Level
          </label>
          <div role="group" aria-label="Select difficulty" className="grid grid-cols-4 gap-2">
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
                  'py-2.5 rounded-xl border text-center text-xs font-bold capitalize transition-all cursor-pointer select-none',
                  selectedDifficulty === diff.id
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-border bg-card hover:bg-secondary text-muted-foreground hover:text-foreground'
                )}
              >
                {diff.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Question Count */}
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            3. Number of Questions
          </label>
          <div role="group" aria-label="Select question count" className="grid grid-cols-3 gap-2">
            {[5, 10, 20].map((num) => (
              <button
                type="button"
                aria-pressed={questionCount === num}
                key={num}
                onClick={() => setQuestionCount(num)}
                className={cn(
                  'py-2.5 rounded-xl border text-center text-xs sm:text-sm font-bold transition-all cursor-pointer select-none',
                  questionCount === num
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-border bg-card hover:bg-secondary text-muted-foreground hover:text-foreground'
                )}
              >
                {num} Questions
              </button>
            ))}
          </div>
        </div>

        {/* Start Button CTA */}
        <div className="pt-2">
          {startError && (
            <p role="alert" className="mb-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm font-medium text-destructive">
              {startError}
            </p>
          )}
          <Button
            size="lg"
            onClick={handleStartPractice}
            disabled={matchingQuestions.length === 0}
            className="w-full gap-2 font-bold h-13 text-base shadow-md bg-primary hover:bg-primary/90"
          >
            <Dumbbell className="h-5 w-5" />
            <span>Start Practice Session</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function PracticePage() {
  return (
    <React.Suspense
      fallback={
        <div className="max-w-3xl mx-auto p-8 text-center text-muted-foreground">
          Loading practice session...
        </div>
      }
    >
      <PracticeContent />
    </React.Suspense>
  );
}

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

function PracticeContent() {
  const searchParams = useSearchParams();
  const initialTopic = searchParams.get('topic') || 'all';

  const [selectedTopic, setSelectedTopic] = React.useState<string>(initialTopic);
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [questionCount, setQuestionCount] = React.useState<number>(10);
  const [isSessionActive, setIsSessionActive] = React.useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = React.useState<number>(0);
  const [sessionQuestions, setSessionQuestions] = React.useState<Question[]>([]);

  const handleStartPractice = () => {
    let pool = [...QUESTIONS];
    if (selectedTopic !== 'all') {
      pool = pool.filter((q) => q.topicId === selectedTopic);
    }
    if (selectedDifficulty !== 'all') {
      pool = pool.filter((q) => q.difficulty === selectedDifficulty);
    }

    // Fallback if filter is empty
    if (pool.length === 0) pool = QUESTIONS;

    // Shuffle and slice
    const shuffled = pool.sort(() => 0.5 - Math.random()).slice(0, questionCount);
    setSessionQuestions(shuffled);
    setCurrentIndex(0);
    setIsSessionActive(true);
  };

  const handleNextQuestion = () => {
    if (currentIndex < sessionQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Session finished
      setIsSessionActive(false);
    }
  };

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
            onClick={() => setIsSessionActive(false)}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            End Session
          </Button>
        </div>

        <Progress value={progressPercent} indicatorColor="bg-primary" />

        {/* Interactive Question Card */}
        <InteractiveQuestionCard
          question={currentQ}
          questionNumber={currentIndex + 1}
          totalQuestions={sessionQuestions.length}
          onNext={handleNextQuestion}
          showNextButton={true}
        />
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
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
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'all', label: 'Adaptive' },
              { id: 'easy', label: 'Easy' },
              { id: 'medium', label: 'Medium' },
              { id: 'hard', label: 'Hard' },
            ].map((diff) => (
              <button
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
          <div className="grid grid-cols-3 gap-2">
            {[5, 10, 20].map((num) => (
              <button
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
          <Button
            size="lg"
            onClick={handleStartPractice}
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

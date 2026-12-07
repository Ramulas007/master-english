'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  RotateCcw,
  CheckCircle,
} from 'lucide-react';
import { getMistakeQuestions, getCalibratedMistakes, isDemoStudent } from '@/lib/store';
import { Question, MistakeRecord } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { InteractiveQuestionCard } from '@/components/quiz/InteractiveQuestionCard';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function MistakesPracticePage() {
  const isHydrated = useHasHydrated();
  const [mistakesData, setMistakesData] = React.useState<Question[]>(getMistakeQuestions);
  const [calibratedMistakes, setCalibratedMistakes] = React.useState<Record<string, MistakeRecord>>(getCalibratedMistakes);
  const [isPracticing, setIsPracticing] = React.useState(false);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const demoAccount = isDemoStudent();

  // Group mistakes by topic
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
    return <div className="mx-auto max-w-3xl px-4 py-10 text-center text-sm text-muted-foreground">Loading your recovery list...</div>;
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
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600">
              <RotateCcw className="h-4 w-4" />
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                4-Stage Error Recovery
              </span>
              <h2 className="text-sm font-bold text-foreground">
                Question {currentIndex + 1} of {mistakesData.length}
              </h2>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPracticing(false)}
            className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
          >
            End Review
          </Button>
        </div>

        <Progress value={progress} indicatorColor="bg-rose-500" />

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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header with 4-Stage Recovery Philosophy */}
      <div>
        <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-400 mb-1">
          <RotateCcw className="h-6 w-6" />
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Adaptive Mistake Recovery Engine
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Master English does not simply let you retry questions until you guess right. Every mistake triggers a 4-stage pedagogical verification lifecycle.
        </p>
        {demoAccount && (
          <p className="mt-3 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
            Demo account: the starting recovery list contains sample mistakes.
          </p>
        )}
      </div>

      {/* 4-Stage Lifecycle Visualizer Strip */}
      <Card className="p-4 sm:p-5 bg-card border-border">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-3">
          The 4-Stage Recovery Protocol
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-400">
            <span className="text-[10px] font-black uppercase tracking-wider block">Stage 1</span>
            <p className="text-xs font-bold mt-0.5">Misconception</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Trap Identified</p>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400">
            <span className="text-[10px] font-black uppercase tracking-wider block">Stage 2</span>
            <p className="text-xs font-bold mt-0.5">Pedagogy</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">3-Tier Rule Walk</p>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-700 dark:text-blue-400">
            <span className="text-[10px] font-black uppercase tracking-wider block">Stage 3</span>
            <p className="text-xs font-bold mt-0.5">Isomorphic</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Variation Check</p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
            <span className="text-[10px] font-black uppercase tracking-wider block">Stage 4</span>
            <p className="text-xs font-bold mt-0.5">Spaced Gate</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Retention Verified</p>
          </div>
        </div>
      </Card>

      {mistakesData.length === 0 ? (
        <Card className="p-8 text-center border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20">
          <CheckCircle className="h-10 w-10 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
          <h3 className="text-lg font-bold text-foreground">
            {demoAccount ? 'Zero Unresolved Mistakes' : 'No missed questions yet'}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            {demoAccount
              ? 'You have cleared the sample recovery items. New mistakes from practice will appear here.'
              : 'Questions you miss during practice will appear here so you can review them.'}
          </p>
          <Button asChild className="mt-4 font-bold cursor-pointer" size="sm">
            <Link href="/practice">Practice More Questions</Link>
          </Button>
        </Card>
      ) : (
        <Card className="p-5 sm:p-7 space-y-6 bg-card border-border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Active Recovery Ledger
              </p>
              <h3 className="text-xl font-black text-foreground mt-0.5">
                {mistakesData.length} items undergoing remediation
              </h3>
            </div>

            <Button
              onClick={handleStartAll}
              size="lg"
              className="font-bold gap-2 bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-xs"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Practice All Mistakes</span>
            </Button>
          </div>

          {/* Individual Mistakes with Taxonomy and Stages */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Questions in Recovery Pipeline
            </h4>

            {mistakesData.map((q) => {
              const meta = calibratedMistakes[q.id];
              const errorType = meta?.errorType || 'conceptual';
              const stage = meta?.stage || 'stage1_triggered';

              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-border bg-secondary/20 hover:border-border/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={
                          errorType === 'conceptual'
                            ? 'destructive'
                            : errorType === 'vocabulary'
                            ? 'warning'
                            : 'secondary'
                        }
                        className="text-[10px] font-bold uppercase"
                      >
                        {errorType === 'conceptual' ? '⚡ Misconception' : errorType}
                      </Badge>

                      <Badge variant="outline" className="text-[10px] font-mono capitalize">
                        {stage.replace('_', ' ')}
                      </Badge>

                      {meta && meta.count > 1 && (
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-1.5 py-0.5 rounded">
                          Failed {meta.count}x
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-foreground line-clamp-1">
                      {q.stem}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Topic: <span className="capitalize font-medium">{q.topicId.replace('-', ' ')}</span>
                      {q.provenanceDetails && ` • ${q.provenanceDetails.exam}`}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setMistakesData([q]);
                      setCurrentIndex(0);
                      setIsPracticing(true);
                    }}
                    className="font-bold text-xs shrink-0 cursor-pointer"
                  >
                    Remediate
                  </Button>
                </div>
              );
            })}
          </div>

          {/* Breakdown by Topic */}
          <div className="space-y-3 pt-2 border-t border-border">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Remediation Volume by Topic
            </h4>

            {Object.entries(groupedMistakes).map(([topicId, questions]) => {
              const percentage = Math.round((questions.length / mistakesData.length) * 100);

              return (
                <div
                  key={topicId}
                  className="p-3.5 rounded-xl border border-border bg-secondary/30 flex items-center justify-between"
                >
                  <div className="space-y-1.5 flex-1 pr-4">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="capitalize text-foreground">{topicId.replace('-', ' ')}</span>
                      <span className="text-rose-600">{questions.length} questions</span>
                    </div>
                    <Progress value={percentage} indicatorColor="bg-rose-500" />
                  </div>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setMistakesData(questions);
                      setCurrentIndex(0);
                      setIsPracticing(true);
                    }}
                    className="font-bold text-xs text-primary cursor-pointer"
                  >
                    Practice Topic
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}


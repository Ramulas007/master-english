'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Trophy,
  CheckCircle,
  XCircle,
  HelpCircle,
  ArrowRight,
  RotateCcw,
  Flame,
  Clock,
  Zap,
  Target,
} from 'lucide-react';
import { ExamAttempt, Question } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { displayTopicName } from '@/lib/learn-groups';
import { slugifyTopic } from '@/lib/learn-groups';

interface ExamResultSummaryProps {
  attempt: ExamAttempt;
  /** The questions that were asked, so each one can be reviewed below. */
  questions: Question[];
  onRetake: () => void;
}

export function ExamResultSummary({ attempt, questions, onRetake }: ExamResultSummaryProps) {
  const router = useRouter();

  const formattedTime = React.useMemo(() => {
    const mins = Math.floor(attempt.timeSpentSeconds / 60);
    const secs = attempt.timeSpentSeconds % 60;
    return `${mins}m ${secs}s`;
  }, [attempt.timeSpentSeconds]);

  const avgSecondsPerQ = Math.round(attempt.timeSpentSeconds / Math.max(1, attempt.totalQuestions));
  const accuracy = attempt.totalQuestions > 0 ? Math.round((attempt.correctCount / attempt.totalQuestions) * 100) : 0;

  // Find weakest and strongest topics
  const weakestTopicEntry = Object.entries(attempt.topicBreakdown).sort(
    (a, b) => a[1].percentage - b[1].percentage
  )[0];

  const strongestTopicEntry = Object.entries(attempt.topicBreakdown).sort(
    (a, b) => b[1].percentage - a[1].percentage
  )[0];

  // A "weak area" only exists when the weakest topic is below 100%.
  // The old code picked the lowest topic by sort with no threshold, so
  // a 9/9 (100%) result listed its only topic as NEEDS FOCUS and told
  // the student to practice it while also calling it the STRONGEST
  // AREA. When every topic is 100% there is nothing to focus on, so
  // both the Needs Focus card and the Practice Weak Areas button hide.
  // Judgement call: the threshold is 100% — anything less is a real
  // miss worth practising. See the Phase 6 change log.
  const hasWeakArea = !!weakestTopicEntry && weakestTopicEntry[1].percentage < 100;

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6 pb-28 sm:py-8 space-y-5 sm:space-y-6">
      {/* Hero Score Banner */}
      <Card className="text-center p-5 sm:p-8 bg-gradient-to-b from-card to-secondary/30 border-border max-md:rounded-3xl max-md:border-0 max-md:bg-[#0B3D2E] max-md:bg-none max-md:p-6 max-md:text-white max-md:shadow-[0_12px_28px_rgba(11,61,46,0.22)]">
        <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-primary/10 text-primary mb-3 max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]">
          <Trophy className="h-8 w-8" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground max-md:text-[#B8E62E] max-md:tracking-[0.08em]">Test Complete</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground my-2 max-md:text-white">
          {attempt.score.toFixed(1)}
          <span className="text-xl text-muted-foreground font-semibold max-md:text-white/60"> / {attempt.totalQuestions}</span>
        </h1>
        <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-1.5 max-md:text-[#B8E62E]">
          <Flame className="h-4 w-4" />
          {attempt.correctCount} of {attempt.totalQuestions} correct ({accuracy}%)
        </p>
        <p className="text-xs text-muted-foreground mt-1 max-md:text-white/70">
          Your score on this test only — there is no cohort comparison yet.
        </p>
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <Card className="p-4 sm:p-3.5 text-center max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <p className="text-xs sm:text-[11px] font-bold text-muted-foreground max-md:text-[#5C6B63] uppercase">Correct</p>
          <p className="text-2xl sm:text-xl font-bold text-emerald-600 max-md:text-[#0B7A55] dark:text-emerald-400 mt-0.5 flex items-center justify-center gap-1">
            <CheckCircle className="h-4 w-4" />
            {attempt.correctCount}
          </p>
        </Card>

        <Card className="p-4 sm:p-3.5 text-center max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <p className="text-xs sm:text-[11px] font-bold text-muted-foreground max-md:text-[#5C6B63] uppercase">Incorrect</p>
          <p className="text-2xl sm:text-xl font-bold text-rose-600 dark:text-rose-400 mt-0.5 flex items-center justify-center gap-1">
            <XCircle className="h-4 w-4" />
            {attempt.incorrectCount}
          </p>
        </Card>

        <Card className="col-span-2 sm:col-span-1 p-4 sm:p-3.5 text-center max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <p className="text-xs sm:text-[11px] font-bold text-muted-foreground max-md:text-[#5C6B63] uppercase">Time Spent</p>
          <p className="text-2xl sm:text-xl font-bold text-foreground max-md:text-[#14201B] mt-0.5">{formattedTime}</p>
        </Card>
      </div>

      {/* Pace & errors — only what this attempt actually measured. There is
          no cohort to compare against and no automatic error taxonomy. */}
      <Card className="p-4 sm:p-5 border-border bg-card max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground max-md:text-[#5C6B63] mb-3 flex items-center gap-1.5">
          <Target className="h-4 w-4 text-primary max-md:text-[#0B7A55]" />
          Your Pace &amp; Errors On This Test
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 sm:p-3 rounded-xl bg-secondary/50 border border-border flex items-center justify-between max-md:rounded-[20px] max-md:border-0 max-md:bg-[#F7F5EF]">
            <div className="space-y-0.5">
              <span className="text-xs sm:text-[11px] font-bold text-muted-foreground max-md:text-[#5C6B63] uppercase flex items-center gap-1">
                <Clock className="h-3 w-3" /> Average Pace
              </span>
              <p className="text-lg sm:text-base font-extrabold text-foreground max-md:text-[#14201B]">{avgSecondsPerQ}s / question</p>
              <p className="text-[13px] sm:text-[11px] leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">
                {formattedTime} across {attempt.totalQuestions} questions
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-3 rounded-xl bg-secondary/50 border border-border flex items-center justify-between max-md:rounded-[20px] max-md:border-0 max-md:bg-[#F7F5EF]">
            <div className="space-y-0.5">
              <span className="text-xs sm:text-[11px] font-bold text-muted-foreground max-md:text-[#5C6B63] uppercase flex items-center gap-1">
                <Zap className="h-3 w-3 text-amber-500" /> Wrong Answers
              </span>
              <p className="text-base sm:text-sm font-bold leading-snug text-foreground max-md:text-[#14201B]">
                {attempt.incorrectCount === 0
                  ? 'No Errors Recorded'
                  : `${attempt.incorrectCount} wrong · ${attempt.unansweredCount} unanswered`}
              </p>
              <p className="text-[13px] sm:text-[11px] leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">
                {attempt.incorrectCount > 0 ? 'Saved to your Mistake Notebook' : 'Clean sheet!'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Topic Mastery Breakdown */}
      <Card className="max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold max-md:text-[#14201B] max-md:font-extrabold">Performance by Topic</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(attempt.topicBreakdown).map(([topicName, stats]) => (
            <div key={topicName} className="space-y-1.5">
              <div className="flex justify-between gap-3 text-[13px] sm:text-xs font-semibold">
                <span className="min-w-0 break-words leading-relaxed text-foreground max-md:text-[#14201B]">{displayTopicName(topicName)}</span>
                <span className="shrink-0 text-muted-foreground max-md:text-[#5C6B63]">
                  {stats.correct}/{stats.total} ({stats.percentage}%)
                </span>
              </div>
              <Progress
                className="max-md:h-2 max-md:bg-[#E7EFE9]"
                value={stats.percentage}
                indicatorColor={
                  stats.percentage >= 75
                    ? 'bg-emerald-500 max-md:bg-[#0B7A55]'
                    : stats.percentage >= 50
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Diagnosis & Recommendations */}
      <Card className="p-4 sm:p-6 bg-accent/30 border-border max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <h3 className="text-sm font-bold text-foreground max-md:text-[#14201B] mb-3 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary max-md:text-[#0B7A55]" />
          Diagnosis & Next Actions
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          {strongestTopicEntry && (
            <div className="p-4 sm:p-3 rounded-xl bg-card border border-border max-md:rounded-[20px] max-md:border-0 max-md:bg-[#F7F5EF]">
              <span className="text-xs sm:text-[11px] font-bold uppercase text-emerald-600 max-md:text-[#0B7A55]">Strongest Area</span>
              <p className="min-w-0 break-words text-base sm:text-sm font-bold leading-snug text-foreground max-md:text-[#14201B] mt-0.5">
                ✓ {displayTopicName(strongestTopicEntry[0])} ({strongestTopicEntry[1].percentage}%)
              </p>
            </div>
          )}

          {hasWeakArea && weakestTopicEntry && (
            <div className="p-4 sm:p-3 rounded-xl bg-card border border-border max-md:rounded-[20px] max-md:border-0 max-md:bg-[#F7F5EF]">
              <span className="text-xs sm:text-[11px] font-bold uppercase text-rose-600">Needs Focus</span>
              <p className="min-w-0 break-words text-base sm:text-sm font-bold leading-snug text-foreground max-md:text-[#14201B] mt-0.5">
                ! {displayTopicName(weakestTopicEntry[0])} ({weakestTopicEntry[1].percentage}%)
              </p>
            </div>
          )}
        </div>

        {/* Practice Weak Areas CTA — the link carries the topic's display
            name, which is what /practice?topic= matches on. The old link
            passed the raw topic id ('prepositions'), which matched no
            topic, so it opened unfiltered practice and the button itself
            printed the lowercase id. */}
        {hasWeakArea && weakestTopicEntry && (
          <Button
            onClick={() => router.push(`/practice?topic=${encodeURIComponent(displayTopicName(weakestTopicEntry[0]))}`)}
            className="w-full gap-2 font-bold min-h-[52px] sm:h-12 py-3 sm:py-0 text-[15px] sm:text-sm leading-snug whitespace-normal cursor-pointer max-md:min-h-[56px] max-md:rounded-[20px] max-md:bg-[#0B3D2E]"
          >
            <span>Practice Weak Areas: {displayTopicName(weakestTopicEntry[0])}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </Card>

      {/* Per-question review — the same pattern as the MCQ results page:
          every question, your answer, the printed key, and the question's
          own explanation. Model tests used to show only the breakdown
          above, so a student could not see which question they missed or
          why. The explanations here are the model-test questions' own
          text, not the server explanations store. */}
      <Card className="p-4 sm:p-6 border-border bg-card max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:p-[18px] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <h3 className="text-sm font-bold text-foreground max-md:text-[#14201B] mb-1">Review every question</h3>
        <p className="text-[13px] sm:text-xs leading-relaxed text-muted-foreground max-md:text-[#5C6B63] mb-4">
          Expand a question to review it. Answers come from the printed key and have not been independently verified.
        </p>
        <div className="space-y-3">
          {questions.map((question, index) => {
            const selectedId = attempt.answers[question.id];
            const selectedOption = question.options.find((option) => option.id === selectedId);
            const correctOption = question.options.find((option) => option.id === question.correctOptionId);
            const isCorrect = selectedId !== undefined && selectedId === question.correctOptionId;
            return (
              <details key={question.id} className="rounded-2xl border border-border bg-card max-md:rounded-[20px] max-md:border-0 max-md:bg-[#F7F5EF]">
                <summary className="flex min-h-[56px] sm:min-h-0 cursor-pointer flex-wrap items-center justify-between gap-2 p-4">
                  <span className="min-w-0 break-words text-[13px] sm:text-xs font-semibold leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">
                    Q{index + 1} · {displayTopicName(question.topicId)}
                  </span>
                  <span className={`shrink-0 text-[13px] sm:text-xs font-bold max-md:rounded-full max-md:px-2.5 max-md:py-1 ${selectedId === undefined ? 'text-rose-600 max-md:bg-amber-100 max-md:text-amber-800' : isCorrect ? 'text-emerald-600 max-md:bg-[#EFF7E4] max-md:text-[#0B7A55]' : 'text-rose-600 max-md:bg-rose-100 max-md:text-rose-700'}`}>
                    {selectedId === undefined ? 'Unanswered' : isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </summary>
                <div className="space-y-3 border-t border-border p-4 max-md:border-[#E7EFE9]">
                  <p className="min-w-0 break-words font-semibold leading-relaxed text-[16px] sm:text-sm max-md:text-[#14201B] max-md:font-bold">{question.stem}</p>
                  <p className="min-w-0 break-words text-[15px] sm:text-sm leading-relaxed text-muted-foreground max-md:text-[#5C6B63]">
                    Your answer: {selectedOption ? `${selectedOption.label}. ${selectedOption.text}` : 'Unanswered'}
                  </p>
                  <p className="min-w-0 break-words text-[15px] sm:text-sm leading-relaxed font-semibold max-md:text-[#14201B]">
                    Printed key: {correctOption ? `${correctOption.label}. ${correctOption.text}` : '—'}
                  </p>
                  {question.explanation && (
                    <p className="min-w-0 break-words text-[15px] sm:text-sm leading-relaxed rounded-xl bg-muted/50 p-4 sm:p-3 max-md:rounded-2xl max-md:bg-[#EFF7E4] max-md:text-[#14201B]">
                      <span className="font-semibold">Why: </span>
                      {question.explanation}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href={`/learn/${slugifyTopic(displayTopicName(question.topicId))}`}
                      className="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-lg bg-secondary px-3.5 sm:px-3 py-2 text-[13px] sm:text-xs font-bold leading-snug max-md:rounded-full max-md:bg-[#EFF7E4] max-md:text-[#0B3D2E]"
                    >
                      Learn the {displayTopicName(question.topicId)} rule
                    </Link>
                    <Link
                      href={`/exams/mcq/create?topic=${encodeURIComponent(displayTopicName(question.topicId))}`}
                      className="inline-flex min-h-[44px] sm:min-h-0 items-center rounded-lg border border-border px-3.5 sm:px-3 py-2 text-[13px] sm:text-xs font-bold leading-snug max-md:rounded-full max-md:border-[#E1E8E0] max-md:bg-white max-md:text-[#14201B]"
                    >
                      Try a similar question
                    </Link>
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 pt-2">
        <Button variant="outline" onClick={onRetake} className="min-h-[52px] sm:min-h-0 w-full sm:w-auto justify-center gap-2 text-[15px] sm:text-sm cursor-pointer max-md:min-h-[56px] max-md:rounded-[20px] max-md:border-0 max-md:bg-white max-md:text-[#14201B] max-md:font-bold max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
          <RotateCcw className="h-4 w-4" />
          <span>Retake Test</span>
        </Button>

        <Button variant="secondary" asChild className="min-h-[52px] sm:min-h-0 w-full sm:w-auto justify-center text-[15px] sm:text-sm cursor-pointer max-md:min-h-[56px] max-md:rounded-[20px] max-md:bg-[#0B3D2E] max-md:text-white max-md:font-bold">
          <Link href="/dashboard">Back to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}


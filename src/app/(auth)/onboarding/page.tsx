'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EXAM_CATALOG } from '@/lib/exam-catalog';
import { getAuthenticatedUser, completeStudentOnboarding } from '@/lib/auth';
import { getSafeInternalPath } from '@/lib/navigation';

interface OnboardingDraft {
  step?: 1 | 2 | 3;
  selectedExamId?: string;
  dailyMinutes?: number;
  targetDate?: string;
  grammarLevel?: 'beginner' | 'intermediate' | 'advanced';
}

const subscribeToHydration = () => () => {};
const getHydrationSnapshot = () => true;
const getHydrationServerSnapshot = () => false;

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialExamParam = searchParams.get('targetExam');
  const returnTo = getSafeInternalPath(searchParams.get('returnTo'));

  const [user] = React.useState(getAuthenticatedUser);
  const isHydrated = React.useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getHydrationServerSnapshot
  );
  const [initialDraft] = React.useState(() => {
    const currentUser = getAuthenticatedUser();
    if (typeof window === 'undefined' || !currentUser) return { draft: null as OnboardingDraft | null, error: null as string | null };
    try {
      const rawDraft = localStorage.getItem(`master_english_onboarding_draft:${currentUser.id}`);
      return { draft: rawDraft ? JSON.parse(rawDraft) as OnboardingDraft : null, error: null };
    } catch (draftError) {
      console.error('Unable to restore the onboarding draft.', draftError);
      return {
        draft: null,
        error: 'Your saved onboarding choices could not be restored. You can continue and save them again.',
      };
    }
  });
  const [step, setStep] = React.useState<1 | 2 | 3>(() => (
    initialDraft.draft?.step === 2 || initialDraft.draft?.step === 3 ? initialDraft.draft.step : 1
  ));
  // Every field prefills from the account's saved values when there is
  // no draft: the old code started from defaults every time, so
  // "Change" on the profile page reopened all of onboarding with an
  // empty date even for a student who had already set one.
  const [selectedExamId, setSelectedExamId] = React.useState(
    EXAM_CATALOG.some((exam) => exam.id === initialDraft.draft?.selectedExamId)
      ? initialDraft.draft!.selectedExamId!
      : EXAM_CATALOG.some((exam) => exam.id === initialExamParam)
      ? initialExamParam!
      : EXAM_CATALOG.some((exam) => exam.id === user?.primaryExamGoalId)
      ? user!.primaryExamGoalId!
      : 'du_admission_kha'
  );
  const [dailyMinutes, setDailyMinutes] = React.useState(
    [15, 30, 45, 60].includes(initialDraft.draft?.dailyMinutes || 0)
      ? initialDraft.draft!.dailyMinutes!
      : [15, 30, 45, 60].includes(user?.dailyStudyMinutes || 0)
      ? user!.dailyStudyMinutes!
      : 30
  );
  const [targetDate, setTargetDate] = React.useState(
    /^\d{4}-\d{2}-\d{2}$/.test(initialDraft.draft?.targetDate || '')
      ? initialDraft.draft!.targetDate!
      : /^\d{4}-\d{2}-\d{2}$/.test(user?.targetExamDate || '')
      ? user!.targetExamDate!
      : ''
  );
  const [grammarLevel, setGrammarLevel] = React.useState<'beginner' | 'intermediate' | 'advanced'>(
    initialDraft.draft?.grammarLevel === 'beginner' || initialDraft.draft?.grammarLevel === 'advanced'
      ? initialDraft.draft.grammarLevel
      : user?.selfReportedLevel === 'beginner' || user?.selfReportedLevel === 'advanced'
      ? user.selfReportedLevel
      : 'intermediate'
  );
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(initialDraft.error);

  const draftKey = user ? `master_english_onboarding_draft:${user.id}` : null;

  React.useEffect(() => {
    const currentUser = getAuthenticatedUser();
    if (!currentUser) {
      router.push('/login?next=/onboarding');
    }
  }, [router]);

  React.useEffect(() => {
    if (!draftKey || !isHydrated) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify({
        step,
        selectedExamId,
        dailyMinutes,
        targetDate,
        grammarLevel,
      }));
    } catch (draftError) {
      console.error('Unable to save the onboarding draft.', draftError);
    }
  }, [draftKey, isHydrated, step, selectedExamId, dailyMinutes, targetDate, grammarLevel]);

  const handleTargetDateInput = (value: string) => {
    // Typeable date: digits only, dashes auto-inserted (YYYY-MM-DD).
    // The native date picker was not fillable by typing in the
    // reviewer's browser (month segment had to be clicked first); this
    // field accepts a typed date like any other text field.
    const digits = value.replace(/\D/g, '').slice(0, 8);
    const parts = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean);
    setTargetDate(parts.join('-'));
  };

  const handleFinishOnboarding = async () => {
    if (!user) {
      setError('Your session expired. Please sign in again to finish onboarding.');
      return;
    }
    // The date is optional, but a half-typed one must not be saved.
    if (targetDate !== '') {
      const parsed = new Date(`${targetDate}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== targetDate) {
        setError('Enter the exam date as YYYY-MM-DD (for example 2026-12-14), or leave it blank.');
        return;
      }
    }
    setLoading(true);
    setError(null);

    try {
      const completedUser = await completeStudentOnboarding({
        primaryExamGoalId: selectedExamId,
        dailyMinutes,
        targetExamDate: targetDate || undefined,
        selfReportedLevel: grammarLevel,
      });

      if (!completedUser) throw new Error('The student account could not be updated.');
      if (draftKey) localStorage.removeItem(draftKey);
      router.push(returnTo);
    } catch (completionError) {
      console.error('Unable to complete student onboarding.', completionError);
      setError('We could not save your onboarding choices. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isHydrated) {
    return <Card className="mx-auto max-w-lg p-8 text-center text-sm text-muted-foreground">Preparing your onboarding choices...</Card>;
  }

  return (
    <Card className="p-6 sm:p-8 bg-card border-border shadow-sm space-y-6 max-w-lg mx-auto">
      {/* Step Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
          <span>Step {step} of 3</span>
          <span className="text-primary font-bold">
            {step === 1 ? 'Exam Goal' : step === 2 ? 'Study Routine' : 'Diagnostic Level'}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`Onboarding step ${step} of 3`}
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step}
          className="w-full bg-secondary h-1.5 rounded-full overflow-hidden"
        >
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
          {error}
        </div>
      )}

      {/* STEP 1: Select Target Exam */}
      {step === 1 && (
        <div className="space-y-5 animate-in fade-in">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-foreground">
              What is your primary target exam?
            </h2>
            <p className="text-xs text-muted-foreground">
              We calibrate your mock timer, negative penalty, and question syllabus to this specification.
            </p>
          </div>

          <div role="group" aria-label="Select your target exam" className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {EXAM_CATALOG.map((exam) => {
              const isSelected = selectedExamId === exam.id;
              return (
                <button
                  type="button"
                  key={exam.id}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedExamId(exam.id)}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-xs'
                      : 'border-border hover:border-primary/40 bg-card'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {exam.name}
                      </span>
                      <Badge variant="outline" className="text-[9px] py-0 px-1 font-semibold">
                        {exam.category.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Penalty: -{exam.negativeMarking}/err • {exam.durationMinutes} mins • {exam.totalQuestions} questions
                    </p>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/40'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            onClick={() => setStep(2)}
            className="w-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs"
          >
            <span>Next: Set Study Commitment</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* STEP 2: Study Routine & Exam Date */}
      {step === 2 && (
        <div className="space-y-5 animate-in fade-in">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-foreground">
              Your Daily Study Commitment
            </h2>
            <p className="text-xs text-muted-foreground">
              How many minutes per day can you dedicate to retrieval practice?
            </p>
          </div>

          <div role="group" aria-label="Select daily study time" className="grid grid-cols-2 gap-3">
            {[
              { min: 15, label: 'Light Pace', desc: '10 Qs / day' },
              { min: 30, label: 'Recommended', desc: '20 Qs + 1 Concept' },
              { min: 45, label: 'Intensive', desc: '30 Qs + Mocks' },
              { min: 60, label: 'Sprint Mode', desc: 'All modules' },
            ].map((option) => (
              <button
                type="button"
                key={option.min}
                aria-pressed={dailyMinutes === option.min}
                onClick={() => setDailyMinutes(option.min)}
                className={`w-full p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                  dailyMinutes === option.min
                    ? 'border-primary bg-primary/5 font-bold shadow-xs'
                    : 'border-border hover:border-primary/40 bg-card'
                }`}
              >
                <div className="text-lg font-black text-foreground">
                  {option.min} <span className="text-xs font-normal text-muted-foreground">mins</span>
                </div>
                <div className="text-xs font-bold text-foreground mt-0.5">{option.label}</div>
                <div className="text-[10px] text-muted-foreground">{option.desc}</div>
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-2">
            <label htmlFor="target-exam-date" className="text-xs font-bold text-foreground">
              Approximate Target Exam Date
            </label>
            <input
              id="target-exam-date"
              type="text"
              inputMode="numeric"
              placeholder="YYYY-MM-DD"
              value={targetDate}
              onChange={(e) => handleTargetDateInput(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <p className="text-[11px] text-muted-foreground">
              Type the date as year-month-day, for example 2026-12-14. Leave it blank if you do not know it yet.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(1)}
              className="font-semibold"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <Button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs"
            >
              <span>Next: Self Diagnostic</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: Self-Reported Diagnostic Level */}
      {step === 3 && (
        <div className="space-y-5 animate-in fade-in">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-foreground">
              Grammar & Vocabulary Baseline
            </h2>
            <p className="text-xs text-muted-foreground">
              Where do you feel your competitive English baseline currently stands?
            </p>
          </div>

          <div role="group" aria-label="Select your current English level" className="space-y-3">
            {[
              {
                id: 'beginner',
                title: 'Building Fundamentals',
                desc: 'Need systematic review of parts of speech, tense harmony, and basic prepositions before tackling complex tests.',
              },
              {
                id: 'intermediate',
                title: 'Know Rules, Struggle with Traps',
                desc: 'Score around 50–65%. Lose critical marks to negative marking, inversion traps, and tricky vocabulary distractors.',
              },
              {
                id: 'advanced',
                title: 'Aiming for Top Percentile Rank',
                desc: 'Comfortable with standard grammar. Need full-length timed endurance mocks, rare idiom mastery, and high pace.',
              },
            ].map((lvl) => {
              const isSelected = grammarLevel === lvl.id;
              return (
                <button
                  type="button"
                  key={lvl.id}
                  aria-pressed={isSelected}
                  onClick={() => setGrammarLevel(lvl.id as 'beginner' | 'intermediate' | 'advanced')}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-xs'
                      : 'border-border hover:border-primary/40 bg-card'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-foreground">
                      {lvl.title}
                    </span>
                    {isSelected && <CheckCircle2 className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {lvl.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(2)}
              className="font-semibold"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <Button
              type="button"
              onClick={handleFinishOnboarding}
              disabled={loading}
              className="flex-1 font-black bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs"
            >
              <Sparkles className="h-4 w-4" />
              <span>{loading ? 'Initializing Syllabus...' : 'Launch Academy Dashboard'}</span>
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

export default function OnboardingPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading onboarding...</div>}>
      <OnboardingContent />
    </React.Suspense>
  );
}

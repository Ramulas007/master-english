'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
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
    return <Card className="mx-auto max-w-lg p-8 text-center text-sm text-muted-foreground max-md:w-full max-md:bg-white max-md:rounded-3xl max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:text-[#5C6B63]">Preparing your onboarding choices...</Card>;
  }

  return (
    <Card className="p-6 sm:p-8 bg-card border-border shadow-sm space-y-6 max-w-lg mx-auto max-md:w-full max-md:bg-transparent max-md:border-0 max-md:shadow-none max-md:p-0 max-md:space-y-4">
      {/* Phone app hero: brand + greeting + current step (desktop untouched) */}
      <div className="md:hidden rounded-[28px] bg-[#0B3D2E] text-white p-5 shadow-[0_12px_32px_rgba(11,61,46,0.20)] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" aria-label="Master English home" className="inline-flex items-center">
            <BrandLogo variant="dark" className="h-8" />
          </Link>
          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#B8E62E] text-[#14201B] text-[12px] font-bold">
            Step {step} of 3
          </span>
        </div>
        <div className="space-y-1">
          <p className="text-[14px] text-white/75">Assalamu alaikum,</p>
          {user?.name && (
            <p className="text-[24px] font-extrabold leading-tight break-words">{user.name}</p>
          )}
          <p className="text-[14px] font-semibold text-[#B8E62E]">
            {step === 1 ? 'Exam Goal' : step === 2 ? 'Study Routine' : 'Diagnostic Level'}
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground max-md:px-1 max-md:text-[13px] max-md:text-[#5C6B63]">
          <span>Step {step} of 3</span>
          <span className="text-primary font-bold max-md:text-[#0B7A55]">
            {step === 1 ? 'Exam Goal' : step === 2 ? 'Study Routine' : 'Diagnostic Level'}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={`Onboarding step ${step} of 3`}
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step}
          className="w-full bg-secondary h-1.5 rounded-full overflow-hidden max-md:h-2 max-md:bg-[#E7EFE9]"
        >
          <div
            className="bg-primary h-full transition-all duration-300 max-md:bg-[#0B7A55] max-md:rounded-full"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-xs font-semibold text-destructive max-md:rounded-[16px] max-md:bg-rose-50 max-md:border-rose-200 max-md:text-rose-700 max-md:p-4 max-md:text-[13px] max-md:leading-relaxed">
          {error}
        </div>
      )}

      {/* STEP 1: Select Target Exam */}
      {step === 1 && (
        <div className="space-y-5 animate-in fade-in max-md:bg-white max-md:rounded-3xl max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:p-5">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-foreground max-md:text-[22px] max-md:font-extrabold max-md:leading-snug max-md:text-[#14201B]">
              What is your primary target exam?
            </h2>
            <p className="text-xs text-muted-foreground max-md:text-[13px] max-md:leading-relaxed max-md:text-[#5C6B63]">
              We calibrate your mock timer, negative penalty, and question syllabus to this specification.
            </p>
          </div>

          <div role="group" aria-label="Select your target exam" className="space-y-2.5 max-h-72 overflow-y-auto pr-1 max-md:max-h-[420px] max-md:space-y-3 max-md:pr-0.5 app-no-scrollbar">
            {EXAM_CATALOG.map((exam) => {
              const isSelected = selectedExamId === exam.id;
              return (
                <button
                  type="button"
                  key={exam.id}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedExamId(exam.id)}
                  className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between max-md:min-h-[72px] max-md:p-4 max-md:rounded-[20px] max-md:gap-3 ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-xs max-md:border-[#0B7A55] max-md:bg-[#F2FAE9] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.08)]'
                      : 'border-border hover:border-primary/40 bg-card max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:hover:border-[#0B7A55]/50'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-foreground max-md:text-[15px] max-md:text-[#14201B]">
                        {exam.name}
                      </span>
                      <Badge variant="outline" className="text-[9px] py-0 px-1 font-semibold max-md:bg-[#EFF7E4] max-md:text-[#0B7A55] max-md:border-transparent max-md:rounded-full max-md:px-2 max-md:py-0.5 max-md:text-[10px] max-md:font-bold">
                        {exam.category.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground max-md:text-[12px] max-md:leading-relaxed max-md:text-[#5C6B63]">
                      Penalty: -{exam.negativeMarking}/err • {exam.durationMinutes} mins • {exam.totalQuestions} questions
                    </p>
                  </div>
                  <div
                    className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 max-md:h-7 max-md:w-7 ${
                      isSelected ? 'border-primary bg-primary text-primary-foreground max-md:border-[#B8E62E] max-md:bg-[#B8E62E] max-md:text-[#14201B]' : 'border-muted-foreground/40 max-md:border-[#C9D8CE] max-md:bg-white'
                    }`}
                  >
                    {isSelected && <Check className="hidden max-md:block h-4 w-4 stroke-[3]" aria-hidden="true" />}
                    {isSelected && <CheckCircle2 className="h-3.5 w-3.5 max-md:hidden" />}
                  </div>
                </button>
              );
            })}
          </div>

          <Button
            type="button"
            onClick={() => setStep(2)}
            className="w-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#0B3D2E] max-md:hover:bg-[#0B7A55] max-md:text-[15px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] max-md:disabled:opacity-50 max-md:disabled:shadow-none max-md:disabled:cursor-not-allowed"
          >
            <span>Next: Set Study Commitment</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* STEP 2: Study Routine & Exam Date */}
      {step === 2 && (
        <div className="space-y-5 animate-in fade-in max-md:bg-white max-md:rounded-3xl max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:p-5">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-foreground max-md:text-[22px] max-md:font-extrabold max-md:leading-snug max-md:text-[#14201B]">
              Your Daily Study Commitment
            </h2>
            <p className="text-xs text-muted-foreground max-md:text-[13px] max-md:leading-relaxed max-md:text-[#5C6B63]">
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
                className={`max-md:relative w-full p-3.5 rounded-xl border text-center transition-all cursor-pointer max-md:min-h-[104px] max-md:p-4 max-md:rounded-[20px] ${
                  dailyMinutes === option.min
                    ? 'border-primary bg-primary/5 font-bold shadow-xs max-md:border-[#0B7A55] max-md:bg-[#F2FAE9] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.08)]'
                    : 'border-border hover:border-primary/40 bg-card max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:hover:border-[#0B7A55]/50'
                }`}
              >
                {dailyMinutes === option.min && (
                  <span className="md:hidden absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-[#B8E62E] text-[#14201B] flex items-center justify-center" aria-hidden="true">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                )}
                <div className="text-lg font-black text-foreground max-md:text-[22px] max-md:font-extrabold max-md:text-[#14201B]">
                  {option.min} <span className="text-xs font-normal text-muted-foreground max-md:text-[#5C6B63]">mins</span>
                </div>
                <div className="text-xs font-bold text-foreground mt-0.5 max-md:text-[13px] max-md:text-[#14201B]">{option.label}</div>
                <div className="text-[10px] text-muted-foreground max-md:text-[12px] max-md:text-[#5C6B63]">{option.desc}</div>
              </button>
            ))}
          </div>

          <div className="space-y-1.5 pt-2">
            <label htmlFor="target-exam-date" className="text-xs font-bold text-foreground max-md:text-[14px] max-md:text-[#14201B]">
              Approximate Target Exam Date
            </label>
            <input
              id="target-exam-date"
              type="text"
              inputMode="numeric"
              placeholder="YYYY-MM-DD"
              value={targetDate}
              onChange={(e) => handleTargetDateInput(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 max-md:h-[54px] max-md:px-4 max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70 max-md:focus:border-[#0B7A55] max-md:focus:bg-white max-md:focus:ring-[#0B7A55]/20"
            />
            <p className="text-[11px] text-muted-foreground max-md:text-[12px] max-md:leading-relaxed max-md:text-[#5C6B63]">
              Type the date as year-month-day, for example 2026-12-14. Leave it blank if you do not know it yet.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep(1)}
              className="font-semibold max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:text-[#14201B] max-md:hover:bg-[#EFF7E4] max-md:hover:text-[#0B3D2E] max-md:px-5 max-md:font-bold"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <Button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#0B3D2E] max-md:hover:bg-[#0B7A55] max-md:text-[15px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] max-md:disabled:opacity-50 max-md:disabled:shadow-none max-md:disabled:cursor-not-allowed max-md:whitespace-normal"
            >
              <span>Next: Self Diagnostic</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: Self-Reported Diagnostic Level */}
      {step === 3 && (
        <div className="space-y-5 animate-in fade-in max-md:bg-white max-md:rounded-3xl max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:p-5">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-foreground max-md:text-[22px] max-md:font-extrabold max-md:leading-snug max-md:text-[#14201B]">
              Grammar & Vocabulary Baseline
            </h2>
            <p className="text-xs text-muted-foreground max-md:text-[13px] max-md:leading-relaxed max-md:text-[#5C6B63]">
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
                  className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer max-md:p-4 max-md:rounded-[20px] ${
                    isSelected
                      ? 'border-primary bg-primary/5 shadow-xs max-md:border-[#0B7A55] max-md:bg-[#F2FAE9] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.08)]'
                      : 'border-border hover:border-primary/40 bg-card max-md:border-[#E7EFE9] max-md:bg-[#F7F5EF] max-md:hover:border-[#0B7A55]/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-foreground max-md:text-[15px] max-md:text-[#14201B]">
                      {lvl.title}
                    </span>
                    {isSelected && <CheckCircle2 className="h-4 w-4 text-primary shrink-0 max-md:h-7 max-md:w-7 max-md:rounded-full max-md:bg-[#B8E62E] max-md:p-1.5 max-md:text-[#14201B]" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-md:text-[13px] max-md:text-[#5C6B63]">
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
              className="font-semibold max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:text-[#14201B] max-md:hover:bg-[#EFF7E4] max-md:hover:text-[#0B3D2E] max-md:px-5 max-md:font-bold"
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <Button
              type="button"
              onClick={handleFinishOnboarding}
              disabled={loading}
              className="flex-1 font-black bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#0B3D2E] max-md:hover:bg-[#0B7A55] max-md:text-[15px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] max-md:disabled:opacity-50 max-md:disabled:shadow-none max-md:disabled:cursor-not-allowed max-md:whitespace-normal"
            >
              {loading ? (
                <Loader2 className="hidden max-md:block h-5 w-5 animate-spin" aria-hidden="true" />
              ) : null}
              <Sparkles className={`h-4 w-4 ${loading ? 'max-md:hidden' : ''}`} />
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
    <React.Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground max-md:w-full max-md:bg-white max-md:rounded-3xl max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:text-[#5C6B63]">Loading onboarding...</div>}>
      <OnboardingContent />
    </React.Suspense>
  );
}

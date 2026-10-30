import * as React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  RotateCcw,
  Target,
  CheckCircle2,
  Zap,
  Layers,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EXAM_CATALOG } from '@/lib/exam-catalog';

export default function MarketingHomePage() {
  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-border/60 bg-radial-[at_top_center] from-indigo-500/15 via-background to-background">
        <div className="absolute -left-24 top-8 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" aria-hidden="true" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-bold tracking-wide">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Pedagogy Grounded in the Heritage of Master English</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-foreground leading-[1.1] relative">
            Master English with <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-500 via-primary to-violet-500 bg-clip-text text-transparent">Adaptive Exam Precision</span>
          </h1>

          <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Move beyond static PDF question banks. Master English Academy combines a prerequisite concept graph, 5-state mistake recovery, and realistic negative-marked mocks for Dhaka University, BCS, and Bank exams.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Button size="lg" asChild className="w-full sm:w-auto font-bold h-13 px-8 text-base shadow-lg bg-primary hover:bg-primary/90 gap-2">
              <Link href="/signup">
                <span>Start Learning Free</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>

            <Button size="lg" variant="outline" asChild className="w-full sm:w-auto font-bold h-13 px-6 text-base button-gradient-hover">
              <Link href="/pricing">View Plans & Syllabus</Link>
            </Button>
          </div>

          {/* Value Badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-8 text-xs sm:text-sm font-semibold text-muted-foreground border-t border-border/60 max-w-3xl mx-auto">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Exact Negative Marking</span>
            </div>
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-primary" />
              <span>Concept Prerequisite Graph</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-primary" />
              <span>5-State Mistake Recovery</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              <span>Multi-dimensional Readiness</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TARGET EXAM HUBS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
            Curriculum Alignment
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-foreground">
            Targeted for Competitive Bangladeshi Examinations
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
            Each exam track features accurate question allocations, time constraints, and negative penalty formulas calibrated to recent actual exam patterns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {EXAM_CATALOG.map((exam) => (
            <Card key={exam.id} className="p-6 space-y-4 bg-card border-border flex flex-col justify-between interactive-lift hover:border-primary/50">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={exam.category === 'admission' ? 'default' : 'secondary'} className="text-[10px] font-bold">
                    {exam.category.toUpperCase()}
                  </Badge>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {exam.durationMinutes} mins
                  </span>
                </div>
                <h3 className="text-lg font-bold text-foreground leading-snug">
                  {exam.name}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {exam.syllabusDescription}
                </p>

                <div className="pt-2 grid grid-cols-2 gap-2 text-[11px] font-semibold text-muted-foreground border-t border-border/60 pt-3">
                  <div>
                    <span className="text-foreground font-bold">{exam.totalQuestions}</span> Questions
                  </div>
                  <div>
                    Penalty: <span className="text-rose-500 font-bold">-{exam.negativeMarking}</span>/err
                  </div>
                </div>
              </div>

              <div className="pt-3">
                <Button size="sm" variant="outline" asChild className="w-full font-bold button-gradient-hover">
                  <Link href={`/signup?targetExam=${exam.id}`}>
                    Prepare for {exam.shortName}
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 3. FOUR-PILLAR LEARNING SCIENCE */}
      <section className="py-20 bg-secondary/30 border-y border-border px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-3">
            <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
              The Learning Engine
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground">
              Built on Proven Cognitive & Psychometric Principles
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
              Competitive English exams in Bangladesh reward deep grammatical intuition and high-speed retrieval, not superficial memorization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="p-7 space-y-4 bg-card border-border interactive-lift">
              <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">
                1. Prerequisite Concept Graph (DAG)
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Subject-Verb Agreement cannot be mastered without understanding Prepositional Phrases and Gerund subjects first. Our curriculum organizes 40+ atomic topics into strict dependency paths, preventing premature exposure to advanced traps.
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-primary">
                <CheckCircle2 className="h-4 w-4" />
                <span>Zero fragmented, out-of-context grammar rules</span>
              </div>
            </Card>

            <Card className="p-7 space-y-4 bg-card border-border interactive-lift">
              <div className="h-12 w-12 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center font-bold">
                <RotateCcw className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">
                2. 5-State Mistake Recovery FSM
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                When you miss a question, reading an explanation is not enough. Our engine quarantines every mistake through a formal Finite State Machine: Identified &rarr; Diagnostic Confirmed &rarr; Isomorphic Re-test &rarr; Spaced Gate &rarr; Mastered.
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-rose-600">
                <CheckCircle2 className="h-4 w-4" />
                <span>Verified by new isomorphic questions, not identical repeats</span>
              </div>
            </Card>

            <Card className="p-7 space-y-4 bg-card border-border interactive-lift">
              <div className="h-12 w-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">
                3. Bilingual Diagnostics & Dual-Coding
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Rules are distilled in clear English alongside precise Bengali contextual clarifications. Traps that catch Bengali speakers (such as subjunctive mood, conditional inversions, and idiom pairings) are systematically targeted.
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-amber-600">
                <CheckCircle2 className="h-4 w-4" />
                <span>Contextual Bengali explanations for subtle syntax contrasts</span>
              </div>
            </Card>

            <Card className="p-7 space-y-4 bg-card border-border interactive-lift">
              <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-foreground">
                4. Multi-dimensional Exam Readiness
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We calculate your probability of clearing your target exam cutoff based on 4 independent factors: Concept Mastery Depth, Memory Stability over time, Exam-Hall Pace, and Negative Marking Risk Calibration.
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                <span>Real-time benchmark against target cutoff percentiles</span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. COMPARISON: TRADITIONAL VS MASTER ENGLISH */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
            Clear Differentiation
          </Badge>
          <h2 className="text-3xl font-black text-foreground">
            Why Students Choose Master English Academy
          </h2>
          <p className="text-sm text-muted-foreground">
            A methodical comparison against traditional guidebooks and static question banks.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border">
              <tr>
                <th className="p-4 sm:p-5">Preparation Capability</th>
                <th className="p-4 sm:p-5 text-muted-foreground">Standard Question Books</th>
                <th className="p-4 sm:p-5 text-primary font-black bg-primary/5">Master English Academy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-foreground">Error Feedback</td>
                <td className="p-4 sm:p-5 text-muted-foreground">Answer letter (A/B/C/D) or brief 1-line note</td>
                <td className="p-4 sm:p-5 font-bold text-foreground bg-primary/5">Full distractor diagnostic explaining why each trap is tempting</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-foreground">Mistake Treatment</td>
                <td className="p-4 sm:p-5 text-muted-foreground">None; student must remember to re-read books</td>
                <td className="p-4 sm:p-5 font-bold text-foreground bg-primary/5">5-state recovery quarantine with isomorphic re-testing</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-foreground">Curriculum Sequence</td>
                <td className="p-4 sm:p-5 text-muted-foreground">Linear chapter lists without dependency checks</td>
                <td className="p-4 sm:p-5 font-bold text-foreground bg-primary/5">Dynamic prerequisite graph preventing unearned gaps</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-foreground">Negative Marking Prep</td>
                <td className="p-4 sm:p-5 text-muted-foreground">Ignored or manually calculated with a pen</td>
                <td className="p-4 sm:p-5 font-bold text-foreground bg-primary/5">Strict automated deduction calibrated to actual exam policy</td>
              </tr>
              <tr>
                <td className="p-4 sm:p-5 font-semibold text-foreground">Vocabulary System</td>
                <td className="p-4 sm:p-5 text-muted-foreground">Unfiltered alphabetical lists (A-Z) to memorize</td>
                <td className="p-4 sm:p-5 font-bold text-foreground bg-primary/5">High-yield contextual clusters with spaced retrieval flashcards</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. TRANSPARENT PRICING PREVIEW */}
      <section className="py-20 bg-secondary/30 border-y border-border px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-2">
            <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
              Simple, Honest Access
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-black text-foreground">
              Transparent Learning Passes
            </h2>
            <p className="text-sm text-muted-foreground max-w-lg mx-auto">
              Start practicing free. Upgrade to Full Academy Access for complete question banks, unlimited mock exams, and personalized readiness analytics.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
            <Card className="p-7 space-y-4 bg-card border-border">
              <Badge variant="outline" className="text-xs font-bold">
                Free Tier
              </Badge>
              <div className="text-3xl font-black text-foreground">
                ৳0 <span className="text-xs font-normal text-muted-foreground">/ forever</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Essential diagnostic tools and fundamental grammar topics.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>Access to Foundational Concept Topics</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>10 Practice Questions per day</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>1 Full Mock Exam per track</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span>Active Mistake Notebook (up to 15 items)</span>
                </li>
              </ul>
              <div className="pt-4">
                <Button variant="outline" asChild className="w-full font-bold">
                  <Link href="/signup">Get Started Free</Link>
                </Button>
              </div>
            </Card>

            <Card className="p-7 space-y-4 bg-card border-primary/40 shadow-sm relative overflow-hidden">
              <div className="absolute top-3 right-3">
                <Badge variant="default" className="text-[10px] font-bold bg-primary text-primary-foreground">
                  Popular
                </Badge>
              </div>
              <Badge variant="secondary" className="text-xs font-bold text-primary">
                Academy Full Season Pass
              </Badge>
              <div className="text-3xl font-black text-foreground">
                ৳1,490 <span className="text-xs font-normal text-muted-foreground">/ one-time season</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Complete unrestricted access until your target exam date.
              </p>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-foreground">All 40+ Concept Modules & Full Question Bank</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-foreground">Unlimited Timed Mock Exams with Negative Marking</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-foreground">Uncapped 5-State Mistake Recovery FSM</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span className="font-medium text-foreground">Full Psychometric Readiness & Percentile Predictor</span>
                </li>
              </ul>
              <div className="pt-4">
                <Button asChild className="w-full font-bold bg-primary hover:bg-primary/90">
                  <Link href="/pricing">View All Plans & Features</Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 6. FINAL ENROLLMENT CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <div className="rounded-3xl bg-primary text-primary-foreground p-8 sm:p-14 text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="space-y-3">
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Begin Your Systematic Preparation
            </h2>
            <p className="text-primary-foreground/85 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
              Create your student account, select your target admission or recruitment exam, and establish your diagnostic baseline in less than two minutes.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" variant="secondary" asChild className="w-full sm:w-auto font-black text-foreground px-8 h-13 text-base shadow-sm">
              <Link href="/signup">Create Free Account</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="w-full sm:w-auto font-bold border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 h-13 px-6 text-base">
              <Link href="/about">Read Pedagogical Approach</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

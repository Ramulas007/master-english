import * as React from 'react';
import Link from 'next/link';
import {
  BrainCircuit,
  RotateCcw,
  ShieldCheck,
  Target,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function AboutPage() {
  return (
    <div className="flex flex-col py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center space-y-4">
          <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
            Our Heritage & Mission
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-black text-foreground tracking-tight">
            Bridging Textbook Rigor with Modern Learning Science
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Master English Academy was created to transform Bangladesh&apos;s most respected competitive English preparation into an active, adaptive, and personalized mastery system.
          </p>
        </div>

        {/* The Heritage Story */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-foreground">
            The Problem with Traditional Prep
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            For over two decades, competitive candidates for Dhaka University, BCS Preliminary, and Bangladesh Bank recruitments have relied on heavy grammar volumes and question banks. While these texts contain exhaustive rules, printed books have inherent limitations:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <Card className="p-5 space-y-2 bg-card border-border">
              <h3 className="text-sm font-bold text-foreground">Passive Consumption</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Reading rules creates the illusion of competence. In reality, under 60-second exam pressure, students revert to instinctual guessing rather than systematic grammatical deduction.
              </p>
            </Card>
            <Card className="p-5 space-y-2 bg-card border-border">
              <h3 className="text-sm font-bold text-foreground">The Mistake Blindspot</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Students check answers at the back of a book, glance at the correct letter, and move on. Without scheduled re-testing with isomorphic variations, the same underlying misconception causes errors in the exam hall.
              </p>
            </Card>
            <Card className="p-5 space-y-2 bg-card border-border">
              <h3 className="text-sm font-bold text-foreground">Linear vs Hierarchical</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Books are arranged sequentially by chapters. But English syntax is a web of dependencies: you cannot reliably evaluate Subject-Verb Inversion without mastering Clause Structure.
              </p>
            </Card>
            <Card className="p-5 space-y-2 bg-card border-border">
              <h3 className="text-sm font-bold text-foreground">Uncalibrated Risk</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                A student scoring 70% in untimed practice may fail in the exam hall because of a 0.25 negative marking penalty and poor time budgeting across questions.
              </p>
            </Card>
          </div>
        </div>

        {/* Our Four Pedagogical Pillars */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-foreground">
            Our Four Pedagogical Pillars
          </h2>
          <div className="space-y-4">
            <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
              <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">1. Prerequisite Concept Graph (DAG)</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Every grammar rule and vocabulary cluster is mapped within a strict Directed Acyclic Graph. The platform diagnoses foundational weaknesses before exposing students to complex composite traps.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
              <div className="h-10 w-10 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
                <RotateCcw className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">2. Finite State Machine Mistake Recovery</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Mistakes are not treated as mere statistics. Every error is quarantined into a 5-state lifecycle requiring student confirmation of error cause (careless vs knowledge gap), an isomorphic re-test, and a 48-hour spaced retrieval gate.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
              <div className="h-10 w-10 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                <Target className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">3. Bilingual Diagnostic Explanations</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Explanations do not simply announce the correct answer. They explain why each specific distractor was tempting and provide Bengali syntactic comparisons for subtle structural patterns.
                </p>
              </div>
            </div>

            <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">4. Exact Negative Penalty Simulation</h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Every mock test strictly implements Dhaka University (-0.25), BCS (-0.50), or Bank (-0.25) penalties, training students to make calculated, risk-aware decisions rather than reckless guesses.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Integrity */}
        <Card className="p-8 space-y-4 bg-muted/40 border-border text-center sm:text-left">
          <h2 className="text-xl font-bold text-foreground">
            Academic Integrity & Standards
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Our item bank is created and reviewed by experienced educators who analyze every competitive paper from 2010 to present. Every question is tagged with primary concept IDs, difficulty tiers, and comprehensive distractor explanations.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <Button asChild className="font-bold bg-primary hover:bg-primary/90">
              <Link href="/signup">
                <span>Start Practicing with Master English</span>
                <ArrowRight className="h-4 w-4 ml-1.5" />
              </Link>
            </Button>
            <Button variant="outline" asChild className="font-semibold">
              <Link href="/contact">Inquire About Institutional Licensing</Link>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

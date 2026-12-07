'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getAuthenticatedUser, processSimulatedPayment } from '@/lib/auth';

export default function PricingPage() {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = React.useState<'season' | 'monthly'>('season');
  const [user, setUser] = React.useState(getAuthenticatedUser);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSimulateUpgrade = async (plan: 'premium_monthly' | 'premium_season') => {
    if (!user) {
      router.push(`/signup?plan=${plan}`);
      return;
    }

    setIsProcessing(true);
    try {
      const targetPlan = plan === 'premium_season' ? 'academy' : 'pro';
      setErrorMessage(null);
      await processSimulatedPayment(targetPlan, 'bKash');
      const refreshed = getAuthenticatedUser();
      setUser(refreshed);
      setSuccessMessage(`Simulated activation successful! You are now on the ${plan === 'premium_season' ? 'Season Pass' : 'Monthly Pass'} (demo_active).`);
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } catch (error) {
      console.error('Unable to activate the demo subscription.', error);
      setErrorMessage(error instanceof Error ? error.message : 'The demo subscription could not be activated.');
      setIsProcessing(false);
    }
  };

  const featureMatrix = [
    { name: 'Atomic Concept Modules', free: '10 Foundational', monthly: 'All 40+ Topics', season: 'All 40+ Topics' },
    { name: 'Daily Practice Limit', free: '10 questions/day', monthly: 'Unlimited', season: 'Unlimited' },
    { name: 'Full Mock Exams', free: '1 per track', monthly: 'Unlimited', season: 'Unlimited' },
    { name: 'Negative Marking Simulation', free: 'Standard (-0.25)', monthly: 'Exact by Exam Track', season: 'Exact by Exam Track' },
    { name: '5-State Mistake Recovery', free: 'Max 15 items', monthly: 'Unlimited Deck', season: 'Unlimited Deck' },
    { name: 'Isomorphic Re-test Questions', free: 'Limited', monthly: 'Full Access', season: 'Full Access' },
    { name: 'Bilingual Trap Breakdown', free: 'Basic', monthly: 'Comprehensive', season: 'Comprehensive' },
    { name: 'Multi-Factor Exam Readiness', free: 'Basic %', monthly: 'Deep Factor Analysis', season: 'Deep Factor Analysis' },
    { name: 'High-Yield Vocabulary Sets', free: 'Core 100 Words', monthly: 'All 1,200+ Words', season: 'All 1,200+ Words' },
    { name: 'Priority Doubt Assistance', free: false, monthly: true, season: true },
  ];

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
          Invest in Real Mastery
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-black text-foreground tracking-tight">
          Simple, Transparent Pricing
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          Start for free to establish your baseline. Upgrade when you are ready for comprehensive question banks, uninhibited mistake recovery, and unlimited mock simulations.
        </p>

        {/* Prototype notice */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-semibold">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Notice: This is a prototype learning platform. Subscribing triggers an instant demo activation (no real payments).</span>
        </div>

        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-sm font-bold animate-in fade-in">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div role="alert" className="p-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm font-bold">
            {errorMessage}
          </div>
        )}

        {/* Billing Toggle */}
        <div className="pt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => setBillingCycle('season')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              billingCycle === 'season'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            Full Exam Season (Best Value)
          </button>
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-primary text-primary-foreground shadow-xs'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            Monthly Pass
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
        {/* Free Plan */}
        <Card className="p-7 space-y-6 bg-card border-border flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-foreground">Free Tier</h3>
              <Badge variant="outline" className="text-[10px] font-bold">Forever Free</Badge>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-foreground">৳0</span>
              <span className="text-xs text-muted-foreground">/ forever</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Designed for candidates wanting to test their grammar baseline and experience the concept graph methodology.
            </p>
            <ul className="space-y-2.5 text-xs text-muted-foreground pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>10 Foundational Grammar Topics</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>10 Practice Questions per day</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>1 Full Timed Mock Exam per track</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>Personal Mistake Notebook (15 items)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>High-Yield Vocabulary Core List</span>
              </li>
            </ul>
          </div>

          <div className="pt-6">
            <Button variant="outline" asChild className="w-full font-bold">
              <Link href={user ? '/dashboard' : '/signup'}>
                {user ? 'Current Active Tier' : 'Start Free'}
              </Link>
            </Button>
          </div>
        </Card>

        {/* Highlighted Season Pass */}
        <Card className="p-7 space-y-6 bg-card border-2 border-primary shadow-lg flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0">
            <div className="bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-wider py-1 px-4 rounded-bl-xl shadow-xs">
              Most Popular
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-foreground">Full Season Pass</h3>
              <Badge variant="secondary" className="text-[10px] font-bold text-primary">Until Exam</Badge>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-foreground">
                {billingCycle === 'season' ? '৳1,490' : '৳390'}
              </span>
              <span className="text-xs text-muted-foreground">
                {billingCycle === 'season' ? '/ single season payment' : '/ month'}
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Complete, uninhibited preparation until your target admission or recruitment test is completed (up to 6 months).
            </p>
            <ul className="space-y-2.5 text-xs text-muted-foreground pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="font-semibold text-foreground">All 40+ Concept Modules & Full Bank</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="font-semibold text-foreground">Unlimited Practice Questions (Zero Daily Limits)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="font-semibold text-foreground">Unlimited Mock Exams with Negative Marking</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="font-semibold text-foreground">Uncapped 5-State Mistake Recovery FSM</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="font-semibold text-foreground">Multi-Factor Exam Readiness & Percentile Predictor</span>
              </li>
            </ul>
          </div>

          <div className="pt-6">
            <Button
              onClick={() => handleSimulateUpgrade(billingCycle === 'season' ? 'premium_season' : 'premium_monthly')}
              disabled={isProcessing}
              className="w-full font-black bg-primary hover:bg-primary/90 text-primary-foreground shadow-md gap-2"
            >
              <Zap className="h-4 w-4" />
              <span>{isProcessing ? 'Activating...' : user ? 'Activate Demo Pass' : 'Enroll Now'}</span>
            </Button>
          </div>
        </Card>

        {/* Institutional / Batch License */}
        <Card className="p-7 space-y-6 bg-card border-border flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-foreground">Coaching & College</h3>
              <Badge variant="outline" className="text-[10px] font-bold">Institutional</Badge>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-foreground">Custom</span>
              <span className="text-xs text-muted-foreground">/ cohort</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Designed for university admission coaching centers and colleges wanting teacher analytics and cohort management.
            </p>
            <ul className="space-y-2.5 text-xs text-muted-foreground pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>Bulk student account provisioning</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>Teacher dashboard with cohort weakness heatmaps</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>Custom branch mock test scheduling</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <span>Dedicated account manager & training</span>
              </li>
            </ul>
          </div>

          <div className="pt-6">
            <Button variant="outline" asChild className="w-full font-bold">
              <Link href="/contact?subject=institutional">
                Inquire for Institutions
              </Link>
            </Button>
          </div>
        </Card>
      </div>

      {/* Feature Comparison Matrix */}
      <div className="space-y-6 max-w-5xl mx-auto pt-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            Complete Feature Comparison
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Everything you get across each access tier.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border">
              <tr>
                <th className="p-4 sm:p-5">Feature</th>
                <th className="p-4 sm:p-5">Free</th>
                <th className="p-4 sm:p-5">Monthly Pass</th>
                <th className="p-4 sm:p-5 text-primary font-black bg-primary/5">Season Pass</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {featureMatrix.map((item, idx) => (
                <tr key={idx}>
                  <td className="p-4 sm:p-5 font-semibold text-foreground">{item.name}</td>
                  <td className="p-4 sm:p-5 text-muted-foreground text-xs">{typeof item.free === 'boolean' ? (item.free ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-muted-foreground/50" />) : item.free}</td>
                  <td className="p-4 sm:p-5 text-muted-foreground text-xs">{typeof item.monthly === 'boolean' ? (item.monthly ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-muted-foreground/50" />) : item.monthly}</td>
                  <td className="p-4 sm:p-5 font-bold text-foreground bg-primary/5 text-xs">{typeof item.season === 'boolean' ? (item.season ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-muted-foreground/50" />) : item.season}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="space-y-6 max-w-4xl mx-auto pt-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Clear answers to help you make an informed decision.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 space-y-2 bg-card border-border">
            <h3 className="text-sm font-bold text-foreground">Can I really study without paying?</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Yes. The Free Tier gives you access to foundational grammar topics, daily practice questions, and sample full mock exams. You are never forced to pay to practice.
            </p>
          </Card>

          <Card className="p-5 space-y-2 bg-card border-border">
            <h3 className="text-sm font-bold text-foreground">How does the Season Pass expire?</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              The Season Pass remains active through your target exam intake (e.g., until the completion of Dhaka University Admission or the current BCS Preliminary test cycle, up to 6 months).
            </p>
          </Card>

          <Card className="p-5 space-y-2 bg-card border-border">
            <h3 className="text-sm font-bold text-foreground">What is the Refund Policy?</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We offer an unconditional 7-day refund policy. If you feel Master English Academy does not fit your preparation style, simply contact us within 7 days for a full refund.
            </p>
          </Card>

          <Card className="p-5 space-y-2 bg-card border-border">
            <h3 className="text-sm font-bold text-foreground">Does this cover BCS and Bank English?</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Yes. Master English Academy covers university admission (DU Ka, Kha, Gha, GST), BCS Preliminary English grammar & literature, and Bank recruitment exam patterns with negative marking.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Shield,
  CreditCard,
  Target,
  CheckCircle,
  LogOut,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getStoredProfile, isDemoStudent } from '@/lib/store';
import { getAuthenticatedUser, logoutUser } from '@/lib/auth';
import { getExamConfig } from '@/lib/exam-catalog';
import { getHumanPlanFeatures } from '@/lib/entitlements';
import { useHasHydrated } from '@/lib/use-hydrated';

export default function ProfilePage() {
  const isHydrated = useHasHydrated();
  const [profile] = React.useState(getStoredProfile);
  const [user] = React.useState(getAuthenticatedUser);
  const [logoutError, setLogoutError] = React.useState<string | null>(null);
  const demoAccount = isDemoStudent();

  const primaryExam = React.useMemo(() => {
    if (user?.primaryExamGoalId) {
      return getExamConfig(user.primaryExamGoalId);
    }
    return null;
  }, [user]);

  const planFeatures = React.useMemo(() => {
    const plan = user?.subscriptionPlan || 'academy';
    return getHumanPlanFeatures(plan);
  }, [user]);

  if (!isHydrated) {
    return <div className="mx-auto max-w-4xl px-4 py-10 text-center text-sm text-muted-foreground">Loading your profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
            Student Account & Preferences
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Student Profile
          </h1>
        </div>

        {demoAccount && (
          <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
            Demo account: profile totals and starting learning records include sample values.
          </p>
        )}

        <Button
          variant="outline"
          onClick={async () => {
            setLogoutError(null);
            try {
              await logoutUser();
            } catch (error) {
              console.error('Unable to sign out.', error);
              setLogoutError(error instanceof Error ? error.message : 'Unable to sign out. Please try again.');
            }
          }}
          className="text-destructive hover:bg-destructive/10 border-destructive/30 font-bold gap-2 self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Log Out</span>
        </Button>
      </div>

      {logoutError && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {logoutError}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Account Info & Target Goal */}
        <div className="md:col-span-1 space-y-6">
          {/* Identity Card */}
          <Card className="p-5 bg-card border-border space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center font-black text-lg">
                {user?.name?.[0] || profile.name[0] || 'S'}
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-foreground truncate">
                  {user?.name || profile.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email || 'student@masterenglish.com'}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-border space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Account Status</span>
                <Badge variant="outline" className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 border-emerald-500/20">
                  {user?.accountStatus?.toUpperCase() || 'ACTIVE'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Student Role</span>
                <span className="font-semibold text-foreground capitalize">{user?.role || 'student'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Level</span>
                <span className="font-semibold text-foreground">Level {profile.level} ({profile.xp} XP)</span>
              </div>
            </div>
          </Card>

          {/* Current Target Goal Card */}
          <Card className="p-5 bg-card border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Primary Goal
              </span>
              <Button variant="ghost" size="sm" asChild className="text-[11px] font-bold text-primary p-0 h-auto cursor-pointer">
                <Link href="/onboarding">Change</Link>
              </Button>
            </div>

            <div className="p-3 rounded-xl bg-secondary/50 border border-border space-y-1">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-primary shrink-0" />
                <p className="text-sm font-bold text-foreground leading-tight">
                  {primaryExam?.name || 'No target exam selected'}
                </p>
              </div>
              <p className="pl-6 text-xs text-muted-foreground">
                {user?.targetExamDate ? `Target date: ${user.targetExamDate}` : 'No target date set'}
                {user?.dailyStudyMinutes ? ` · ${user.dailyStudyMinutes} minutes per day` : ''}
                {user?.selfReportedLevel ? ` · ${user.selfReportedLevel} self-assessment` : ''}
              </p>
            </div>

            <Button variant="outline" asChild className="w-full text-xs font-bold cursor-pointer">
              <Link href="/study-plan" className="gap-1.5">
                <span>View Syllabus Roadmap</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Card>
        </div>

        {/* Right Column: Subscription & Included Features */}
        <div className="md:col-span-2 space-y-6">
          {/* Active Plan Card */}
          <Card className="p-6 bg-card border-border space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-black text-foreground">Current Subscription Plan</h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  Enrolled in the Master English Academy seasonal preparation package.
                </p>
              </div>

              <Badge className="text-xs font-bold uppercase bg-primary text-primary-foreground py-1 px-2.5 self-start sm:self-auto">
                {planFeatures.title}
              </Badge>
            </div>

            {/* Plan Status Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl border border-border bg-secondary/20">
                <span className="text-[10px] font-bold text-muted-foreground uppercase block">Billing Mode</span>
                <p className="text-sm font-bold text-foreground mt-0.5">Seasonal Pass</p>
                <span className="text-[9px] text-muted-foreground">Exam Season 2026</span>
              </div>

              <div className="p-3 rounded-xl border border-border bg-secondary/20">
                <span className="text-[10px] font-bold text-muted-foreground uppercase block">Status</span>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {user?.subscriptionStatus === 'demo_active' ? 'Demo Active' : 'Active'}
                </p>
                <span className="text-[9px] text-muted-foreground">Valid access</span>
              </div>

              <div className="p-3 rounded-xl border border-border bg-secondary/20 col-span-2 sm:col-span-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase block">Valid Through</span>
                <p className="text-sm font-bold text-foreground mt-0.5">Dec 31, 2026</p>
                <span className="text-[9px] text-muted-foreground">Until exam date</span>
              </div>
            </div>

            {/* Human-Readable Entitlements (Review Point 21) */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Features Included in Your Plan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {planFeatures.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-foreground">
                    <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Plan Upgrade CTA */}
            <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Looking for unlimited full mock tests & priority adaptive study queues?
              </p>
              <Button asChild size="sm" className="font-bold cursor-pointer shrink-0 gap-1.5">
                <Link href="/pricing">
                  <span>Explore Plans</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Security & Data Privacy Notice */}
          <Card className="p-5 bg-card border-border space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground">
              <Shield className="h-4 w-4 text-primary" />
              <span>Academic Data Privacy & Security</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              This prototype stores learning progress in this browser under your account, and does not sync it across devices. Older browser data that was not linked to an account is not imported because its owner cannot be verified. Review our{' '}
              <Link href="/privacy" className="text-primary underline hover:text-primary/80">
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link href="/terms" className="text-primary underline hover:text-primary/80">
                Terms of Service
              </Link>
              .
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

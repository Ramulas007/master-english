'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { registerUser } from '@/lib/auth';
import { getSafeInternalPath } from '@/lib/navigation';

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetExamParam = searchParams.get('targetExam') || '';
  const returnTo = getSafeInternalPath(searchParams.get('next'));

  const [name, setName] = React.useState('');
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await registerUser(name, identifier, password);
      if (!res.success) {
        setError(res.error || 'Failed to create account.');
        setLoading(false);
        return;
      }

      // Automatically route to Onboarding wizard
      const onboardingParams = new URLSearchParams();
      if (targetExamParam) onboardingParams.set('targetExam', targetExamParam);
      if (returnTo !== '/dashboard') onboardingParams.set('returnTo', returnTo);
      const query = onboardingParams.toString();
      router.push(`/onboarding${query ? `?${query}` : ''}`);
    } catch {
      setError('An error occurred during registration. Please try again.');
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 bg-card border-border shadow-sm space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          Create Academy Account
        </h1>
        <p className="text-xs text-muted-foreground">
          Establish your diagnostic baseline and start learning free
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground">
            Full Name *
          </label>
          <Input
            type="text"
            placeholder="e.g. Tanvir Hasan"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground">
            Email or Mobile Number *
          </label>
          <Input
            type="text"
            placeholder="e.g. tanvir@example.com or 017..."
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            autoComplete="username"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              Password *
            </label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              Confirm Password *
            </label>
            <Input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground leading-relaxed">
          By signing up, you agree to our{' '}
          <Link href="/terms" className="text-primary underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-primary underline">
            Privacy Policy
          </Link>.
        </p>

        <Button
          type="submit"
          disabled={loading}
          className="w-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs"
        >
          <UserPlus className="h-4 w-4" />
          <span>{loading ? 'Creating Account...' : 'Continue to Onboarding'}</span>
        </Button>
      </form>

      <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border/60">
        Already have an account?{' '}
        <Link
          href={searchParams.get('next') ? `/login?next=${encodeURIComponent(searchParams.get('next') || '')}` : '/login'}
          className="font-bold text-primary hover:underline"
        >
          Sign In
        </Link>
      </div>
    </Card>
  );
}

export default function SignupPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>}>
      <SignupFormContent />
    </React.Suspense>
  );
}

'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogIn, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { loginUser, loginDemoStudent, loginDemoAdmin } from '@/lib/auth';
import { getSafeInternalPath } from '@/lib/navigation';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeInternalPath(searchParams.get('next'));

  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await loginUser(identifier, password);
      if (!res.success) {
        setError(res.error || 'Invalid credentials. Please try again.');
        setLoading(false);
        return;
      }

      if (res.user?.onboardingStatus !== 'completed') {
        const returnTo = nextUrl === '/onboarding' ? '/dashboard' : nextUrl;
        router.push(`/onboarding?returnTo=${encodeURIComponent(returnTo)}`);
      } else {
        router.push(nextUrl);
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleDemoStudentLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginDemoStudent();
      router.push(nextUrl);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Failed to login demo student.');
      setLoading(false);
    }
  };

  const handleDemoAdminLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginDemoAdmin();
      router.push('/admin');
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Failed to login demo admin.');
      setLoading(false);
    }
  };

  return (
    <Card className="p-6 sm:p-8 bg-card border-border shadow-sm space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          Welcome to Academy
        </h1>
        <p className="text-xs text-muted-foreground">
          Log in to continue your adaptive practice and mock tests
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-xs font-semibold">
          {error}
        </div>
      )}

      {/* 1-Click Fast Demo Logins */}
      <div className="p-3.5 rounded-xl bg-secondary/50 border border-border/80 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Student demo access
          </span>
          <Badge variant="secondary" className="text-[9px] py-0 px-1 font-semibold">
            Demo Mode
          </Badge>
        </div>
        <div className={`grid gap-2 ${process.env.NODE_ENV === 'production' ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDemoStudentLogin}
            disabled={loading}
            className="text-xs font-bold justify-center hover:border-primary/50"
          >
            Demo Student
          </Button>
          {process.env.NODE_ENV !== 'production' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDemoAdminLogin}
              disabled={loading}
              className="text-xs font-bold justify-center hover:border-primary/50"
            >
              Demo Admin
            </Button>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Demo student credentials: student@masterenglish.com / password123
        </p>
      </div>

      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border"></div>
        </div>
        <span className="relative px-3 bg-card text-[11px] font-semibold text-muted-foreground uppercase">
          Or with credentials
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground">
            Email or Mobile Number
          </label>
          <Input
            type="text"
            placeholder="student@masterenglish.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            autoComplete="username"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-foreground">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[11px] font-semibold text-primary hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <Input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs"
        >
          <LogIn className="h-4 w-4" />
          <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
        </Button>
      </form>

      <div className="pt-2 text-center text-xs text-muted-foreground border-t border-border/60">
        Don&apos;t have an account yet?{' '}
        <Link
          href={searchParams.get('next') ? `/signup?next=${encodeURIComponent(searchParams.get('next') || '')}` : '/signup'}
          className="font-bold text-primary hover:underline"
        >
          Create Free Account
        </Link>
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>}>
      <LoginFormContent />
    </React.Suspense>
  );
}

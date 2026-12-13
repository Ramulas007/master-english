'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  Loader2,
  Check,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { loginUser, loginDemoStudent, loginDemoAdmin } from '@/lib/auth';
import { getSafeInternalPath } from '@/lib/navigation';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeInternalPath(searchParams.get('next'));

  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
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
      setError(
        loginError instanceof Error
          ? loginError.message
          : 'Failed to login demo student.'
      );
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
      setError(
        loginError instanceof Error
          ? loginError.message
          : 'Failed to login demo admin.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[960px] rounded-[24px] bg-[#F5F5F5] p-2 max-md:bg-transparent max-md:p-0 max-md:rounded-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 max-md:gap-0">
        {/* Left Dark Editorial Panel + Quick Demo Access */}
        <div className="lg:col-span-5 rounded-[16px] bg-[#181818] text-white p-5 sm:p-9 flex flex-col justify-between gap-8 max-md:bg-[#0B3D2E] max-md:rounded-[28px] max-md:p-5 max-md:pb-11 max-md:shadow-[0_12px_32px_rgba(11,61,46,0.20)] max-md:gap-6">
          <div className="space-y-6 max-md:space-y-5">
            <div className="md:hidden flex items-center justify-between gap-3">
              <Link href="/" aria-label="Master English home" className="inline-flex items-center">
                <BrandLogo variant="dark" className="h-8" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full bg-white/15 text-[13px] font-bold text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Link>
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-[#BBF451] text-[#181818] text-[13px] font-semibold max-md:bg-[#B8E62E] max-md:text-[#14201B] max-md:font-bold max-md:px-3.5 max-md:py-1.5">
              Welcome Back
            </span>

            <div className="space-y-3">
              <h2 className="text-[32px] sm:text-[38px] font-semibold leading-[1.1] tracking-[-0.025em] max-md:text-[30px] max-md:font-extrabold">
                <span className="block text-white">Continue your</span>
                <span className="block text-[#8E8E8E] max-md:text-[#B8E62E]">exam readiness</span>
              </h2>
              <p className="text-[15px] text-white/75 leading-[1.55] max-md:leading-relaxed">
                Pick up right where you left off with your adaptive study plan, mistake recovery queue, and timed mocks.
              </p>
            </div>

            <ul className="space-y-3 pt-1 text-[14px] text-white/90">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 h-5 w-5 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0 max-md:bg-[#B8E62E] max-md:text-[#14201B]">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span>Synced progress across Concept Graph &amp; Mocks</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 h-5 w-5 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0 max-md:bg-[#B8E62E] max-md:text-[#14201B]">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span>Instant access to your Mistake Notebook</span>
              </li>
            </ul>
          </div>

          {/* 1-Click Fast Demo Access Card */}
          <div className="rounded-[14px] bg-white/[0.07] p-4 space-y-3 max-md:rounded-[20px] max-md:bg-white/10 max-md:border max-md:border-white/10">
            <div className="flex items-center justify-between text-[12px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#BBF451] max-md:text-[#B8E62E] max-md:h-4 max-md:w-4" />
                Instant Demo Access
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] text-[#BBF451] font-medium max-md:text-[#B8E62E] max-md:font-bold">
                1-Click
              </span>
            </div>

            <div
              className={`grid gap-2 ${
                process.env.NODE_ENV === 'production'
                  ? 'grid-cols-1'
                  : 'grid-cols-2'
              }`}
            >
              <button
                type="button"
                onClick={handleDemoStudentLogin}
                disabled={loading}
                className="h-[40px] rounded-[12px] bg-[#BBF451] hover:bg-[#A6DB46] disabled:opacity-60 text-[#181818] text-[13px] font-semibold transition-colors cursor-pointer max-md:h-[52px] max-md:rounded-[16px] max-md:bg-[#B8E62E] max-md:hover:bg-[#A3D42B] max-md:text-[#14201B] max-md:text-[14px] max-md:font-bold max-md:disabled:opacity-50 max-md:disabled:cursor-not-allowed"
              >
                Demo Student
              </button>
              {process.env.NODE_ENV !== 'production' && (
                <button
                  type="button"
                  onClick={handleDemoAdminLogin}
                  disabled={loading}
                  className="h-[40px] rounded-[12px] bg-white/10 hover:bg-white/15 disabled:opacity-60 text-white text-[13px] font-semibold transition-colors cursor-pointer max-md:h-[52px] max-md:rounded-[16px] max-md:border max-md:border-white/15 max-md:text-[14px] max-md:font-bold max-md:disabled:opacity-50 max-md:disabled:cursor-not-allowed"
                >
                  Demo Admin
                </button>
              )}
            </div>

            <p className="text-[11px] text-white/55 leading-relaxed max-md:text-[12px] max-md:text-white/65">
              Try the full academy with sample progress — no account needed.
            </p>
          </div>
        </div>

        {/* Right Clean White Login Form Card */}
        <div className="lg:col-span-7 rounded-[16px] bg-white p-5 sm:p-10 flex flex-col justify-between max-md:relative max-md:-mt-6 max-md:mx-3 max-md:rounded-3xl max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_12px_32px_rgba(11,61,46,0.12)] max-md:p-5">
          <div className="space-y-6">
            {/* Inline Logo + Back Button right above heading */}
            <div className="flex items-center justify-between gap-3 max-md:hidden">
              <Link href="/" className="inline-flex items-center group transition-opacity hover:opacity-90">
                <BrandLogo variant="light" className="h-8" />
              </Link>

              <Link
                href="/"
                className="inline-flex items-center gap-1.5 min-h-11 px-3.5 py-2.5 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[13px] font-semibold text-[#181818] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </Link>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] text-[#181818] leading-tight max-md:text-[26px] max-md:font-extrabold max-md:text-[#14201B]">
                Sign in to Academy
              </h1>
              <p className="text-[15px] text-[#8E8E8E] max-md:text-[#5C6B63] max-md:leading-relaxed">
                Enter your credentials to access your personalized dashboard.
              </p>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2.5 p-3.5 rounded-[12px] bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-medium max-md:rounded-[16px] max-md:p-4 max-md:text-[14px] max-md:leading-relaxed max-md:border-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 max-md:h-5 max-md:w-5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-identifier"
                  className="block text-[13px] font-semibold text-[#181818] max-md:text-[14px] max-md:font-bold max-md:text-[#14201B]"
                >
                  Email or Mobile Number
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  placeholder="you@example.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoComplete="username"
                  className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:focus:border-[#0B7A55] max-md:focus:bg-white max-md:focus:shadow-[0_0_0_3px_rgba(11,122,85,0.15)] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-[13px] font-semibold text-[#181818] max-md:text-[14px] max-md:font-bold max-md:text-[#14201B]"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[12px] font-semibold text-[#007AFF] hover:underline max-md:inline-flex max-md:min-h-11 max-md:items-center max-md:text-[13px] max-md:font-bold max-md:text-[#0B7A55]"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full h-[48px] pl-4 pr-11 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:focus:border-[#0B7A55] max-md:focus:bg-white max-md:focus:shadow-[0_0_0_3px_rgba(11,122,85,0.15)] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70 max-md:pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8E8E8E] hover:text-[#181818] cursor-pointer max-md:right-1.5 max-md:h-11 max-md:w-11 max-md:flex max-md:items-center max-md:justify-center max-md:rounded-full max-md:text-[#5C6B63] max-md:hover:text-[#0B7A55]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 max-md:h-5 max-md:w-5" />
                    ) : (
                      <Eye className="h-4 w-4 max-md:h-5 max-md:w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-[54px] rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-60 text-white text-[16px] font-semibold tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#0B3D2E] max-md:hover:bg-[#0B7A55] max-md:font-bold max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] max-md:disabled:opacity-50 max-md:disabled:shadow-none max-md:disabled:cursor-not-allowed"
                >
                  {loading && <Loader2 className="hidden max-md:block h-5 w-5 animate-spin" aria-hidden="true" />}
                  <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
              </div>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E0E0E0]/70 text-center text-[14px] text-[#8E8E8E] max-md:border-[#E7EFE9] max-md:text-[#5C6B63]">
            Don&apos;t have an account yet?{' '}
            <Link
              href={
                searchParams.get('next')
                  ? `/signup?next=${encodeURIComponent(searchParams.get('next') || '')}`
                  : '/signup'
              }
              className="font-semibold text-[#181818] hover:text-[#007AFF] transition-colors max-md:inline-flex max-md:min-h-11 max-md:items-center max-md:px-1 max-md:font-bold max-md:text-[#0B7A55] max-md:hover:text-[#0B3D2E]"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-6 sm:p-10 text-center text-[14px] text-[#8E8E8E] max-md:w-full max-md:bg-white max-md:rounded-3xl max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:text-[#5C6B63]">
          Loading sign in...
        </div>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}

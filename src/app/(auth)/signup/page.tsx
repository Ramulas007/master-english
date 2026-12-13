'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Star,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { registerUser } from '@/lib/auth';
import { getSafeInternalPath } from '@/lib/navigation';
import { EXAM_CATALOG } from '@/lib/exam-catalog';

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetExamParam = searchParams.get('targetExam') || '';
  const returnTo = getSafeInternalPath(searchParams.get('next'));

  const selectedExam = React.useMemo(
    () => EXAM_CATALOG.find((e) => e.id === targetExamParam),
    [targetExamParam]
  );

  const [name, setName] = React.useState('');
  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const passwordValid = password.length >= 8;
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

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
    <div className="w-full max-w-[960px] rounded-[24px] bg-[#F5F5F5] p-2 max-md:bg-transparent max-md:p-0 max-md:rounded-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 max-md:gap-0">
        {/* Left Dark Editorial Panel (Talkee Style) */}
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
              {selectedExam ? `Track: ${selectedExam.shortName}` : 'Free Forever Tier'}
            </span>

            <div className="space-y-3">
              <h2 className="text-[32px] sm:text-[38px] font-semibold leading-[1.1] tracking-[-0.025em] max-md:text-[30px] max-md:font-extrabold">
                <span className="block text-white">Start your</span>
                <span className="block text-[#8E8E8E] max-md:text-[#B8E62E]">exam precision</span>
              </h2>
              <p className="text-[15px] text-white/75 leading-[1.55] max-md:leading-relaxed">
                Establish your diagnostic baseline in under two minutes and unlock your adaptive study path.
              </p>
            </div>

            <ul className="space-y-3.5 pt-2 text-[14px] text-white/90">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 h-5 w-5 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0 max-md:bg-[#B8E62E] max-md:text-[#14201B]">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span>59 topics organised into 7 subjects</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 h-5 w-5 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0 max-md:bg-[#B8E62E] max-md:text-[#14201B]">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span>Mistake Notebook with re-tests</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-0.5 h-5 w-5 rounded-full bg-[#BBF451] text-[#181818] flex items-center justify-center shrink-0 max-md:bg-[#B8E62E] max-md:text-[#14201B]">
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
                <span>Calibrated negative-marked DU, BCS &amp; Bank mocks</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[14px] bg-white/[0.07] p-4 space-y-2.5 max-md:rounded-[20px] max-md:bg-white/10 max-md:border max-md:border-white/10">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="h-4 w-4 fill-[#BBF451] text-[#BBF451] max-md:fill-[#B8E62E] max-md:text-[#B8E62E]"
                />
              ))}
            </div>
            <p className="text-[13px] text-white/80 leading-[1.5]">
              Bilingual English + বাংলা diagnostics built specifically for competitive exam candidates in Bangladesh.
            </p>
          </div>
        </div>

        {/* Right Clean White Form Card */}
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
                Create Academy Account
              </h1>
              <p className="text-[15px] text-[#8E8E8E] max-md:text-[#5C6B63] max-md:leading-relaxed">
                No credit card required. Start practicing immediately.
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
                  htmlFor="signup-name"
                  className="block text-[13px] font-semibold text-[#181818] max-md:text-[14px] max-md:font-bold max-md:text-[#14201B]"
                >
                  Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  placeholder="e.g. Tanvir Hasan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:focus:border-[#0B7A55] max-md:focus:bg-white max-md:focus:shadow-[0_0_0_3px_rgba(11,122,85,0.15)] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-identifier"
                  className="block text-[13px] font-semibold text-[#181818] max-md:text-[14px] max-md:font-bold max-md:text-[#14201B]"
                >
                  Email or Mobile Number
                </label>
                <input
                  id="signup-identifier"
                  type="text"
                  placeholder="e.g. tanvir@example.com or 017..."
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoComplete="username"
                  className="w-full h-[48px] px-4 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:focus:border-[#0B7A55] max-md:focus:bg-white max-md:focus:shadow-[0_0_0_3px_rgba(11,122,85,0.15)] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-password"
                    className="block text-[13px] font-semibold text-[#181818] max-md:text-[14px] max-md:font-bold max-md:text-[#14201B]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min. 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      className="w-full h-[48px] pl-4 pr-11 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:focus:border-[#0B7A55] max-md:focus:bg-white max-md:focus:shadow-[0_0_0_3px_rgba(11,122,85,0.15)] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70 max-md:pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8E8E8E] hover:text-[#181818] cursor-pointer max-md:right-1.5 max-md:h-11 max-md:w-11 max-md:flex max-md:items-center max-md:justify-center max-md:rounded-full max-md:text-[#5C6B63] max-md:hover:text-[#0B7A55]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4 max-md:h-5 max-md:w-5" /> : <Eye className="h-4 w-4 max-md:h-5 max-md:w-5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-confirm-password"
                    className="block text-[13px] font-semibold text-[#181818] max-md:text-[14px] max-md:font-bold max-md:text-[#14201B]"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      className="w-full h-[48px] pl-4 pr-11 rounded-[12px] bg-[#F5F5F5] border border-transparent focus:border-[#007AFF] focus:bg-white text-[15px] text-[#181818] placeholder:text-[#8E8E8E] outline-none transition-colors max-md:h-[54px] max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:focus:border-[#0B7A55] max-md:focus:bg-white max-md:focus:shadow-[0_0_0_3px_rgba(11,122,85,0.15)] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70 max-md:pr-12"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8E8E8E] hover:text-[#181818] cursor-pointer max-md:right-1.5 max-md:h-11 max-md:w-11 max-md:flex max-md:items-center max-md:justify-center max-md:rounded-full max-md:text-[#5C6B63] max-md:hover:text-[#0B7A55]"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4 max-md:h-5 max-md:w-5" /> : <Eye className="h-4 w-4 max-md:h-5 max-md:w-5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Subtle Live Password Validation Pills */}
              {(password.length > 0 || confirmPassword.length > 0) && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[12px]">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium max-md:px-3 max-md:py-1.5 max-md:text-[12px] ${
                      passwordValid
                        ? 'bg-[#BBF451] text-[#181818] max-md:bg-[#B8E62E] max-md:text-[#14201B] max-md:font-bold'
                        : 'bg-[#F5F5F5] text-[#8E8E8E] max-md:bg-[#F7F5EF] max-md:border max-md:border-[#E7EFE9] max-md:text-[#5C6B63]'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    8+ characters
                  </span>
                  {confirmPassword.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium max-md:px-3 max-md:py-1.5 max-md:text-[12px] ${
                        passwordsMatch
                          ? 'bg-[#BBF451] text-[#181818] max-md:bg-[#B8E62E] max-md:text-[#14201B] max-md:font-bold'
                          : 'bg-rose-50 text-rose-600 max-md:border max-md:border-rose-200 max-md:font-semibold'
                      }`}
                    >
                      <Check className="h-3 w-3" />
                      {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                    </span>
                  )}
                </div>
              )}

              <p className="text-[12px] text-[#8E8E8E] leading-relaxed pt-1 max-md:text-[13px] max-md:text-[#5C6B63]">
                By creating an account, you agree to our{' '}
                <Link href="/terms" className="text-[#181818] font-medium underline underline-offset-2 hover:text-[#007AFF] max-md:text-[#0B7A55] max-md:font-semibold max-md:hover:text-[#0B3D2E]">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-[#181818] font-medium underline underline-offset-2 hover:text-[#007AFF] max-md:text-[#0B7A55] max-md:font-semibold max-md:hover:text-[#0B3D2E]">
                  Privacy Policy
                </Link>
                .
              </p>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-[54px] rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] disabled:opacity-60 text-white text-[16px] font-semibold tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#0B3D2E] max-md:hover:bg-[#0B7A55] max-md:font-bold max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] max-md:disabled:opacity-50 max-md:disabled:shadow-none max-md:disabled:cursor-not-allowed"
              >
                {loading && <Loader2 className="hidden max-md:block h-5 w-5 animate-spin" aria-hidden="true" />}
                <span>{loading ? 'Creating Account...' : 'Continue to Onboarding'}</span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E0E0E0]/70 text-center text-[14px] text-[#8E8E8E] max-md:border-[#E7EFE9] max-md:text-[#5C6B63]">
            Already have an account?{' '}
            <Link
              href={
                searchParams.get('next')
                  ? `/login?next=${encodeURIComponent(searchParams.get('next') || '')}`
                  : '/login'
              }
              className="font-semibold text-[#181818] hover:text-[#007AFF] transition-colors max-md:inline-flex max-md:min-h-11 max-md:items-center max-md:px-1 max-md:font-bold max-md:text-[#0B7A55] max-md:hover:text-[#0B3D2E]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-6 sm:p-10 text-center text-[14px] text-[#8E8E8E] max-md:w-full max-md:bg-white max-md:rounded-3xl max-md:border max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:text-[#5C6B63]">
          Loading signup...
        </div>
      }
    >
      <SignupFormContent />
    </React.Suspense>
  );
}

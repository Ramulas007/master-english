'use client';

import * as React from 'react';
import Link from 'next/link';
import { KeyRound, ArrowLeft, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/BrandLogo';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = React.useState('');
  const [dispatched, setDispatched] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setDispatched(true);
  };

  return (
    <Card className="p-6 sm:p-8 bg-card border-border shadow-sm space-y-6 max-md:w-full max-md:max-w-md max-md:mx-auto max-md:bg-white max-md:rounded-3xl max-md:border-[#E7EFE9] max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)] max-md:p-5 max-md:space-y-5">
      {/* Phone app hero: brand on deep green (desktop untouched) */}
      <div className="md:hidden -mx-5 -mt-5 rounded-t-3xl rounded-b-[24px] bg-[#0B3D2E] text-white p-5 pb-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" aria-label="Master English home" className="inline-flex items-center">
            <BrandLogo variant="dark" className="h-8" />
          </Link>
          <span className="h-11 w-11 rounded-full bg-[#B8E62E] text-[#14201B] flex items-center justify-center" aria-hidden="true">
            <KeyRound className="h-5 w-5" />
          </span>
        </div>
        <p className="text-[14px] text-white/75 leading-relaxed">
          Enter your registered email or phone to receive recovery instructions
        </p>
      </div>

      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-black tracking-tight text-foreground max-md:text-[26px] max-md:font-extrabold max-md:text-[#14201B]">
          Reset Password
        </h1>
        <p className="text-xs text-muted-foreground max-md:hidden max-md:text-[#5C6B63]">
          Enter your registered email or phone to receive recovery instructions
        </p>
      </div>

      {dispatched ? (
        <div className="space-y-4 text-center py-4 animate-in fade-in">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto max-md:h-16 max-md:w-16 max-md:rounded-[20px] max-md:bg-[#EFF7E4] max-md:text-[#0B7A55]">
            <MailCheck className="h-6 w-6 max-md:h-8 max-md:w-8" />
          </div>
          <h3 className="text-base font-bold text-foreground max-md:text-[18px] max-md:font-extrabold max-md:text-[#14201B]">Recovery Instructions Dispatched</h3>
          <p className="text-xs text-muted-foreground leading-relaxed max-md:text-[14px] max-md:text-[#5C6B63]">
            If an account is registered with <span className="font-semibold text-foreground max-md:font-bold max-md:break-all max-md:text-[#14201B]">{identifier}</span>, a secure password reset token has been generated.
          </p>
          <div className="p-3 rounded-lg bg-secondary/60 text-[11px] text-muted-foreground border border-border text-left max-md:p-4 max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:text-[13px] max-md:leading-relaxed max-md:text-[#5C6B63]">
            <strong>Prototype Note:</strong> For instant evaluation, you can also return to the login screen and use the <strong>1-Click Demo Student</strong> login.
          </div>
          <div className="pt-2">
            <Button variant="outline" asChild className="w-full font-bold max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:text-[#14201B] max-md:hover:bg-[#EFF7E4] max-md:hover:text-[#0B3D2E] max-md:px-5 max-md:font-bold">
              <Link href="/login">Return to Sign In</Link>
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="forgot-identifier" className="text-xs font-bold text-foreground max-md:text-[14px] max-md:text-[#14201B]">
              Email or Mobile Number
            </label>
            <Input
              id="forgot-identifier"
              type="text"
              placeholder="student@masterenglish.com or 017..."
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              autoComplete="username"
              className="max-md:h-[54px] max-md:rounded-[16px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9] max-md:text-[16px] max-md:text-[#14201B] max-md:placeholder:text-[#5C6B63]/70 max-md:focus-visible:ring-[#0B7A55]/25 max-md:focus-visible:border-[#0B7A55]"
            />
          </div>

          <Button
            type="submit"
            className="w-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs max-md:h-[56px] max-md:rounded-[18px] max-md:bg-[#0B3D2E] max-md:hover:bg-[#0B7A55] max-md:text-[15px] max-md:shadow-[0_10px_24px_rgba(11,61,46,0.22)] max-md:disabled:opacity-50 max-md:disabled:shadow-none max-md:disabled:cursor-not-allowed"
          >
            <KeyRound className="h-4 w-4" />
            <span>Send Reset Instructions</span>
          </Button>

          <div className="pt-2 text-center text-xs text-muted-foreground max-md:text-[13px] max-md:text-[#5C6B63]">
            <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline max-md:min-h-11 max-md:px-2 max-md:font-bold max-md:text-[#0B7A55]">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>
        </form>
      )}
    </Card>
  );
}

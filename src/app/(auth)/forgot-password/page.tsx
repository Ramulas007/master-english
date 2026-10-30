'use client';

import * as React from 'react';
import Link from 'next/link';
import { KeyRound, ArrowLeft, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
    <Card className="p-6 sm:p-8 bg-card border-border shadow-sm space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          Reset Password
        </h1>
        <p className="text-xs text-muted-foreground">
          Enter your registered email or phone to receive recovery instructions
        </p>
      </div>

      {dispatched ? (
        <div className="space-y-4 text-center py-4 animate-in fade-in">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
            <MailCheck className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-foreground">Recovery Instructions Dispatched</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            If an account is registered with <span className="font-semibold text-foreground">{identifier}</span>, a secure password reset token has been generated.
          </p>
          <div className="p-3 rounded-lg bg-secondary/60 text-[11px] text-muted-foreground border border-border text-left">
            <strong>Prototype Note:</strong> For instant evaluation, you can also return to the login screen and use the <strong>1-Click Demo Student</strong> login.
          </div>
          <div className="pt-2">
            <Button variant="outline" asChild className="w-full font-bold">
              <Link href="/login">Return to Sign In</Link>
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-foreground">
              Email or Mobile Number
            </label>
            <Input
              type="text"
              placeholder="student@masterenglish.com or 017..."
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 shadow-xs"
          >
            <KeyRound className="h-4 w-4" />
            <span>Send Reset Instructions</span>
          </Button>

          <div className="pt-2 text-center text-xs text-muted-foreground">
            <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>
        </form>
      )}
    </Card>
  );
}

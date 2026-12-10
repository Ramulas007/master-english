import * as React from 'react';
import { Badge } from '@/components/ui/badge';

export default function RefundPolicyPage() {
  const lastUpdated = 'September 14, 2026';

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
          Demo period — no payments yet
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
          Refund & Cancellation Policy
        </h1>
        <p className="text-xs text-muted-foreground">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed">
        <p>
          Master English Academy is currently in a demo period. No payments
          are taken, passes cannot be purchased, and demo pass activations are
          free — so no money changes hands and no refund can arise. This page
          states plainly what applies today and what will apply when paid
          passes open.
        </p>

        <h2 className="text-xl font-bold text-foreground">1. No payments, no refunds</h2>
        <p className="text-xs sm:text-sm">
          Because nothing is sold yet, there is no purchase to refund and no
          payment channel (bKash, Nagad, or card) is in use. If you were
          charged anything for Master English Academy, that charge did not
          come from us — please contact us at the email below with the details.
        </p>

        <h2 className="text-xl font-bold text-foreground">2. Questions about a payment</h2>
        <p className="text-xs sm:text-sm">
          Email{' '}
          <a href="mailto:support@masterenglish.academy" className="text-primary underline">
            support@masterenglish.academy
          </a>{' '}
          with your registered email and any payment reference you have. There
          is no WhatsApp payment desk.
        </p>

        <h2 className="text-xl font-bold text-foreground">3. When paid passes open</h2>
        <p className="text-xs sm:text-sm">
          The refund terms in force at that time will be published on this
          page before any payment is taken, including how long you have to ask
          for a refund and how it is paid back. No refund promise applies
          until it is published here.
        </p>

        <h2 className="text-xl font-bold text-foreground">4. Cancellations</h2>
        <p className="text-xs sm:text-sm">
          There are no recurring charges in demo mode, so there is nothing to
          cancel and no cancel control on your Profile page — your pass status
          is shown there for information only. When paid subscriptions open,
          how to cancel will be explained here before any recurring charge is
          taken.
        </p>
      </div>
    </div>
  );
}

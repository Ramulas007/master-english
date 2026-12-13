import * as React from 'react';
import { Badge } from '@/components/ui/badge';

export default function RefundPolicyPage() {
  const lastUpdated = 'September 14, 2026';

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10 max-md:max-w-none max-md:space-y-4 max-md:bg-[#F7F5EF] max-md:px-4 max-md:py-6">
      <div className="space-y-3 max-md:rounded-3xl max-md:bg-[#0B3D2E] max-md:p-6 app-card-shadow">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary max-md:border-transparent max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]">
          Demo period — no payments yet
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight max-md:text-[30px] max-md:leading-tight max-md:text-white">
          Refund & Cancellation Policy
        </h1>
        <p className="text-xs text-muted-foreground max-md:text-white/70">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed max-md:rounded-3xl max-md:bg-white max-md:p-6 max-md:text-[15px] max-md:text-[#5C6B63] app-card-shadow">
        <p>
          Master English Academy is currently in a demo period. No payments
          are taken, passes cannot be purchased, and demo pass activations are
          free — so no money changes hands and no refund can arise. This page
          states plainly what applies today and what will apply when paid
          passes open.
        </p>

        <h2 className="text-xl font-bold text-foreground max-md:pt-2 max-md:text-[19px] max-md:text-[#14201B]">1. No payments, no refunds</h2>
        <p className="text-xs sm:text-sm">
          Because nothing is sold yet, there is no purchase to refund and no
          payment channel (bKash, Nagad, or card) is in use. If you were
          charged anything for Master English Academy, that charge did not
          come from us — please contact us at the email below with the details.
        </p>

        <h2 className="text-xl font-bold text-foreground max-md:pt-2 max-md:text-[19px] max-md:text-[#14201B]">2. Questions about a payment</h2>
        <p className="text-xs sm:text-sm">
          Email{' '}
          <a href="mailto:support@masterenglish.academy" className="break-all text-primary underline max-md:text-[#0B7A55]">
            support@masterenglish.academy
          </a>{' '}
          with your registered email and any payment reference you have. There
          is no WhatsApp payment desk.
        </p>

        <h2 className="text-xl font-bold text-foreground max-md:pt-2 max-md:text-[19px] max-md:text-[#14201B]">3. When paid passes open</h2>
        <p className="text-xs sm:text-sm">
          The refund terms in force at that time will be published on this
          page before any payment is taken, including how long you have to ask
          for a refund and how it is paid back. No refund promise applies
          until it is published here.
        </p>

        <h2 className="text-xl font-bold text-foreground max-md:pt-2 max-md:text-[19px] max-md:text-[#14201B]">4. Cancellations</h2>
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

import * as React from 'react';
import { Badge } from '@/components/ui/badge';

export default function RefundPolicyPage() {
  const lastUpdated = 'September 14, 2026';

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
          Guaranteed Satisfaction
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
          We stand behind the pedagogical rigor and effectiveness of Master English Academy. To ensure confidence in your preparation journey, we provide an honest and straightforward refund policy.
        </p>

        <h2 className="text-xl font-bold text-foreground">1. 7-Day Money-Back Guarantee</h2>
        <p className="text-xs sm:text-sm">
          If you purchase a Full Season Pass or Monthly Pass and feel that our concept graph, question explanations, or mock test simulations do not meet your expectations, you may request a 100% full refund within <strong>7 days</strong> of purchase.
        </p>

        <h2 className="text-xl font-bold text-foreground">2. How to Request a Refund</h2>
        <p className="text-xs sm:text-sm">
          Simply email{' '}
          <a href="mailto:support@masterenglish.academy" className="text-primary underline">
            support@masterenglish.academy
          </a>{' '}
          or message our WhatsApp desk with your registered email and payment reference number. No tedious justifications are required.
        </p>

        <h2 className="text-xl font-bold text-foreground">3. Processing Time</h2>
        <p className="text-xs sm:text-sm">
          Approved refunds are initiated within 48 business hours and credited back via your original payment channel (bKash, Nagad, or debit/credit card), subject to standard banking settlement windows (typically 3 to 7 business days).
        </p>

        <h2 className="text-xl font-bold text-foreground">4. Monthly Pass Cancellations</h2>
        <p className="text-xs sm:text-sm">
          Monthly recurring subscriptions can be canceled at any time from your Student Profile page. Upon cancellation, you will retain full access until the end of your current billing period with zero subsequent charges.
        </p>
      </div>
    </div>
  );
}

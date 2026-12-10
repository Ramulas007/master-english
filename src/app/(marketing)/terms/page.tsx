import * as React from 'react';
import { Badge } from '@/components/ui/badge';

export default function TermsOfServicePage() {
  const lastUpdated = 'September 14, 2026';

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
          User Agreement
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
          Terms of Service
        </h1>
        <p className="text-xs text-muted-foreground">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed">
        <p>
          Welcome to Master English Academy. By registering an account, accessing our learning materials, or utilizing our mock testing engines, you agree to comply with and be bound by the following Terms of Service.
        </p>

        <h2 className="text-xl font-bold text-foreground">1. Permitted Personal Use</h2>
        <p className="text-xs sm:text-sm">
          A Master English Academy student account is granted for individual, non-transferable study purposes. Sharing credentials, public redistributions of proprietary practice items, or automated bulk extraction (scraping) of curriculum questions violates these terms and results in immediate account suspension.
        </p>

        <h2 className="text-xl font-bold text-foreground">2. Proprietary Intellectual Property</h2>
        <p className="text-xs sm:text-sm">
          All curriculum taxonomies, distractor explanations, and simulated mock test structures are the proprietary intellectual property of Master English Academy and its curriculum authors.
        </p>

        <h2 className="text-xl font-bold text-foreground">3. Independent Educational Service</h2>
        <p className="text-xs sm:text-sm">
          Master English Academy is an independent educational prep platform. The names of public examinations (including Dhaka University, Bangladesh Public Service Commission BCS, and Bangladesh Bank) are referenced solely to describe curriculum alignment and historical test specifications. Master English Academy is not affiliated with, endorsed by, or sponsored by these public entities.
        </p>

        <h2 className="text-xl font-bold text-foreground">4. Subscriptions & Billing</h2>
        <p className="text-xs sm:text-sm">
          Master English Academy is currently in a demo period: no payments are taken, passes cannot be purchased, and no premium gating is enforced — all features are available to try. When paid passes open, access to premium tiers will require payment of the relevant Season Pass or Monthly Pass fee, and the terms in force at that time will be published here before any payment is taken.
        </p>

        <h2 className="text-xl font-bold text-foreground">5. Modifications to Service</h2>
        <p className="text-xs sm:text-sm">
          We reserve the right to continually refine question items, update scoring models to reflect recent public exam format changes, and improve algorithm stability.
        </p>
      </div>
    </div>
  );
}

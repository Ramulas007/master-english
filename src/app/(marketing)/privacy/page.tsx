import * as React from 'react';
import { Badge } from '@/components/ui/badge';

export default function PrivacyPolicyPage() {
  const lastUpdated = 'September 14, 2026';

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10">
      <div className="space-y-3">
        <Badge variant="secondary" className="text-xs font-bold uppercase tracking-wider text-primary">
          Data Governance & Privacy
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-xs text-muted-foreground">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed">
        <p>
          At Master English Academy (&quot;we&quot;, &quot;our&quot;, or &quot;the Platform&quot;), we are committed to safeguarding the privacy and security of our students, educators, and institutional partners. This Privacy Policy outlines how your personal information and learning telemetry are gathered, utilized, and protected.
        </p>

        <h2 className="text-xl font-bold text-foreground">1. Information We Collect</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
          <li><strong>Account Information:</strong> Name, email address, mobile contact number, password hash, and target competitive examination preferences.</li>
          <li><strong>Learning Diagnostics:</strong> Question responses, time spent per item, confidence ratings, mistake classifications (careless vs concept gap), and mock examination test results.</li>
          <li><strong>Technical Metadata:</strong> Browser type, operating system, IP address, and cookie-based session identifiers stored securely via HttpOnly cookies.</li>
        </ul>

        <h2 className="text-xl font-bold text-foreground">2. How We Use Your Data</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
          <li>To compute continuous concept mastery, psychometric ability parameters, and personalized spaced-repetition schedules.</li>
          <li>To maintain secure authentication sessions and protect against unauthorized access.</li>
          <li>To show the student their own results, readiness, and mistakes from their submitted attempts.</li>
          <li>We <strong>never</strong> sell, monetize, or lease your personal contact details to third-party marketing entities or coaching vendors.</li>
        </ul>

        <h2 className="text-xl font-bold text-foreground">3. Cookie & Session Security</h2>
        <p className="text-xs sm:text-sm">
          Master English Academy uses signed, HttpOnly, SameSite session cookies for authentication, with the Secure cookie flag enabled in production. The browser may cache basic account profile fields for display. New authentication flows do not store passwords or session tokens in `localStorage`; older prototype accounts are migrated when each account next signs in, so legacy credentials may remain in browser storage until then.
        </p>

        <h2 className="text-xl font-bold text-foreground">4. Data Retention & Account Deletion</h2>
        <p className="text-xs sm:text-sm">
          Account records and exam attempts are stored in Vercel Blob storage (private objects, not publicly readable) while the service runs on Vercel; a managed Supabase database is planned as the long-term store. In local development only, the same records use local JSON files. Payment processing is not yet live, so no payment details are stored. You retain the right to request a complete export or deletion of your student diagnostic profile at any time. Simply contact us at{' '}
          <a href="mailto:support@masterenglish.academy" className="text-primary underline">
            support@masterenglish.academy
          </a>.
        </p>
      </div>
    </div>
  );
}

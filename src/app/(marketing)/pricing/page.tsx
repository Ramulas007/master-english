'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Check,
  Minus,
  BookOpen,
  Crown,
  Building2,
  Plus,
} from 'lucide-react';
import { getAuthenticatedUser } from '@/lib/auth';

const FEATURE_MATRIX = [
  { name: 'Topics', free: '10 Foundational', monthly: 'All 59 topics', season: 'All 59 topics' },
  { name: 'Daily Practice Limit', free: '10 questions/day', monthly: 'Unlimited', season: 'Unlimited' },
  { name: 'Full Mock Exams', free: '1 per track', monthly: 'Unlimited', season: 'Unlimited' },
  // Negative marking is exact by track in the code (DU −0.25, BCS/Bank
  // −0.50 — see MOCK_PRESETS and mcq-exams.server.ts) for every plan,
  // including free: the old Free cell said "Standard (-0.25)", which is
  // only true for DU — a free BCS mock deducts −0.50 per wrong answer.
  { name: 'Negative Marking', free: 'Exact by track: DU −0.25 · BCS/Bank −0.50', monthly: 'Exact by track: DU −0.25 · BCS/Bank −0.50', season: 'Exact by track: DU −0.25 · BCS/Bank −0.50' },
  { name: 'Mistake Notebook', free: 'Max 15 items', monthly: 'Unlimited Deck', season: 'Unlimited Deck' },
  { name: 'Mistake Re-tests', free: 'Limited', monthly: 'Full Access', season: 'Full Access' },
  { name: 'Bilingual Rule Explanations', free: 'Basic', monthly: 'Comprehensive', season: 'Comprehensive' },
  { name: 'Exam Readiness (from your results)', free: 'Basic %', monthly: 'Deep Analysis', season: 'Deep Analysis' },
  { name: 'High-Yield Vocabulary Sets', free: 'Core 40 words', monthly: 'All 40 words', season: 'All 40 words' },
  { name: 'Priority Doubt Assistance', free: false, monthly: true, season: true },
];

const FAQS = [
  {
    q: 'Can I really study without paying?',
    a: 'Yes. The Free Tier gives you access to foundational grammar topics, daily practice questions, and sample full mock exams. You are never forced to pay to practice.',
  },
  {
    q: 'How does the Season Pass expire?',
    a: 'The Season Pass remains active through your target exam intake (e.g., until the completion of Dhaka University Admission or the current BCS Preliminary cycle, up to 6 months).',
  },
  {
    q: 'What is the Refund Policy?',
    a: 'There is no payment system live yet, so there is nothing to refund: demo pass activations are free and no money is taken. When paid passes open, the refund terms in force at that time will be published on the Refund Policy page before any payment is taken.',
  },
  {
    q: 'Does this cover BCS and Bank English?',
    a: 'Yes. Master English Academy covers university admission (DU Ka, Kha, GST, RU, CU), BCS Preliminary English grammar & literature, and Bank recruitment exam patterns with negative marking.',
  },
];

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = React.useState<'season' | 'monthly'>('season');
  const [user] = React.useState(getAuthenticatedUser);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  return (
    <div className="bg-[#F5F5F5] text-[#181818] py-16 sm:py-24 px-6">
      <div className="max-w-[1160px] mx-auto space-y-20">
        {/* 1. Centered Talkee Pricing Header + Segmented Toggle */}
        <div className="text-center space-y-5 max-w-[680px] mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-[#007AFF] text-white text-[14px]">
            Pricing
          </span>
          <h1 className="text-[40px] sm:text-[56px] lg:text-[64px] font-semibold leading-[1.08] tracking-[-0.025em]">
            <span className="text-[#181818]">Choose your </span>
            <span className="text-[#8E8E8E]">plan</span>
          </h1>
          <p className="text-[18px] text-[#8E8E8E] leading-[1.45]">
            Start free to establish your diagnostic baseline. Upgrade anytime for unlimited mock exams and uncapped mistake recovery.
          </p>

          {/* Segmented Toggle (Exact Talkee Style) */}
          <div className="pt-4 flex justify-center">
            <div className="relative inline-flex items-center p-1.5 rounded-[16px] bg-[#181818]/[0.05]">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2.5 rounded-[10px] text-[14px] font-semibold transition-all cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-[#181818] shadow-xs'
                    : 'text-[#8E8E8E] hover:text-[#181818]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('season')}
                className={`relative px-6 py-2.5 rounded-[10px] text-[14px] font-semibold transition-all cursor-pointer ${
                  billingCycle === 'season'
                    ? 'bg-white text-[#181818] shadow-xs'
                    : 'text-[#8E8E8E] hover:text-[#181818]'
                }`}
              >
                Full Season
                <span className="absolute -top-3.5 -right-3 px-2 py-0.5 rounded-full bg-[#BBF451] text-[#181818] text-[10px] font-semibold">
                  Best Value
                </span>
              </button>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <p className="mx-auto max-w-[560px] rounded-[14px] bg-[#181818] px-4 py-3 text-[14px] font-medium leading-relaxed text-white">
              Demo period — no payments are taken yet. Passes cannot be
              purchased and no plan limits are enforced, so everything below
              is free to try. The prices and limits shown are what the plans
              will include when payments open.
            </p>
            <p className="text-[14px] text-[#8E8E8E]">
              Season (one-time ৳1,490) covers up to 6 months through your exam
              intake — less than 4 months of Monthly (৳390/month).
            </p>
          </div>
        </div>

        {/* 2. 3-Column Talkee Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {/* Free Tier */}
          <div className="rounded-[20px] bg-white p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <BookOpen className="h-7 w-7 text-[#181818] stroke-[1.75]" />
              <div className="space-y-1.5">
                <h2 className="text-[32px] font-semibold tracking-[-0.02em] text-[#181818]">
                  Free Tier
                </h2>
                <p className="text-[15px] text-[#8E8E8E]">
                  Essential diagnostic tools and foundational grammar topics.
                </p>
              </div>
              <div className="text-[32px] font-semibold tracking-[-0.02em] text-[#181818]">
                ৳0 <span className="text-[15px] font-normal text-[#8E8E8E]">/ forever</span>
              </div>
              <ul className="space-y-3 text-[14px] text-[#181818]/85 pt-2">
                {[
                  '10 Foundational Grammar Topics',
                  '10 Practice Questions per day',
                  '1 Full Timed Mock Exam per track',
                  'Personal Mistake Notebook (15 items)',
                  'High-Yield Vocabulary Core List',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#8E8E8E] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={user ? '/dashboard' : '/signup'}
              className="inline-flex items-center justify-center h-[52px] w-full rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] text-white text-[15px] font-semibold transition-colors"
            >
              {user ? (user.subscriptionPlan === 'free' ? 'Current Active Tier' : 'Included in your pass') : 'Start Free'}
            </Link>
          </div>

          {/* Highlighted Lime Season / Monthly Pass */}
          <div className="rounded-[20px] bg-[#BBF451] text-[#181818] p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <Crown className="h-7 w-7 text-[#181818] stroke-[1.75]" />
                <span className="px-3 py-1 rounded-full bg-[#181818] text-[#BBF451] text-[11px] font-semibold uppercase">
                  Most Popular
                </span>
              </div>
              <div className="space-y-1.5">
                <h2 className="text-[32px] font-semibold tracking-[-0.02em]">
                  {billingCycle === 'season' ? 'Full Season Pass' : 'Monthly Pass'}
                </h2>
                <p className="text-[15px] text-[#181818]/80">
                  Complete unrestricted access until your target exam date.
                </p>
              </div>
              <div className="text-[32px] font-semibold tracking-[-0.02em]">
                {billingCycle === 'season' ? '৳1,490' : '৳390'}{' '}
                <span className="text-[15px] font-normal text-[#181818]/70">
                  {billingCycle === 'season' ? '/ one-time season' : '/ month'}
                </span>
              </div>
              <ul className="space-y-3 text-[14px] text-[#181818] pt-2">
                {[
                  'All 59 topics & 11,053-question MCQ bank',
                  'Unlimited Practice Questions (Zero Daily Limits)',
                  'Unlimited Mock Exams with Negative Marking',
                  'Mistake Notebook with re-tests',
                  'Readiness from your real results',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#181818] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-center h-[52px] w-full rounded-[16px] bg-[#181818] px-4 text-center text-[14px] font-medium leading-snug text-white/90">
              Passes are not on sale yet — demo period. Full access is free
              to try for now; nothing is charged.
            </div>
          </div>

          {/* Institutional / Coaching */}
          <div className="rounded-[20px] bg-white p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <Building2 className="h-7 w-7 text-[#181818] stroke-[1.75]" />
              <div className="space-y-1.5">
                <h2 className="text-[32px] font-semibold tracking-[-0.02em] text-[#181818]">
                  Institutions
                </h2>
                <p className="text-[15px] text-[#8E8E8E]">
                  For coaching centers and colleges wanting cohort analytics.
                </p>
              </div>
              <div className="text-[32px] font-semibold tracking-[-0.02em] text-[#181818]">
                Custom <span className="text-[15px] font-normal text-[#8E8E8E]">/ cohort</span>
              </div>
              <ul className="space-y-3 text-[14px] text-[#181818]/85 pt-2">
                {[
                  'Bulk student account provisioning',
                  'Teacher dashboard with weakness heatmaps',
                  'Custom branch mock test scheduling',
                  'Dedicated account manager & training',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#8E8E8E] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/contact?subject=institutional"
              className="inline-flex items-center justify-center h-[52px] w-full rounded-[16px] bg-[#F5F5F5] hover:bg-[#181818] hover:text-white text-[#181818] text-[15px] font-semibold transition-colors"
            >
              Inquire for Institutions
            </Link>
          </div>
        </div>

        {/* 3. Dark Feature Comparison Matrix */}
        <div className="rounded-[24px] bg-[#181818] text-white p-8 sm:p-12 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-[30px] sm:text-[40px] font-semibold tracking-[-0.02em]">
              <span className="text-white">Complete feature </span>
              <span className="text-[#8E8E8E]">comparison</span>
            </h2>
            <p className="text-[15px] text-[#8E8E8E]">
              Everything included across each access tier.
            </p>
          </div>

          <div className="overflow-x-auto rounded-[16px] border border-white/10">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead className="bg-white/5 font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] border-b border-white/10">
                <tr>
                  <th className="p-4 sm:p-5">Feature</th>
                  <th className="p-4 sm:p-5">Free</th>
                  <th className="p-4 sm:p-5">Monthly</th>
                  <th className="p-4 sm:p-5 text-[#BBF451]">Season Pass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {FEATURE_MATRIX.map((item) => (
                  <tr key={item.name} className="hover:bg-white/[0.03]">
                    <td className="p-4 sm:p-5 font-medium text-white">{item.name}</td>
                    <td className="p-4 sm:p-5 text-[#8E8E8E]">
                      {typeof item.free === 'boolean' ? (
                        item.free ? (
                          <Check className="h-4 w-4 text-[#BBF451]" />
                        ) : (
                          <Minus className="h-4 w-4 text-white/25" />
                        )
                      ) : (
                        item.free
                      )}
                    </td>
                    <td className="p-4 sm:p-5 text-white/80">
                      {typeof item.monthly === 'boolean' ? (
                        item.monthly ? (
                          <Check className="h-4 w-4 text-[#BBF451]" />
                        ) : (
                          <Minus className="h-4 w-4 text-white/25" />
                        )
                      ) : (
                        item.monthly
                      )}
                    </td>
                    <td className="p-4 sm:p-5 font-semibold text-white bg-[#BBF451]/[0.07]">
                      {typeof item.season === 'boolean' ? (
                        item.season ? (
                          <Check className="h-4 w-4 text-[#BBF451]" />
                        ) : (
                          <Minus className="h-4 w-4 text-white/25" />
                        )
                      ) : (
                        item.season
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Talkee-Style Clean FAQ Accordion */}
        <div className="max-w-[860px] mx-auto space-y-8">
          <div className="text-center space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-[#007AFF] text-white text-[14px]">
              Need help?
            </span>
            <h2 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.02em]">
              <span className="text-[#181818]">Frequently asked </span>
              <span className="text-[#8E8E8E]">questions</span>
            </h2>
          </div>

          <div className="space-y-2">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-[16px] bg-white overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-[18px] font-semibold text-[#181818] tracking-[-0.01em]">
                      {faq.q}
                    </span>
                    <span className="h-8 w-8 rounded-full bg-[#F5F5F5] flex items-center justify-center text-[#181818] shrink-0">
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-[15px] text-[#8E8E8E] leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

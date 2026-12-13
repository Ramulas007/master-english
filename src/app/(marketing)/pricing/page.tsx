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
    <div className="bg-[#F5F5F5] max-md:bg-[#F7F5EF] text-[#181818] max-md:text-[#14201B] py-12 sm:py-24 px-5 sm:px-6 max-md:px-4 max-md:py-10">
      <div className="max-w-[1160px] mx-auto space-y-14 sm:space-y-20">
        {/* 1. Centered Talkee Pricing Header + Segmented Toggle */}
        <div className="text-center space-y-5 max-w-[680px] mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-[#007AFF] max-md:bg-[#0B3D2E] text-white text-[14px]">
            Pricing
          </span>
          <h1 className="break-words text-[36px] sm:text-[56px] lg:text-[64px] font-semibold leading-[1.1] sm:leading-[1.08] tracking-[-0.025em]">
            <span className="text-[#181818] max-md:text-[#14201B]">Choose your </span>
            <span className="text-[#8E8E8E] max-md:text-[#5C6B63]">plan</span>
          </h1>
          <p className="text-[17px] sm:text-[18px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-[1.5] sm:leading-[1.45]">
            Start free to establish your diagnostic baseline. Upgrade anytime for unlimited mock exams and uncapped mistake recovery.
          </p>

          {/* Segmented Toggle (Exact Talkee Style) */}
          <div className="pt-4 flex justify-center">
            <div className="relative inline-flex items-center p-1.5 rounded-[16px] bg-[#181818]/[0.05] max-md:rounded-full max-md:bg-white app-card-shadow">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[48px] sm:min-h-0 px-6 py-3 sm:py-2.5 rounded-[10px] text-[15px] sm:text-[14px] font-semibold transition-all cursor-pointer max-md:rounded-full ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-[#181818] shadow-xs max-md:bg-[#0B3D2E] max-md:text-white max-md:shadow-none'
                    : 'text-[#8E8E8E] max-md:text-[#5C6B63] hover:text-[#181818]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('season')}
                className={`relative min-h-[48px] sm:min-h-0 px-6 py-3 sm:py-2.5 rounded-[10px] text-[15px] sm:text-[14px] font-semibold transition-all cursor-pointer max-md:rounded-full ${
                  billingCycle === 'season'
                    ? 'bg-white text-[#181818] shadow-xs max-md:bg-[#0B3D2E] max-md:text-white max-md:shadow-none'
                    : 'text-[#8E8E8E] max-md:text-[#5C6B63] hover:text-[#181818]'
                }`}
              >
                Full Season
                <span className="absolute -top-3.5 -right-3 px-2 py-0.5 rounded-full bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] text-[11px] sm:text-[10px] font-semibold">
                  Best Value
                </span>
              </button>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <p className="mx-auto max-w-[560px] rounded-[14px] bg-[#181818] max-md:bg-[#0B3D2E] px-4 py-3.5 sm:py-3 text-left sm:text-center text-[15px] sm:text-[14px] font-medium leading-relaxed text-white max-md:rounded-3xl max-md:p-5">
              Demo period — no payments are taken yet. Passes cannot be
              purchased and no plan limits are enforced, so everything below
              is free to try. The prices and limits shown are what the plans
              will include when payments open.
            </p>
            <p className="break-words text-[15px] sm:text-[14px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
              Season (one-time ৳1,490) covers up to 6 months through your exam
              intake — less than 4 months of Monthly (৳390/month).
            </p>
          </div>
        </div>

        {/* 2. 3-Column Talkee Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {/* Free Tier */}
          <div className="min-w-0 rounded-[20px] max-md:rounded-3xl bg-white p-6 sm:p-8 flex flex-col justify-between gap-7 sm:gap-8 app-card-shadow">
            <div className="space-y-6">
              <BookOpen className="h-7 w-7 text-[#181818] max-md:text-[#14201B] stroke-[1.75]" />
              <div className="space-y-1.5">
                <h2 className="break-words text-[30px] sm:text-[32px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                  Free Tier
                </h2>
                <p className="break-words text-[16px] sm:text-[15px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                  Essential diagnostic tools and foundational grammar topics.
                </p>
              </div>
              <div className="text-[32px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                ৳0 <span className="text-[15px] font-normal text-[#8E8E8E] max-md:text-[#5C6B63]">/ forever</span>
              </div>
              <ul className="space-y-3.5 sm:space-y-3 text-[15px] sm:text-[14px] leading-snug sm:leading-normal text-[#181818]/85 pt-2">
                {[
                  '10 Foundational Grammar Topics',
                  '10 Practice Questions per day',
                  '1 Full Timed Mock Exam per track',
                  'Personal Mistake Notebook (15 items)',
                  'High-Yield Vocabulary Core List',
                ].map((f) => (
                  <li key={f} className="flex items-start sm:items-center gap-2.5">
                    <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#8E8E8E] max-md:text-[#5C6B63] shrink-0" />
                    <span className="min-w-0 break-words">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={user ? '/dashboard' : '/signup'}
              className="inline-flex items-center justify-center min-h-[56px] sm:min-h-0 sm:h-[52px] w-full rounded-[16px] bg-[#007AFF] hover:bg-[#0061D6] max-md:hover:bg-[#0B3D2E] text-white text-[16px] sm:text-[15px] font-semibold transition-colors max-md:min-h-[58px] max-md:rounded-full max-md:bg-[#0B3D2E]"
            >
              {user ? (user.subscriptionPlan === 'free' ? 'Current Active Tier' : 'Included in your pass') : 'Start Free'}
            </Link>
          </div>

          {/* Highlighted Lime Season / Monthly Pass */}
          <div className="min-w-0 rounded-[20px] max-md:rounded-3xl bg-[#BBF451] max-md:bg-[#B8E62E] text-[#181818] max-md:text-[#14201B] p-6 sm:p-8 flex flex-col justify-between gap-7 sm:gap-8 app-card-shadow">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <Crown className="h-7 w-7 text-[#181818] max-md:text-[#14201B] stroke-[1.75]" />
                <span className="px-3 py-1 rounded-full bg-[#181818] max-md:bg-[#0B3D2E] text-[#BBF451] max-md:text-[#B8E62E] text-[12px] sm:text-[11px] font-semibold uppercase">
                  Most Popular
                </span>
              </div>
              <div className="space-y-1.5">
                <h2 className="break-words text-[30px] sm:text-[32px] font-semibold tracking-[-0.02em]">
                  {billingCycle === 'season' ? 'Full Season Pass' : 'Monthly Pass'}
                </h2>
                <p className="break-words text-[16px] sm:text-[15px] leading-relaxed sm:leading-normal text-[#181818]/80">
                  Complete unrestricted access until your target exam date.
                </p>
              </div>
              <div className="text-[32px] font-semibold tracking-[-0.02em]">
                {billingCycle === 'season' ? '৳1,490' : '৳390'}{' '}
                <span className="text-[15px] font-normal text-[#181818]/70">
                  {billingCycle === 'season' ? '/ one-time season' : '/ month'}
                </span>
              </div>
              <ul className="space-y-3.5 sm:space-y-3 text-[15px] sm:text-[14px] leading-snug sm:leading-normal text-[#181818] max-md:text-[#14201B] pt-2">
                {[
                  'All 59 topics & 11,053-question MCQ bank',
                  'Unlimited Practice Questions (Zero Daily Limits)',
                  'Unlimited Mock Exams with Negative Marking',
                  'Mistake Notebook with re-tests',
                  'Readiness from your real results',
                ].map((f) => (
                  <li key={f} className="flex items-start sm:items-center gap-2.5">
                    <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#181818] max-md:text-[#14201B] shrink-0" />
                    <span className="min-w-0 break-words">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-center min-h-[56px] sm:min-h-0 sm:h-[52px] w-full rounded-[16px] max-md:rounded-3xl bg-[#181818] max-md:bg-[#0B3D2E] px-4 py-3 sm:py-0 text-center text-[15px] sm:text-[14px] font-medium leading-snug text-white/90 max-md:min-h-[58px] max-md:px-5 max-md:py-4">
              Passes are not on sale yet — demo period. Full access is free
              to try for now; nothing is charged.
            </div>
          </div>

          {/* Institutional / Coaching */}
          <div className="min-w-0 rounded-[20px] max-md:rounded-3xl bg-white p-6 sm:p-8 flex flex-col justify-between gap-7 sm:gap-8 app-card-shadow">
            <div className="space-y-6">
              <Building2 className="h-7 w-7 text-[#181818] max-md:text-[#14201B] stroke-[1.75]" />
              <div className="space-y-1.5">
                <h2 className="break-words text-[30px] sm:text-[32px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                  Institutions
                </h2>
                <p className="break-words text-[16px] sm:text-[15px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
                  For coaching centers and colleges wanting cohort analytics.
                </p>
              </div>
              <div className="text-[32px] font-semibold tracking-[-0.02em] text-[#181818] max-md:text-[#14201B]">
                Custom <span className="text-[15px] font-normal text-[#8E8E8E] max-md:text-[#5C6B63]">/ cohort</span>
              </div>
              <ul className="space-y-3.5 sm:space-y-3 text-[15px] sm:text-[14px] leading-snug sm:leading-normal text-[#181818]/85 pt-2">
                {[
                  'Bulk student account provisioning',
                  'Teacher dashboard with weakness heatmaps',
                  'Custom branch mock test scheduling',
                  'Dedicated account manager & training',
                ].map((f) => (
                  <li key={f} className="flex items-start sm:items-center gap-2.5">
                    <Check className="mt-0.5 sm:mt-0 h-4 w-4 text-[#8E8E8E] max-md:text-[#5C6B63] shrink-0" />
                    <span className="min-w-0 break-words">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/contact?subject=institutional"
              className="inline-flex items-center justify-center min-h-[56px] sm:min-h-0 sm:h-[52px] w-full rounded-[16px] bg-[#F5F5F5] hover:bg-[#181818] hover:text-white max-md:hover:bg-[#E7E2D6] max-md:hover:text-[#0B3D2E] text-[#181818] text-[16px] sm:text-[15px] font-semibold transition-colors max-md:min-h-[58px] max-md:rounded-full max-md:bg-[#F7F5EF] max-md:text-[#0B3D2E]"
            >
              Inquire for Institutions
            </Link>
          </div>
        </div>

        {/* 3. Dark Feature Comparison Matrix */}
        <div className="rounded-[24px] bg-[#181818] max-md:bg-[#0B3D2E] text-white p-5 sm:p-12 space-y-6 sm:space-y-8 max-md:rounded-[32px] max-md:p-4 max-md:py-8">
          <div className="text-center space-y-2">
            <h2 className="break-words text-[28px] sm:text-[40px] font-semibold leading-tight sm:leading-normal tracking-[-0.02em]">
              <span className="text-white">Complete feature </span>
              <span className="text-[#8E8E8E] max-md:text-[#5C6B63]">comparison</span>
            </h2>
            <p className="break-words text-[16px] sm:text-[15px] leading-relaxed sm:leading-normal text-[#8E8E8E] max-md:text-[#5C6B63]">
              Everything included across each access tier.
            </p>
          </div>

          {/* Phone: the same matrix as stacked cards — four columns at
              560px minimum cannot be read at 390px without sideways
              scrolling. Same rows, same values as the table. */}
          <div className="space-y-3 md:hidden">
            {FEATURE_MATRIX.map((item) => (
              <div
                key={item.name}
                className="rounded-[16px] max-md:rounded-3xl border border-white/10 p-5 space-y-3 max-md:border-transparent max-md:bg-white/[0.06]"
              >
                <h3 className="break-words text-[16px] font-semibold text-white">
                  {item.name}
                </h3>
                {(
                  [
                    { label: 'Free', value: item.free, emphasis: false },
                    { label: 'Monthly', value: item.monthly, emphasis: false },
                    { label: 'Season Pass', value: item.season, emphasis: true },
                  ] as const
                ).map((cell) => (
                  <div
                    key={cell.label}
                    className={`flex items-center justify-between gap-4 rounded-[10px] px-3 py-2.5 ${
                      cell.emphasis ? 'bg-[#BBF451]/[0.07]' : 'bg-white/[0.03]'
                    }`}
                  >
                    <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] max-md:text-white/55">
                      {cell.label}
                    </span>
                    {typeof cell.value === 'boolean' ? (
                      cell.value ? (
                        <Check className="h-5 w-5 shrink-0 text-[#BBF451] max-md:text-[#B8E62E]" />
                      ) : (
                        <Minus className="h-5 w-5 shrink-0 text-white/25" />
                      )
                    ) : (
                      <span
                        className={`min-w-0 break-words text-right text-[15px] leading-snug ${
                          cell.emphasis
                            ? 'font-semibold text-white'
                            : 'text-white/80'
                        }`}
                      >
                        {cell.value}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto rounded-[16px] border border-white/10 md:block">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead className="bg-white/5 font-mono text-[11px] uppercase tracking-wider text-[#8E8E8E] max-md:text-[#5C6B63] border-b border-white/10">
                <tr>
                  <th className="p-4 sm:p-5">Feature</th>
                  <th className="p-4 sm:p-5">Free</th>
                  <th className="p-4 sm:p-5">Monthly</th>
                  <th className="p-4 sm:p-5 text-[#BBF451] max-md:text-[#B8E62E]">Season Pass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {FEATURE_MATRIX.map((item) => (
                  <tr key={item.name} className="hover:bg-white/[0.03]">
                    <td className="p-4 sm:p-5 font-medium text-white">{item.name}</td>
                    <td className="p-4 sm:p-5 text-[#8E8E8E] max-md:text-[#5C6B63]">
                      {typeof item.free === 'boolean' ? (
                        item.free ? (
                          <Check className="h-4 w-4 text-[#BBF451] max-md:text-[#B8E62E]" />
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
                          <Check className="h-4 w-4 text-[#BBF451] max-md:text-[#B8E62E]" />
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
                          <Check className="h-4 w-4 text-[#BBF451] max-md:text-[#B8E62E]" />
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
        <div className="max-w-[860px] mx-auto space-y-6 sm:space-y-8">
          <div className="text-center space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-[#007AFF] max-md:bg-[#0B3D2E] text-white text-[14px]">
              Need help?
            </span>
            <h2 className="break-words text-[30px] sm:text-[44px] font-semibold leading-tight sm:leading-normal tracking-[-0.02em]">
              <span className="text-[#181818] max-md:text-[#14201B]">Frequently asked </span>
              <span className="text-[#8E8E8E] max-md:text-[#5C6B63]">questions</span>
            </h2>
          </div>

          <div className="space-y-2">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-[16px] max-md:rounded-3xl bg-white overflow-hidden transition-colors app-card-shadow-soft"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full min-h-[64px] sm:min-h-0 px-5 sm:px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="min-w-0 break-words text-[17px] sm:text-[18px] font-semibold leading-snug sm:leading-normal text-[#181818] max-md:text-[#14201B] tracking-[-0.01em]">
                      {faq.q}
                    </span>
                    <span className="h-9 w-9 sm:h-8 sm:w-8 rounded-full bg-[#F5F5F5] max-md:bg-[#F7F5EF] flex items-center justify-center text-[#181818] max-md:text-[#0B3D2E] shrink-0">
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="break-words px-5 sm:px-6 pb-6 text-[16px] sm:text-[15px] text-[#8E8E8E] max-md:text-[#5C6B63] leading-[1.65] sm:leading-relaxed">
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

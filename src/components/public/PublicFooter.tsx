import * as React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#181818] text-white pt-24 pb-12 px-6">
      <div className="max-w-[1000px] mx-auto">
        {/* Top Centered Minimal CTA (Exact Talkee Footer Style) */}
        <div className="text-center flex flex-col items-center">
          <Link href="/" className="inline-flex items-center group transition-opacity hover:opacity-90">
            <BrandLogo variant="dark" className="h-10" />
          </Link>

          <h2 className="mt-8 text-[44px] sm:text-[56px] lg:text-[64px] font-semibold tracking-[-0.025em] leading-[1.08]">
            <span className="text-white">Ready to</span>{' '}<span className="text-[#8E8E8E]">start?</span>
          </h2>

          <p className="mt-4 text-[17px] sm:text-[20px] text-white/90 max-w-[440px] mx-auto leading-[1.45] tracking-[-0.01em] font-normal">
            Master English for DU, BCS &amp; Bank exams — your pace, your way.
          </p>

          <div className="mt-8">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center h-[54px] px-8 rounded-[16px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[15px] font-semibold tracking-[-0.01em] transition-colors"
            >
              Start Learning Free
            </Link>
          </div>
        </div>

        {/* Clean 4-Column Minimal Row (No Cluttered Headers) */}
        <div className="mt-20 pb-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 items-start">
          {/* Col 1: Short Tagline (social icons removed: the Instagram,
              Twitter and YouTube icons all linked to /contact — there
              are no social accounts to link to, so the icons are gone
              rather than pointing at a contact page). */}
          <div className="space-y-5">
            <p className="text-[14px] text-white/80 leading-[1.55] max-w-[230px]">
              Adaptive English prep for Dhaka University, BCS &amp; Bank exams.
            </p>
          </div>

          {/* Col 2: Primary Links */}
          <ul className="space-y-3 text-[14px] font-medium text-white/90">
            <li>
              <Link href="/pricing" className="hover:text-[#BBF451] transition-colors">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#BBF451] transition-colors">
                How it works
              </Link>
            </li>
            <li>
              <Link href="/#courses" className="hover:text-[#BBF451] transition-colors">
                Exam Tracks
              </Link>
            </li>
          </ul>

          {/* Col 3: Legal Links */}
          <ul className="space-y-3 text-[14px] font-medium text-white/90">
            <li>
              <Link href="/privacy" className="hover:text-[#BBF451] transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#BBF451] transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="hover:text-[#BBF451] transition-colors">
                Refund Policy
              </Link>
            </li>
          </ul>

          {/* Col 4: Contact */}
          <ul className="space-y-3 text-[14px] font-medium text-white/90">
            <li>
              <Link href="/contact" className="hover:text-[#BBF451] transition-colors">
                support@masterenglish.academy
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-white/75 hover:text-[#BBF451] transition-colors">
                Contact &amp; Support
              </Link>
            </li>
          </ul>
        </div>

        {/* Minimal Divider & Bottom Bar */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px]">
          <p className="font-semibold text-white">
            Master English Academy
          </p>
          <p className="text-[#8E8E8E]">
            &copy;{' '}{currentYear} Master English. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

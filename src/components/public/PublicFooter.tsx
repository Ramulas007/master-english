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
            <span className="text-white">Ready to</span>
            {' '}
            <span className="text-[#8E8E8E]">start?</span>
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
          {/* Col 1: Short Tagline + Social Icons */}
          <div className="space-y-5">
            <p className="text-[14px] text-white/80 leading-[1.55] max-w-[230px]">
              Adaptive English prep for Dhaka University, BCS &amp; Bank exams.
            </p>
            <div className="flex items-center gap-4 text-white/80">
              <Link
                href="/contact"
                aria-label="Instagram"
                className="hover:text-[#BBF451] transition-colors"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </Link>
              <Link
                href="/contact"
                aria-label="Twitter"
                className="hover:text-[#BBF451] transition-colors"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                </svg>
              </Link>
              <Link
                href="/contact"
                aria-label="YouTube"
                className="hover:text-[#BBF451] transition-colors"
              >
                <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="m10 15 5-3-5-3z" />
                </svg>
              </Link>
            </div>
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

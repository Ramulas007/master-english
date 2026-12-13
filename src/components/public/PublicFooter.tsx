import * as React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#181818] text-white pt-16 sm:pt-24 pb-10 sm:pb-12 px-5 sm:px-6 max-md:bg-[#0B3D2E] max-md:px-4 max-md:pt-12 max-md:pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="max-w-[1000px] mx-auto">
        {/* Top Centered Minimal CTA (Exact Talkee Footer Style) */}
        <div className="text-center flex flex-col items-center">
          <Link href="/" className="inline-flex min-h-[48px] sm:min-h-0 items-center group transition-opacity hover:opacity-90">
            <BrandLogo variant="dark" className="h-10" />
          </Link>

          <h2 className="mt-6 sm:mt-8 break-words text-[38px] sm:text-[56px] lg:text-[64px] font-semibold tracking-[-0.025em] leading-[1.1] sm:leading-[1.08]">
            <span className="text-white">Ready to</span>{' '}<span className="text-[#8E8E8E] max-md:text-[#B8E62E]">start?</span>
          </h2>

          <p className="mt-4 break-words text-[17px] sm:text-[20px] text-white/90 max-w-[440px] mx-auto leading-[1.5] sm:leading-[1.45] tracking-[-0.01em] font-normal max-md:text-white/75">
            Master English for DU, BCS &amp; Bank exams — your pace, your way.
          </p>

          <div className="mt-8 w-full sm:w-auto">
            <Link
              href="/signup"
              className="inline-flex w-full sm:w-auto items-center justify-center h-[56px] sm:h-[54px] px-8 rounded-[16px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[16px] sm:text-[15px] font-semibold tracking-[-0.01em] transition-colors max-md:h-[58px] max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]"
            >
              Start Learning Free
            </Link>
          </div>
        </div>

        {/* Clean 4-Column Minimal Row (No Cluttered Headers) */}
        <div className="mt-14 sm:mt-20 pb-10 sm:pb-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 items-start">
          {/* Col 1: Short Tagline (social icons removed: the Instagram,
              Twitter and YouTube icons all linked to /contact — there
              are no social accounts to link to, so the icons are gone
              rather than pointing at a contact page). */}
          <div className="space-y-5 max-md:rounded-3xl max-md:bg-white/[0.06] max-md:p-5">
            <p className="break-words text-[15px] sm:text-[14px] text-white/80 leading-[1.6] sm:leading-[1.55] max-w-[320px] sm:max-w-[230px] max-md:max-w-none max-md:text-white/75">
              Adaptive English prep for Dhaka University, BCS &amp; Bank exams.
            </p>
          </div>

          {/* Col 2: Primary Links */}
          <ul className="space-y-1 sm:space-y-3 text-[15px] sm:text-[14px] font-medium text-white/90 max-md:rounded-3xl max-md:bg-white/[0.06] max-md:px-5 max-md:py-2">
            <li>
              <Link href="/pricing" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                Pricing
              </Link>
            </li>
            <li>
              <Link href="/about" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                How it works
              </Link>
            </li>
            <li>
              <Link href="/#courses" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                Exam Tracks
              </Link>
            </li>
          </ul>

          {/* Col 3: Legal Links */}
          <ul className="space-y-1 sm:space-y-3 text-[15px] sm:text-[14px] font-medium text-white/90 max-md:rounded-3xl max-md:bg-white/[0.06] max-md:px-5 max-md:py-2">
            <li>
              <Link href="/privacy" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                Refund Policy
              </Link>
            </li>
          </ul>

          {/* Col 4: Contact */}
          <ul className="space-y-1 sm:space-y-3 text-[15px] sm:text-[14px] font-medium text-white/90 max-md:rounded-3xl max-md:bg-white/[0.06] max-md:px-5 max-md:py-2">
            <li>
              <Link href="/contact" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                support@masterenglish.academy
              </Link>
            </li>
            <li>
              <Link href="/contact" className="flex min-h-[44px] sm:min-h-0 items-center break-words py-2 sm:py-0 text-white/75 hover:text-[#BBF451] transition-colors max-md:min-h-[48px]">
                Contact &amp; Support
              </Link>
            </li>
          </ul>
        </div>

        {/* Minimal Divider & Bottom Bar */}
        <div className="pt-6 sm:pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-center sm:text-left text-[15px] sm:text-[14px]">
          <p className="font-semibold text-white">
            Master English Academy
          </p>
          <p className="break-words text-[#8E8E8E] max-md:text-white/60">
            &copy;{' '}{currentYear} Master English. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

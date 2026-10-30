import * as React from 'react';
import Link from 'next/link';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { EXAM_CATALOG } from '@/lib/exam-catalog';

export function PublicFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card/60 backdrop-blur-xs text-card-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 via-primary to-violet-600 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-black tracking-tight text-foreground leading-none">
                  Master English Academy
                </span>
                <span className="text-[11px] font-medium text-muted-foreground mt-0.5">
                  Competitive Exam Prep Engine
                </span>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Grounded in the pedagogical heritage of Master English. We replace rote memorization with a prerequisite concept graph, 5-state mistake recovery, and calibrated mock testing.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>Calibrated for Dhaka University, BCS & Bangladesh Bank</span>
            </div>
          </div>

          {/* Exam Hubs */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Target Examinations
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {EXAM_CATALOG.slice(0, 5).map((exam) => (
                <li key={exam.id}>
                  <Link
                    href={`/exams/${exam.id}`}
                    className="hover:text-foreground transition-colors hover:underline"
                  >
                    {exam.shortName}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/pricing" className="text-xs font-semibold text-primary hover:underline">
                  View full syllabus coverage →
                </Link>
              </li>
            </ul>
          </div>

          {/* Learning Features */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Learning Engine
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/learn" className="hover:text-foreground transition-colors hover:underline">
                  Concept Mastery Graph
                </Link>
              </li>
              <li>
                <Link href="/practice" className="hover:text-foreground transition-colors hover:underline">
                  Targeted Practice Lab
                </Link>
              </li>
              <li>
                <Link href="/practice/mistakes" className="hover:text-foreground transition-colors hover:underline">
                  5-State Mistake Recovery
                </Link>
              </li>
              <li>
                <Link href="/exams" className="hover:text-foreground transition-colors hover:underline">
                  Calibrated Mock Testing
                </Link>
              </li>
              <li>
                <Link href="/vocabulary" className="hover:text-foreground transition-colors hover:underline">
                  High-Yield Vocabulary
                </Link>
              </li>
            </ul>
          </div>

          {/* Institutional & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Institutional & Legal
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors hover:underline">
                  About Our Pedagogy
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-foreground transition-colors hover:underline">
                  Transparent Pricing
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors hover:underline">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground transition-colors hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors hover:underline">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-foreground transition-colors hover:underline">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer & Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-border/80 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            &copy; {currentYear} Master English Academy. All rights reserved.
          </p>
          <p className="text-[11px] text-muted-foreground/80 text-center md:text-right max-w-xl">
            Master English Academy is an independent educational preparation service. Exam titles (DU, BCS, Bangladesh Bank) are referenced solely for curriculum alignment purposes.
          </p>
        </div>
      </div>
    </footer>
  );
}

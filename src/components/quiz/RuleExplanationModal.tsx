'use client';

import * as React from 'react';
import { BookOpen, CheckCircle, AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface RuleExplanationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ruleTitle?: string;
  ruleSummary?: string;
  bengaliExplanation?: string;
}

export function RuleExplanationModal({
  open,
  onOpenChange,
  ruleTitle = 'Grammar Rule Reference',
  ruleSummary,
  bengaliExplanation,
}: RuleExplanationModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl max-md:rounded-[28px] max-md:bg-[#F7F5EF] max-md:border-[#E7EFE9]">
        <DialogHeader className="max-md:bg-[#0B3D2E] max-md:rounded-[24px] max-md:p-5 max-md:text-white">
          <div className="flex items-center gap-2 text-primary font-bold text-[15px] sm:text-sm mb-1 max-md:text-[#B8E62E]">
            <BookOpen className="h-4 w-4" />
            <span>Master English Rule Book</span>
          </div>
          <DialogTitle className="break-words text-[19px] sm:text-lg font-bold leading-snug text-foreground max-md:text-white">
            {ruleTitle}
          </DialogTitle>
          <DialogDescription className="text-[13px] sm:text-xs leading-relaxed text-muted-foreground max-md:text-white/75">
            Foundational grammar concept from verified competitive exam syllabus
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 sm:space-y-4 py-1 sm:py-2">
          {ruleSummary && (
            <div className="p-4 rounded-xl bg-secondary/70 border border-border max-md:rounded-[20px] max-md:bg-white max-md:border-[#E7EFE9] max-md:shadow-[0_6px_18px_rgba(11,61,46,0.06)]">
              <h4 className="text-[13px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                Core Rule
              </h4>
              <p className="min-w-0 break-words text-[15px] sm:text-sm font-semibold max-md:font-bold text-foreground leading-relaxed">
                {ruleSummary}
              </p>
            </div>
          )}

          {bengaliExplanation && (
            <div className="p-4 rounded-xl bg-accent/40 border border-border/80 max-md:rounded-[20px] max-md:bg-[#EFF7E4] max-md:border-[#E7EFE9]">
              <h4 className="text-[13px] sm:text-xs font-bold uppercase tracking-wider text-primary mb-1.5">
                বাংলা বিশ্লেষণ ও নোট
              </h4>
              <p className="min-w-0 break-words text-[15px] sm:text-sm text-foreground/90 leading-relaxed font-serif">
                {bengaliExplanation}
              </p>
            </div>
          )}

          <div className="p-3.5 sm:p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5 max-md:rounded-[20px]">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="min-w-0 break-words text-[13px] sm:text-xs text-amber-900 dark:text-amber-200 leading-relaxed sm:leading-normal">
              <strong>Exam Tip:</strong> In University Admission & BCS exams, questions around this rule frequently use tricky intervening phrases to distract from the real subject.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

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
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-primary font-bold text-sm mb-1">
            <BookOpen className="h-4 w-4" />
            <span>Master English Rule Book</span>
          </div>
          <DialogTitle className="text-base sm:text-lg font-bold text-foreground">
            {ruleTitle}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Foundational grammar concept from verified competitive exam syllabus
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {ruleSummary && (
            <div className="p-4 rounded-xl bg-secondary/70 border border-border">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                Core Rule
              </h4>
              <p className="text-sm font-semibold text-foreground leading-relaxed">
                {ruleSummary}
              </p>
            </div>
          )}

          {bengaliExplanation && (
            <div className="p-4 rounded-xl bg-accent/40 border border-border/80">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-1.5">
                বাংলা বিশ্লেষণ ও নোট
              </h4>
              <p className="text-sm text-foreground/90 leading-relaxed font-serif">
                {bengaliExplanation}
              </p>
            </div>
          )}

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-900 dark:text-amber-200 leading-normal">
              <strong>Exam Tip:</strong> In University Admission & BCS exams, questions around this rule frequently use tricky intervening phrases to distract from the real subject.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

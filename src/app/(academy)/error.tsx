'use client';

import * as React from 'react';
import Link from 'next/link';
import { RotateCcw, Home, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function AcademyError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('Academy route error:', error);
  }, [error]);

  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-20 max-md:bg-[#F7F5EF]">
      <Card className="p-8 text-center space-y-6 border-border bg-card shadow-md max-md:rounded-3xl max-md:border-0 max-md:bg-white max-md:shadow-[0_8px_24px_rgba(11,61,46,0.08)]">
        <div className="h-14 w-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto max-md:rounded-[20px] max-md:bg-rose-100 max-md:text-rose-700">
          <HelpCircle className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-foreground max-md:text-[#14201B] max-md:font-extrabold">Failed to Load Learning View</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-md:text-[15px] max-md:leading-relaxed max-md:text-[#5C6B63]">
            We encountered an unexpected issue retrieving your curriculum progress. Your answers and statistics are securely cached.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button onClick={() => reset()} className="w-full sm:w-auto font-bold gap-2 cursor-pointer max-md:min-h-[56px] max-md:rounded-2xl max-md:bg-[#0B3D2E] max-md:text-white max-md:hover:bg-[#0B3D2E]">
            <RotateCcw className="h-4 w-4" />
            <span>Reload View</span>
          </Button>

          <Button variant="outline" asChild className="w-full sm:w-auto font-bold cursor-pointer max-md:min-h-[56px] max-md:rounded-2xl max-md:border-0 max-md:bg-[#F7F5EF] max-md:text-[#14201B] max-md:shadow-[0_8px_20px_rgba(11,61,46,0.08)]">
            <Link href="/dashboard" className="gap-2">
              <Home className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

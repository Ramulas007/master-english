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
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-20">
      <Card className="p-8 text-center space-y-6 border-border bg-card shadow-md">
        <div className="h-14 w-14 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <HelpCircle className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-foreground">Failed to Load Learning View</h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            We encountered an unexpected issue retrieving your curriculum progress. Your answers and statistics are securely cached.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button onClick={() => reset()} className="w-full sm:w-auto font-bold gap-2 cursor-pointer">
            <RotateCcw className="h-4 w-4" />
            <span>Reload View</span>
          </Button>

          <Button variant="outline" asChild className="w-full sm:w-auto font-bold cursor-pointer">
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

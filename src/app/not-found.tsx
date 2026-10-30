import Link from 'next/link';
import { Compass, Home, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background text-foreground">
      <Card className="max-w-md w-full p-8 text-center space-y-6 border-border shadow-lg">
        <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
          <Compass className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            404 Not Found
          </span>
          <h1 className="text-2xl font-black text-foreground">Page Not Found</h1>
          <p className="text-sm text-muted-foreground">
            The page or curriculum lesson you are looking for does not exist or has been moved.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild className="w-full sm:w-auto font-bold cursor-pointer">
            <Link href="/" className="gap-2">
              <Home className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
          </Button>

          <Button variant="outline" asChild className="w-full sm:w-auto font-bold cursor-pointer">
            <Link href="/dashboard" className="gap-2">
              <BookOpen className="h-4 w-4" />
              <span>Go to Academy</span>
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background text-foreground">
      <Card className="max-w-md w-full p-8 text-center space-y-6 border-border shadow-lg">
        <div className="h-16 w-16 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-destructive">
            403 Forbidden
          </span>
          <h1 className="text-2xl font-black text-foreground">Access Restricted</h1>
          <p className="text-sm text-muted-foreground">
            You do not have permission to access the Editorial Content Management System. This section is restricted to verified Subject Matter Experts, Reviewers, and Administrators.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button variant="outline" asChild className="w-full sm:w-auto font-bold cursor-pointer">
            <Link href="/dashboard" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Dashboard</span>
            </Link>
          </Button>

          <Button asChild className="w-full sm:w-auto font-bold cursor-pointer">
            <Link href="/" className="gap-2">
              <Home className="h-4 w-4" />
              <span>Home</span>
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}

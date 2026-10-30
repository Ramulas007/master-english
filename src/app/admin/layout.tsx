import * as React from 'react';
import Link from 'next/link';
import { ShieldCheck, LayoutDashboard, HelpCircle, BookOpen, CheckSquare, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-foreground">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border bg-card p-4 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">Content Engine</h2>
              <p className="text-[10px] text-muted-foreground font-mono">Master English CMS</p>
            </div>
          </div>

          <nav className="space-y-1">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
            >
              <LayoutDashboard className="h-4 w-4 text-primary" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/admin/questions"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
            >
              <HelpCircle className="h-4 w-4 text-emerald-600" />
              <span>Question Editor & Bank</span>
            </Link>

            <Link
              href="/admin#review"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
            >
              <CheckSquare className="h-4 w-4 text-amber-500" />
              <span>Content Review Queue</span>
            </Link>

            <Link
              href="/learn"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
            >
              <BookOpen className="h-4 w-4 text-blue-500" />
              <span>Lessons Structure</span>
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-border mt-4">
          <Button variant="outline" size="sm" asChild className="w-full gap-1.5 text-xs font-bold">
            <Link href="/dashboard">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Student App</span>
            </Link>
          </Button>
        </div>
      </aside>

      {/* Main Admin Content Area */}
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

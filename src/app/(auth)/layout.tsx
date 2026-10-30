import * as React from 'react';
import Link from 'next/link';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Minimal Auth Header */}
      <header className="border-b border-border/60 bg-card/60 backdrop-blur-xs py-4 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-xs group-hover:scale-105 transition-transform">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black tracking-tight text-foreground leading-none">
                  Master English
                </span>
                <Badge variant="secondary" className="text-[9px] font-bold uppercase py-0 px-1 bg-primary/10 text-primary border-0">
                  Academy
                </Badge>
              </div>
              <span className="text-[10px] font-medium text-muted-foreground mt-0.5">
                Competitive Exam Prep
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
            <span className="hidden sm:inline">Secure Session (HttpOnly)</span>
          </div>
        </div>
      </header>

      {/* Main Form Center */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md space-y-6">
          {children}
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Master English Academy. Privacy & Security Assured.</p>
      </footer>
    </div>
  );
}

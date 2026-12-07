'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  RotateCcw,
  User,
  Award,
  MoreHorizontal,
  Sparkles,
  Calendar,
  BarChart3,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { isLiveExamRoute } from '@/lib/exam-routes';

export function AcademyBottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Learn', href: '/learn', icon: BookOpen },
    { label: 'Practice', href: '/practice', icon: HelpCircle, exact: true },
    { label: 'Exams', href: '/exams', icon: Award },
  ];

  const moreItems = [
    { label: 'Mistakes', href: '/practice/mistakes', icon: RotateCcw },
    { label: 'Vocabulary', href: '/vocabulary', icon: Sparkles },
    { label: 'Study Plan', href: '/study-plan', icon: Calendar },
    { label: 'Progress', href: '/progress', icon: BarChart3 },
    { label: 'Profile', href: '/profile', icon: User },
  ];

  React.useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);
  if (isLiveExamRoute(pathname)) return null;
  const isMoreActive = moreItems.some((item) => pathname === item.href || pathname.startsWith(item.href));

  return (
    <nav aria-label="Academy navigation" className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border shadow-lg pb-safe">
      {moreOpen && (
        <>
          <button
            type="button"
            aria-label="Close additional navigation"
            className="fixed inset-0 z-30 bg-black/20"
            onClick={() => setMoreOpen(false)}
          />
          <div
            id="mobile-more-menu"
            className="absolute bottom-16 right-2 z-50 w-56 rounded-2xl border border-border bg-card p-2 shadow-xl"
          >
            {moreItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMoreOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold',
                    active ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-secondary'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </>
      )}
      <div className="grid grid-cols-5 h-15">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setMoreOpen(false)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors relative',
                isActive
                  ? 'text-primary font-bold'
                  : 'text-muted-foreground hover:text-foreground font-medium'
              )}
            >
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 bg-primary rounded-full" />
              )}
              <Icon className={cn('h-4 w-4', isActive ? 'text-primary' : 'text-muted-foreground')} />
              <span className="text-[10px] leading-none tracking-tight">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          aria-expanded={moreOpen}
          aria-controls="mobile-more-menu"
          onClick={() => setMoreOpen((open) => !open)}
          className={cn(
            'flex flex-col items-center justify-center gap-1 transition-colors relative font-medium',
            isMoreActive || moreOpen ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {(isMoreActive || moreOpen) && <span className="absolute top-0 w-8 h-0.5 bg-primary rounded-full" />}
          <MoreHorizontal className="h-4 w-4" />
          <span className="text-[10px] leading-none tracking-tight">More</span>
        </button>
      </div>
    </nav>
  );
}

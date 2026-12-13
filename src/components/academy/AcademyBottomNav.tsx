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
  Clock3,
  Home,
  CircleUserRound,
  X,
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

  const phoneTabs = [
    {
      label: 'Home',
      href: '/dashboard',
      icon: Home,
      active: pathname === '/dashboard',
    },
    {
      label: 'Learn',
      href: '/learn',
      icon: BookOpen,
      active:
        pathname.startsWith('/learn') ||
        pathname === '/practice' ||
        pathname.startsWith('/vocabulary'),
    },
    {
      label: 'Mistakes',
      href: '/practice/mistakes',
      icon: X,
      active: pathname.startsWith('/practice/mistakes'),
    },
    {
      label: 'Profile',
      href: '/profile',
      icon: CircleUserRound,
      active:
        pathname.startsWith('/profile') ||
        pathname.startsWith('/progress') ||
        pathname.startsWith('/study-plan'),
    },
  ];
  const mockActive = pathname.startsWith('/exams');

  return (
    <nav aria-label="Academy navigation" className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border shadow-lg pb-safe max-md:bottom-[calc(0.9rem+env(safe-area-inset-bottom,0px))] max-md:left-3.5 max-md:right-3.5 max-md:rounded-[28px] max-md:border-0 max-md:bg-[#10241C] max-md:pb-0 max-md:shadow-[0_16px_36px_rgba(11,61,46,0.28)] max-md:backdrop-blur-none">
      {/* Phone app tab bar: Home, Learn, raised Mock, Mistakes, Profile.
          Practice/Vocabulary remain one tap from dashboard quick-start;
          Progress/Study Plan remain linked from dashboard/profile. */}
      <div className="grid grid-cols-5 items-end px-1.5 pb-2 pt-2 md:hidden">
        {phoneTabs.slice(0, 2).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={cn(
                'flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-3xl px-1 text-[11px] font-bold leading-none transition-colors',
                item.active ? 'text-[#B8E62E]' : 'text-[#9DB4A8] active:text-white'
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={item.active ? 2.6 : 2.1} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <Link
          href="/exams"
          aria-label="Mock exams"
          aria-current={mockActive ? 'page' : undefined}
          className="flex min-h-[52px] flex-col items-center justify-end gap-1 px-1 text-[11px] font-bold leading-none text-[#9DB4A8]"
        >
          <span
            className={cn(
              '-mt-9 flex h-[58px] w-[58px] items-center justify-center rounded-full border-[5px] border-[#F7F5EF] bg-[#B8E62E] text-[#0B3D2E] shadow-[0_10px_24px_rgba(11,61,46,0.25)] transition-transform active:scale-95',
              mockActive && 'ring-2 ring-white/70 ring-offset-2 ring-offset-[#10241C]'
            )}
          >
            <Clock3 className="h-6 w-6" strokeWidth={2.7} />
          </span>
          <span className={mockActive ? 'text-[#B8E62E]' : undefined}>Mock</span>
        </Link>

        {phoneTabs.slice(2).map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={cn(
                'flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-3xl px-1 text-[11px] font-bold leading-none transition-colors',
                item.active ? 'text-[#B8E62E]' : 'text-[#9DB4A8] active:text-white'
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={item.active ? 2.6 : 2.1} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Tablet keeps the previous bottom navigation presentation. */}
      <div className="hidden md:block">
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
              className="absolute bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-3 z-50 w-[min(18rem,calc(100vw-1.5rem))] rounded-3xl border border-border bg-card p-2 shadow-xl"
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
                      'flex min-h-12 items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-semibold',
                      active ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-secondary'
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </>
        )}
        <div className="grid grid-cols-5 h-16">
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
                  'flex min-h-16 flex-col items-center justify-center gap-1 px-1 transition-colors relative',
                  isActive
                    ? 'text-primary font-bold'
                    : 'text-muted-foreground hover:text-foreground font-medium'
                )}
              >
                {isActive && (
                  <span className="absolute top-0 w-10 h-[3px] bg-primary rounded-full" />
                )}
                <Icon className={cn('h-5 w-5', isActive ? 'text-primary' : 'text-muted-foreground')} />
                <span className="text-[11px] leading-none tracking-tight">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            aria-expanded={moreOpen}
            aria-controls="mobile-more-menu"
            onClick={() => setMoreOpen((open) => !open)}
            className={cn(
              'flex min-h-16 flex-col items-center justify-center gap-1 px-1 transition-colors relative font-medium',
              isMoreActive || moreOpen ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {(isMoreActive || moreOpen) && <span className="absolute top-0 w-10 h-[3px] bg-primary rounded-full" />}
            <MoreHorizontal className="h-5 w-5" />
            <span className="text-[11px] leading-none tracking-tight">More</span>
          </button>
        </div>
      </div>
    </nav>
  );
}

'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  GraduationCap,
  Flame,
  Zap,
  Search,
  User,
  LogOut,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { GoalIndicator } from './GoalIndicator';
import { SearchModal } from './SearchModal';
import { getStoredProfile, isDemoStudent } from '@/lib/store';
import { getAuthenticatedUser, logoutUser } from '@/lib/auth';
import { isLiveExamRoute } from '@/lib/exam-routes';
import { useHasHydrated } from '@/lib/use-hydrated';

export function AcademyHeader() {
  const isHydrated = useHasHydrated();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [logoutError, setLogoutError] = React.useState<string | null>(null);
  const [profile] = React.useState(getStoredProfile);
  const [user] = React.useState(getAuthenticatedUser);
  const demoAccount = isDemoStudent();

  React.useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }

      if (event.key === 'Escape') {
        setUserMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  if (isLiveExamRoute(pathname)) return null;
  if (!isHydrated) {
    return (
      <header className="sticky top-0 z-30 w-full border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="text-base font-black tracking-tight text-foreground">Master English Academy</Link>
          <span className="text-xs text-muted-foreground">Loading account...</span>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-border bg-card/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo & Goal Indicator */}
          <div className="flex items-center gap-4 lg:gap-6">
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <div className="h-10 w-10 rounded-xl bg-linear-to-br from-indigo-500 via-primary to-violet-600 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black tracking-tight text-foreground leading-none">
                    Master English
                  </span>
                  <Badge variant="secondary" className="text-[9px] font-bold uppercase py-0 px-1 bg-primary/10 text-primary border-0">
                    Academy
                  </Badge>
                </div>
                <span className="text-[11px] font-medium text-muted-foreground tracking-wide mt-0.5">
                  Student Learning Platform
                </span>
              </div>
            </Link>

            <GoalIndicator />
          </div>

          {/* Right Action Icons & User Account Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Trigger Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search lessons, vocabulary, questions, and exams"
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-primary/15 bg-primary/5 hover:bg-primary/10 text-muted-foreground hover:text-foreground text-xs font-medium transition-colors cursor-pointer"
              title="Search grammar, vocabulary, rules (⌘K)"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search (⌘K)</span>
            </button>

            {/* Daily Streak Flame */}
            <div
              className="flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold"
              title={demoAccount ? 'Sample streak value in the demo account' : `${profile.streakDays} day practice streak`}
              aria-label={demoAccount ? 'Sample practice streak value' : `${profile.streakDays} day practice streak`}
            >
              <Flame className="h-4 w-4 fill-amber-500" />
              <span className="hidden xs:inline">{profile.streakDays}d</span>
            </div>

            {/* Total XP Points */}
            <div
              className="hidden sm:flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-bold"
              title={demoAccount ? 'Sample XP value in the demo account' : `${profile.xp.toLocaleString()} XP earned`}
              aria-label={demoAccount ? 'Sample XP value' : `${profile.xp.toLocaleString()} XP earned`}
            >
              <Zap className="h-4 w-4 fill-blue-500" />
              <span>{profile.xp.toLocaleString()} XP</span>
            </div>

            {/* User Profile Dropdown Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-controls="academy-user-menu"
                className="flex items-center gap-2 h-9 px-2.5 sm:px-3 rounded-lg border border-border bg-card hover:border-primary/30 hover:bg-primary/5 text-foreground text-xs font-bold transition-colors cursor-pointer"
              >
                <div className="h-6 w-6 rounded-full bg-linear-to-br from-indigo-100 to-violet-200 dark:from-indigo-500/30 dark:to-violet-500/30 text-primary flex items-center justify-center font-black text-[11px]">
                  {user?.name?.[0] || profile.name[0] || 'S'}
                </div>
                <span className="hidden md:inline max-w-27.5 truncate font-semibold">
                  {user?.name || profile.name}
                </span>
              </button>

              {userMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account options"
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <nav id="academy-user-menu" aria-label="Account options" className="absolute right-0 mt-2 w-64 rounded-2xl border border-border bg-card shadow-xl p-3 z-50 space-y-3 animate-in fade-in-50 zoom-in-95">
                    <div className="px-2 py-1.5 border-b border-border">
                      <p className="text-sm font-bold text-foreground truncate">
                        {user?.name || profile.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user?.email || 'student@masterenglish.com'}
                      </p>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                          {user?.subscriptionPlan?.toUpperCase() || 'ACADEMY'} PLAN
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {user?.subscriptionStatus === 'demo_active' ? 'Demo Active' : 'Prototype'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Link
                        href="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                      >
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>My Account & Plan</span>
                      </Link>

                      <Link
                        href="/study-plan"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                      >
                        <Sparkles className="h-4 w-4 text-muted-foreground" />
                        <span>Personalized Study Plan</span>
                      </Link>

                      <Link
                        href="/learn"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                      >
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span>Syllabus Topics</span>
                      </Link>
                    </div>

                    <div className="pt-2 border-t border-border">
                      <button
                        type="button"
                        onClick={async () => {
                          setLogoutError(null);
                          try {
                            await logoutUser();
                          } catch (error) {
                            console.error('Unable to sign out.', error);
                            setLogoutError(error instanceof Error ? error.message : 'Unable to sign out. Please try again.');
                          }
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Log Out</span>
                      </button>
                      {logoutError && (
                        <p role="alert" className="px-2.5 pb-2 text-xs text-destructive">
                          {logoutError}
                        </p>
                      )}
                    </div>
                  </nav>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Universal ⌘K Search Modal */}
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}

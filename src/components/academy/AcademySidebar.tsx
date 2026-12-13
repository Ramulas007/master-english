'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Award,
  Calendar,
  BarChart3,
  User,
  Search,
  Flame,
  CheckCircle2,
  LogOut,
  Target,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BrandLogo } from '@/components/BrandLogo';
import { SearchModal } from './SearchModal';
import { isLiveExamRoute } from '@/lib/exam-routes';
import { getStoredProfile } from '@/lib/store';
import { getAuthenticatedUser, logoutUser } from '@/lib/auth';
import { getExamConfig } from '@/lib/exam-catalog';
import { useStudentStats } from '@/lib/student-stats';
import { useHasHydrated } from '@/lib/use-hydrated';

const NAV_LINKS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Learn', href: '/learn', icon: BookOpen },
  { label: 'Practice', href: '/practice', icon: HelpCircle, exact: true },
  { label: 'Mistakes', href: '/practice/mistakes', icon: RotateCcw },
  { label: 'Vocabulary', href: '/vocabulary', icon: Sparkles },
  { label: 'Mock Exams', href: '/exams', icon: Award },
  { label: 'Study Plan', href: '/study-plan', icon: Calendar },
  { label: 'Progress', href: '/progress', icon: BarChart3 },
  { label: 'Profile', href: '/profile', icon: User },
];

export function AcademySidebar() {
  const isHydrated = useHasHydrated();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [profile] = React.useState(getStoredProfile);
  const [user] = React.useState(getAuthenticatedUser);
  // Streak and answered count are the server stats — the same numbers as Dashboard
  // and Progress — not the old seeded profile values. While they are
  // still loading (no server seed and no cached copy yet) a literal 0
  // must never be painted: on a full load the sidebar would flash
  // "0d streak / 0 answered" for a student with real progress. A neutral
  // skeleton is shown instead; once loading ends the real numbers
  // appear — including honest 0 for a genuinely new student, whose
  // server seed already carries 0 and therefore never loads.
  const { stats, loading: statsLoading } = useStudentStats();
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    const syncAvatar = () => {
      try {
        setAvatarUrl(window.localStorage.getItem('master_english_user_avatar'));
      } catch {
        setAvatarUrl(null);
      }
    };
    syncAvatar();
    window.addEventListener('master-english-avatar-updated', syncAvatar);
    return () => window.removeEventListener('master-english-avatar-updated', syncAvatar);
  }, []);

  React.useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  if (isLiveExamRoute(pathname)) return null;

  const displayName = isHydrated ? user?.name || profile.name : 'Student';
  const displayInitial = displayName?.[0] || 'S';
  const targetShort = isHydrated
    ? user?.primaryExamGoalId
      ? getExamConfig(user.primaryExamGoalId).shortName
      : 'Set exam goal'
    : 'Exam Track';

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
    } catch (err) {
      console.error('Unable to sign out.', err);
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile Compact Header (< lg only) */}
      <header className="lg:hidden sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#E0E0E0]/70 bg-white/95 px-4 backdrop-blur-md max-md:border-b-0 max-md:bg-[#0B3D2E] max-md:px-4 max-md:text-white max-md:backdrop-blur-none">
        <Link href="/dashboard" className="flex items-center" aria-label="Master English home">
          <span className="md:hidden">
            <BrandLogo variant="dark" className="h-9 max-md:h-7" />
          </span>
          <span className="hidden md:inline-flex">
            <BrandLogo variant="light" className="h-9" />
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#F5F5F5] text-[#181818] cursor-pointer max-md:rounded-full max-md:bg-white/10 max-md:text-white"
          >
            <Search className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1.5 h-11 px-3 rounded-[14px] bg-[#BBF451] text-[#181818] text-sm font-semibold max-md:rounded-full max-md:bg-white/15 max-md:px-3 max-md:text-[13px] max-md:text-white max-md:whitespace-nowrap">
            <Flame className="h-4 w-4 max-md:text-[#B8E62E]" />
            <span>
              {statsLoading ? (
                <span className="inline-block h-3 w-5 animate-pulse rounded bg-[#D8D8D8] max-md:bg-white/30" aria-label="Loading streak" />
              ) : (
                <span className="max-md:hidden">{`${stats.streakDays}d`}</span>
              )}
              {!statsLoading && (
                <span className="hidden max-md:inline">{`${stats.streakDays} day streak`}</span>
              )}
            </span>
          </div>
          <Link
            href="/profile"
            aria-label="Profile"
            className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#181818] text-white text-sm font-semibold max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E] max-md:font-extrabold"
          >
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" className="h-full w-full rounded-full object-cover md:rounded-[14px]" />
            ) : (
              displayInitial
            )}
          </Link>
        </div>
      </header>

      {/* Desktop Left Sidebar Panel (Talkee Clean Aesthetic) */}
      <aside
        aria-label="Academy sidebar"
        className="hidden lg:flex lg:w-[264px] shrink-0 flex-col justify-between bg-white border-r border-[#E0E0E0]/70 sticky top-0 h-screen p-4 overflow-y-auto"
      >
        <div className="space-y-5">
          {/* Brand Logo */}
          <div className="px-2 pt-1">
            <Link
              href="/dashboard"
              className="inline-flex items-center transition-opacity hover:opacity-90"
            >
              <BrandLogo variant="light" className="h-8" />
            </Link>
          </div>

          {/* Quick Search Trigger (⌘K) */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="w-full flex items-center justify-between h-10 px-3 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[13px] text-[#8E8E8E] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#181818]/60" />
              <span>Search topics...</span>
            </span>
            <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-white text-[#181818]/70 border border-[#E0E0E0]/80">
              ⌘K
            </kbd>
          </button>

          {/* Compact Target Exam Pill */}
          <Link
            href="/profile"
            className="flex items-center justify-between px-3 py-2.5 rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] transition-colors"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <span className="h-6 w-6 rounded-full bg-[#007AFF] text-white flex items-center justify-center shrink-0">
                <Target className="h-3.5 w-3.5" />
              </span>
              <span className="text-[12px] font-semibold text-[#181818] truncate">
                {targetShort}
              </span>
            </span>
            <span className="text-[11px] font-medium text-[#8E8E8E] shrink-0">Goal</span>
          </Link>

          {/* Primary Vertical Navigation */}
          <nav aria-label="Academy navigation" className="space-y-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href ||
                  (item.href !== '/dashboard' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[14px] font-medium transition-colors',
                    isActive
                      ? 'bg-[#181818] text-white font-semibold'
                      : 'text-[#181818]/75 hover:text-[#181818] hover:bg-[#F5F5F5]'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4 shrink-0',
                      isActive ? 'text-[#BBF451]' : 'text-[#8E8E8E]'
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Stats + User Profile Card */}
        <div className="pt-4 mt-4 border-t border-[#E0E0E0]/70 space-y-3">
          {/* Streak & Answered Pills */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-[12px] bg-[#F5F5F5]">
              <Flame className="h-3.5 w-3.5 text-[#181818] fill-[#BBF451] shrink-0" />
              <span className="text-[12px] font-semibold text-[#181818]">
                {statsLoading ? (
                  <span className="inline-block h-3 w-6 animate-pulse rounded bg-[#D8D8D8]" aria-label="Loading streak" />
                ) : (
                  `${stats.streakDays}d streak`
                )}
              </span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-[12px] bg-[#F5F5F5]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#007AFF] shrink-0" />
              <span className="text-[12px] font-semibold text-[#181818] truncate">
                {statsLoading ? (
                  <span className="inline-block h-3 w-8 animate-pulse rounded bg-[#D8D8D8]" aria-label="Loading answered count" />
                ) : (
                  `${stats.answered.toLocaleString()} answered`
                )}
              </span>
            </div>
          </div>

          {/* Account Row + Sign Out */}
          <div className="flex items-center justify-between gap-2 p-2 rounded-[14px] bg-[#F5F5F5]">
            <Link
              href="/profile"
              className="flex items-center gap-2.5 min-w-0 flex-1"
            >
              <div className="h-9 w-9 rounded-[10px] bg-[#181818] text-[#BBF451] flex items-center justify-center text-[13px] font-semibold shrink-0 overflow-hidden">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                ) : (
                  displayInitial
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#181818] truncate leading-tight">
                  {displayName}
                </p>
                <p className="text-[11px] text-[#8E8E8E] truncate">
                  {isHydrated && user?.subscriptionPlan
                    ? `${user.subscriptionPlan.toUpperCase()} Plan`
                    : 'Academy Plan'}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Log Out"
              aria-label="Log Out"
              className="h-8 w-8 rounded-[10px] flex items-center justify-center text-[#8E8E8E] hover:text-rose-600 hover:bg-white transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Universal ⌘K Search Modal */}
      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}

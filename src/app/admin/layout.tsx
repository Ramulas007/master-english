'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  HelpCircle,
  BookOpen,
  CheckSquare,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { logoutUser } from '@/lib/auth';
import { cn } from '@/lib/utils';

const ADMIN_LINKS = [
  { label: 'CMS Dashboard', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Question Editor', href: '/admin/questions', icon: HelpCircle },
  { label: 'Review Queue', href: '/admin/review', icon: CheckSquare },
  { label: 'Student Lessons', href: '/learn', icon: BookOpen },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
    } catch {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F5F5] text-[#181818]">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E0E0E0]/70 bg-white/90 px-4 backdrop-blur-md">
        <Link href="/admin" className="inline-flex items-center gap-2">
          <BrandLogo variant="light" className="h-7" />
          <span className="px-2 py-0.5 rounded-full bg-[#181818] text-[#BBF451] font-mono text-[10px] font-semibold">
            CMS
          </span>
        </Link>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F5F5F5] text-[12px] font-semibold text-[#181818]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Student App</span>
        </Link>
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[264px] shrink-0 flex-col justify-between bg-white border-r border-[#E0E0E0]/70 sticky top-0 h-screen p-4 overflow-y-auto">
        <div className="space-y-5">
          <div className="px-2 pt-1">
            <Link href="/admin" className="inline-flex items-center">
              <BrandLogo variant="light" className="h-8" />
            </Link>
          </div>

          <nav aria-label="Admin navigation" className="space-y-1">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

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

        <div className="pt-4 mt-4 border-t border-[#E0E0E0]/70 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 h-[42px] w-full rounded-[12px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[13px] font-semibold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Student Dashboard</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center justify-center gap-2 h-[40px] w-full rounded-[12px] text-[#8E8E8E] hover:text-rose-600 hover:bg-rose-50 text-[13px] font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>{loggingOut ? 'Signing out...' : 'Log Out'}</span>
          </button>
        </div>
      </aside>

      {/* Main Full-Width Admin Workspace */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 py-5 sm:py-6 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

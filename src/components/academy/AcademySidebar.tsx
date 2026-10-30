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
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function AcademySidebar() {
  const pathname = usePathname();

  const navLinks = [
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

  // Suppress navigation on live exam screen for zero distraction
  const isLiveExam = pathname.includes('/exams/') && pathname.split('/').length > 2 && !pathname.endsWith('/exams');
  if (isLiveExam) return null;

  return (
    <nav className="hidden lg:block w-full border-b border-border bg-card/60 backdrop-blur-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0',
                  isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-md shadow-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

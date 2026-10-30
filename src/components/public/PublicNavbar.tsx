'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap, ArrowRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getAuthenticatedUser } from '@/lib/auth';

export function PublicNavbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [user] = React.useState(getAuthenticatedUser);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About Academy', href: '/about' },
    { label: 'Pricing & Plans', href: '/pricing' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex h-17 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 via-primary to-violet-600 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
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
              Competitive Exam Prep
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-primary/10 text-primary font-bold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action CTAs */}
        <div className="hidden sm:flex items-center gap-3">
          {user ? (
            <Button size="sm" asChild className="font-bold bg-primary hover:bg-primary/90 gap-1.5 shadow-xs">
              <Link href="/dashboard">
                <span>Enter Academy</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild className="text-sm font-semibold">
                <Link href="/login">Log In</Link>
              </Button>
              <Button size="sm" asChild className="font-bold bg-primary hover:bg-primary/90 gap-1.5 shadow-xs">
                <Link href="/signup">
                  <span>Start Free</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-card/98 px-4 pt-2 pb-6 space-y-3 animate-in fade-in-50 slide-in-from-top-3">
          <nav className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-semibold ${
                  pathname === link.href
                    ? 'bg-primary/10 text-primary font-bold'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-border flex flex-col gap-2">
            {user ? (
              <Button asChild className="w-full font-bold">
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  Enter Academy
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild className="w-full font-bold">
                  <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                    Start Learning Free
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full font-semibold button-gradient-hover">
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                    Log In
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

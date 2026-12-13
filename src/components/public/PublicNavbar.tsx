'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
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
    <header className="sticky top-0 z-50 w-full border-b border-white bg-white/80 backdrop-blur-[10px] max-md:border-transparent max-md:bg-[#0B3D2E] max-md:backdrop-blur-none">
      <div className="max-w-[1360px] mx-auto flex h-[84px] items-center justify-between gap-3 lg:gap-0 px-5 sm:px-10 lg:px-16 max-md:h-[68px] max-md:gap-2 max-md:px-4">
        {/* Brand Logo */}
        <Link href="/" className="flex min-h-[48px] md:min-h-0 min-w-0 items-center group transition-opacity hover:opacity-90">
          <span className="max-md:hidden">
            <BrandLogo variant="light" className="h-9" />
          </span>
          <span className="md:hidden">
            <BrandLogo variant="dark" className="h-8" />
          </span>
        </Link>

        {/* Center Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[15px] font-medium tracking-[-0.01em] transition-colors ${
                  isActive
                    ? 'text-[#181818] font-semibold'
                    : 'text-[#181818]/75 hover:text-[#181818]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Desktop Action CTAs */}
        <div className="flex items-center gap-5 max-md:ml-auto max-md:gap-2">
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center h-[44px] px-6 rounded-[16px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[15px] font-semibold tracking-[-0.01em] transition-colors max-md:h-[42px] max-md:rounded-full max-md:bg-[#B8E62E] max-md:px-4 max-md:text-[14px] max-md:text-[#0B3D2E]"
            >
              Enter Academy
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] lg:min-h-0 items-center px-2 lg:px-0 -mx-2 lg:mx-0 text-[15px] font-medium tracking-[-0.01em] text-[#181818]/80 hover:text-[#181818] transition-colors max-md:hidden"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center h-[44px] px-6 rounded-[16px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[15px] font-semibold tracking-[-0.01em] transition-colors max-md:h-[42px] max-md:rounded-full max-md:bg-[#B8E62E] max-md:px-4 max-md:text-[14px] max-md:text-[#0B3D2E]"
              >
                Start Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] text-[#181818] hover:bg-[#F5F5F5] cursor-pointer max-md:h-11 max-md:w-11 max-md:rounded-full max-md:bg-white/10 max-md:text-white max-md:hover:bg-white/15"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#E0E0E0] bg-white px-5 sm:px-6 pt-2 pb-6 space-y-4 animate-in max-md:rounded-b-[28px] max-md:border-transparent max-md:bg-[#F7F5EF] max-md:px-4 max-md:pt-3 max-md:pb-5 max-md:shadow-[0_18px_36px_rgba(11,61,46,0.18)]">
          <nav className="space-y-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex min-h-[52px] items-center px-4 py-3.5 rounded-[12px] text-[16px] font-medium max-md:rounded-2xl ${
                  pathname === link.href
                    ? 'bg-[#F5F5F5] text-[#181818] font-semibold max-md:bg-[#0B3D2E] max-md:text-white'
                    : 'text-[#181818]/80 hover:bg-[#F5F5F5] max-md:bg-white max-md:text-[#14201B] app-card-shadow-soft'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#E0E0E0] flex flex-col gap-2.5 max-md:border-[#E7E2D6]">
            {user ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center h-[52px] w-full rounded-[16px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[16px] font-semibold max-md:h-[54px] max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]"
              >
                Enter Academy
              </Link>
            ) : (
              <>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center h-[52px] w-full rounded-[16px] bg-[#BBF451] hover:bg-[#A6DB46] text-[#181818] text-[16px] font-semibold max-md:h-[54px] max-md:rounded-full max-md:bg-[#B8E62E] max-md:text-[#0B3D2E]"
                >
                  Start Learning Free
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center h-[52px] w-full rounded-[16px] bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#181818] text-[16px] font-semibold max-md:h-[54px] max-md:rounded-full max-md:bg-white max-md:text-[#0B3D2E] app-card-shadow-soft"
                >
                  Log In
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

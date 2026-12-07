import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/session.server';

// Protected Academy Route Prefixes
const ACADEMY_ROUTES = [
  '/dashboard',
  '/learn',
  '/practice',
  '/mistakes',
  '/vocabulary',
  '/exams',
  '/progress',
  '/study-plan',
  '/profile',
];

// Guest-Only Auth Routes
const AUTH_ROUTES = ['/login', '/signup'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  // 1. Admin CMS Route Authorization Gate
  if (pathname.startsWith('/admin')) {
    if (!session) {
      return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname)}`, request.url));
    }
    const adminRoles = ['admin', 'super_admin', 'editor', 'reviewer'];
    if (!adminRoles.includes(session.role)) {
      // 403 Forbidden for authenticated students attempting to access Admin CMS
      return NextResponse.rewrite(new URL('/403', request.url));
    }
    return NextResponse.next();
  }

  // 2. Protected Academy Routes Gate
  const isAcademyRoute = ACADEMY_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  if (isAcademyRoute) {
    if (!session) {
      // Unauthenticated visitor attempting to access Academy -> redirect to login with restore path
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(loginUrl);
    }

    // Authenticated user with incomplete onboarding -> redirect to onboarding wizard
    if (session.onboardingStatus !== 'completed' && pathname !== '/onboarding') {
      const onboardingUrl = new URL('/onboarding', request.url);
      onboardingUrl.searchParams.set('returnTo', `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(onboardingUrl);
    }

    return NextResponse.next();
  }

  // 3. Onboarding Route Gate
  if (pathname === '/onboarding') {
    if (!session) {
      return NextResponse.redirect(new URL('/login?next=/onboarding', request.url));
    }
    return NextResponse.next();
  }

  // 4. Guest-Only Auth Routes (Login / Signup)
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
  if (isAuthRoute && session) {
    if (session.onboardingStatus !== 'completed') {
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, icons)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

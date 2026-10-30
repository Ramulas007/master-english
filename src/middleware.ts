import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE_NAME = 'master_english_session';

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

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  // Parse compact session cookie payload: userId:role:onboardingStatus
  let session: { userId: string; role: string; onboardingStatus: string } | null = null;
  if (sessionCookie) {
    try {
      const decoded = decodeURIComponent(sessionCookie);
      const parts = decoded.split(':');
      if (parts.length >= 3) {
        session = {
          userId: parts[0],
          role: parts[1],
          onboardingStatus: parts[2],
        };
      }
    } catch {
      session = null;
    }
  }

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
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Authenticated user with incomplete onboarding -> redirect to onboarding wizard
    if (session.onboardingStatus === 'not_started' && pathname !== '/onboarding') {
      return NextResponse.redirect(new URL('/onboarding', request.url));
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
    if (session.onboardingStatus === 'not_started') {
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

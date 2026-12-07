const FALLBACK_PATH = '/dashboard';

export function getSafeInternalPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return FALLBACK_PATH;
  }

  try {
    const url = new URL(value, 'https://academy.local');
    if (url.origin !== 'https://academy.local') return FALLBACK_PATH;
    if (url.pathname === '/login' || url.pathname === '/signup' || url.pathname === '/onboarding') {
      return FALLBACK_PATH;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return FALLBACK_PATH;
  }
}

'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Download, X } from 'lucide-react';

/**
 * Registers the service worker (production only) and offers installation
 * when the browser says the app is installable (beforeinstallprompt,
 * i.e. Chromium on Android/desktop). On iOS there is no such event, so
 * no banner is shown there — students can still use Share → Add to
 * Home Screen, we just don't promise a one-tap install we can't deliver.
 *
 * The banner only appears on the homepage and dashboard, never during
 * exams or practice, hides permanently once installed, and a dismissal
 * is remembered for 30 days.
 */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'master-english-install-dismissed-at';
const DISMISS_FOR_MS = 30 * 24 * 60 * 60 * 1000;
const BANNER_PATHS = new Set(['/', '/dashboard']);

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // iOS Safari home-screen apps
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function recentlyDismissed(): boolean {
  try {
    const at = Number(window.localStorage.getItem(DISMISS_KEY));
    return Number.isFinite(at) && at > 0 && Date.now() - at < DISMISS_FOR_MS;
  } catch {
    return false;
  }
}

export function PwaManager() {
  const pathname = usePathname();
  const [installEvent, setInstallEvent] =
    React.useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = React.useState(false);

  // Service worker registration — production only, after page load so it
  // never competes with first paint. Failures are silent: the site must
  // work exactly as before if registration is refused.
  React.useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;
    const register = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => {});
    };
    if (document.readyState === 'complete') {
      register();
    } else {
      window.addEventListener('load', register, { once: true });
      return () => window.removeEventListener('load', register);
    }
  }, []);

  React.useEffect(() => {
    if (isStandalone()) return;
    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
      if (!recentlyDismissed()) setVisible(true);
    };
    const onInstalled = () => {
      setInstallEvent(null);
      setVisible(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = React.useCallback(() => {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Private mode etc. — banner simply returns next visit.
    }
  }, []);

  const install = React.useCallback(async () => {
    if (!installEvent) return;
    setVisible(false);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === 'dismissed') dismiss();
    } catch {
      // Prompt already used or refused; don't nag again this session.
    } finally {
      setInstallEvent(null);
    }
  }, [installEvent, dismiss]);

  if (!visible || !installEvent || !BANNER_PATHS.has(pathname)) return null;

  return (
    <div
      role="region"
      aria-label="Install Master English app"
      className="fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] z-50 mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-2xl border border-[#e0e0e0] bg-white p-4 shadow-lg sm:flex-nowrap lg:bottom-6 max-md:bottom-[calc(7.25rem+env(safe-area-inset-bottom,0px))] max-md:rounded-[24px] max-md:border-0 max-md:shadow-[0_16px_36px_rgba(11,61,46,0.20)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icons/icon-192.png"
        alt=""
        width={44}
        height={44}
        className="order-1 h-11 w-11 shrink-0 rounded-xl border border-[#e0e0e0] sm:order-none"
      />
      <div className="order-2 min-w-0 flex-1 sm:order-none">
        <p className="break-words text-[15px] font-semibold leading-snug text-[#181818] sm:text-sm sm:leading-normal">
          Install Master English app
        </p>
        <p className="mt-0.5 break-words text-[13px] leading-snug text-[#555555] sm:mt-0 sm:text-xs sm:leading-relaxed">
          Add it to your home screen for one-tap access to mocks and practice.
        </p>
      </div>
      <button
        type="button"
        onClick={install}
        className="order-4 inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#bbf451] px-4 py-2 text-[15px] font-semibold text-[#181818] transition-colors hover:bg-[#a6db46] sm:order-none sm:min-h-0 sm:w-auto sm:text-sm"
      >
        <Download className="h-4 w-4" aria-hidden />
        Install
      </button>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss install banner"
        className="order-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#8e8e8e] transition-colors hover:bg-[#f5f5f5] hover:text-[#181818] sm:order-none sm:h-auto sm:w-auto sm:p-1.5"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

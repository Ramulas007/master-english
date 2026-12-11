/* Master English service worker — deliberately conservative.
 *
 * Goals: make the app installable and show an honest offline page.
 * Non-goals: offline exams. Nothing about a student's session is cached.
 *
 * Rules:
 * - Only same-origin GET requests are ever handled.
 * - /api/ (auth, attempts, scoring, everything) is NEVER cached and
 *   never intercepted beyond a plain network pass-through.
 * - Page navigations are network-first; only if the network fails do
 *   we serve the precached offline page. Pages themselves are not cached,
 *   so a stale HTML shell can never pin a student to an old build.
 * - Immutable static assets (/_next/static/, icons, images, fonts) are
 *   cache-first with runtime caching; Next fingerprints those URLs.
 * - Bump CACHE_VERSION to invalidate everything on the next visit.
 */

const CACHE_VERSION = "v1";
const CACHE_NAME = `master-english-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      // Cache entries individually so one missing file cannot fail install.
      await Promise.allSettled(
        PRECACHE_URLS.map((url) => cache.add(url))
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("master-english-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    /\.(?:png|jpe?g|webp|avif|svg|gif|ico|woff2?|ttf|otf)$/i.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Auth, attempts, scoring, data: straight to network, never cached.
  if (url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(request);
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const offline = await cache.match(OFFLINE_URL);
          return (
            offline ||
            new Response("You are offline.", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            })
          );
        }
      })()
    );
    return;
  }

  if (isStaticAsset(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          // Clone before consuming; fire-and-forget the cache write.
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })()
    );
  }
  // Everything else (RSC payloads, data fetches): network only, untouched.
});

// sw.js - Service Worker for Zen Dashboard PWA

const CACHE_NAME = 'zen-dashboard-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon.svg'
];

// 1. Install Event: Cache all core assets for offline usage
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Install Event - Caching Assets');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => {
      // Force the waiting service worker to become the active service worker immediately
      return self.skipWaiting();
    })
  );
});

// 2. Activate Event: Clean up old caches and take control of pages immediately
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activate Event - Cleaning Up Old Caches');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log(`[Service Worker] Deleting outdated cache: ${cache}`);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => {
      // Claim clients immediately so the service worker takes control of open pages
      return self.clients.claim();
    })
  );
});

// 3. Fetch Event: Serve cached content offline, fall back to network, and update cache
self.addEventListener('fetch', (event) => {
  // Only handle GET requests (avoid chrome extensions, POST, etc.)
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Return cached asset if found
      if (cachedResponse) {
        // Optional: Fetch in background to update cache (Stale-While-Revalidate)
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          })
          .catch((err) => console.log('[Service Worker] Background fetch failed (offline):', err));

        return cachedResponse;
      }

      // Fallback to network
      return fetch(event.request)
        .then((networkResponse) => {
          // If request is successful, cache it for future offline usage
          if (networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Offline fallback when resource is not in cache
          console.log('[Service Worker] Resource not found in cache and network offline');
          // If seeking an HTML page, we could return a specific offline page
        });
    })
  );
});

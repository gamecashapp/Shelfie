export function initPWA() {
  // Dynamically inject the Web App Manifest
  const manifest = {
    name: "Shelfie - Personal Library & Reading Tracker",
    short_name: "Shelfie",
    display: "standalone",
    start_url: ".",
    background_color: "#FDFBF7",
    theme_color: "#2D5A46",
    icons: [
      {
        src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%232D5A46' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'/%3E%3C/svg%3E",
        sizes: "any",
        type: "image/svg+xml"
      }
    ]
  };

  const manifestString = JSON.stringify(manifest);
  const blob = new Blob([manifestString], { type: 'application/manifest+json' });
  const manifestUrl = URL.createObjectURL(blob);

  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = manifestUrl;
  document.head.appendChild(link);

  // Register an inline Service Worker script via Blob URL
  const swCode = `
    const CACHE_NAME = 'shelfie-v1';
    
    self.addEventListener('install', (e) => {
      e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
          return cache.addAll(['/', '/index.html']);
        })
      );
      self.skipWaiting();
    });

    self.addEventListener('activate', (e) => {
      e.waitUntil(self.clients.claim());
    });

    self.addEventListener('fetch', (e) => {
      // Only cache GET requests
      if (e.request.method !== 'GET') return;
      
      // Do not cache extension or opaque schemes
      if (!e.request.url.startsWith('http')) return;

      e.respondWith(
        caches.match(e.request).then((response) => {
          return response || fetch(e.request).then((fetchRes) => {
            return caches.open(CACHE_NAME).then((cache) => {
              cache.put(e.request, fetchRes.clone());
              return fetchRes;
            });
          });
        }).catch(() => new Response('Offline Mode', { status: 503, statusText: 'Offline Mode' }))
      );
    });
  `;

  const swBlob = new Blob([swCode], { type: 'application/javascript' });
  const swUrl = URL.createObjectURL(swBlob);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(swUrl).then(registration => {
        console.log('SW registered with scope:', registration.scope);
      }).catch(err => {
        console.log('SW registration failed:', err);
      });
    });
  }
}

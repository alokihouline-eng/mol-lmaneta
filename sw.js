const CACHE = 'mol-maneta-v' + new Date().toISOString().slice(0,10).replace(/-/g,'');
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_jt0wCbmTc7LmMeyTRDt13A_lvSeaVyx';
const FILES = [
  '/',
  '/index.html',
  '/admin.html',
  '/sitemap.xml',
  '/robots.txt',
  '/thankyou.html',
  '/auth.js',
  '/admin.js',
  '/script.js',
  '/styles.css',
  '/favicon.svg',
  '/manifest.webmanifest'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    ))
  );
});

self.addEventListener('fetch', e => {
  // Network-first for HTML, cache-first for assets
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).catch(() => caches.match(e.request))
    );
  } else {
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request))
    );
  }
});

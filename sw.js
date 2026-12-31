/* Măng Tre — service worker nhẹ: cache tài sản, mạng trước cho nội dung */
const CACHE = 'mangtre-v6';
const ASSETS = [
  './',
  'index.html',
  'assets/icons/logo.png',
  'assets/icons/logo-192.png',
  'auth.js', 'parent.html', 'parent.js',
  'intro.js',
  'reader.html', 'reader.js', 'sfx.js',
  'night.html', 'night.js',
  'sky.html', 'sky.js',
  'story.html',
  'styles.css',
  'app.js',
  'manifest.webmanifest',
  'assets/icons/icon.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // để fonts Google đi thẳng mạng
  const isAsset = /\.(svg|css|js|png|jpg|webp|woff2|ico|webmanifest)$/.test(url.pathname);
  if (isAsset) {
    // cache trước — nhưng chỉ cache phản hồi OK (không cache 404 để tranh mới generate không bị "đóng đinh" là mất)
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => {
        if (r.ok) {
          const cp = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, cp));
        }
        return r;
      })),
    );
  } else {
    // mạng trước (html, json truyện luôn mới)
    e.respondWith(
      fetch(e.request).then((r) => {
        const cp = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, cp));
        return r;
      }).catch(() => caches.match(e.request)),
    );
  }
});

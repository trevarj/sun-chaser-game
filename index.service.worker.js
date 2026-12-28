const scope = new URL(self.registration.scope);
const prefix = `Sunchaser:${scope.pathname}:`;
const cacheName = `${prefix}6c9db616201ed6c0c0958bc7e32e44e5e6c997d8abe4b584e752fd2643fa8d4d`;
const index = new URL('index.html', scope);
const files = new Set(JSON.parse('["index.144x144.png","index.180x180.png","index.512x512.png","index.apple-touch-icon.png","index.audio.position.worklet.js","index.audio.worklet.js","index.html","index.icon.png","index.js","index.manifest.json","index.offline.html","index.pck","index.png","index.wasm","loading-landscape.webp","loading-portrait.webp","loading-wordmark.webp"]').map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName)
    .then(cache => cache.addAll(Array.from(files, url => new Request(url, { cache: 'reload' })))));
});

self.addEventListener('message', event => {
  if (event.data?.type === 'activate' && event.data.scope === scope.href) {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.headers.has('Range')) return;
  const url = new URL(event.request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const home = event.request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === index.pathname);
  const key = home ? index.href : url.href;
  if (files.has(key)) {
    event.respondWith(caches.open(cacheName).then(cache => cache.match(key)).then(hit => hit ?? fetch(event.request)));
  }
});

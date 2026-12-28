const scope = new URL(self.registration.scope);
const prefix = `Sunchaser:${scope.pathname}:`;
const cacheName = `${prefix}4a193a3861abf4e8959144f9182d0d4b1282b6e8b015cd5b6db49b15adf5a79a`;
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

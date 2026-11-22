/* App-only offline assets; never intercepts the original publisher or authorization pages. */
const CACHE = 'fabrica-pixel-prosa-editor-v2.0.1';
const ASSETS = ['./app.html', './app.css', './app.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
const ALLOWED = new Set(ASSETS.map(item => new URL(item, self.location.href).pathname));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('fabrica-pixel-prosa-editor-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !ALLOWED.has(url.pathname)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok) {
      const responseCopy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, responseCopy)));
    }
    return response;
  }).catch(() => caches.match(request).then(hit => hit || Response.error())));
});

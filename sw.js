// Offline cache. Bump VERSION whenever index.html or assets change.
const VERSION = "oip-order-a15e4493";
const ASSETS = ["./", "index.html", "manifest.webmanifest", "items.json",
  "assets/AlfaSlabOne-Regular.ttf", "assets/oip-shield.svg", "assets/apple-touch-icon.png", "assets/icon-192.png", "assets/icon-512.png"];

self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return;   // leave the shared-pars API alone
  const isData = new URL(e.request.url).pathname.endsWith("items.json");
  if (isData) {   // pars/items: try the network first so updates arrive, fall back to the cache offline
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
  }
});

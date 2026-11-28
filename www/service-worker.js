/* Kalistenik service worker
   Uygulama dosyalarında değişiklik yaptığında VERSION değerini artır (v1 -> v2),
   böylece eski önbellek silinir ve yeni dosyalar yüklenir. */
const VERSION = "v1";
const CORE_CACHE = "kalistenik-core-" + VERSION;
const EXT_CACHE = "kalistenik-ext-" + VERSION;

const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js",
  "./js/firebase.js",
  "./js/firebase-config.js",
  "./js/pwa.js",
  "./icons/icon.svg",
  "./icons/favicon-32.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png"
];

/* İlk açılıştan sonra önbelleğe alınan dış kaynaklar: yazı tipleri ve Firebase SDK dosyaları */
const EXT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com", "www.gstatic.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE).then((cache) => cache.addAll(CORE_FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("kalistenik-") && k !== CORE_CACHE && k !== EXT_CACHE)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

function staleWhileRevalidate(cacheName, request) {
  return caches.open(cacheName).then((cache) =>
    cache.match(request).then((hit) => {
      const network = fetch(request)
        .then((res) => {
          if (res && (res.ok || res.type === "opaque")) cache.put(request, res.clone());
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (request.mode === "navigate") {
      /* Sayfa açılışı: önce ağ, internet yoksa önbellekteki index.html */
      event.respondWith(
        fetch(request)
          .then((res) => {
            if (res && res.ok) { const copy = res.clone(); caches.open(CORE_CACHE).then((c) => c.put("./index.html", copy)); }
            return res;
          })
          .catch(() => caches.match("./index.html").then((hit) => hit || caches.match("./")))
      );
      return;
    }
    event.respondWith(staleWhileRevalidate(CORE_CACHE, request));
    return;
  }

  if (EXT_HOSTS.indexOf(url.hostname) !== -1) {
    event.respondWith(staleWhileRevalidate(EXT_CACHE, request));
  }
  /* Firebase Auth / Firestore istekleri (googleapis.com) bilerek yakalanmaz, doğrudan ağa gider. */
});

/* KRAZION NEXUS — service worker leve do app instalável (PWA).
   Só guarda os ícones e o manifesto. Login, conversas e respostas
   da KRAZION API NUNCA entram em cache: passam direto pela rede. */
var CACHE = "krazion-nexus-app-v3";
var ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon.svg",
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  /* Só GET da mesma origem pode usar cache; API e login vão direto. */
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/api/") !== -1) return;
  event.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req);
    })
  );
});

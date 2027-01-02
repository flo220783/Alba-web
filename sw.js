const CACHE_NAME = "alba-mobile-v129";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/alba-icon.svg",
  "./modules/alba-visit3d-interior.js",
  "./modules/alba-visit3d-interior-adapter.js",
  "./modules/alba-trade-view.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith("alba-mobile-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

const EXTERNAL_ASSETS = [
  { origin: "https://unpkg.com", pathname: "/leaflet@1.9.4/dist/leaflet.css" },
  { origin: "https://unpkg.com", pathname: "/leaflet@1.9.4/dist/leaflet.js" },
  { origin: "https://cdn.jsdelivr.net", pathname: "/npm/three@0.128.0/build/three.min.js" },
  { origin: "https://cdn.jsdelivr.net", pathname: "/npm/three@0.128.0/examples/js/controls/OrbitControls.js" }
];

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const requestUrl = new URL(event.request.url);
  const externalAsset = EXTERNAL_ASSETS.some((asset) =>
    requestUrl.origin === asset.origin && requestUrl.pathname === asset.pathname
  );
  if (requestUrl.origin !== self.location.origin && !externalAsset) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      try {
        const response = await fetch(event.request);
        // Les CDN peuvent répondre en opaque pour les scripts/styles classiques.
        // Cache.put accepte ces réponses ; cache.addAll ne les accepte pas.
        if (response && (response.ok || response.type === "opaque")) {
          await cache.put(event.request, response.clone());
        }
        return response;
      } catch (error) {
        return cached || Response.error();
      }
    })
  );
});
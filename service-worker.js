// =========================================================
// SERVICE WORKER PWA - PENGUNCI ASET & AUDIO AI OFFLINE
// =========================================================
const NAMA_CACHE = "dunia-belajar-v3";
const ASET_INTI = [
  "./",
  "./manifest.json",
  "./core/katalog-game.js",
  "./core/profil-cloud.js",
  "./core/tema.css",
  "./core/ui-shell.js",
  "./core/audio-ai.js",
  "./core/multiplayer.js",
  "./games/mtk-hitung-buah.html",
  "./games/bindo-huruf-vokal.html",
  "./games/mtk-balap-hitung.html",
  "./games/bindo-suku-kata.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(NAMA_CACHE).then((cache) => cache.addAll(ASET_INTI)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== NAMA_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  // Jangan cache koneksi database online Firebase
  if (url.includes("firestore.googleapis.com") || url.includes("firebaseio.com") || event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((responCache) => {
      const ambilJaringan = fetch(event.request)
        .then((responNet) => {
          if (responNet && responNet.status === 200) {
            const salinan = responNet.clone();
            caches.open(NAMA_CACHE).then((cache) => cache.put(event.request, salinan));
          }
          return responNet;
        })
        .catch(() => responCache);

      // Untuk file audio .wav, utamakan dari cache agar instan & 100% offline
      if (url.includes("/audio/") && responCache) {
        return responCache;
      }
      return responCache || ambilJaringan;
    })
  );
});
// AKHIR FILE service-worker.js

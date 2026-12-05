// =========================================================
// SERVICE WORKER PWA - ANTI-BLANK REDIRECT & OFFLINE CACHE
// =========================================================
const NAMA_CACHE = "dunia-belajar-v6";
const ASET_INTI = [
  "./",
  "./manifest.json",
  "./core/katalog-game.js",
  "./core/profil-cloud.js",
  "./core/tema.css",
  "./core/ui-shell.js",
  "./core/audio-ai.js",
  "./core/multiplayer.js",
  "./core/kurikulum-soal.js",
  "./games/mtk-hitung-buah",
  "./games/bindo-huruf-vokal",
  "./games/mtk-balap-hitung",
  "./games/bindo-suku-kata",
  "./ipa-habitat-hewan",
  "./ips-profesi-alat",
  "./bing-kosakata-gambar"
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
  if (url.includes("firestore.googleapis.com") || url.includes("firebaseio.com") || event.request.method !== "GET") {
    return;
  }

  // Jika alamat memakai .html, arahkan bersih tanpa .html agar tidak diblokir Chrome
  if (event.request.mode === "navigate" && /\.html(\?|$)/.test(url)) {
    const urlBersih = url.replace(/\.html(\?|$)/, "$1");
    event.respondWith(Response.redirect(urlBersih, 302));
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: event.request.mode === "navigate" }).then((responCache) => {
      const ambilJaringan = fetch(event.request)
        .then((responNet) => {
          if (responNet && responNet.status === 200 && !responNet.redirected) {
            const salinan = responNet.clone();
            caches.open(NAMA_CACHE).then((cache) => cache.put(event.request, salinan));
          }
          return responNet;
        })
        .catch(() => responCache);

      if (url.includes("/audio/") && responCache) {
        return responCache;
      }
      return responCache || ambilJaringan;
    })
  );
});

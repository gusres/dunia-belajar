// =========================================================
// SERVICE WORKER PWA - BACA KATALOG OTOMATIS & CACHE OFFLINE
// =========================================================

// Jembatan agar core/katalog-game.js bisa dibaca di dalam Service Worker
self.window = self;
importScripts("./core/katalog-game.js");

const DAFTAR_GAME_OTOMATIS = (self.KATALOG_GAME || []).map(
  (g) => "./" + g.file.replace(/\.html$/, "")
);

// Nama cache otomatis berubah setiap kali ada game baru di katalog-game.js
const SIDIK_KATALOG = (self.KATALOG_GAME || []).map((g) => g.id).join("_");
const NAMA_CACHE = "dunia-belajar-v4" + (SIDIK_KATALOG || "inti-v2");

const ASET_INTI = [
  "./",
  "./admin-ortu",
  "./manifest.json",
  "./core/katalog-game.js",
  "./core/kurikulum-soal.js",
  "./core/profil-cloud.js",
  "./core/tema.css",
  "./core/ui-shell.js",
  "./core/audio-ai.js",
  "./core/multiplayer.js",
  ...DAFTAR_GAME_OTOMATIS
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

  const url = event.request.url;
  if (
    event.request.method !== "GET" ||
    url.includes("firestore.googleapis.com") ||
    url.includes("generativelanguage.googleapis.com") ||
    url.includes("api.github.com") ||
    url.includes("audio-generator")
  ) {
    return;
  }

  // Bersihkan akhiran .html agar tidak terkena redirect blank di Cloudflare Pages
  if (event.request.mode === "navigate" && /\.html(\?|$)/.test(url)) {
    const urlBersih = url.replace(/\.html(\?|$)/, "$1");
    event.respondWith(Response.redirect(urlBersih, 302));
    return;
  }

  const isNavigasi = event.request.mode === "navigate";

  event.respondWith(
    caches.match(event.request, { ignoreSearch: isNavigasi }).then((responCache) => {
      const ambilJaringan = fetch(event.request)
        .then((responNet) => {
          if (responNet && responNet.status === 200 && !responNet.redirected) {
            const salinan = responNet.clone();
            caches.open(NAMA_CACHE).then((cache) => {
              if (isNavigasi) {
                const urlBersih = new URL(event.request.url);
                urlBersih.search = "";
                cache.put(urlBersih.toString(), salinan);
              } else {
                cache.put(event.request, salinan);
              }
            });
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

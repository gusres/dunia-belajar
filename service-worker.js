/**
 * service-worker.js — Cache Offline & Sinkronisasi Aset Dunia Belajar (v111)
 */
const CACHE_NAME = "dunia-belajar-shell-v111";
const AUDIO_CACHE_NAME = "dunia-belajar-audio-v111";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./core/audio-ai.js"
];

// 1. INSTALL: Simpan kerangka utama aplikasi tanpa gagal jika ada aset opsional
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map((url) =>
          fetch(url, { cache: "no-store" }).then((res) => {
            if (res && res.ok) return cache.put(url, res);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// 2. ACTIVATE: Hapus seluruh cache versi lama otomatis
self.addEventListener("activate", (event) => {
  const validCaches = new Set([CACHE_NAME, AUDIO_CACHE_NAME]);
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (!validCaches.has(key)) {
              return caches.delete(key);
            }
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. FETCH: Cache-First untuk 111 file audio, Network-First untuk HTML/JS/CSS
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Lewati API eksternal (Gemini TTS & GitHub REST API)
  if (url.origin !== self.location.origin) return;

  // Strategi A: File Audio (.wav / .mp3) -> Cache-First agar hemat kuota & cepat offline
  if (url.pathname.includes("/audio/") && /\.(wav|mp3)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(AUDIO_CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;

        const networkRes = await fetch(req);
        if (networkRes && networkRes.ok) {
          cache.put(req, networkRes.clone()).catch(() => {});
        }
        return networkRes;
      })
    );
    return;
  }

  // Strategi B: Halaman HTML, JS (core/audio-ai.js), CSS -> Network-First dengan fallback offline
  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.ok) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return networkRes;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === "navigate") {
          return caches.match("./index.html");
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});

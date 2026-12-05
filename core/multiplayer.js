// =========================================================
// MESIN MULTIPLAYER (SOLO, OFFLINE 1 LAYAR, ONLINE & BOT)
// =========================================================
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, set, get, update, onValue, off } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

let rtdb = null;

function siapkanRTDB() {
  if (rtdb) return rtdb;
  const cfg = window.firebaseConfigGame;
  if (!cfg || !cfg.databaseURL || cfg.databaseURL.includes("TEMPEL_")) return null;
  try {
    const app = getApps().length ? getApp() : initializeApp(cfg);
    rtdb = getDatabase(app);
    return rtdb;
  } catch (err) {
    console.warn("RTDB belum aktif:", err);
    return null;
  }
}

const MesinMultiplayer = {
  kodeRuangAktif: null,
  peran: "host", // host atau tamu
  listenerRef: null,
  timerBot: null,

  // Penyeimbang kesulitan otomatis lintas jenjang (Smart Handicap)
  aturanJenjang(jenjang) {
    const peta = {
      TK: { batasAngka: 10, waktuBonusDetik: 6, label: "TK / PAUD" },
      SD12: { batasAngka: 20, waktuBonusDetik: 4, label: "SD Kelas 1–2" },
      SD34: { batasAngka: 100, waktuBonusDetik: 2, label: "SD Kelas 3–4" },
      SD56: { batasAngka: 500, waktuBonusDetik: 0, label: "SD Kelas 5–6" }
    };
    return peta[jenjang] || peta.TK;
  },

  // Buat ruang mabar online (kode 4 digit)
  async buatRuangOnline(gameId, tipeMode = "online-vs") {
    const db = siapkanRTDB();
    if (!db) return { sukses: false, pesan: "Koneksi internet / Realtime Database belum siap." };

    const profil = window.SistemProfil ? window.SistemProfil.ambilProfilAktif() : null;
    const kode = String(Math.floor(1000 + Math.random() * 9000));

    const dataRuang = {
      kode,
      gameId,
      tipeMode, // online-vs atau online-coop
      status: "menunggu", // menunggu, main, selesai
      skorTim: 0,
      stikerTerbaru: "",
      pemain1: {
        nama: profil ? profil.nama : "Pemain 1",
        avatar: profil ? profil.avatar : "🚀",
        jenjang: profil ? profil.jenjang : "TK",
        skor: 0,
        aktifPada: Date.now()
      },
      pemain2: null,
      dibuatPada: Date.now()
    };

    try {
      await set(ref(db, "ruang_mabar/" + kode), dataRuang);
      this.kodeRuangAktif = kode;
      this.peran = "host";
      return { sukses: true, kode, dataRuang };
    } catch {
      return { sukses: false, pesan: "Gagal membuat ruang mabar." };
    }
  },

  // Gabung ke ruang mabar menggunakan kode 4 digit
  async gabungRuangOnline(kodeInput) {
    const db = siapkanRTDB();
    if (!db) return { sukses: false, pesan: "Koneksi internet belum siap." };

    const kode = String(kodeInput).trim();
    const ruangRef = ref(db, "ruang_mabar/" + kode);

    try {
      const snap = await get(ruangRef);
      if (!snap.exists()) return { sukses: false, pesan: "Kode ruang tidak ditemukan." };

      const data = snap.val();
      if (data.pemain2) return { sukses: false, pesan: "Ruang sudah penuh." };

      const profil = window.SistemProfil ? window.SistemProfil.ambilProfilAktif() : null;
      await update(ruangRef, {
        status: "main",
        pemain2: {
          nama: profil ? profil.nama : "Pemain 2",
          avatar: profil ? profil.avatar : "🦁",
          jenjang: profil ? profil.jenjang : "TK",
          skor: 0,
          aktifPada: Date.now()
        }
      });

      this.kodeRuangAktif = kode;
      this.peran = "tamu";
      return { sukses: true, kode, gameId: data.gameId, tipeMode: data.tipeMode };
    } catch {
      return { sukses: false, pesan: "Gagal bergabung ke ruang." };
    }
  },

  // Pantau perubahan skor & status ruang secara real-time
  pantauRuang(kode, callbackUpdate) {
    const db = siapkanRTDB();
    if (!db) return;
    this.hentikanPantauan();
    this.listenerRef = ref(db, "ruang_mabar/" + kode);
    onValue(this.listenerRef, (snap) => {
      if (snap.exists()) callbackUpdate(snap.val());
    });
  },

  hentikanPantauan() {
    if (this.listenerRef) {
      off(this.listenerRef);
      this.listenerRef = null;
    }
    this.hentikanBot();
  },

  // Kirim skor & reaksi stiker cepat saat mabar
  async kirimProgresOnline(skorBaru, tambahSkorTim = 0) {
    const db = siapkanRTDB();
    if (!db || !this.kodeRuangAktif) return;

    const kunciPemain = this.peran === "host" ? "pemain1" : "pemain2";
    const updates = {};
    updates[`${kunciPemain}/skor`] = skorBaru;
    updates[`${kunciPemain}/aktifPada`] = Date.now();

    if (tambahSkorTim > 0) {
      const snap = await get(ref(db, `ruang_mabar/${this.kodeRuangAktif}/skorTim`));
      const lama = snap.exists() ? Number(snap.val()) : 0;
      updates["skorTim"] = lama + tambahSkorTim;
    }

    await update(ref(db, "ruang_mabar/" + this.kodeRuangAktif), updates).catch(() => {});
  },

  async kirimStiker(emoji) {
    const db = siapkanRTDB();
    if (!db || !this.kodeRuangAktif) return;
    const profil = window.SistemProfil ? window.SistemProfil.ambilProfilAktif() : null;
    const pengirim = profil ? profil.nama : "Teman";
    await update(ref(db, "ruang_mabar/" + this.kodeRuangAktif), {
      stikerTerbaru: `${pengirim}: ${emoji}|${Date.now()}`
    }).catch(() => {});
  },

  // Bot Cerdas Pengganti Otomatis (untuk latihan VS Bot atau jika lawan putus sinyal)
  jalankanBotLawan(kecepatanDetik = 6, onBotMenjawab) {
    this.hentikanBot();
    let skorBot = 0;
    this.timerBot = setInterval(() => {
      // Bot punya peluang 75% menjawab benar agar anak tetap bersemangat
      if (Math.random() < 0.75) {
        skorBot += 10;
        if (onBotMenjawab) onBotMenjawab(skorBot);
      }
    }, kecepatanDetik * 1000);
  },

  hentikanBot() {
    if (this.timerBot) {
      clearInterval(this.timerBot);
      this.timerBot = null;
    }
  }
};

window.MesinMultiplayer = MesinMultiplayer;
// AKHIR FILE multiplayer.js

/**
 * core/multiplayer.js — Ruang Mabar Online & Sinkronisasi Progres Multi-Username
 */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  get,
  set,
  update,
  onValue,
  off
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDbBEUc6Ou8xm6s3WtPU20BolibaiItZyY",
  authDomain: "dunia-belajar-anak.firebaseapp.com",
  databaseURL: "https://dunia-belajar-anak-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "dunia-belajar-anak",
  storageBucket: "dunia-belajar-anak.firebasestorage.app",
  messagingSenderId: "281375558721",
  appId: "1:281375558721:web:15da09a868695d7a93cac0"
};

let rtdb = null;
try {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  rtdb = getDatabase(app);
} catch (err) {
  console.warn("Realtime Database multiplayer gagal inisialisasi:", err.message);
}

let refPantauanAktif = null;

function normalisasiUser(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 20);
}

async function ambilInfoPemain(usernameRaw, namaCadangan = "Pemain") {
  const username = normalisasiUser(usernameRaw);
  if (!username) {
    return { username: "", nama: namaCadangan, avatar: "🎮", terdaftar: false };
  }

  if (window.SistemProfil?.ambilProfilByUsername) {
    const p = await window.SistemProfil.ambilProfilByUsername(username);
    if (p) {
      return {
        username: p.kodePemain,
        nama: p.nama || p.kodePemain,
        avatar: p.avatar || "🚀",
        terdaftar: true
      };
    }
  }

  return { username, nama: username, avatar: "🎮", terdaftar: false };
}

async function validasiDaftarUsername(daftarRaw = []) {
  const hasil = [];
  const tidakDitemukan = [];

  for (let i = 0; i < daftarRaw.length; i++) {
    const clean = normalisasiUser(daftarRaw[i]);
    if (!clean) {
      hasil.push({ indeks: i, username: "", nama: `Pemain ${i + 1}`, terdaftar: false });
      continue;
    }
    const info = await ambilInfoPemain(clean, `Pemain ${i + 1}`);
    hasil.push({ indeks: i, ...info });
    if (!info.terdaftar) {
      tidakDitemukan.push(clean);
    }
  }

  return {
    valid: tidakDitemukan.length === 0,
    daftar: hasil,
    tidakDitemukan
  };
}

async function buatRuangOnline(gameId, tipeMode = "online-vs", usernameHostRaw = "", jenjang = "TK", level = "mudah") {
  if (!rtdb) {
    return { sukses: false, pesan: "Koneksi Firebase belum siap. Periksa jaringan internet." };
  }

  const profilAktif = window.SistemProfil?.ambilProfilAktif?.();
  const userHost = normalisasiUser(usernameHostRaw || profilAktif?.kodePemain);
  const infoHost = await ambilInfoPemain(userHost, "Pemain 1");

  let kode = "";
  for (let percobaan = 0; percobaan < 8; percobaan++) {
    const kandidat = String(Math.floor(1000 + Math.random() * 9000));
    const snap = await get(ref(rtdb, `ruang_mabar/${kandidat}`));
    if (!snap.exists()) {
      kode = kandidat;
      break;
    }
  }

  if (!kode) {
    return { sukses: false, pesan: "Gagal membuat kode ruang unik. Coba lagi." };
  }

  const dataRuang = {
    kode,
    gameId,
    tipeMode,
    jenjang,
    level,
    status: "menunggu",
    pemain1: {
      username: infoHost.username,
      nama: infoHost.nama,
      avatar: infoHost.avatar,
      skor: 0,
      selesai: false
    },
    pemain2: null,
    dibuatPada: new Date().toISOString()
  };

  try {
    await set(ref(rtdb, `ruang_mabar/${kode}`), dataRuang);
    return {
      sukses: true,
      kode,
      hostUsername: infoHost.username
    };
  } catch (err) {
    return { sukses: false, pesan: "Gagal menulis ruang ke server: " + err.message };
  }
}

async function gabungRuangOnline(kodeRaw, usernameTamuRaw = "") {
  if (!rtdb) {
    return { sukses: false, pesan: "Koneksi Firebase belum siap. Periksa jaringan internet." };
  }

  const kode = String(kodeRaw || "").trim();
  if (!kode) return { sukses: false, pesan: "Masukkan 4 angka kode ruang!" };

  const profilAktif = window.SistemProfil?.ambilProfilAktif?.();
  const userTamu = normalisasiUser(usernameTamuRaw || profilAktif?.kodePemain);

  if (userTamu) {
    const cek = await ambilInfoPemain(userTamu, "Pemain 2");
    if (!cek.terdaftar) {
      return {
        sukses: false,
        pesan: `Username "${userTamu}" belum terdaftar. Periksa penulisan username atau kosongkan jika bermain sebagai tamu.`
      };
    }
  }

  try {
    const ruangRef = ref(rtdb, `ruang_mabar/${kode}`);
    const snap = await get(ruangRef);
    if (!snap.exists()) {
      return { sukses: false, pesan: `Ruang "${kode}" tidak ditemukan atau sudah berakhir.` };
    }

    const ruang = snap.val();
    if (ruang.status !== "menunggu" && ruang.pemain2) {
      return { sukses: false, pesan: "Ruang ini sudah penuh (2 pemain sudah masuk)." };
    }

    if (userTamu && ruang.pemain1?.username === userTamu) {
      return { sukses: false, pesan: `Username "${userTamu}" sudah dipakai Pemain 1 di ruang ini.` };
    }

    const infoTamu = await ambilInfoPemain(userTamu, "Pemain 2");
    await update(ruangRef, {
      status: "main",
      pemain2: {
        username: infoTamu.username,
        nama: infoTamu.nama,
        avatar: infoTamu.avatar,
        skor: 0,
        selesai: false
      }
    });

    return {
      sukses: true,
      kode,
      gameId: ruang.gameId,
      tipeMode: ruang.tipeMode || "online-vs",
      jenjang: ruang.jenjang || "TK",
      level: ruang.level || "mudah",
      me: infoTamu.username,
      lawan: ruang.pemain1?.username || "Pemain 1"
    };
  } catch (err) {
    return { sukses: false, pesan: "Gagal bergabung ke ruang: " + err.message };
  }
}

function pantauRuang(kode, callback) {
  hentikanPantauan();
  if (!rtdb || !kode) return;
  refPantauanAktif = ref(rtdb, `ruang_mabar/${kode}`);
  onValue(refPantauanAktif, (snap) => {
    if (snap.exists()) callback(snap.val());
  });
}

function hentikanPantauan() {
  if (refPantauanAktif) {
    try { off(refPantauanAktif); } catch (e) {}
    refPantauanAktif = null;
  }
}

async function kirimSkorOnline(kodeRuang, slotPemain, skorBaru, selesai = false) {
  if (!rtdb || !kodeRuang || !slotPemain) return;
  try {
    await update(ref(rtdb, `ruang_mabar/${kodeRuang}/${slotPemain}`), {
      skor: skorBaru,
      selesai
    });
  } catch (e) {}
}

/**
 * Mencatat hasil akhir game untuk seluruh username peserta (Split-Screen VS/Co-op)
 * daftarPemain: [{ username: "AYAH", nama: "AYAH", benar: 6, salah: 4 }, ...]
 */
async function catatProgresMabar(gameId, daftarPemain = [], tipeTim = "vs") {
  window.__progresMabarTercatat = true;
  if (!window.SistemProfil?.catatHasilKeUsername) return;

  const totalBenarTim = daftarPemain.reduce((acc, p) => acc + (p.benar || 0), 0);
  const totalSalahTim = daftarPemain.reduce((acc, p) => acc + (p.salah || 0), 0);

  for (const p of daftarPemain) {
    const user = normalisasiUser(p.username);
    if (!user) continue;

    const benar = tipeTim === "coop" ? totalBenarTim : (p.benar || 0);
    const salah = tipeTim === "coop" ? totalSalahTim : (p.salah || 0);
    const bintang = benar;

    await window.SistemProfil.catatHasilKeUsername(user, gameId, benar, salah, bintang);
  }
}

const MesinMultiplayer = {
  normalisasiUser,
  ambilInfoPemain,
  validasiDaftarUsername,
  buatRuangOnline,
  gabungRuangOnline,
  pantauRuang,
  hentikanPantauan,
  kirimSkorOnline,
  catatProgresMabar
};

window.MesinMultiplayer = MesinMultiplayer;

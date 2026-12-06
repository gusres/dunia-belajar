/**
 * core/multiplayer.js — Mesin Mabar Online Real-Time (2 - 4 HP) & Peringkat
 */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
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
  if (firebaseConfig.databaseURL) rtdb = getDatabase(app);
} catch (e) {
  console.warn("RTDB Multiplayer tidak aktif:", e.message);
}

let refAktif = null;
let cbAktif = null;

function normalisasiUser(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 20);
}

function normalisasiDaftarPemain(data) {
  if (!data) return [];
  if (Array.isArray(data.pemain)) {
    return data.pemain.filter(Boolean);
  }
  if (data.pemain && typeof data.pemain === "object") {
    return Object.keys(data.pemain)
      .sort((a, b) => Number(a) - Number(b))
      .map(k => data.pemain[k])
      .filter(Boolean);
  }
  // Kompatibilitas struktur lama pemain1 / pemain2
  const hasil = [];
  if (data.pemain1) hasil.push({ slot: 0, ...data.pemain1 });
  if (data.pemain2) hasil.push({ slot: 1, ...data.pemain2 });
  return hasil;
}

async function cekUsernameTerdaftar(usernameRaw) {
  const kode = normalisasiUser(usernameRaw);
  if (!kode) return { valid: true, kosong: true, kode: "" };

  const semuaLokal = window.SistemProfil?.ambilSemuaLokal?.() || {};
  if (semuaLokal[kode]) return { valid: true, kode, profil: semuaLokal[kode] };

  if (window.SistemProfil?.ambilProfilByUsername) {
    const profil = await window.SistemProfil.ambilProfilByUsername(kode);
    if (profil) {
      if (semuaLokal && typeof semuaLokal === "object") {
        semuaLokal[kode] = profil;
      }
      return { valid: true, kode, profil };
    }
  }
  return { valid: false, kode };
}

async function lengkapiAvatarDaftarPemain(daftarPemain) {
  const semuaLokal = window.SistemProfil?.ambilSemuaLokal?.() || {};
  const hasil = [];

  for (let i = 0; i < daftarPemain.length; i++) {
    const pem = { ...daftarPemain[i] };
    const kode = normalisasiUser(pem.username || pem.nama);
    let profil = kode ? semuaLokal[kode] : null;

    if (!profil && kode && window.SistemProfil?.ambilProfilByUsername) {
      try {
        profil = await window.SistemProfil.ambilProfilByUsername(kode);
      } catch (_) {}
    }

    if (profil?.avatar) {
      pem.avatar = profil.avatar;
    } else if (!pem.avatar) {
      pem.avatar = ["🐰", "🦊", "🐼", "🐯"][i % 4];
    }

    if (profil?.nama && (!pem.nama || pem.nama === kode)) {
      pem.nama = profil.nama;
    }

    hasil.push(pem);
  }

  return hasil;
}

async function validasiDaftarUsername(daftarRaw) {
  const tidakDitemukan = [];
  const bersih = [];
  for (const item of daftarRaw) {
    const u = normalisasiUser(item);
    bersih.push(u);
    if (!u) continue;
    const cek = await cekUsernameTerdaftar(u);
    if (!cek.valid) tidakDitemukan.push(u);
  }
  return {
    valid: tidakDitemukan.length === 0,
    usernames: bersih,
    tidakDitemukan
  };
}

async function buatRuangOnline(gameId, tipeMode = "online-vs", hostUsernameRaw = "", jenjang = "PAUD_TK", level = "1", maksPemain = 4) {
  if (!rtdb) return { sukses: false, pesan: "Koneksi internet dibutuhkan untuk Mabar Online." };

  const profil = window.SistemProfil?.ambilProfilAktif?.();
  const hostUser = normalisasiUser(hostUsernameRaw) || profil?.kodePemain || "";
  const cekHost = hostUser ? await cekUsernameTerdaftar(hostUser) : null;
  const profilHost = cekHost?.profil || profil;

  const hostNama = profilHost?.nama || hostUser || "Pemain 1";
  const hostAvatar = profilHost?.avatar || "🐰";
  const kode = String(Math.floor(1000 + Math.random() * 9000));

  const dataRuang = {
    kode,
    gameId,
    tipeMode,
    jenjang,
    level: String(level || "1"),
    maksPemain: Math.min(4, Math.max(2, Number(maksPemain || 4))),
    status: "menunggu",
    pemain: [
      {
        slot: 0,
        username: hostUser,
        nama: hostNama,
        avatar: hostAvatar,
        skor: 0,
        selesai: false
      }
    ],
    dibuatPada: Date.now()
  };

  try {
    await set(ref(rtdb, `ruang_mabar/${kode}`), dataRuang);
    return { sukses: true, kode, hostUser, maksPemain: dataRuang.maksPemain };
  } catch (e) {
    return { sukses: false, pesan: e.message };
  }
}

async function mulaiPertandinganOnline(kode) {
  if (!rtdb || !kode) return false;
  try {
    await update(ref(rtdb, `ruang_mabar/${kode}`), {
      status: "main",
      mulaiPada: Date.now()
    });
    return true;
  } catch (e) {
    return false;
  }
}

async function gabungRuangOnline(kode, usernameTamuRaw = "") {
  if (!rtdb) return { sukses: false, pesan: "Koneksi internet dibutuhkan untuk Mabar Online." };

  const kodeBersih = String(kode || "").trim();
  const snap = await get(ref(rtdb, `ruang_mabar/${kodeBersih}`));
  if (!snap.exists()) return { sukses: false, pesan: "Kode ruang tidak ditemukan atau sudah berakhir." };

  const data = snap.val();
  const daftarPemain = await lengkapiAvatarDaftarPemain(normalisasiDaftarPemain(data));

  const profilAktif = window.SistemProfil?.ambilProfilAktif?.();
  const userTamu = normalisasiUser(usernameTamuRaw) || profilAktif?.kodePemain || "";

  let profilTamu = null;
  if (userTamu) {
    const cek = await cekUsernameTerdaftar(userTamu);
    if (!cek.valid) {
      return {
        sukses: false,
        pesan: `Username "${userTamu}" tidak ditemukan di Cloud. Buat profil dulu atau kosongkan username untuk main sebagai tamu.`
      };
    }
    profilTamu = cek.profil || null;
  } else if (profilAktif) {
    profilTamu = profilAktif;
  }

  // Jika pemain sudah pernah masuk ruang ini (misal refresh halaman), sinkronkan avatar & kembalikan slot-nya
  if (userTamu) {
    const idxAda = daftarPemain.findIndex(p => normalisasiUser(p.username) === userTamu);
    if (idxAda >= 0) {
      const pemainAda = daftarPemain[idxAda];
      const avatarTerbaru = profilTamu?.avatar || pemainAda.avatar || ["🐰", "🦊", "🐼", "🐯"][idxAda % 4];
      const namaTerbaru = profilTamu?.nama || pemainAda.nama || userTamu;

      if (avatarTerbaru !== pemainAda.avatar || namaTerbaru !== pemainAda.nama) {
        daftarPemain[idxAda] = { ...pemainAda, avatar: avatarTerbaru, nama: namaTerbaru };
        await update(ref(rtdb, `ruang_mabar/${kodeBersih}`), { pemain: daftarPemain });
      }

      return {
        sukses: true,
        kode: kodeBersih,
        gameId: data.gameId,
        tipeMode: data.tipeMode || "online-vs",
        jenjang: data.jenjang || "PAUD_TK",
        level: data.level || "1",
        slot: pemainAda.slot ?? idxAda,
        me: userTamu
      };
    }
  }

  if (data.status === "selesai") {
    return { sukses: false, pesan: "Pertandingan di ruang ini sudah selesai." };
  }

  const maks = Math.min(4, Math.max(2, Number(data.maksPemain || 4)));
  if (daftarPemain.length >= maks) {
    return { sukses: false, pesan: `Ruang sudah penuh (${maks}/${maks} pemain).` };
  }

  const slotBaru = daftarPemain.length;
  const avatarSlot = ["🐰", "🦊", "🐼", "🐯"][slotBaru % 4];
  const namaTamu = profilTamu?.nama || userTamu || `Pemain ${slotBaru + 1}`;

  daftarPemain.push({
    slot: slotBaru,
    username: userTamu,
    nama: namaTamu,
    avatar: profilTamu?.avatar || avatarSlot,
    skor: 0,
    selesai: false
  });

  await update(ref(rtdb, `ruang_mabar/${kodeBersih}`), {
    pemain: daftarPemain
  });

  return {
    sukses: true,
    kode: kodeBersih,
    gameId: data.gameId,
    tipeMode: data.tipeMode || "online-vs",
    jenjang: data.jenjang || "PAUD_TK",
    level: data.level || "1",
    slot: slotBaru,
    me: userTamu || namaTamu
  };
}

function pantauRuang(kode, callback) {
  if (!rtdb) return;
  hentikanPantauan();
  refAktif = ref(rtdb, `ruang_mabar/${kode}`);
  cbAktif = onValue(refAktif, async (snap) => {
    if (snap.exists()) {
      const val = snap.val();
      val.daftarPemain = await lengkapiAvatarDaftarPemain(normalisasiDaftarPemain(val));
      callback(val);
    }
  });
}

function hentikanPantauan() {
  if (refAktif && cbAktif) {
    off(refAktif, "value", cbAktif);
    refAktif = null;
    cbAktif = null;
  }
}

async function kirimSkorSlot(kode, slot, skor, selesai = false, menangkanRuang = false) {
  if (!rtdb || !kode) return;
  const s = Math.max(0, Number(slot || 0));
  const patch = {
    [`pemain/${s}/skor`]: Number(skor || 0),
    [`pemain/${s}/selesai`]: Boolean(selesai)
  };
  if (menangkanRuang) {
    patch.status = "selesai";
    patch.pemenangSlot = s;
  }
  try {
    await update(ref(rtdb, `ruang_mabar/${kode}`), patch);
  } catch (e) {}
}

async function kirimSkorOnline(kode, peranAtauSlot, skor, selesai = false) {
  let slot = 0;
  if (typeof peranAtauSlot === "number") {
    slot = Math.max(0, peranAtauSlot);
  } else if (peranAtauSlot === "pemain1") {
    slot = 0;
  } else if (peranAtauSlot === "pemain2") {
    slot = 1;
  } else {
    slot = Math.max(0, Number(peranAtauSlot || 0));
  }
  return kirimSkorSlot(kode, slot, skor, selesai, selesai);
}

function hitungBonusBintang(daftarSkor, tipeMode = "vs") {
  const jumlah = daftarSkor.length;
  if (jumlah === 0) return [];
  if (tipeMode === "coop" || tipeMode === "online-coop") {
    const totalTim = daftarSkor.reduce((a, b) => a + b, 0);
    const bonusTim = Math.max(2, Math.ceil(totalTim / jumlah));
    return daftarSkor.map(() => bonusTim);
  }

  const unikTerurut = Array.from(new Set(daftarSkor)).sort((a, b) => b - a);
  return daftarSkor.map((skor) => {
    const peringkat = unikTerurut.indexOf(skor);
    if (peringkat === 0) return 5;
    if (peringkat === 1) return 3;
    if (peringkat === 2) return 2;
    return 1;
  });
}

async function catatProgresMabar(gameId, daftarPemain, tipeMode = "vs") {
  if (!window.SistemProfil?.catatHasilKeUsername) return [];
  const daftarSkor = daftarPemain.map(p => Number(p.benar || p.skor || 0));
  const daftarBonus = hitungBonusBintang(daftarSkor, tipeMode);
  const ringkasan = [];

  for (let i = 0; i < daftarPemain.length; i++) {
    const p = daftarPemain[i];
    const benar = Number(p.benar || p.skor || 0);
    const salah = Number(p.salah || 0);
    const bonus = daftarBonus[i] || 1;
    const totalBintang = benar + bonus;

    ringkasan.push({
      nama: p.nama || p.username || `Pemain ${i + 1}`,
      username: p.username || "",
      benar,
      bonus,
      totalBintang
    });

    if (p.username) {
      await window.SistemProfil.catatHasilKeUsername(p.username, gameId, benar, salah, totalBintang);
    }
  }

  window.__progresMabarTercatat = true;
  return ringkasan;
}

window.MesinMultiplayer = {
  normalisasiUser,
  normalisasiDaftarPemain,
  lengkapiAvatarDaftarPemain,
  cekUsernameTerdaftar,
  validasiDaftarUsername,
  buatRuangOnline,
  mulaiPertandinganOnline,
  gabungRuangOnline,
  pantauRuang,
  hentikanPantauan,
  kirimSkorSlot,
  kirimSkorOnline,
  hitungBonusBintang,
  catatProgresMabar
};

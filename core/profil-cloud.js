/**
 * core/profil-cloud.js — Manajemen Profil Anak, Progres 100 Level & Sinkronisasi Cloud
 */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  get,
  set,
  remove
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDbBEUc6Ou8xm6s3WtPU20BolibaiItZyY",
  authDomain: "dunia-belajar-anak.firebaseapp.com",
  databaseURL: "https://dunia-belajar-anak-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "dunia-belajar-anak",
  storageBucket: "dunia-belajar-anak.firebasestorage.app",
  messagingSenderId: "281375558721",
  appId: "1:281375558721:web:15da09a868695d7a93cac0"
};

const STORAGE_AKTIF = "db_kode_profil_aktif_v1";
const STORAGE_SEMUA = "db_semua_profil_v1";
const KOLEKSI_CLOUD = "profil_anak";

let rtdb = null;
let firestore = null;
let errorInisialisasi = "";

try {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  if (firebaseConfig.databaseURL) {
    try { rtdb = getDatabase(app); } catch (e) { errorInisialisasi = e.message; }
  }
  try { firestore = getFirestore(app); } catch (e) {}
} catch (err) {
  errorInisialisasi = err.message;
}

function normalisasiKode(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_")
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 20);
}

function buatKodeOtomatis(nama, semuaLokal) {
  const awalan = normalisasiKode(nama).replace(/[^A-Z]/g, "").slice(0, 5) || "ANAK";
  let kandidat = "";
  do {
    const angka = Math.floor(100 + Math.random() * 900);
    kandidat = `${awalan}-${angka}`;
  } while (semuaLokal[kandidat]);
  return kandidat;
}

function ambilSemuaLokal() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_SEMUA) || "{}");
  } catch (e) {
    return {};
  }
}

function simpanSemuaLokal(semua) {
  localStorage.setItem(STORAGE_SEMUA, JSON.stringify(semua));
}

function ambilProfilAktif() {
  const kode = normalisasiKode(localStorage.getItem(STORAGE_AKTIF));
  if (!kode) return null;
  const semua = ambilSemuaLokal();
  return semua[kode] || null;
}

function ambilLevelGame(gameId, usernameRaw = "") {
  const semua = ambilSemuaLokal();
  const kode = usernameRaw ? normalisasiKode(usernameRaw) : normalisasiKode(localStorage.getItem(STORAGE_AKTIF));
  const profil = kode ? semua[kode] : null;
  const lvl = Number(profil?.progresGame?.[gameId]?.levelTertinggi || 1);
  return Math.min(100, Math.max(1, lvl));
}

async function bacaCloudDenganStatus(kode) {
  if (!rtdb && !firestore) {
    return { data: null, error: errorInisialisasi || "Firebase belum terhubung." };
  }

  let pesanError = "";
  let rtdbBerhasilCek = false;

  if (rtdb) {
    try {
      const snap = await get(ref(rtdb, `${KOLEKSI_CLOUD}/${kode}`));
      rtdbBerhasilCek = true;
      if (snap.exists()) return { data: snap.val(), error: "" };
    } catch (e) {
      pesanError = `RTDB: ${e.code || e.message}`;
    }
  }

  if (firestore) {
    try {
      const snap = await getDoc(doc(firestore, KOLEKSI_CLOUD, kode));
      if (snap.exists()) return { data: snap.data(), error: "" };
    } catch (e) {
      if (!rtdbBerhasilCek) {
        pesanError = pesanError ? `${pesanError} | Firestore: ${e.code || e.message}` : `Firestore: ${e.code || e.message}`;
      }
    }
  }

  return { data: null, error: pesanError };
}

async function simpanKeCloud(profil) {
  if (!profil?.kodePemain) return false;
  profil.diperbaruiPada = new Date().toISOString();
  let berhasil = false;

  if (rtdb) {
    try {
      await set(ref(rtdb, `${KOLEKSI_CLOUD}/${profil.kodePemain}`), profil);
      berhasil = true;
    } catch (e) {
      console.warn("Gagal simpan RTDB:", e.message);
    }
  }

  if (firestore && !berhasil) {
    try {
      await setDoc(doc(firestore, KOLEKSI_CLOUD, profil.kodePemain), profil, { merge: true });
      berhasil = true;
    } catch (e) {
      console.warn("Gagal simpan Firestore:", e.message);
    }
  }

  return berhasil;
}

async function hapusDariCloud(kode) {
  if (!kode) return;
  if (rtdb) {
    try { await remove(ref(rtdb, `${KOLEKSI_CLOUD}/${kode}`)); } catch (e) {}
  }
  if (firestore) {
    try { await deleteDoc(doc(firestore, KOLEKSI_CLOUD, kode)); } catch (e) {}
  }
}

async function ambilProfilByUsername(kodeRaw) {
  const kode = normalisasiKode(kodeRaw);
  if (!kode) return null;
  const semua = ambilSemuaLokal();
  const hasilCloud = await bacaCloudDenganStatus(kode);
  if (hasilCloud.data) {
    semua[kode] = hasilCloud.data;
    simpanSemuaLokal(semua);
    return hasilCloud.data;
  }
  return semua[kode] || null;
}

async function cekUsernameTersedia(kodeRaw) {
  const kode = normalisasiKode(kodeRaw);
  if (kode.length < 4) {
    return { tersedia: false, kode, pesan: "Username minimal 4 karakter (huruf, angka, - atau _)." };
  }
  const semuaLokal = ambilSemuaLokal();
  if (semuaLokal[kode]) {
    return { tersedia: false, kode, pesan: `Username "${kode}" sudah ada di perangkat ini.` };
  }
  const cekCloud = await bacaCloudDenganStatus(kode);
  if (cekCloud.data) {
    return {
      tersedia: false,
      kode,
      pesan: `Username "${kode}" sudah dipakai pemain lain! Pilih username lain atau gunakan tombol Panggil.`
    };
  }
  return { tersedia: true, kode };
}

async function buatProfilBaru(nama, jenjang = "PAUD_TK", usernameKustom = "") {
  const semua = ambilSemuaLokal();
  let kodePemain = "";

  const kustomBersih = normalisasiKode(usernameKustom);
  if (kustomBersih) {
    const cek = await cekUsernameTersedia(kustomBersih);
    if (!cek.tersedia) return { sukses: false, pesan: cek.pesan };
    kodePemain = cek.kode;
  } else {
    kodePemain = buatKodeOtomatis(nama, semua);
  }

  const profil = {
    kodePemain,
    nama: String(nama || "Anak Hebat").trim(),
    jenjang,
    avatar: "🚀",
    temaAktif: "angkasa",
    bintang: 0,
    koleksiAvatar: ["🚀"],
    koleksiStiker: [],
    pinOrangTua: "1234",
    progresGame: {},
    dibuatPada: new Date().toISOString(),
    diperbaruiPada: new Date().toISOString()
  };

  semua[kodePemain] = profil;
  simpanSemuaLokal(semua);
  localStorage.setItem(STORAGE_AKTIF, kodePemain);
  await simpanKeCloud(profil);

  return { sukses: true, kode: kodePemain, profil };
}

async function ubahUsername(usernameBaruRaw) {
  const profilLama = ambilProfilAktif();
  if (!profilLama) return { sukses: false, pesan: "Tidak ada profil aktif." };

  const kodeBaru = normalisasiKode(usernameBaruRaw);
  if (kodeBaru === profilLama.kodePemain) {
    await simpanKeCloud(profilLama);
    return { sukses: true, kode: kodeBaru, profil: profilLama };
  }

  const cek = await cekUsernameTersedia(kodeBaru);
  if (!cek.tersedia) return { sukses: false, pesan: cek.pesan };

  const kodeLama = profilLama.kodePemain;
  const profilBaru = {
    ...profilLama,
    kodePemain: kodeBaru,
    diperbaruiPada: new Date().toISOString()
  };

  const semua = ambilSemuaLokal();
  semua[kodeBaru] = profilBaru;
  delete semua[kodeLama];
  simpanSemuaLokal(semua);
  localStorage.setItem(STORAGE_AKTIF, kodeBaru);

  await simpanKeCloud(profilBaru);
  await hapusDariCloud(kodeLama);

  return { sukses: true, kode: kodeBaru, profil: profilBaru };
}

async function muatDariCloud(kodeRaw) {
  const kode = normalisasiKode(kodeRaw);
  if (!kode) return { sukses: false, pesan: "Masukkan username atau kode pemain!" };

  const semua = ambilSemuaLokal();
  const hasil = await bacaCloudDenganStatus(kode);

  if (hasil.data) {
    semua[kode] = hasil.data;
    simpanSemuaLokal(semua);
    localStorage.setItem(STORAGE_AKTIF, kode);
    return { sukses: true, profil: hasil.data };
  }

  if (semua[kode]) {
    localStorage.setItem(STORAGE_AKTIF, kode);
    return { sukses: true, profil: semua[kode] };
  }

  if (hasil.error) {
    return {
      sukses: false,
      pesan: `Gagal terhubung ke Cloud (${hasil.error}).`
    };
  }

  return {
    sukses: false,
    pesan: `Username "${kode}" belum ada di Cloud. Muat ulang HP pertama dan ganti tema/main 1x untuk mengunggah profil ke Cloud.`
  };
}

async function catatHasilKeUsername(usernameRaw, gameId, benar = 0, salah = 0, bintangTambahan = 0, levelBerikutnya = null) {
  const kode = normalisasiKode(usernameRaw);
  if (!kode) return false;

  const profil = await ambilProfilByUsername(kode);
  if (!profil) return false;

  profil.bintang = (profil.bintang || 0) + bintangTambahan;
  profil.progresGame = profil.progresGame || {};
  const lama = profil.progresGame[gameId] || { bintang: 0, totalBenar: 0, totalSalah: 0, levelTertinggi: 1 };

  const levelLama = Math.min(100, Math.max(1, Number(lama.levelTertinggi || 1)));
  const levelBaru = levelBerikutnya !== null
    ? Math.min(100, Math.max(levelLama, Number(levelBerikutnya)))
    : levelLama;

  profil.progresGame[gameId] = {
    bintang: (lama.bintang || 0) + bintangTambahan,
    totalBenar: (lama.totalBenar || 0) + benar,
    totalSalah: (lama.totalSalah || 0) + salah,
    levelTertinggi: levelBaru
  };

  const semua = ambilSemuaLokal();
  semua[kode] = profil;
  simpanSemuaLokal(semua);
  await simpanKeCloud(profil);
  return true;
}

async function catatHasilGame(gameId, benar = 0, salah = 0, bintangTambahan = 0, levelBerikutnya = null) {
  if (window.__progresMabarTercatat) return;

  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode") || "solo";
  const meUser = normalisasiKode(params.get("me"));
  const splitUsers = (params.get("users") || "")
    .split(",")
    .map(normalisasiKode)
    .filter(Boolean);

  if (mode.startsWith("online") && meUser) {
    const tersimpan = await catatHasilKeUsername(meUser, gameId, benar, salah, bintangTambahan, levelBerikutnya);
    if (tersimpan) return;
  }

  if (mode === "split" && splitUsers.length > 0) {
    for (const u of splitUsers) {
      await catatHasilKeUsername(u, gameId, benar, salah, bintangTambahan, levelBerikutnya);
    }
    return;
  }

  const profil = ambilProfilAktif();
  if (!profil) return;
  await catatHasilKeUsername(profil.kodePemain, gameId, benar, salah, bintangTambahan, levelBerikutnya);
}

async function ubahTema(idTema) {
  const profil = ambilProfilAktif();
  if (!profil) return;
  profil.temaAktif = idTema;
  const semua = ambilSemuaLokal();
  semua[profil.kodePemain] = profil;
  simpanSemuaLokal(semua);
  await simpanKeCloud(profil);
}

async function tukarHadiah(tipe, id, harga) {
  const profil = ambilProfilAktif();
  if (!profil || (profil.bintang || 0) < harga) return false;

  profil.bintang -= harga;
  if (tipe === "avatar") {
    profil.koleksiAvatar = Array.from(new Set([...(profil.koleksiAvatar || []), id]));
    profil.avatar = id;
  } else {
    profil.koleksiStiker = Array.from(new Set([...(profil.koleksiStiker || []), id]));
  }

  const semua = ambilSemuaLokal();
  semua[profil.kodePemain] = profil;
  simpanSemuaLokal(semua);
  await simpanKeCloud(profil);
  return true;
}

const SistemProfil = {
  normalisasiKode,
  ambilSemuaLokal,
  simpanSemuaLokal,
  ambilProfilAktif,
  ambilProfilByUsername,
  ambilLevelGame,
  cekUsernameTersedia,
  buatProfilBaru,
  ubahUsername,
  muatDariCloud,
  simpanKeCloud,
  catatHasilKeUsername,
  catatHasilGame,
  ubahTema,
  tukarHadiah
};

window.SistemProfil = SistemProfil;
window.dispatchEvent(new Event("profil-siap"));

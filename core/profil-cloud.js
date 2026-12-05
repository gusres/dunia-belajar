// =========================================================
// MESIN PROFIL ONLINE & OFFLINE-FIRST (FIREBASE FIRESTORE)
// =========================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// GANTI BAGIAN INI DENGAN MILIKMU DARI FIREBASE:
const firebaseConfig = {
  apiKey: "AIzaSyDbBEUc6Ou8xm6s3WtPU20BolibaiItZyY",
  authDomain: "dunia-belajar-anak.firebaseapp.com",
  databaseURL: "https://dunia-belajar-anak-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "dunia-belajar-anak",
  storageBucket: "dunia-belajar-anak.firebasestorage.app",
  messagingSenderId: "281375558721",
  appId: "1:281375558721:web:15da09a868695d7a93cac0"
};

let db = null;
const firebaseSudahDiisi = !firebaseConfig.apiKey.includes("TEMPEL_");

if (firebaseSudahDiisi) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (err) {
    console.warn("Mode offline lokal aktif:", err);
  }
}

const KUNCI_LOKAL_SEMUA = "db_semua_profil_v1";
const KUNCI_LOKAL_AKTIF = "db_kode_profil_aktif_v1";
const KUNCI_PENDING_SYNC = "db_pending_sync_v1";

const SistemProfil = {
  buatKodePemain(nama) {
    const bersih = (nama || "ANAK").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5) || "ANAK";
    const angkaAcak = Math.floor(100 + Math.random() * 900);
    return `${bersih}-${angkaAcak}`;
  },

  ambilSemuaLokal() {
    try {
      return JSON.parse(localStorage.getItem(KUNCI_LOKAL_SEMUA)) || {};
    } catch {
      return {};
    }
  },

  simpanSemuaLokal(objekProfil) {
    localStorage.setItem(KUNCI_LOKAL_SEMUA, JSON.stringify(objekProfil));
  },

  ambilProfilAktif() {
    const kode = localStorage.getItem(KUNCI_LOKAL_AKTIF);
    if (!kode) return null;
    const semua = this.ambilSemuaLokal();
    return semua[kode] || null;
  },

  pilihProfilAktif(kodePemain) {
    const semua = this.ambilSemuaLokal();
    if (semua[kodePemain]) {
      localStorage.setItem(KUNCI_LOKAL_AKTIF, kodePemain);
      return semua[kodePemain];
    }
    return null;
  },

  async buatProfilBaru(nama, jenjang = "TK", avatar = "🚀") {
    const kodePemain = this.buatKodePemain(nama);
    const profilBaru = {
      kodePemain,
      nama: nama.trim(),
      jenjang,
      avatar,
      bintang: 0,
      temaAktif: "kartun-2d",
      koleksiAvatar: ["🚀", "🐱", "🦁", "🦄"],
      koleksiStiker: [],
      progresGame: {},
      riwayatMain: [],
      pinOrangTua: "1234",
      batasWaktuMenit: 30,
      diperbaruiPada: Date.now()
    };

    const semua = this.ambilSemuaLokal();
    semua[kodePemain] = profilBaru;
    this.simpanSemuaLokal(semua);
    localStorage.setItem(KUNCI_LOKAL_AKTIF, kodePemain);

    await this.kirimKeCloud(profilBaru);
    return profilBaru;
  },

  async muatDariCloud(kodeInput) {
    const kode = kodeInput.trim().toUpperCase();
    if (!db) return { sukses: false, pesan: "Koneksi cloud belum aktif." };

    try {
      const snap = await getDoc(doc(db, "profil_anak", kode));
      if (!snap.exists()) {
        return { sukses: false, pesan: "Kode pemain tidak ditemukan." };
      }
      const dataCloud = snap.data();
      const semua = this.ambilSemuaLokal();
      semua[kode] = dataCloud;
      this.simpanSemuaLokal(semua);
      localStorage.setItem(KUNCI_LOKAL_AKTIF, kode);
      return { sukses: true, profil: dataCloud };
    } catch (err) {
      return { sukses: false, pesan: "Gagal terhubung ke internet." };
    }
  },

  async simpanProgresGame(gameId, tingkat, stageBaru, tambahBintang, benar = 0, salah = 0) {
    const profil = this.ambilProfilAktif();
    if (!profil) return null;

    if (!profil.progresGame[gameId]) {
      profil.progresGame[gameId] = {
        mudah: 1, sedang: 1, sulit: 1,
        bintang: 0, totalBenar: 0, totalSalah: 0
      };
    }

    const pg = profil.progresGame[gameId];
    if (stageBaru > (pg[tingkat] || 1)) pg[tingkat] = stageBaru;
    pg.bintang += tambahBintang;
    pg.totalBenar += benar;
    pg.totalSalah += salah;

    profil.bintang += tambahBintang;
    profil.riwayatMain = [gameId, ...profil.riwayatMain.filter(id => id !== gameId)].slice(0, 5);
    profil.diperbaruiPada = Date.now();

    const semua = this.ambilSemuaLokal();
    semua[profil.kodePemain] = profil;
    this.simpanSemuaLokal(semua);

    await this.kirimKeCloud(profil);
    return profil;
  },

  async ubahTema(namaTema) {
    const profil = this.ambilProfilAktif();
    if (!profil) return;
    profil.temaAktif = namaTema;
    profil.diperbaruiPada = Date.now();

    const semua = this.ambilSemuaLokal();
    semua[profil.kodePemain] = profil;
    this.simpanSemuaLokal(semua);
    await this.kirimKeCloud(profil);
  },

  async tukarHadiah(tipe, itemId, hargaBintang) {
    const profil = this.ambilProfilAktif();
    if (!profil || profil.bintang < hargaBintang) return false;

    profil.bintang -= hargaBintang;
    if (tipe === "avatar" && !profil.koleksiAvatar.includes(itemId)) {
      profil.koleksiAvatar.push(itemId);
      profil.avatar = itemId;
    } else if (tipe === "stiker" && !profil.koleksiStiker.includes(itemId)) {
      profil.koleksiStiker.push(itemId);
    }
    profil.diperbaruiPada = Date.now();

    const semua = this.ambilSemuaLokal();
    semua[profil.kodePemain] = profil;
    this.simpanSemuaLokal(semua);
    await this.kirimKeCloud(profil);
    return true;
  },

  async kirimKeCloud(profil) {
    if (!db || !navigator.onLine) {
      localStorage.setItem(KUNCI_PENDING_SYNC, profil.kodePemain);
      return;
    }
    try {
      await setDoc(doc(db, "profil_anak", profil.kodePemain), profil, { merge: true });
      localStorage.removeItem(KUNCI_PENDING_SYNC);
    } catch {
      localStorage.setItem(KUNCI_PENDING_SYNC, profil.kodePemain);
    }
  }
};

window.addEventListener("online", () => {
  const kodePending = localStorage.getItem(KUNCI_PENDING_SYNC);
  const semua = SistemProfil.ambilSemuaLokal();
  if (kodePending && semua[kodePending]) {
    SistemProfil.kirimKeCloud(semua[kodePending]);
  }
});

window.SistemProfil = SistemProfil;
window.firebaseConfigGame = firebaseConfig;
window.dispatchEvent(new Event("profil-siap"));

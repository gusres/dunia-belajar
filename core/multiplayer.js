// =========================================================
// MESIN MULTIPLAYER (SOLO, SPLIT-SCREEN 2-4P, ONLINE & BOT)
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
  peran: "host",
  listenerRef: null,
  timerBot: null,

  // Membaca pengaturan mode & jumlah pemain dari URL game
  ambilInfoMode() {
    const p = new URLSearchParams(window.location.search);
    const mode = p.get("mode") || "solo";
    const jumlahPemain = mode === "split"
      ? Math.max(2, Math.min(4, parseInt(p.get("pemain") || "2", 10)))
      : 1;
    const tipeTim = p.get("tim") || "vs"; // vs atau coop
    const ruang = p.get("ruang") || "";
    return { mode, jumlahPemain, tipeTim, ruang };
  },

  // Membangun kotak arena 1 sampai 4 pemain secara otomatis
  buatArenaSplit(idWadah, jumlahPemain, namaPemain1 = "Pemain 1") {
    const wadah = document.getElementById(idWadah);
    if (!wadah) return;

    if (jumlahPemain > 1) {
      document.body.classList.add("mode-split-aktif");
    }

    wadah.className = `arena-split pemain-${jumlahPemain}`;
    let html = "";
    for (let i = 1; i <= jumlahPemain; i++) {
      const labelNama = (i === 1) ? namaPemain1 : `Pemain ${i}`;
      html += `
        <div class="zona-pemain" data-p="${i}" id="zona-p-${i}">
          <div class="header-zona">
            <span class="badge-p${i}">P${i} • ${labelNama}</span>
            <span>Skor: <strong id="skor-p-${i}">0</strong></span>
          </div>
          <div id="isi-zona-${i}" style="flex:1; display:flex; flex-direction:column; justify-content:space-between; gap:6px; padding-top:4px;"></div>
        </div>
      `;
    }
    wadah.innerHTML = html;
  },

  // Menyusun papan peringkat Juara 1 - 4 atau skor kerja sama tim
  buatRingkasanPodium(daftarPemain, tipeTim = "vs") {
    if (tipeTim === "coop") {
      const totalSkor = daftarPemain.reduce((a, b) => a + b.skor, 0);
      return `
        <div style="font-size:1.1rem; font-weight:900; color:var(--aksen-utama); margin-bottom:6px;">
          🤝 Kerja Sama Tim Berhasil!
        </div>
        <div>Total Skor Tim: <strong>${totalSkor} Poin</strong></div>
      `;
    }

    const urut = [...daftarPemain].sort((a, b) => b.skor - a.skor);
    const medali = ["🥇 Juara 1", "🥈 Juara 2", "🥉 Juara 3", "🏅 Juara 4"];
    return urut.map((p, idx) => `
      <div style="display:flex; justify-content:space-between; padding:6px 10px; background:var(--bg-arena); border-radius:8px; margin-bottom:4px; font-weight:800;">
        <span>${medali[idx]}: ${p.nama}</span>
        <span>${p.skor} Poin</span>
      </div>
    `).join("");
  },

  aturanJenjang(jenjang) {
    const peta = {
      TK: { batasAngka: 10, waktuBonusDetik: 6, label: "TK / PAUD" },
      SD12: { batasAngka: 20, waktuBonusDetik: 4, label: "SD Kelas 1–2" },
      SD34: { batasAngka: 100, waktuBonusDetik: 2, label: "SD Kelas 3–4" },
      SD56: { batasAngka: 500, waktuBonusDetik: 0, label: "SD Kelas 5–6" }
    };
    return peta[jenjang] || peta.TK;
  },

  async buatRuangOnline(gameId, tipeMode = "online-vs") {
    const db = siapkanRTDB();
    if (!db) return { sukses: false, pesan: "Koneksi internet / Realtime Database belum siap." };

    const profil = window.SistemProfil ? window.SistemProfil.ambilProfilAktif() : null;
    const kode = String(Math.floor(1000 + Math.random() * 9000));

    const dataRuang = {
      kode,
      gameId,
      tipeMode,
      status: "menunggu",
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

  jalankanBotLawan(kecepatanDetik = 6, onBotMenjawab) {
    this.hentikanBot();
    let skorBot = 0;
    this.timerBot = setInterval(() => {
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

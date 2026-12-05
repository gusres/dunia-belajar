// =========================================================
// MESIN AUDIO AI OFFLINE, PENYAMBUNG ANGKA, & AUDIO GATE
// =========================================================

const AudioAI = {
  ctx: null,
  cacheBuffer: {},
  sedangBicara: false,

  // Otomatis menyesuaikan jalur folder audio baik dari index.html maupun games/
  ambilPathAudio(namaFile) {
    const bersih = namaFile.endsWith(".wav") ? namaFile : namaFile + ".wav";
    const diDalamSubfolder = window.location.pathname.includes("/games/") || window.location.pathname.includes("/admin/");
    return (diDalamSubfolder ? "../audio/" : "audio/") + bersih;
  },

  siapkanKonteks() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  },

  // Memuat dan menyimpan buffer audio ke memori agar instan saat diputar ulang
  async muatBuffer(namaFile) {
    if (this.cacheBuffer[namaFile]) return this.cacheBuffer[namaFile];
    try {
      this.siapkanKonteks();
      const resp = await fetch(this.ambilPathAudio(namaFile));
      if (!resp.ok) return null;
      const arrayBuf = await resp.arrayBuffer();
      const audioBuf = await this.ctx.decodeAudioData(arrayBuf);
      this.cacheBuffer[namaFile] = audioBuf;
      return audioBuf;
    } catch {
      return null;
    }
  },

  // Putar 1 file suara AI (aman jika file belum tersedia di folder audio/)
  async putar(namaFile) {
    const buf = await this.muatBuffer(namaFile);
    if (!buf || !this.ctx) return false;

    return new Promise((resolve) => {
      try {
        const sumber = this.ctx.createBufferSource();
        sumber.buffer = buf;
        sumber.connect(this.ctx.destination);
        sumber.onended = () => resolve(true);
        sumber.start(0);
      } catch {
        resolve(false);
      }
    });
  },

  // Menyambung beberapa klip suara tanpa jeda (untuk angka & kalimat rakitan)
  async putarBeruntun(daftarNamaFile) {
    this.siapkanKonteks();
    const buffers = [];
    for (const nama of daftarNamaFile) {
      const b = await this.muatBuffer(nama);
      if (b) buffers.push(b);
    }
    if (!buffers.length || !this.ctx) return false;

    return new Promise((resolve) => {
      let waktuMulai = this.ctx.currentTime + 0.03;
      buffers.forEach((buf, idx) => {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(waktuMulai);
        // Potong sedikit ujung hening 0.04 detik agar sambungan kata terdengar natural
        waktuMulai += Math.max(0.15, buf.duration - 0.04);
        if (idx === buffers.length - 1) {
          src.onended = () => resolve(true);
        }
      });
    });
  },

  // Mengubah angka 0 - 999 menjadi susunan klip suara bahasa Indonesia
  angkaKeKlip(n) {
    const num = Math.max(0, Math.min(999, Math.floor(Number(n) || 0)));
    if (num <= 11) return ["angka_" + num];
    if (num < 20) return ["angka_" + (num - 10), "belas"];
    if (num < 100) {
      const puluhan = Math.floor(num / 10);
      const satuan = num % 10;
      return satuan === 0
        ? ["angka_" + puluhan, "puluh"]
        : ["angka_" + puluhan, "puluh", "angka_" + satuan];
    }
    const ratusan = Math.floor(num / 100);
    const sisa = num % 100;
    const klipRatus = ratusan === 1 ? ["seratus"] : ["angka_" + ratusan, "ratus"];
    return sisa === 0 ? klipRatus : [...klipRatus, ...this.angkaKeKlip(sisa)];
  },

  // Membacakan soal berhitung acak secara offline (contoh: 14 + 8)
  async ucapkanSoalMatematika(angka1, operator, angka2) {
    const mapOp = { "+": "op_tambah", "-": "op_kurang", "x": "op_kali", "*": "op_kali", ":": "op_bagi", "/": "op_bagi" };
    const susunan = [
      "tanya_berapa",
      ...this.angkaKeKlip(angka1),
      mapOp[operator] || "op_tambah",
      ...this.angkaKeKlip(angka2),
      "op_samadengan"
    ];
    return await this.putarBeruntun(susunan);
  },

  // AUDIO GATE: Mengunci tombol jawaban + Efek Karaoke kata demi kata saat instruksi diputar
  async audioGate(namaFile, teksInstruksi, idKontainerTombol) {
    const wadahTombol = idKontainerTombol ? document.getElementById(idKontainerTombol) : null;
    if (wadahTombol) wadahTombol.classList.add("terkunci-sentuh");

    // Buat atau ambil papan teks karaoke di layar
    let papan = document.getElementById("papan-audio-gate");
    if (!papan) {
      papan = document.createElement("div");
      papan.id = "papan-audio-gate";
      papan.className = "kartu-tema";
      papan.style.cssText = "margin: 0 auto 12px; max-width: 680px; text-align: center; font-size: 1.05rem; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 10px;";
      document.body.insertBefore(papan, document.body.firstChild);
    }

    const kataKata = (teksInstruksi || "").split(" ").filter(Boolean);
    papan.innerHTML = `<span style="font-size:1.3rem;">🔊</span><div id="teks-karaoke">${kataKata.map((k, i) => `<span id="kata-gk-${i}" style="transition:color 0.15s;">${k}</span>`).join(" ")}</div>`;

    const buf = namaFile ? await this.muatBuffer(namaFile) : null;
    const estimasiMs = buf ? Math.round(buf.duration * 1000) : Math.max(1600, kataKata.length * 260);
    const jedaPerKata = Math.max(140, Math.floor(estimasiMs / Math.max(1, kataKata.length)));

    // Jalankan sorotan karaoke kata demi kata
    let idx = 0;
    const timerKaraoke = setInterval(() => {
      const elKata = document.getElementById("kata-gk-" + idx);
      if (elKata) {
        elKata.style.color = "var(--aksen-utama)";
        elKata.style.textDecoration = "underline";
      }
      idx++;
      if (idx >= kataKata.length) clearInterval(timerKaraoke);
    }, jedaPerKata);

    if (buf) {
      await this.putar(namaFile);
    } else {
      await new Promise(r => setTimeout(r, estimasiMs));
    }

    clearInterval(timerKaraoke);
    kataKata.forEach((_, i) => {
      const elKata = document.getElementById("kata-gk-" + i);
      if (elKata) {
        elKata.style.color = "inherit";
        elKata.style.textDecoration = "none";
      }
    });

    if (wadahTombol) wadahTombol.classList.remove("terkunci-sentuh");
  },

  pujianAcak() {
    const daftar = ["benar_1", "benar_2", "benar_3"];
    return this.putar(daftar[Math.floor(Math.random() * daftar.length)]);
  },

  koreksiAcak() {
    const daftar = ["salah_1", "salah_2"];
    return this.putar(daftar[Math.floor(Math.random() * daftar.length)]);
  },

  // Brankas IndexedDB untuk audio soal kustom buatan orang tua
  bukaBrankasIDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("DuniaBelajarAudioDB", 1);
      req.onupgradeneeded = (e) => {
        e.target.result.createObjectStore("audio_kustom");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async simpanAudioKustom(idSoal, blobAudio) {
    const db = await this.bukaBrankasIDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("audio_kustom", "readwrite");
      tx.objectStore("audio_kustom").put(blobAudio, idSoal);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  async putarAudioKustom(idSoal) {
    try {
      const db = await this.bukaBrankasIDB();
      const blob = await new Promise((resolve) => {
        const tx = db.transaction("audio_kustom", "readonly");
        const req = tx.objectStore("audio_kustom").get(idSoal);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
      if (!blob) return false;
      const url = URL.createObjectURL(blob);
      return new Promise((resolve) => {
        const a = new Audio(url);
        a.onended = () => { URL.revokeObjectURL(url); resolve(true); };
        a.onerror = () => resolve(false);
        a.play().catch(() => resolve(false));
      });
    } catch {
      return false;
    }
  }
};

window.AudioAI = AudioAI;
// AKHIR FILE audio-ai.js

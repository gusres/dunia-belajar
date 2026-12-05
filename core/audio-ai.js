// =========================================================
// MESIN AUDIO OFFLINE - MENDUKUNG .WAV & .MP3 + AUDIO GATE
// =========================================================
window.AudioAI = {
  _audioAktif: null,
  _terbuka: false,

  ambilPrefixJalur() {
    return window.location.pathname.includes("/games/") ? "../audio/" : "./audio/";
  },

  async putar(namaFile) {
    if (!namaFile) return;
    try {
      if (this._audioAktif) {
        this._audioAktif.pause();
        this._audioAktif.currentTime = 0;
      }
      const prefix = this.ambilPrefixJalur();
      const audio = new Audio(`${prefix}${namaFile}.wav`);
      this._audioAktif = audio;

      await audio.play().catch(async () => {
        // Cadangan otomatis jika file berformat .mp3
        const cadangan = new Audio(`${prefix}${namaFile}.mp3`);
        this._audioAktif = cadangan;
        await cadangan.play().catch(() => {});
      });
    } catch (e) {}
  },

  pujianAcak() {
    const daftar = ["pujian_1", "pujian_2", "pujian_3"];
    const pilih = daftar[Math.floor(Math.random() * daftar.length)];
    return this.putar(pilih);
  },

  koreksiAcak() {
    const daftar = ["koreksi_1", "koreksi_2"];
    const pilih = daftar[Math.floor(Math.random() * daftar.length)];
    return this.putar(pilih);
  },

  audioGate(idInstruksi, teksTampil, idWadahKunci) {
    return new Promise((resolve) => {
      const wadah = document.getElementById(idWadahKunci);
      if (wadah) wadah.classList.add("terkunci-sentuh");

      let papan = document.getElementById("papan-audio-gate");
      if (!papan) {
        papan = document.createElement("div");
        papan.id = "papan-audio-gate";
        papan.className = "kartu-tema";
        papan.style.cssText = "display:flex; align-items:center; justify-content:space-between; gap:10px; background:#FFF8E1; border-color:#FFB74D;";
        document.body.insertBefore(papan, document.body.firstChild);
      }

      papan.innerHTML = `
        <span style="font-weight:900; color:#3E2723;">🔊 ${teksTampil}</span>
        <button type="button" class="tombol-anak" style="min-height:38px; padding:6px 14px; font-size:0.9rem; flex-shrink:0;" id="btn-mulai-suara">▶️ Mulai</button>
      `;

      const bukaKunci = () => {
        if (this._terbuka) return;
        this._terbuka = true;
        if (wadah) wadah.classList.remove("terkunci-sentuh");
        papan.innerHTML = `<span style="font-weight:800; color:#5D4037;">💡 ${teksTampil}</span>`;
        this.putar(idInstruksi);
        resolve();
      };

      document.getElementById("btn-mulai-suara").addEventListener("pointerdown", (e) => {
        e.preventDefault();
        bukaKunci();
      }, { once: true });

      papan.addEventListener("pointerdown", () => bukaKunci(), { once: true });
    });
  }
};

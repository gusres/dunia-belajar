/**
 * core/katalog-game.js — Katalog Kurikulum Dunia Belajar (4 Kelompok Jenjang)
 */
window.DAFTAR_JENJANG = {
  PAUD_TK: { id: "PAUD_TK", fase: "FONDASI", namaFase: "Fase Fondasi", nama: "PAUD & TK",    rentangUsia: "3–6 Tahun",   ikon: "🧸", warna: "#FF7043" },
  SD1_2:   { id: "SD1_2",   fase: "FASE_A",  namaFase: "Fase A",       nama: "SD Kelas 1-2", rentangUsia: "6–8 Tahun",   ikon: "🎒", warna: "#26A69A" },
  SD3_4:   { id: "SD3_4",   fase: "FASE_B",  namaFase: "Fase B",       nama: "SD Kelas 3-4", rentangUsia: "8–10 Tahun",  ikon: "📘", warna: "#5C6BC0" },
  SD5_6:   { id: "SD5_6",   fase: "FASE_C",  namaFase: "Fase C",       nama: "SD Kelas 5-6", rentangUsia: "10–12 Tahun", ikon: "🎓", warna: "#EC407A" }
};

window.DAFTAR_TEMA = [
  { id: "angkasa", nama: "Luar Angkasa", ikon: "🚀" },
  { id: "hutan",   nama: "Hutan Rimba",  ikon: "🌳" },
  { id: "laut",    nama: "Bawah Laut",   ikon: "🐳" },
  { id: "permen",  nama: "Dunia Permen", ikon: "🍭" },
  { id: "dino",    nama: "Taman Dino",   ikon: "🦕" },
  { id: "robot",   nama: "Kota Robot",   ikon: "🤖" },
  { id: "sawah",   nama: "Desa Asri",   ikon: "🌾" },
  { id: "pelangi", nama: "Awan Pelangi", ikon: "🌈" }
];

window.DAFTAR_PELAJARAN = [
  {
    id: "fondasi-literasi",
    nama: "Pra-Literasi & Suku Kata",
    ikon: "🔤",
    warna: "#FF7043",
    fase: ["FONDASI"],
    deskripsi: "Bunyi huruf, suku kata dasar, dan kosakata bergambar."
  }
];

window.DAFTAR_TEMA_MATERI = [
  {
    id: "t-paud-sukukata",
    pelajaranId: "fondasi-literasi",
    fase: ["FONDASI"],
    judul: "Membaca Suku Kata Dasar",
    ikon: "🗣️",
    deskripsi: "Merangkai konsonan b–d dan vokal a, i, u, e, o menjadi bunyi."
  }
];

window.DAFTAR_GAME = [
  {
    id: "paud-lari-sukukata",
    temaId: "t-paud-sukukata",
    fase: ["FONDASI"],
    genre: "Aksi",
    ikon: "🏃",
    judul: "Lari Tangkap Suku Kata",
    deskripsi: "Belajar bunyi ba-bi-bu-be-bo s.d. da-di-du-de-do lalu lompat tangkap balon suku kata!",
    file: "games/paud-lari-sukukata.html",
    status: "siap"
  }
];

window.HelperKatalog = {
  _jenjangAktif: "PAUD_TK",

  normalisasiJenjang(raw) {
    const k = String(raw || "PAUD_TK").toUpperCase();
    if (window.DAFTAR_JENJANG[k]) return k;
    if (k === "PAUD" || k === "TK") return "PAUD_TK";
    if (k === "SD1" || k === "SD2") return "SD1_2";
    if (k === "SD3" || k === "SD4") return "SD3_4";
    if (k === "SD5" || k === "SD6") return "SD5_6";
    return "PAUD_TK";
  },

  ambilFaseDariJenjang(idJenjang) {
    const j = window.DAFTAR_JENJANG[this.normalisasiJenjang(idJenjang)];
    return j ? j.fase : "FONDASI";
  },

  ambilPelajaranByJenjang(idJenjang) {
    this._jenjangAktif = this.normalisasiJenjang(idJenjang);
    const fase = this.ambilFaseDariJenjang(this._jenjangAktif);
    return window.DAFTAR_PELAJARAN.filter(p => (p.fase || []).includes(fase));
  },

  ambilTemaByPelajaran(idPel, idJenjang = null) {
    const j = idJenjang ? this.normalisasiJenjang(idJenjang) : this._jenjangAktif;
    const fase = this.ambilFaseDariJenjang(j);
    return window.DAFTAR_TEMA_MATERI.filter(
      t => t.pelajaranId === idPel && (t.fase || []).includes(fase)
    );
  },

  ambilGameByTema(idTema, idJenjang = null) {
    const j = idJenjang ? this.normalisasiJenjang(idJenjang) : this._jenjangAktif;
    const fase = this.ambilFaseDariJenjang(j);
    return window.DAFTAR_GAME.filter(
      g => g.temaId === idTema && (g.fase || []).includes(fase)
    );
  },

  cariGame(idGame) {
    return window.DAFTAR_GAME.find(g => g.id === idGame) || null;
  }
};

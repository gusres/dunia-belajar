/**
 * core/katalog-game.js — Katalog Kurikulum Dunia Belajar (Modular 1-per-1)
 */
window.DAFTAR_JENJANG = {
  PAUD: { id: "PAUD", fase: "FONDASI_AWAL", namaFase: "Fase Fondasi Awal", nama: "PAUD", rentangUsia: "3–4 Tahun", ikon: "🧸", warna: "#FF7043" },
  TK:   { id: "TK",   fase: "FONDASI_LANJUT", namaFase: "Fase Fondasi Lanjut", nama: "TK A & B", rentangUsia: "5–6 Tahun", ikon: "🎨", warna: "#FFA726" },
  SD1:  { id: "SD1",  fase: "FASE_A", namaFase: "Fase A", nama: "SD Kelas 1", rentangUsia: "6–7 Tahun", ikon: "🎒", warna: "#26A69A" },
  SD2:  { id: "SD2",  fase: "FASE_A", namaFase: "Fase A", nama: "SD Kelas 2", rentangUsia: "7–8 Tahun", ikon: "✏️", warna: "#29B6F6" },
  SD3:  { id: "SD3",  fase: "FASE_B", namaFase: "Fase B", nama: "SD Kelas 3", rentangUsia: "8–9 Tahun", ikon: "📘", warna: "#5C6BC0" },
  SD4:  { id: "SD4",  fase: "FASE_B", namaFase: "Fase B", nama: "SD Kelas 4", rentangUsia: "9–10 Tahun", ikon: "🔬", warna: "#7E57C2" },
  SD5:  { id: "SD5",  fase: "FASE_C", namaFase: "Fase C", nama: "SD Kelas 5", rentangUsia: "10–11 Tahun", ikon: "🧭", warna: "#EC407A" },
  SD6:  { id: "SD6",  fase: "FASE_C", namaFase: "Fase C", nama: "SD Kelas 6", rentangUsia: "11–12 Tahun", ikon: "🎓", warna: "#EF5350" }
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
    fase: ["FONDASI_AWAL", "FONDASI_LANJUT"],
    deskripsi: "Bunyi huruf, suku kata dasar, dan kosakata bergambar."
  }
];

window.DAFTAR_TEMA_MATERI = [
  {
    id: "t-paud-sukukata",
    pelajaranId: "fondasi-literasi",
    fase: ["FONDASI_AWAL", "FONDASI_LANJUT"],
    judul: "Membaca Suku Kata Dasar",
    ikon: "🗣️",
    deskripsi: "Merangkai konsonan b–d dan vokal a, i, u, e, o menjadi bunyi."
  }
];

window.DAFTAR_GAME = [
  {
    id: "paud-lari-sukukata",
    temaId: "t-paud-sukukata",
    fase: ["FONDASI_AWAL", "FONDASI_LANJUT"],
    genre: "Aksi",
    ikon: "🏃",
    judul: "Lari Tangkap Suku Kata",
    deskripsi: "Belajar bunyi ba-bi-bu-be-bo s.d. da-di-du-de-do lalu lompat tangkap balon suku kata!",
    file: "games/paud-lari-sukukata.html",
    status: "siap"
  }
];

window.HelperKatalog = {
  _jenjangAktif: "PAUD",

  normalisasiJenjang(raw) {
    const k = String(raw || "PAUD").toUpperCase();
    return window.DAFTAR_JENJANG[k] ? k : "PAUD";
  },

  ambilFaseDariJenjang(idJenjang) {
    const j = window.DAFTAR_JENJANG[this.normalisasiJenjang(idJenjang)];
    return j ? j.fase : "FONDASI_AWAL";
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

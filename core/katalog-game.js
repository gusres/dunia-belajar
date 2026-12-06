/**
 * core/katalog-game.js — Katalog Kurikulum Merdeka (PAUD - SD6) & 10 Genre Gameplay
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
  { id: "sawah",   nama: "Desa Asri",    ikon: "🌾" },
  { id: "pelangi", nama: "Awan Pelangi", ikon: "🌈" }
];

// Mata pelajaran spesifik per fase Kurikulum Merdeka
window.DAFTAR_PELAJARAN = [
  // FASE FONDASI (PAUD & TK)
  { id: "fondasi-literasi", nama: "Pra-Literasi & Suku Kata", ikon: "🔤", warna: "#FF7043", fase: ["FONDASI_AWAL", "FONDASI_LANJUT"], deskripsi: "Bunyi huruf, suku kata dasar, dan kosakata bergambar." },
  { id: "fondasi-numerasi", nama: "Pra-Matematika & Logika",  ikon: "🔢", warna: "#29B6F6", fase: ["FONDASI_AWAL", "FONDASI_LANJUT"], deskripsi: "Membilang benda, bentuk dasar, warna, dan perbandingan." },
  { id: "fondasi-alam",     nama: "Alam & Kebiasaan Baik",    ikon: "🌱", warna: "#66BB6A", fase: ["FONDASI_AWAL", "FONDASI_LANJUT"], deskripsi: "Mengenal hewan, tumbuhan, dan kemandirian sehari-hari." },

  // FASE A (SD KELAS 1 - 2)
  { id: "fa-bindo",     nama: "Bahasa Indonesia",     ikon: "📖", warna: "#EF5350", fase: ["FASE_A"], deskripsi: "Membaca lancar kata berimbuhan, tanda baca, dan kalimat." },
  { id: "fa-mtk",       nama: "Matematika",           ikon: "➕", warna: "#0288D1", fase: ["FASE_A"], deskripsi: "Nilai tempat puluhan-satuan, hitung s.d. 100, dan bangun datar." },
  { id: "fa-pancasila", nama: "Pendidikan Pancasila", ikon: "🇮🇩", warna: "#D32F2F", fase: ["FASE_A"], deskripsi: "Simbol sila Pancasila, aturan rumah, dan kerja sama." },
  { id: "fa-bing",      nama: "Bahasa Inggris Dasar", ikon: "🇬🇧", warna: "#7E57C2", fase: ["FASE_A"], deskripsi: "Colors, numbers 1–20, family, dan benda di kelas." },

  // FASE B (SD KELAS 3 - 4) — Mulai ada IPAS
  { id: "fb-mtk",       nama: "Matematika",           ikon: "📐", warna: "#0288D1", fase: ["FASE_B"], deskripsi: "Perkalian, pembagian, pecahan senilai, keliling, luas, dan sudut." },
  { id: "fb-bindo",     nama: "Bahasa Indonesia",     ikon: "✍️", warna: "#EF5350", fase: ["FASE_B"], deskripsi: "Ide pokok paragraf, struktur kalimat SPOK, dan petunjuk arah." },
  { id: "fb-ipas",      nama: "IPAS (Alam & Sosial)", ikon: "🌍", warna: "#2E7D32", fase: ["FASE_B"], deskripsi: "Wujud zat, gaya & energi, siklus hidup, peta, dan kegiatan ekonomi." },
  { id: "fb-bing",      nama: "Bahasa Inggris",       ikon: "🇬🇧", warna: "#7E57C2", fase: ["FASE_B"], deskripsi: "Daily routines, telling time, food & drinks, dan prepositions." },

  // FASE C (SD KELAS 5 - 6)
  { id: "fc-mtk",       nama: "Matematika",           ikon: "📊", warna: "#1565C0", fase: ["FASE_C"], deskripsi: "Pecahan-persen-rasio, volume bangun ruang, koordinat, dan statistika." },
  { id: "fc-bindo",     nama: "Bahasa Indonesia",     ikon: "📰", warna: "#C62828", fase: ["FASE_C"], deskripsi: "Fakta vs opini, majas, unsur intrinsik cerita, dan teks eksplanasi." },
  { id: "fc-ipas",      nama: "IPAS Lanjutan",        ikon: "🔭", warna: "#00695C", fase: ["FASE_C"], deskripsi: "Organ tubuh, tata surya, listrik-magnet, sejarah kemerdekaan & ASEAN." },
  { id: "fc-bing",      nama: "Bahasa Inggris",       ikon: "🇬🇧", warna: "#5E35B1", fase: ["FASE_C"], deskripsi: "Past tense, future plans, degrees of comparison, dan teks deskriptif." }
];

window.DAFTAR_TEMA_MATERI = [
  // PAUD & TK
  { id: "t-paud-sukukata", pelajaranId: "fondasi-literasi", fase: ["FONDASI_AWAL", "FONDASI_LANJUT"], judul: "Membaca Suku Kata Dasar", ikon: "🗣️", deskripsi: "Merangkai konsonan dan vokal a, i, u, e, o menjadi bunyi." },
  { id: "t-paud-bilang",   pelajaranId: "fondasi-numerasi", fase: ["FONDASI_AWAL", "FONDASI_LANJUT"], judul: "Membilang & Bentuk Benda", ikon: "🍎", deskripsi: "Menghitung jumlah buah dan mengenal bentuk lingkaran-persegi." },
  { id: "t-paud-alam",     pelajaranId: "fondasi-alam",     fase: ["FONDASI_AWAL", "FONDASI_LANJUT"], judul: "Hewan & Kebiasaan Mandiri", ikon: "🦁", deskripsi: "Mengenal suara hewan dan urutan merapikan mainan." },

  // FASE A (SD 1-2)
  { id: "t-fa-kalimat", pelajaranId: "fa-bindo",     fase: ["FASE_A"], judul: "Kalimat & Tanda Baca",    ikon: "📝", deskripsi: "Menyusun kalimat sederhana dan tanda titik/tanya." },
  { id: "t-fa-hitung",  pelajaranId: "fa-mtk",       fase: ["FASE_A"], judul: "Operasi Bilangan s.d. 100", ikon: "🚀", deskripsi: "Penjumlahan, pengurangan, dan nilai tempat." },
  { id: "t-fa-simbol",  pelajaranId: "fa-pancasila", fase: ["FASE_A"], judul: "Garuda & Aturan Rumah",   ikon: "🛡️", deskripsi: "Menghubungkan simbol sila Pancasila dengan perilaku." },
  { id: "t-fa-vocab",   pelajaranId: "fa-bing",      fase: ["FASE_A"], judul: "Colors & Numbers",        ikon: "🎨", deskripsi: "Kosakata warna, angka, dan benda di ruang kelas." },

  // FASE B (SD 3-4)
  { id: "t-fb-pecahan", pelajaranId: "fb-mtk",   fase: ["FASE_B"], judul: "Pecahan, Sudut & Bangun", ikon: "🍕", deskripsi: "Eksplorasi pecahan senilai, sudut lancip-siku-tumpul, dan luas." },
  { id: "t-fb-spok",    pelajaranId: "fb-bindo", fase: ["FASE_B"], judul: "Kalimat SPOK & Ide Pokok", ikon: "🧩", deskripsi: "Merakit Subjek-Predikat-Objek-Keterangan dan ide paragraf." },
  { id: "t-fb-zat",     pelajaranId: "fb-ipas",  fase: ["FASE_B"], judul: "Wujud Zat, Energi & Peta", ikon: "⚗️", deskripsi: "Perubahan wujud benda, gaya gesek, dan arah mata angin." },
  { id: "t-fb-time",    pelajaranId: "fb-bing",  fase: ["FASE_B"], judul: "Daily Activities & Time",  ikon: "⏰", deskripsi: "Membaca jam dan aktivitas harian dalam bahasa Inggris." },

  // FASE C (SD 5-6)
  { id: "t-fc-rasio",   pelajaranId: "fc-mtk",   fase: ["FASE_C"], judul: "Persen, Rasio & Bangun Ruang", ikon: "🧊", deskripsi: "Diskon persen, perbandingan rasio, dan volume kubus-balok." },
  { id: "t-fc-majas",   pelajaranId: "fc-bindo", fase: ["FASE_C"], judul: "Fakta-Opini & Majas",          ikon: "🎭", deskripsi: "Membedakan kalimat fakta, opini, dan majas dalam bacaan." },
  { id: "t-fc-surya",   pelajaranId: "fc-ipas",  fase: ["FASE_C"], judul: "Tata Surya, Listrik & ASEAN",  ikon: "🪐", deskripsi: "Orbit planet, rangkaian listrik seri-paralel, dan negara ASEAN." },
  { id: "t-fc-tense",   pelajaranId: "fc-bing",  fase: ["FASE_C"], judul: "Past & Future Adventures",     ikon: "✈️", deskripsi: "Menceritakan pengalaman lampau dan rencana masa depan." }
];

// Katalog Game dengan Variasi 10 Genre & Status Kesiapan
window.DAFTAR_GAME = [
  // 1. ACTION — PAUD (Game Pertama)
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
  },
  // 2. PUZZLE & RITME — PAUD/TK
  {
    id: "paud-hitung-buah",
    temaId: "t-paud-bilang",
    fase: ["FONDASI_AWAL", "FONDASI_LANJUT"],
    genre: "Puzzle & Ritme",
    ikon: "🍎",
    judul: "Panen Buah & Bentuk",
    deskripsi: "Hitung jumlah buah segar dan kelompokkan bentuk sesuai target.",
    file: "games/mtk-hitung-buah.html",
    status: "siap"
  },
  // 3. SANDBOX & IDLE — PAUD/TK
  {
    id: "paud-kebun-hewan",
    temaId: "t-paud-alam",
    fase: ["FONDASI_AWAL", "FONDASI_LANJUT"],
    genre: "Sandbox",
    ikon: "🦁",
    judul: "Taman Satwa & Kebiasaan Baik",
    deskripsi: "Beri makan hewan sesuai jenisnya dan rapikan mainan di kamar.",
    file: "games/paud-kebun-hewan.html",
    status: "segera"
  },
  // 4. SIMULASI BALAP — FASE A (SD 1-2)
  {
    id: "fa-balap-hitung",
    temaId: "t-fa-hitung",
    fase: ["FASE_A"],
    genre: "Simulasi",
    ikon: "🚀",
    judul: "Balap Roket Bilangan",
    deskripsi: "Pacu roketmu dengan menyelesaikan penjumlahan & pengurangan s.d. 100.",
    file: "games/mtk-balap-hitung.html",
    status: "siap"
  },
  // 5. PUZZLE & RITME — FASE A (SD 1-2)
  {
    id: "fa-ketuk-kalimat",
    temaId: "t-fa-kalimat",
    fase: ["FASE_A"],
    genre: "Puzzle & Ritme",
    ikon: "🥁",
    judul: "Ketuk Irama Kata & Tanda Baca",
    deskripsi: "Susun kata berimbuhan dan ketuk irama tanda titik atau tanya.",
    file: "games/fa-ketuk-kalimat.html",
    status: "segera"
  },
  // 6. BATTLE ROYALE — FASE A (SD 1-2)
  {
    id: "fa-arena-pancasila",
    temaId: "t-fa-simbol",
    fase: ["FASE_A"],
    genre: "Battle Royale",
    ikon: "🛡️",
    judul: "Arena Ubin Garuda",
    deskripsi: "Berdiri di atas ubin simbol Pancasila yang tepat sebelum ubin lain runtuh!",
    file: "games/fa-arena-pancasila.html",
    status: "segera"
  },
  // 7. TEMBAK-MENEMBAK (SHOOTER) — FASE B (SD 3-4)
  {
    id: "fb-meriam-sudut-pecahan",
    temaId: "t-fb-pecahan",
    fase: ["FASE_B"],
    genre: "Tembak-Menembak",
    ikon: "🎯",
    judul: "Meriam Sudut & Pecahan",
    deskripsi: "Eksplorasi potongan pizza pecahan, lalu bidik sudut meriam ke balon senilai!",
    file: "games/fb-meriam-sudut-pecahan.html",
    status: "segera"
  },
  // 8. SANDBOX & SIMULASI LAB — FASE B (SD 3-4)
  {
    id: "fb-lab-wujud-zat",
    temaId: "t-fb-zat",
    fase: ["FASE_B"],
    genre: "Sandbox",
    ikon: "⚗️",
    judul: "Lab Wujud Zat & Gaya",
    deskripsi: "Atur suhu pemanas/pendingin untuk mengubah padat-cair-gas secara langsung.",
    file: "games/fb-lab-wujud-zat.html",
    status: "segera"
  },
  // 9. PETUALANGAN (ADVENTURE) — FASE B (SD 3-4)
  {
    id: "fb-ekspedisi-spok",
    temaId: "t-fb-spok",
    fase: ["FASE_B"],
    genre: "Petualangan",
    ikon: "🗺️",
    judul: "Ekspedisi Pulau Kalimat SPOK",
    deskripsi: "Jelajahi pulau teka-teki dengan merakit jembatan Subjek-Predikat-Objek.",
    file: "games/fb-ekspedisi-spok.html",
    status: "segera"
  },
  // 10. SIMULASI KASIR — FASE C (SD 5-6)
  {
    id: "fc-kasir-diskon",
    temaId: "t-fc-rasio",
    fase: ["FASE_C"],
    genre: "Simulasi",
    ikon: "🏪",
    judul: "Juragan Toko Persen & Rasio",
    deskripsi: "Hitung diskon persen, rasio bahan, dan kembalian pelanggan dengan tepat.",
    file: "games/fc-kasir-diskon.html",
    status: "segera"
  },
  // 11. STRATEGI (TOWER DEFENSE) — FASE C (SD 5-6)
  {
    id: "fc-benteng-tata-surya",
    temaId: "t-fc-surya",
    fase: ["FASE_C"],
    genre: "Strategi",
    ikon: "🪐",
    judul: "Strategi Orbit & Energi Listrik",
    deskripsi: "Rakit rangkaian listrik seri-paralel untuk menyalakan menara pelindung planet.",
    file: "games/fc-benteng-tata-surya.html",
    status: "segera"
  },
  // 12. RPG (TURN-BASED BATTLE) — FASE C (SD 5-6)
  {
    id: "fc-ksatria-majas",
    temaId: "t-fc-majas",
    fase: ["FASE_C"],
    genre: "RPG",
    ikon: "⚔️",
    judul: "Ksatria Fakta, Opini & Majas",
    deskripsi: "Kalahkan monster penjaga pustaka menggunakan kartu jurus majas dan fakta.",
    file: "games/fc-ksatria-majas.html",
    status: "segera"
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

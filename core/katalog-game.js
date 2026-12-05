// =========================================================
// KATALOG KURIKULUM: JENJANG -> PELAJARAN -> TEMA -> GAME
// =========================================================

window.DAFTAR_JENJANG = {
  PAUD: { id: "PAUD", nama: "PAUD", ikon: "🧸", warna: "#FF8A65", rentangUsia: "3–4 Tahun", kelompok: "anak" },
  TK:   { id: "TK",   nama: "TK (A & B)", ikon: "🎨", warna: "#FFB74D", rentangUsia: "5–6 Tahun", kelompok: "anak" },
  SD1:  { id: "SD1",  nama: "SD Kelas 1", ikon: "🎒", warna: "#4FC3F7", rentangUsia: "7 Tahun",   kelompok: "sd_awal" },
  SD2:  { id: "SD2",  nama: "SD Kelas 2", ikon: "✏️", warna: "#29B6F6", rentangUsia: "8 Tahun",   kelompok: "sd_awal" },
  SD3:  { id: "SD3",  nama: "SD Kelas 3", ikon: "📘", warna: "#4DB6AC", rentangUsia: "9 Tahun",   kelompok: "sd_awal" },
  SD4:  { id: "SD4",  nama: "SD Kelas 4", ikon: "🔬", warna: "#81C784", rentangUsia: "10 Tahun",  kelompok: "sd_lanjut" },
  SD5:  { id: "SD5",  nama: "SD Kelas 5", ikon: "🧭", warna: "#BA68C8", rentangUsia: "11 Tahun",  kelompok: "sd_lanjut" },
  SD6:  { id: "SD6",  nama: "SD Kelas 6", ikon: "🎓", warna: "#F06292", rentangUsia: "12 Tahun",  kelompok: "sd_lanjut" }
};

// Semua mata pelajaran lengkap untuk setiap jenjang
window.DAFTAR_PELAJARAN = [
  { id: "mtk",   nama: "Matematika",       ikon: "🔢", warna: "#FF7043", deskripsi: "Berhitung, angka, dan logika cepat" },
  { id: "bindo", nama: "Bahasa Indonesia", ikon: "📖", warna: "#29B6F6", deskripsi: "Huruf, suku kata, kosakata & membaca" },
  { id: "ipa",   nama: "IPA (Sains)",      ikon: "🔬", warna: "#66BB6A", deskripsi: "Hewan, tumbuhan, alam & sains" },
  { id: "ips",   nama: "IPS & Sosial",     ikon: "🌍", warna: "#FFA726", deskripsi: "Profesi, lingkungan & kehidupan sosial" },
  { id: "bing",  nama: "Bahasa Inggris",   ikon: "🇬🇧", warna: "#AB47BC", deskripsi: "Kosakata bergambar & bahasa dasar" }
];

// Tema-tema materi per pelajaran yang menyesuaikan jenjang
window.DAFTAR_TEMA_MATERI = {
  mtk: [
    { id: "mtk-bilangan",   judul: "Tema 1: Mengenal Angka & Menghitung Benda", ikon: "🍎", deskripsi: "Membilang benda dan mencocokkan lambang bilangan" },
    { id: "mtk-operasi",    judul: "Tema 2: Penjumlahan, Pengurangan & Perkalian", ikon: "🏃", deskripsi: "Operasi hitung cepat sesuai tingkat kelas" }
  ],
  bindo: [
    { id: "bindo-huruf",    judul: "Tema 1: Mengenal Huruf & Bunyi Awal", ikon: "🔤", deskripsi: "Huruf vokal, konsonan, dan bunyi awal benda" },
    { id: "bindo-sukukata", judul: "Tema 2: Merangkai Suku Kata & Membaca", ikon: "🏭", deskripsi: "Menggabungkan suku kata menjadi kata utuh" }
  ],
  ipa: [
    { id: "ipa-makhluk",    judul: "Tema 1: Hewan, Habitat & Makanannya", ikon: "🦁", deskripsi: "Mengenal tempat hidup dan ciri makhluk hidup" }
  ],
  ips: [
    { id: "ips-profesi",    judul: "Tema 1: Profesi & Lingkungan Sekitar", ikon: "🚒", deskripsi: "Mengenal pekerjaan, alat kerja, dan tugasnya" }
  ],
  bing: [
    { id: "bing-vocab",     judul: "Tema 1: Daily Words & Objects", ikon: "🌈", deskripsi: "Kosakata benda, hewan, dan alam dalam bahasa Inggris" }
  ]
};

window.KATALOG_GAME = [
  {
    id: "mtk-hitung-buah",
    pelajaran: "mtk",
    tema: "mtk-bilangan",
    judul: "Hitung Buah Segar",
    deskripsi: "Hitung jumlah buah di keranjang dan pilih angka yang tepat.",
    ikon: "🍎",
    file: "games/mtk-hitung-buah.html"
  },
  {
    id: "mtk-balap-hitung",
    pelajaran: "mtk",
    tema: "mtk-operasi",
    judul: "Balap Lari Angka",
    deskripsi: "Jawab soal berhitung untuk memacu pelari menuju garis finis.",
    ikon: "🏃",
    file: "games/mtk-balap-hitung.html"
  },
  {
    id: "bindo-huruf-vokal",
    pelajaran: "bindo",
    tema: "bindo-huruf",
    judul: "Tebak Huruf & Suara",
    deskripsi: "Lengkapi huruf awal nama benda dan kenali bunyinya.",
    ikon: "🔤",
    file: "games/bindo-huruf-vokal.html"
  },
  {
    id: "bindo-suku-kata",
    pelajaran: "bindo",
    tema: "bindo-sukukata",
    judul: "Pabrik Suku Kata",
    deskripsi: "Gabungkan dua suku kata menjadi nama benda yang utuh.",
    ikon: "🏭",
    file: "games/bindo-suku-kata.html"
  },
  {
    id: "ipa-habitat-hewan",
    pelajaran: "ipa",
    tema: "ipa-makhluk",
    judul: "Tebak Habitat & Hewan",
    deskripsi: "Cocokkan hewan dengan tempat hidup dan jenis makanannya.",
    ikon: "🦁",
    file: "games/ipa-habitat-hewan.html"
  },
  {
    id: "ips-profesi-alat",
    pelajaran: "ips",
    tema: "ips-profesi",
    judul: "Tebak Profesi & Alat",
    deskripsi: "Kenali berbagai pekerjaan berdasarkan alat kerja dan tugasnya.",
    ikon: "🚒",
    file: "games/ips-profesi-alat.html"
  },
  {
    id: "bing-kosakata-gambar",
    pelajaran: "bing",
    tema: "bing-vocab",
    judul: "English Picture Match",
    deskripsi: "Pilih kata bahasa Inggris yang tepat sesuai gambar benda.",
    ikon: "🇬🇧",
    file: "games/bing-kosakata-gambar.html"
  }
];

window.HelperKatalog = {
  normalisasiJenjang(kode) {
    const petaLama = { SD12: "SD1", SD34: "SD3", SD56: "SD5" };
    const bersih = petaLama[kode] || kode;
    return window.DAFTAR_JENJANG[bersih] ? bersih : "TK";
  },
  ambilTemaByPelajaran(idPelajaran) {
    return window.DAFTAR_TEMA_MATERI[idPelajaran] || [];
  },
  ambilGameByTema(idTema) {
    return window.KATALOG_GAME.filter((g) => g.tema === idTema);
  },
  ambilByPelajaran(idPelajaran) {
    return window.KATALOG_GAME.filter((g) => g.pelajaran === idPelajaran);
  },
  cariGame(idGame) {
    return window.KATALOG_GAME.find((g) => g.id === idGame) || null;
  }
};

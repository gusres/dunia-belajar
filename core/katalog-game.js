// =========================================================
// KATALOG GAME & KURIKULUM TERPUSAT (PLUG-AND-PLAY)
// =========================================================

window.DAFTAR_JENJANG = {
  TK: { id: "TK", nama: "TK / PAUD", warna: "#FF7043", ikon: "🧸" },
  SD12: { id: "SD12", nama: "SD Kelas 1–2", warna: "#42A5F5", ikon: "🎒" },
  SD34: { id: "SD34", nama: "SD Kelas 3–4", warna: "#66BB6A", ikon: "🚀" },
  SD56: { id: "SD56", nama: "SD Kelas 5–6", warna: "#AB47BC", ikon: "🏆" }
};

window.DAFTAR_PELAJARAN = [
  { id: "mtk", nama: "Matematika", ikon: "🔢", warna: "#FF5252", deskripsi: "Angka, berhitung, uang, & bentuk" },
  { id: "bindo", nama: "Bahasa Indonesia", ikon: "📖", warna: "#29B6F6", deskripsi: "Huruf, suku kata, kalimat, & cerita" },
  { id: "ipas", nama: "IPAS (Alam & Sosial)", ikon: "🌍", warna: "#66BB6A", deskripsi: "Hewan, alam, energi, & nusantara" },
  { id: "inggris", nama: "Bahasa Inggris", ikon: "🔤", warna: "#FFA726", deskripsi: "Kosakata, warna, & percakapan" },
  { id: "pancasila", nama: "Pend. Pancasila", ikon: "🦅", warna: "#EC407A", deskripsi: "Sikap baik, simbol sila, & budaya" }
];

window.KATALOG_GAME = [
  {
    id: "mtk-hitung-buah",
    judul: "Hitung Buah Segar",
    pelajaran: "mtk",
    jenjang: ["TK", "SD12"],
    ikon: "🍎",
    file: "games/mtk-hitung-buah.html",
    deskripsi: "Hitung jumlah buah dan ketuk angka yang tepat!",
    modeMultiplayer: ["solo", "offline-vs", "offline-coop", "online-vs", "online-coop"]
  },
  {
    id: "bindo-huruf-vokal",
    judul: "Tebak Huruf & Suara",
    pelajaran: "bindo",
    jenjang: ["TK", "SD12"],
    ikon: "🅰️",
    file: "games/bindo-huruf-vokal.html",
    deskripsi: "Dengarkan bunyi hurufnya lalu pilih balok yang benar!",
    modeMultiplayer: ["solo", "offline-vs", "offline-coop", "online-vs", "online-coop"]
  },
  {
    id: "mtk-balap-hitung",
    judul: "Balap Lari Angka",
    pelajaran: "mtk",
    jenjang: ["SD12", "SD34", "SD56"],
    ikon: "🏎️",
    file: "games/mtk-balap-hitung.html",
    deskripsi: "Geser jalur lari ke jawaban tambah dan kurang yang benar!",
    modeMultiplayer: ["solo", "offline-vs", "offline-coop", "online-vs", "online-coop"]
  },
  {
    id: "bindo-suku-kata",
    judul: "Pabrik Suku Kata",
    pelajaran: "bindo",
    jenjang: ["TK", "SD12"],
    ikon: "🚂",
    file: "games/bindo-suku-kata.html",
    deskripsi: "Gabungkan suku kata menjadi nama benda yang utuh!",
    modeMultiplayer: ["solo", "offline-coop", "online-coop"]
  }
];

window.HelperKatalog = {
  ambilByPelajaran(idPelajaran) {
    return window.KATALOG_GAME.filter(g => g.pelajaran === idPelajaran);
  },
  ambilSesuaiJenjang(idJenjang) {
    return window.KATALOG_GAME.filter(g => g.jenjang.includes(idJenjang));
  },
  cariGame(idGame) {
    return window.KATALOG_GAME.find(g => g.id === idGame) || null;
  }
};

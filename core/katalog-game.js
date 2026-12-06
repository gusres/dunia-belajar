/**
 * core/katalog-game.js — Katalog Kurikulum & 1.000 Stiker Unik Dunia Belajar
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

// ============================================================================
// KATALOG 1.000 STIKER UNIK (STIKER-0001 s.d. STIKER-1000)
// 100 Subjek Berbeda x 10 Gaya Bingkai & Latar = 1.000 Stiker Tanpa Kembar
// ============================================================================
(function initKatalog1000Stiker() {
  const SERI_SUBJEK_STIKER = [
    // 01-20: Buah & Sayur
    ["🍎", "Apel Merah"], ["🍌", "Pisang Kuning"], ["🍓", "Stroberi Manis"], ["🍉", "Semangka Segar"],
    ["🍇", "Anggur Ungu"], ["🍊", "Jeruk Madu"], ["🍍", "Nanas Tropis"], ["🥭", "Mangga Harum"],
    ["🍒", "Ceri Kembar"], ["🍑", "Persik Lembut"], ["🥝", "Kiwi Hijau"], ["🍐", "Pir Rekah"],
    ["🥥", "Kelapa Muda"], ["🥑", "Alpukat Mentega"], ["🥕", "Wortel Renyah"], ["🌽", "Jagung Manis"],
    ["🥦", "Brokoli Sehat"], ["🍅", "Tomat Cerah"], ["🍆", "Terong Ungu"], ["🍄", "Jamur Hutan"],

    // 21-50: Hewan
    ["🐶", "Anak Anjing"], ["🐱", "Kucing Lucu"], ["🐭", "Tikus Kecil"], ["🐹", "Hamster Gemoy"],
    ["🐰", "Kelinci Lincah"], ["🦊", "Rubah Cerdik"], ["🐻", "Beruang Madu"], ["🐼", "Panda Bambu"],
    ["🐨", "Koala Mengantuk"], ["🐯", "Harimau Loreng"], ["🦁", "Singa Pemberani"], ["🐮", "Sapi Perah"],
    ["🐷", "Anak Babi"], ["🐸", "Katak Hijau"], ["🐵", "Monyet Ceria"], ["🐔", "Ayam Jago"],
    ["🐧", "Penguin Kutub"], ["🦉", "Burung Hantu"], ["🦆", "Bebek Kuning"], ["🦅", "Elang Perkasa"],
    ["🐢", "Kura-Kura"], ["🦖", "T-Rex Perkasa"], ["🦕", "Brontosaurus"], ["🐙", "Gurita Cerdas"],
    ["🦀", "Kepiting Pantai"], ["🐠", "Ikan Badut"], ["🐬", "Lumba-Lumba"], ["🐳", "Paus Biru"],
    ["🦋", "Kupu-Kupu"], ["🐝", "Lebah Madu"],

    // 51-70: Alam & Antariksa
    ["🌸", "Bunga Sakura"], ["🌻", "Bunga Matahari"], ["🌹", "Mawar Merah"], ["🌷", "Bunga Tulip"],
    ["🌵", "Kaktus Gurun"], ["🌴", "Pohon Palem"], ["🍀", "Daun Semanggi"], ["🍁", "Daun Maple"],
    ["🌈", "Pelangi Indah"], ["☀️", "Mentari Pagi"], ["🌙", "Bulan Sabit"], ["⭐", "Bintang Kejora"],
    ["⚡", "Kilat Petir"], ["❄️", "Kristal Salju"], ["🔥", "Api Semangat"], ["💧", "Tetes Embun"],
    ["🌊", "Ombak Laut"], ["🌋", "Gunung Berapi"], ["🪐", "Planet Saturnus"], ["☄️", "Komet Melintas"],

    // 71-85: Kendaraan
    ["🚗", "Mobil Merah"], ["🚕", "Taksi Kota"], ["🚌", "Bus Sekolah"], ["🚒", "Truk Pemadam"],
    ["🚑", "Mobil Ambulans"], ["🚓", "Mobil Polisi"], ["🚜", "Traktor Sawah"], ["🚂", "Kereta Uap"],
    ["🚄", "Kereta Cepat"], ["✈️", "Pesawat Terbang"], ["🚀", "Roket Angkasa"], ["🛸", "Piring Terbang"],
    ["⛵", "Perahu Layar"], ["🚁", "Helikopter"], ["🚲", "Sepeda Santai"],

    // 86-100: Hobi, Sains & Camilan
    ["⚽", "Bola Sepak"], ["🏀", "Bola Basket"], ["🎨", "Palet Lukis"], ["🎸", "Gitar Akustik"],
    ["🎹", "Tuts Piano"], ["📚", "Tumpukan Buku"], ["🔬", "Mikroskop Sains"], ["🔭", "Teleskop Bintang"],
    ["🏆", "Piala Juara"], ["👑", "Mahkota Raja"], ["💎", "Berlian Biru"], ["🎈", "Balon Pesta"],
    ["🍦", "Es Krim Cone"], ["🍩", "Donat Manis"], ["🎂", "Kue Ulang Tahun"]
  ]; // 100 subjek unik

  const GAYA_BINGKAI_STIKER = [
    { kode: "s0", label: "Polos Ceria",     tier: "Klasik",      bg: "#EFF6FF", border: "#60A5FA", teks: "#1E3A8A", badge: "✨" },
    { kode: "s1", label: "Pastel Mint",     tier: "Klasik",      bg: "#ECFDF5", border: "#34D399", teks: "#065F46", badge: "🌿" },
    { kode: "s2", label: "Surya Hangat",    tier: "Alam & Ceria",bg: "#FEFCE8", border: "#F59E0B", teks: "#78350F", badge: "☀️" },
    { kode: "s3", label: "Terumbu Karang",  tier: "Alam & Ceria",bg: "#FFF1F2", border: "#FB7185", teks: "#881337", badge: "🌺" },
    { kode: "s4", label: "Safir Biru",      tier: "Petualangan", bg: "#E0E7FF", border: "#4F46E5", teks: "#312E81", badge: "💠" },
    { kode: "s5", label: "Perak Kilau",     tier: "Petualangan", bg: "#F1F5F9", border: "#64748B", teks: "#1E293B", badge: "🥈" },
    { kode: "s6", label: "Ungu Galaksi",    tier: "Fantasi",     bg: "#F3E8FF", border: "#9333EA", teks: "#581C87", badge: "🔮" },
    { kode: "s7", label: "Zamrud Kristal",  tier: "Fantasi",     bg: "#D1FAE5", border: "#059669", teks: "#064E3B", badge: "💚" },
    { kode: "s8", label: "Emas Kerajaan",   tier: "Mahakarya",   bg: "#FEF3C7", border: "#D97706", teks: "#78350F", badge: "👑" },
    { kode: "s9", label: "Pelangi Mitos",   tier: "Mahakarya",   bg: "#FDF2F8", border: "#E11D48", teks: "#831843", badge: "🌈" }
  ]; // 10 variasi x 100 subjek = 1.000 stiker unik

  const DAFTAR_1000 = [];
  const PETA_1000 = new Map();

  for (let i = 0; i < 1000; i++) {
    const nomor = i + 1;
    const kodeAngka = String(nomor).padStart(4, "0");
    const id = `STIKER-${kodeAngka}`;
    const [ikon, namaDasar] = SERI_SUBJEK_STIKER[i % SERI_SUBJEK_STIKER.length];
    const gaya = GAYA_BINGKAI_STIKER[Math.floor(i / SERI_SUBJEK_STIKER.length)];
    const kualitas = Math.floor(i / 100);
    const harga = 3 + Math.round((i / 999) * 85) + (kualitas >= 8 ? 7 : 0);

    const item = {
      id,
      nomor,
      kodeAngka,
      ikon,
      warna: gaya.bg,
      warnaBg: gaya.bg,
      warnaBorder: gaya.border,
      warnaTeks: gaya.teks,
      gayaKode: gaya.kode,
      labelBingkai: gaya.label,
      tier: gaya.tier,
      badge: gaya.badge,
      namaDasar,
      nama: `${namaDasar} · ${gaya.label}`,
      harga
    };

    DAFTAR_1000.push(item);
    PETA_1000.set(id, item);
  }

  function ambilKe(nomor) {
    const idx = Math.min(999, Math.max(0, Math.floor(Number(nomor) || 1) - 1));
    return DAFTAR_1000[idx];
  }

  function cariById(idAtauNomor) {
    if (typeof idAtauNomor === "number") return ambilKe(idAtauNomor);
    const str = String(idAtauNomor || "").trim().toUpperCase();
    if (PETA_1000.has(str)) return PETA_1000.get(str);
    const angka = parseInt(str.replace(/\D/g, ""), 10);
    if (!Number.isNaN(angka) && angka >= 1 && angka <= 1000) return ambilKe(angka);
    return DAFTAR_1000[0];
  }

  window.KATALOG_STIKER = DAFTAR_1000;
  window.KatalogStiker = {
    TOTAL: 1000,
    semua: () => DAFTAR_1000,
    ambilKe,
    cariById
  };
})();

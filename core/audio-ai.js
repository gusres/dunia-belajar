/**
 * core/audio-ai.js — Mesin Pemutar Suara 111 Aset TTS (.wav) Dunia Belajar
 * Mendukung pemanggilan berdasarkan ID file maupun pencocokan teks otomatis,
 * anti-tumpuk audio, cache offline, dan fallback Web Speech API.
 */
(function (global) {
  "use strict";

  const CACHE_NAME = "dunia-belajar-audio-v111";
  const STORAGE_MUTE_KEY = "db_audio_muted_v1";

  // =========================================================
  // DAFTAR LENGKAP 111 ASET SUARA (PAUD - SD KELAS 6)
  // =========================================================
  const AUDIO_MAP = {
    // 1. SISTEM & UMPAN BALIK (6)
    pujian_1: "Hebat sekali! Jawabanmu benar!",
    pujian_2: "Pintar! Kamu luar biasa!",
    pujian_3: "Mantap! Terus semangat ya!",
    koreksi_1: "Ups, belum tepat. Coba perhatikan lagi pelan-pelan ya!",
    koreksi_2: "Hampir benar! Ayo coba sekali lagi!",
    selesai_stage: "Selamat! Kamu sudah menyelesaikan permainan ini dengan hebat!",

    // 2. INSTRUKSI PEMBUKA 7 GAME (7)
    ins_mtk_hitung_buah: "Hitung jumlah buahnya, lalu sentuh angka yang benar!",
    ins_mtk_balap_hitung: "Geser karakter ke jalur jawaban berhitung yang benar!",
    ins_bindo_huruf_vokal: "Dengarkan bunyi hurufnya, lalu pilih balok huruf yang benar!",
    ins_bindo_suku_kata: "Gabungkan balok suku kata menjadi nama benda yang utuh!",
    ins_ipa_habitat: "Perhatikan gambar hewannya, lalu pilih tempat hidup atau makanannya yang tepat!",
    ins_ips_profesi: "Lihat petunjuk alat atau tugasnya, lalu pilih profesi yang sesuai!",
    ins_bing_kosakata: "Lihat gambarnya, lalu pilih kata bahasa Inggris yang benar!",

    // 3. GAME HURUF & EJAAN BAKU (21)
    huruf_a: "A... A seperti Apel.",
    huruf_i: "I... I seperti Ikan.",
    huruf_u: "U... U seperti Ular.",
    huruf_e: "E... E seperti Elang.",
    huruf_o: "O... O seperti Obat.",
    huruf_b: "B... B seperti Bola.",
    huruf_k: "K... K seperti Kucing.",
    huruf_m: "M... M seperti Matahari.",
    huruf_ng_bunga: "Bunyi sengau N G pada kata Bunga.",
    huruf_ny_menyanyi: "Bunyi N Y pada kata Menyanyi.",
    huruf_j_gajah: "Huruf J pada kata Gajah.",
    huruf_r_jerapah: "Huruf R pada kata Jerapah.",
    huruf_k_kupukupu: "Huruf K pada kata ulang Kupu-kupu.",
    huruf_ng_pelangi: "Bunyi N G pada kata Pelangi.",
    ejaan_apotek: "Lengkapi kata baku: A P O T E ... Apotek.",
    ejaan_nasihat: "Lengkapi kata baku: N A ... I H A T. Nasihat.",
    ejaan_izin: "Lengkapi kata baku: I ... I N. Izin.",
    ejaan_aktif: "Lengkapi kata baku: A K T I ... Aktif.",
    ejaan_praktik: "Lengkapi kata baku: P R A K T I ... Praktik.",
    ejaan_jadwal: "Lengkapi kata baku: J A ... W A L. Jadwal.",
    ejaan_energi: "Lengkapi kata baku: E N E R ... I. Energi.",

    // 4. GAME PABRIK SUKU KATA (20)
    kata_baju: "Ba... ju... Baju!",
    kata_buku: "Bu... ku... Buku!",
    kata_bola: "Bo... la... Bola!",
    kata_mata: "Ma... ta... Mata!",
    kata_roti: "Ro... ti... Roti!",
    kata_topi: "To... pi... Topi!",
    kata_sapi: "Sa... pi... Sapi!",
    kata_kuda: "Ku... da... Kuda!",
    kata_sepeda: "Se... pe... da... Sepeda!",
    kata_kelinci: "Ke... lin... ci... Kelinci!",
    kata_pelangi: "Pe... la... ngi... Pelangi!",
    kata_pisang: "Pi... sang... Pisang!",
    kata_balon: "Ba... lon... Balon!",
    kata_belalang: "Be... la... lang... Belalang!",
    kata_fotosintesis: "Fo... to... sin... te... sis... Fotosintesis!",
    kata_ekosistem: "E... ko... sis... tem... Ekosistem!",
    kata_transportasi: "Trans... por... ta... si... Transportasi!",
    kata_perpustakaan: "Per... pus... ta... ka... an... Perpustakaan!",
    kata_kebersihan: "Ke... ber... sih... an... Kebersihan!",
    kata_lingkungan: "Ling... ku... ngan... Lingkungan!",

    // 5. GAME SAINS IPA (19)
    ipa_ikan_badut: "Ikan Badut. Di manakah tempat hidupnya?",
    ipa_unta: "Unta. Di manakah tempat hidupnya?",
    ipa_penguin: "Penguin. Di manakah tempat hidupnya?",
    ipa_monyet: "Monyet. Apakah makanan kesukaannya?",
    ipa_kelinci: "Kelinci. Apakah makanan kesukaannya?",
    ipa_mata: "Panca indera mata. Apakah kegunaannya?",
    ipa_akar: "Akar tumbuhan. Apakah fungsi utama akar?",
    ipa_karnivora: "Singa dan harimau. Hewan pemakan daging disebut apa?",
    ipa_herbivora: "Sapi dan kambing. Hewan pemakan tumbuhan disebut apa?",
    ipa_mencair: "Es batu dipanaskan. Perubahan wujud padat menjadi apa?",
    ipa_amfibi: "Katak. Hewan yang hidup di air dan darat disebut apa?",
    ipa_fotosintesis: "Tumbuhan hijau memasak makanan dibantu cahaya matahari disebut apa?",
    ipa_metamorfosis: "Kupu-kupu. Urutan metamorfosis setelah ulat adalah apa?",
    ipa_gravitasi: "Buah jatuh ke tanah. Gaya yang menarik benda ke pusat bumi disebut apa?",
    ipa_mutualisme: "Lebah dan bunga. Hubungan saling menguntungkan disebut apa?",
    ipa_alveolus: "Paru-paru manusia. Tempat pertukaran oksigen terjadi di mana?",
    ipa_jupiter: "Tata surya. Planet terbesar di tata surya adalah?",
    ipa_paralel: "Rangkaian listrik. Lampu di rumah dipasang secara apa?",
    ipa_kaktus: "Kaktus di gurun. Daun berbentuk duri berfungsi untuk apa?",

    // 6. GAME IPS & PROFESI (17)
    ips_dokter: "Mengobati orang sakit. Siapakah profesi ini?",
    ips_pemadam: "Memadamkan api kebakaran. Siapakah profesi ini?",
    ips_guru: "Mengajar siswa di sekolah. Siapakah profesi ini?",
    ips_petani: "Menanam padi di sawah. Siapakah profesi ini?",
    ips_pilot: "Mengemudikan pesawat terbang. Siapakah profesi ini?",
    ips_sila1: "Lambang bintang emas. Simbol Pancasila sila ke berapa?",
    ips_sila3: "Lambang pohon beringin. Simbol Pancasila sila ke berapa?",
    ips_timur: "Matahari terbit di sebelah mana?",
    ips_nelayan: "Pekerjaan di pesisir pantai. Penduduk pantai banyak bekerja sebagai apa?",
    ips_angklung: "Alat musik angklung berasal dari provinsi mana?",
    ips_produksi: "Kegiatan membuat barang dalam ekonomi disebut kegiatan apa?",
    ips_distribusi: "Menyalurkan barang ke toko dalam ekonomi disebut kegiatan apa?",
    ips_sda_terbarukan: "Sinar matahari dan angin termasuk sumber daya alam apa?",
    ips_proklamasi: "Proklamasi kemerdekaan Republik Indonesia dibacakan pada tanggal berapa?",
    ips_geografis: "Letak geografis Indonesia terletak di antara Samudra Hindia dan samudra apa?",
    ips_asean: "Kerja sama negara Asia Tenggara. Organisasi regionalnya bernama apa?",
    ips_singapura: "Negara tetangga berikon Merlion. Nama negara tersebut adalah?",

    // 7. GAME BAHASA INGGRIS (21)
    en_apple: "Apel. Pilih bahasa Inggrisnya!",
    en_cat: "Kucing. Pilih bahasa Inggrisnya!",
    en_dog: "Anjing. Pilih bahasa Inggrisnya!",
    en_sun: "Matahari. Pilih bahasa Inggrisnya!",
    en_book: "Buku. Pilih bahasa Inggrisnya!",
    en_car: "Mobil. Pilih bahasa Inggrisnya!",
    en_elephant: "What animal is this? Gajah.",
    en_rainbow: "What is this? Pelangi.",
    en_school: "Choose the right word. Sekolah.",
    en_water: "Choose the right word. Air.",
    en_pencil: "Choose the right word. Pensil.",
    en_small: "Opposite of big. Lawan kata dari big adalah?",
    en_cold: "Opposite of hot. Lawan kata dari hot adalah?",
    en_monday: "Day after Sunday. Hari setelah Minggu adalah?",
    en_doctor: "Works in a hospital. Profesi di rumah sakit?",
    en_good_morning: "Greeting at seven A M. Sapaan di pagi hari?",
    en_goes: "She blank to school every day. Lengkapi kalimat Simple Present!",
    en_are: "They blank playing football now. Lengkapi kalimat Present Continuous!",
    en_clever: "Synonym of smart. Persamaan kata dari smart adalah?",
    en_mountain: "Highest landform. Bentuk daratan tertinggi adalah?",
    en_bought: "Yesterday, I blank a new book. Bentuk lampau dari buy adalah?"
  };

  // Indeks balik dari teks yang dinormalisasi -> ID audio
  const TEXT_TO_ID = new Map();
  function normalisasiTeks(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/\.{2,}/g, " ")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  Object.entries(AUDIO_MAP).forEach(([id, teks]) => {
    TEXT_TO_ID.set(normalisasiTeks(teks), id);
  });

  // =========================================================
  // STATE & PEMUTAR AUDIO INTERNAL
  // =========================================================
  let currentAudio = null;
  let currentObjectUrl = null;
  let audioCtx = null;
  let muted = localStorage.getItem(STORAGE_MUTE_KEY) === "1";

  function getBasePath() {
    // Mendukung pemanggilan dari root (index.html) maupun subfolder (/admin/, /games/, /core/)
    const path = window.location.pathname || "/";
    if (/\/(admin|games|core)\//.test(path)) return "../audio/";
    return "audio/";
  }

  function resolveId(input) {
    if (!input) return null;
    const raw = String(input).trim();
    const cleanId = raw
      .replace(/^(\.\.\/)?audio\//i, "")
      .replace(/\.(wav|mp3)$/i, "");

    if (Object.prototype.hasOwnProperty.call(AUDIO_MAP, cleanId)) {
      return cleanId;
    }

    const norm = normalisasiTeks(raw);
    if (TEXT_TO_ID.has(norm)) {
      return TEXT_TO_ID.get(norm);
    }

    // Jika bentuknya sudah valid sebagai nama file kustom (huruf kecil + underscore)
    if (/^[a-z0-9_]+$/.test(cleanId)) {
      return cleanId;
    }

    return null;
  }

  function stop() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio.src = "";
      } catch (e) {}
      currentAudio = null;
    }
    if (currentObjectUrl) {
      try { URL.revokeObjectURL(currentObjectUrl); } catch (e) {}
      currentObjectUrl = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  function speakFallback(teks, lang = "id-ID") {
    return new Promise((resolve) => {
      if (muted || !("speechSynthesis" in window) || !teks) {
        resolve(false);
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(teks);
        utter.lang = lang;
        utter.rate = 0.95;
        utter.pitch = 1.08;
        utter.onend = () => resolve(true);
        utter.onerror = () => resolve(false);
        window.speechSynthesis.speak(utter);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function ambilAudioUrlDenganCache(fileUrl) {
    if (!("caches" in window)) return { url: fileUrl, isBlob: false };
    try {
      const cache = await caches.open(CACHE_NAME);
      let res = await cache.match(fileUrl);
      if (!res) {
        res = await fetch(fileUrl);
        if (res && res.ok) {
          cache.put(fileUrl, res.clone()).catch(() => {});
        }
      }
      if (res && res.ok) {
        const blob = await res.blob();
        const objUrl = URL.createObjectURL(blob);
        return { url: objUrl, isBlob: true };
      }
    } catch (e) {}
    return { url: fileUrl, isBlob: false };
  }

  function putarFileUrl(url, isBlob) {
    return new Promise((resolve, reject) => {
      const audio = new Audio(url);
      currentAudio = audio;
      if (isBlob) currentObjectUrl = url;

      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        if (isBlob && currentObjectUrl === url) {
          URL.revokeObjectURL(url);
          currentObjectUrl = null;
        }
        resolve(true);
      };

      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        if (isBlob && currentObjectUrl === url) {
          URL.revokeObjectURL(url);
          currentObjectUrl = null;
        }
        reject(new Error("Gagal memutar audio"));
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          if (isBlob && currentObjectUrl === url) {
            URL.revokeObjectURL(url);
            currentObjectUrl = null;
          }
          reject(err);
        });
      }
    });
  }

  // =========================================================
  // API PUBLIK UNTUK SELURUH 7 GAME
  // =========================================================
  async function play(idOrText, options = {}) {
    if (muted) return false;
    stop();

    const id = resolveId(idOrText);
    const fallbackTeks = options.fallbackText || (id && AUDIO_MAP[id]) || String(idOrText || "");
    const lang = options.lang || (id && id.startsWith("en_") ? "en-US" : "id-ID");

    if (!id) {
      return speakFallback(fallbackTeks, lang);
    }

    const base = getBasePath();
    const wavUrl = `${base}${id}.wav`;
    const mp3Url = `${base}${id}.mp3`;

    try {
      const cachedWav = await ambilAudioUrlDenganCache(wavUrl);
      return await putarFileUrl(cachedWav.url, cachedWav.isBlob);
    } catch (errWav) {
      try {
        const cachedMp3 = await ambilAudioUrlDenganCache(mp3Url);
        return await putarFileUrl(cachedMp3.url, cachedMp3.isBlob);
      } catch (errMp3) {
        return speakFallback(fallbackTeks, lang);
      }
    }
  }

  function speak(textOrId, options = {}) {
    return play(textOrId, options);
  }

  function playPujian() {
    const list = ["pujian_1", "pujian_2", "pujian_3"];
    const pilih = list[Math.floor(Math.random() * list.length)];
    return play(pilih);
  }

  function playKoreksi() {
    const list = ["koreksi_1", "koreksi_2"];
    const pilih = list[Math.floor(Math.random() * list.length)];
    return play(pilih);
  }

  function playSelesai() {
    return play("selesai_stage");
  }

  function playInstruksi(gameKey) {
    const key = String(gameKey || "").startsWith("ins_") ? gameKey : `ins_${gameKey}`;
    return play(key);
  }

  // Efek suara cepat (Web Audio API) untuk sentuhan tombol/skor
  function sfx(jenis = "klik") {
    if (muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (jenis === "benar") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.09);
        osc.frequency.setValueAtTime(783.99, now + 0.18);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (jenis === "salah") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(165, now + 0.22);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.25);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch (e) {}
  }

  async function preload(ids = []) {
    if (!("caches" in window)) return;
    const base = getBasePath();
    try {
      const cache = await caches.open(CACHE_NAME);
      for (const id of ids) {
        if (!AUDIO_MAP[id]) continue;
        const url = `${base}${id}.wav`;
        const ada = await cache.match(url);
        if (!ada) {
          const res = await fetch(url).catch(() => null);
          if (res && res.ok) await cache.put(url, res);
        }
      }
    } catch (e) {}
  }

  function preloadCore() {
    const inti = [
      "pujian_1", "pujian_2", "pujian_3",
      "koreksi_1", "koreksi_2", "selesai_stage",
      "ins_mtk_hitung_buah", "ins_mtk_balap_hitung",
      "ins_bindo_huruf_vokal", "ins_bindo_suku_kata",
      "ins_ipa_habitat", "ins_ips_profesi", "ins_bing_kosakata"
    ];
    setTimeout(() => preload(inti), 1200);
  }

  function setMuted(val) {
    muted = Boolean(val);
    localStorage.setItem(STORAGE_MUTE_KEY, muted ? "1" : "0");
    if (muted) stop();
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function isMuted() {
    return muted;
  }

  const AudioAI = {
    TOTAL: Object.keys(AUDIO_MAP).length,
    daftar: AUDIO_MAP,
    resolveId,
    play,
    playId: play,
    speak,
    playText: speak,
    playPujian,
    playKoreksi,
    playSelesai,
    playInstruksi,
    sfx,
    stop,
    preload,
    preloadCore,
    setMuted,
    toggleMute,
    isMuted
  };

  global.AudioAI = AudioAI;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", preloadCore);
  } else {
    preloadCore();
  }
})(window);

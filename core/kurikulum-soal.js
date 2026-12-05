// =========================================================
// MESIN KURIKULUM, SOAL PR KUSTOM & SUARA REKAMAN ORANG TUA
// =========================================================
window.KurikulumSoal = {
  _riwayatKustom: {},

  ambilParameter() {
    const p = new URLSearchParams(window.location.search);
    const profil = window.SistemProfil ? window.SistemProfil.ambilProfilAktif() : null;
    const rawJenjang = p.get("jenjang") || (profil ? profil.jenjang : "TK");
    const jenjang = window.HelperKatalog
      ? window.HelperKatalog.normalisasiJenjang(rawJenjang)
      : rawJenjang;

    const rawLevel = (p.get("level") || "mudah").toLowerCase();
    const level = ["mudah", "sedang", "sulit"].includes(rawLevel) ? rawLevel : "mudah";

    const infoJ = (window.DAFTAR_JENJANG && window.DAFTAR_JENJANG[jenjang])
      ? window.DAFTAR_JENJANG[jenjang]
      : { nama: jenjang };
    const mapLevel = { mudah: "Mudah", sedang: "Sedang", sulit: "Sulit" };
    const targetSoal = (jenjang === "PAUD" || jenjang === "TK")
      ? 5
      : (level === "mudah" ? 5 : (level === "sedang" ? 7 : 8));

    return {
      jenjang,
      level,
      labelJenjang: infoJ.nama,
      labelLevel: mapLevel[level],
      ringkasBadge: `${infoJ.nama} • ${mapLevel[level]}`,
      targetSoal
    };
  },

  acak(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  },

  pilihAcak(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },

  buatOpsiAngka(benar, jumlahOpsi, rentang = 4) {
    const set = new Set([benar]);
    let coba = 0;
    while (set.size < jumlahOpsi && coba < 60) {
      coba++;
      const delta = Math.floor(Math.random() * (rentang * 2 + 1)) - rentang;
      const kandidat = Math.max(1, benar + delta);
      set.add(kandidat);
    }
    while (set.size < jumlahOpsi) set.add(benar + set.size);
    return this.acak(Array.from(set));
  },

  // =========================================================
  // PENYIMPANAN SOAL PR KUSTOM & REKAMAN SUARA (IndexedDB)
  // =========================================================
  ambilKonfigOrtu() {
    try {
      return JSON.parse(localStorage.getItem("db_konfig_ortu_v1") || "{}");
    } catch (e) {
      return {};
    }
  },

  ambilSemuaSoalKustom() {
    try {
      return JSON.parse(localStorage.getItem("db_soal_kustom_ortu_v1") || "[]");
    } catch (e) {
      return [];
    }
  },

  simpanSemuaSoalKustom(daftar) {
    localStorage.setItem("db_soal_kustom_ortu_v1", JSON.stringify(daftar));
  },

  hitungSoalKustomGame(gameId) {
    return this.ambilSemuaSoalKustom().filter(s => s.aktif && s.gameId === gameId).length;
  },

  ambilSoalKustomCocok(gameId, jenjang, level) {
    const semua = this.ambilSemuaSoalKustom().filter(
      s => s.aktif && s.gameId === gameId && s.jenjang === jenjang && (s.level === "semua" || s.level === level)
    );
    if (!semua.length) return null;

    const cfg = this.ambilKonfigOrtu();
    if (cfg.modeKustom === "campur" && Math.random() < 0.45) return null;

    if (!this._riwayatKustom[gameId]) this._riwayatKustom[gameId] = [];
    let belumDipakai = semua.filter(s => !this._riwayatKustom[gameId].includes(s.id));

    if (!belumDipakai.length) {
      if (cfg.modeKustom === "campur") return null;
      this._riwayatKustom[gameId] = [];
      belumDipakai = semua;
    }

    const terpilih = this.pilihAcak(belumDipakai);
    this._riwayatKustom[gameId].push(terpilih.id);

    if (terpilih.voiceId) {
      const p = new URLSearchParams(window.location.search);
      if ((p.get("pemain") || "1") === "1") {
        setTimeout(() => this.putarSuaraById(terpilih.voiceId), 350);
      }
    }
    return terpilih;
  },

  bukaDBSuara() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("db_suara_ortu_v1", 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("rekaman")) {
          db.createObjectStore("rekaman", { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  },

  async simpanSuaraDB(data) {
    const db = await this.bukaDBSuara();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("rekaman", "readwrite");
      tx.objectStore("rekaman").put(data);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  async ambilSemuaSuaraDB() {
    try {
      const db = await this.bukaDBSuara();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("rekaman", "readonly");
        const req = tx.objectStore("rekaman").getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      return [];
    }
  },

  async hapusSuaraDB(id) {
    const db = await this.bukaDBSuara();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("rekaman", "readwrite");
      tx.objectStore("rekaman").delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  },

  async putarSuaraById(id) {
    const semua = await this.ambilSemuaSuaraDB();
    const item = semua.find(x => x.id === id);
    if (!item || !item.blob) return false;
    const url = URL.createObjectURL(item.blob);
    const audio = new Audio(url);
    audio.onended = () => URL.revokeObjectURL(url);
    await audio.play().catch(() => {});
    return true;
  },

  async putarSuaraKategori(kategori) {
    const cfg = this.ambilKonfigOrtu();
    if (cfg.suaraOrtuAktif === false) return false;
    const semua = await this.ambilSemuaSuaraDB();
    const cocok = semua.filter(x => x.kategori === kategori);
    if (!cocok.length) return false;
    const terpilih = this.pilihAcak(cocok);
    return await this.putarSuaraById(terpilih.id);
  },

  // =========================================================
  // 1. GAME HITUNG BUAH SEGAR
  // =========================================================
  soalHitungBuah(jenjang, level) {
    const kustom = this.ambilSoalKustomCocok("mtk-hitung-buah", jenjang, level);
    if (kustom) {
      const benarNum = Number(kustom.benar) || 1;
      const opsiNum = Array.from(new Set(kustom.opsi.map(x => Number(x) || 1)));
      if (!opsiNum.includes(benarNum)) opsiNum[0] = benarNum;
      return {
        tampilan: kustom.judul,
        subTeks: kustom.tanya || "Soal PR Orang Tua",
        benar: benarNum,
        opsi: this.acak(opsiNum)
      };
    }

    const buahList = ["🍎", "🍊", "🍌", "🍓", "🍇", "🍉"];
    const b1 = this.pilihAcak(buahList);
    const b2 = this.pilihAcak(buahList.filter(x => x !== b1));

    if (jenjang === "PAUD") {
      const maks = level === "mudah" ? 3 : (level === "sedang" ? 5 : 7);
      const jumlah = Math.floor(1 + Math.random() * maks);
      return {
        tampilan: Array(jumlah).fill(b1).join(" "),
        subTeks: `Hitung ada berapa buah ${b1}?`,
        benar: jumlah,
        opsi: this.buatOpsiAngka(jumlah, level === "sulit" ? 4 : 3, 2)
      };
    }

    if (jenjang === "TK") {
      const min = level === "mudah" ? 2 : (level === "sedang" ? 5 : 8);
      const maks = level === "mudah" ? 5 : (level === "sedang" ? 10 : 15);
      const jumlah = Math.floor(min + Math.random() * (maks - min + 1));
      return {
        tampilan: Array(jumlah).fill(b1).join(" "),
        subTeks: `Hitung semua buah di keranjang!`,
        benar: jumlah,
        opsi: this.buatOpsiAngka(jumlah, 4, 3)
      };
    }

    if (jenjang === "SD1" || jenjang === "SD2") {
      const batas = jenjang === "SD1"
        ? (level === "mudah" ? 5 : (level === "sedang" ? 8 : 10))
        : (level === "mudah" ? 8 : (level === "sedang" ? 12 : 15));
      const a = Math.floor(2 + Math.random() * (batas - 1));
      const b = Math.floor(1 + Math.random() * (batas - 1));
      const hasil = a + b;
      return {
        tampilan: `${Array(Math.min(a, 6)).fill(b1).join("")}${a > 6 ? `(${a})` : ""} + ${Array(Math.min(b, 6)).fill(b2).join("")}${b > 6 ? `(${b})` : ""}`,
        subTeks: `${a} buah ${b1} ditambah ${b} buah ${b2} = ?`,
        benar: hasil,
        opsi: this.buatOpsiAngka(hasil, 4, 4)
      };
    }

    if (jenjang === "SD3" || jenjang === "SD4") {
      const wadah = level === "mudah" ? 3 : (level === "sedang" ? 4 : 6);
      const isi = Math.floor(3 + Math.random() * (level === "mudah" ? 4 : 6));
      const hasil = wadah * isi;
      return {
        tampilan: `${wadah} 📦 × ${isi} ${b1}`,
        subTeks: `${wadah} keranjang berisi masing-masing ${isi} buah`,
        benar: hasil,
        opsi: this.buatOpsiAngka(hasil, 4, 6)
      };
    }

    const pembagi = level === "mudah" ? 2 : (level === "sedang" ? 4 : 5);
    const kelipatan = Math.floor(3 + Math.random() * 6);
    const total = pembagi * kelipatan;
    const pembilang = level === "sulit" ? 2 : 1;
    const hasil = (total / pembagi) * pembilang;
    return {
      tampilan: `${pembilang}/${pembagi} dari ${total} ${b1}`,
      subTeks: `Berapa ${pembilang}/${pembagi} bagian dari ${total} buah?`,
      benar: hasil,
      opsi: this.buatOpsiAngka(hasil, 4, 5)
    };
  },

  // =========================================================
  // 2. GAME BALAP LARI ANGKA
  // =========================================================
  soalBalapHitung(jenjang, level) {
    const kustom = this.ambilSoalKustomCocok("mtk-balap-hitung", jenjang, level);
    if (kustom) {
      const benarNum = Number(kustom.benar) || 0;
      const salahList = kustom.opsi.map(x => Number(x)).filter(n => !Number.isNaN(n) && n !== benarNum);
      while (salahList.length < 2) salahList.push(benarNum + salahList.length + 1);
      return {
        teks: kustom.judul,
        hasil: benarNum,
        opsi: this.acak([benarNum, salahList[0], salahList[1]])
      };
    }

    const r = (min, max) => Math.floor(min + Math.random() * (max - min + 1));

    if (jenjang === "PAUD") {
      const a = r(1, level === "mudah" ? 3 : 5);
      const b = r(1, level === "mudah" ? 2 : 4);
      return { teks: `${a} + ${b} = ?`, hasil: a + b, opsi: this.buatOpsiAngka(a + b, 3, 2) };
    }

    if (jenjang === "TK") {
      if (level === "sulit" && Math.random() < 0.4) {
        const a = r(5, 10), b = r(1, 4);
        return { teks: `${a} - ${b} = ?`, hasil: a - b, opsi: this.buatOpsiAngka(a - b, 3, 3) };
      }
      const maks = level === "mudah" ? 5 : 9;
      const a = r(1, maks), b = r(1, maks);
      return { teks: `${a} + ${b} = ?`, hasil: a + b, opsi: this.buatOpsiAngka(a + b, 3, 3) };
    }

    if (jenjang === "SD1") {
      const maks = level === "mudah" ? 10 : (level === "sedang" ? 15 : 20);
      const tambah = Math.random() < 0.6;
      const a = r(4, maks), b = r(1, tambah ? maks : a - 1);
      const hasil = tambah ? a + b : a - b;
      return { teks: `${a} ${tambah ? "+" : "-"} ${b} = ?`, hasil, opsi: this.buatOpsiAngka(hasil, 3, 4) };
    }

    if (jenjang === "SD2") {
      if (level === "sulit") {
        const a = r(2, 6), b = r(2, 8);
        return { teks: `${a} × ${b} = ?`, hasil: a * b, opsi: this.buatOpsiAngka(a * b, 3, 5) };
      }
      const maks = level === "mudah" ? 25 : 50;
      const tambah = Math.random() < 0.5;
      const a = r(10, maks), b = r(5, tambah ? maks : a - 2);
      const hasil = tambah ? a + b : a - b;
      return { teks: `${a} ${tambah ? "+" : "-"} ${b} = ?`, hasil, opsi: this.buatOpsiAngka(hasil, 3, 6) };
    }

    if (jenjang === "SD3") {
      if (level === "mudah") {
        const a = r(2, 7), b = r(2, 8);
        return { teks: `${a} × ${b} = ?`, hasil: a * b, opsi: this.buatOpsiAngka(a * b, 3, 6) };
      }
      if (level === "sedang") {
        const bagi = r(2, 8), hasil = r(3, 9);
        return { teks: `${bagi * hasil} ÷ ${bagi} = ?`, hasil, opsi: this.buatOpsiAngka(hasil, 3, 4) };
      }
      const a = r(3, 7), b = r(2, 6), c = r(2, 10);
      return { teks: `(${a} × ${b}) + ${c} = ?`, hasil: a * b + c, opsi: this.buatOpsiAngka(a * b + c, 3, 6) };
    }

    if (jenjang === "SD4") {
      if (level === "mudah") {
        const a = r(4, 12), b = r(3, 9);
        return { teks: `${a} × ${b} = ?`, hasil: a * b, opsi: this.buatOpsiAngka(a * b, 3, 8) };
      }
      if (level === "sedang") {
        const a = r(4, 9), b = r(3, 8), c = r(2, 10);
        return { teks: `(${a} × ${b}) - ${c} = ?`, hasil: a * b - c, opsi: this.buatOpsiAngka(a * b - c, 3, 7) };
      }
      const bagi = r(4, 12), hasil = r(5, 15);
      return { teks: `${bagi * hasil} ÷ ${bagi} = ?`, hasil, opsi: this.buatOpsiAngka(hasil, 3, 5) };
    }

    if (jenjang === "SD5") {
      if (level === "mudah") {
        const n = r(3, 10);
        return { teks: `${n}² (${n} × ${n}) = ?`, hasil: n * n, opsi: this.buatOpsiAngka(n * n, 3, 9) };
      }
      if (level === "sedang") {
        const a = r(6, 12), b = r(4, 9), c = r(5, 20);
        return { teks: `${a} × ${b} + ${c} = ?`, hasil: a * b + c, opsi: this.buatOpsiAngka(a * b + c, 3, 10) };
      }
      const persen = this.pilihAcak([10, 20, 25, 50]);
      const basis = persen === 25 ? r(2, 8) * 4 : r(2, 10) * 10;
      const hasil = (persen * basis) / 100;
      return { teks: `${persen}% dari ${basis} = ?`, hasil, opsi: this.buatOpsiAngka(hasil, 3, 6) };
    }

    if (level === "mudah") {
      const a = r(3, 9), b = r(a + 2, a + 12);
      return { teks: `-${a} + ${b} = ?`, hasil: b - a, opsi: this.buatOpsiAngka(b - a, 3, 4) };
    }
    if (level === "sedang") {
      const x = r(2, 9), koef = r(2, 5), tambah = r(1, 10);
      const total = koef * x + tambah;
      return { teks: `${koef}x + ${tambah} = ${total}, x = ?`, hasil: x, opsi: this.buatOpsiAngka(x, 3, 3) };
    }
    const a = r(8, 15), b = r(4, 12), c = r(10, 30);
    return { teks: `(${a} × ${b}) - ${c} = ?`, hasil: a * b - c, opsi: this.buatOpsiAngka(a * b - c, 3, 12) };
  },

  // =========================================================
  // 3. GAME TEBAK HURUF & EJAAN BAKU (SEMUA SOAL BERSUARA)
  // =========================================================
  soalHurufVokal(jenjang, level) {
    const kustom = this.ambilSoalKustomCocok("bindo-huruf-vokal", jenjang, level);
    if (kustom) {
      return {
        ikon: kustom.ikon || "📝",
        depan: kustom.depan || "",
        belakang: kustom.belakang || "",
        huruf: kustom.benar.toUpperCase(),
        bunyi: kustom.tanya || `Huruf yang tepat adalah ${kustom.benar.toUpperCase()}`,
        audio: "",
        opsi: this.acak(kustom.opsi.map(x => x.toUpperCase()))
      };
    }

    const bankDasar = [
      { ikon: "🍎", depan: "", belakang: "pel", huruf: "A", bunyi: "A seperti Apel", audio: "huruf_a", opsi: ["A", "I", "U", "E"] },
      { ikon: "🐟", depan: "", belakang: "kan", huruf: "I", bunyi: "I seperti Ikan", audio: "huruf_i", opsi: ["I", "A", "O", "U"] },
      { ikon: "🐍", depan: "", belakang: "lar", huruf: "U", bunyi: "U seperti Ular", audio: "huruf_u", opsi: ["U", "O", "A", "E"] },
      { ikon: "🦅", depan: "", belakang: "lang", huruf: "E", bunyi: "E seperti Elang", audio: "huruf_e", opsi: ["E", "I", "A", "O"] },
      { ikon: "💊", depan: "", belakang: "bat", huruf: "O", bunyi: "O seperti Obat", audio: "huruf_o", opsi: ["O", "U", "A", "I"] },
      { ikon: "⚽", depan: "", belakang: "ola", huruf: "B", bunyi: "B seperti Bola", audio: "huruf_b", opsi: ["B", "P", "D", "K"] },
      { ikon: "🐱", depan: "", belakang: "ucing", huruf: "K", bunyi: "K seperti Kucing", audio: "huruf_k", opsi: ["K", "G", "C", "T"] },
      { ikon: "🌞", depan: "", belakang: "atahari", huruf: "M", bunyi: "M seperti Matahari", audio: "huruf_m", opsi: ["M", "N", "W", "B"] }
    ];

    const bankSD12 = [
      { ikon: "🌸", depan: "BU", belakang: "A", huruf: "NG", bunyi: "Bunyi sengau NG (Bunga)", audio: "huruf_ng_bunga", opsi: ["NG", "NY", "N", "G"] },
      { ikon: "🎵", depan: "ME", belakang: "ANYI", huruf: "NY", bunyi: "Bunyi NY (Menyanyi)", audio: "huruf_ny_menyanyi", opsi: ["NY", "NG", "N", "Y"] },
      { ikon: "🐘", depan: "GA", belakang: "AH", huruf: "J", bunyi: "Huruf J pada Gajah", audio: "huruf_j_gajah", opsi: ["J", "G", "C", "Y"] },
      { ikon: "🦒", depan: "JE", belakang: "APAH", huruf: "R", bunyi: "Huruf R pada Jerapah", audio: "huruf_r_jerapah", opsi: ["R", "L", "N", "D"] },
      { ikon: "🦋", depan: "KUPU-", belakang: "UPU", huruf: "K", bunyi: "Kata ulang Kupu-kupu", audio: "huruf_k_kupukupu", opsi: ["K", "G", "T", "P"] },
      { ikon: "🌈", depan: "PELA", belakang: "I", huruf: "NG", bunyi: "Bunyi NG pada Pelangi", audio: "huruf_ng_pelangi", opsi: ["NG", "N", "NY", "G"] }
    ];

    const bankSD36 = [
      { ikon: "🏥", depan: "APOTE", belakang: "", huruf: "K", bunyi: "Kata baku KBBI: APOTEK", audio: "ejaan_apotek", opsi: ["K", "G", "H", "T"] },
      { ikon: "📝", depan: "NA", belakang: "IHAT", huruf: "S", bunyi: "Kata baku KBBI: NASIHAT", audio: "ejaan_nasihat", opsi: ["S", "Z", "C", "T"] },
      { ikon: "🪪", depan: "I", belakang: "IN", huruf: "Z", bunyi: "Kata baku KBBI: IZIN", audio: "ejaan_izin", opsi: ["Z", "J", "S", "Y"] },
      { ikon: "🏃", depan: "AKTI", belakang: "", huruf: "F", bunyi: "Kata baku KBBI: AKTIF", audio: "ejaan_aktif", opsi: ["F", "V", "P", "B"] },
      { ikon: "🔬", depan: "PRAKTI", belakang: "", huruf: "K", bunyi: "Kata baku KBBI: PRAKTIK", audio: "ejaan_praktik", opsi: ["K", "G", "T", "H"] },
      { ikon: "📅", depan: "JA", belakang: "WAL", huruf: "D", bunyi: "Kata baku KBBI: JADWAL", audio: "ejaan_jadwal", opsi: ["D", "T", "G", "B"] },
      { ikon: "⚡", depan: "ENER", belakang: "I", huruf: "G", bunyi: "Kata baku KBBI: ENERGI", audio: "ejaan_energi", opsi: ["G", "J", "K", "Z"] }
    ];

    let kolam = bankDasar;
    if (jenjang === "PAUD" || (jenjang === "TK" && level === "mudah")) {
      kolam = bankDasar.slice(0, 5);
    } else if (jenjang === "SD1" || jenjang === "SD2") {
      kolam = level === "mudah" ? bankDasar.slice(5) : bankSD12;
    } else if (["SD3", "SD4", "SD5", "SD6"].includes(jenjang)) {
      kolam = bankSD36;
    }

    const item = this.pilihAcak(kolam);
    return { ...item, opsi: this.acak(item.opsi) };
  },

  // =========================================================
  // 4. GAME PABRIK SUKU KATA (SEMUA KATA BERSUARA)
  // =========================================================
  soalSukuKata(jenjang, level) {
    const kustom = this.ambilSoalKustomCocok("bindo-suku-kata", jenjang, level);
    if (kustom) {
      const awal = kustom.depan || kustom.judul;
      const utuh = (awal.replace(/\s*-\s*/g, "") + kustom.benar).toUpperCase();
      return {
        ikon: kustom.ikon || "🏭",
        awal,
        benar: kustom.benar.toLowerCase(),
        kataUtuh: utuh,
        audioKata: "",
        opsi: this.acak(kustom.opsi.map(x => x.toLowerCase()))
      };
    }

    const bankDasar = [
      { ikon: "👕", awal: "ba", benar: "ju", kataUtuh: "BAJU", audioKata: "kata_baju", opsi: ["ju", "ku", "la", "ti"] },
      { ikon: "📚", awal: "bu", benar: "ku", kataUtuh: "BUKU", audioKata: "kata_buku", opsi: ["ku", "ju", "ta", "pi"] },
      { ikon: "⚽", awal: "bo", benar: "la", kataUtuh: "BOLA", audioKata: "kata_bola", opsi: ["la", "ti", "sa", "da"] },
      { ikon: "👀", awal: "ma", benar: "ta", kataUtuh: "MATA", audioKata: "kata_mata", opsi: ["ta", "la", "ku", "pi"] },
      { ikon: "🍞", awal: "ro", benar: "ti", kataUtuh: "ROTI", audioKata: "kata_roti", opsi: ["ti", "ju", "sa", "da"] },
      { ikon: "🎩", awal: "to", benar: "pi", kataUtuh: "TOPI", audioKata: "kata_topi", opsi: ["pi", "ku", "la", "ta"] },
      { ikon: "🐄", awal: "sa", benar: "pi", kataUtuh: "SAPI", audioKata: "kata_sapi", opsi: ["pi", "da", "ju", "ti"] },
      { ikon: "🐴", awal: "ku", benar: "da", kataUtuh: "KUDA", audioKata: "kata_kuda", opsi: ["da", "la", "pi", "ku"] }
    ];

    const bankSD12 = [
      { ikon: "🚲", awal: "se - pe", benar: "da", kataUtuh: "SEPEDA", audioKata: "kata_sepeda", opsi: ["da", "ta", "la", "ka"] },
      { ikon: "🐇", awal: "ke - lin", benar: "ci", kataUtuh: "KELINCI", audioKata: "kata_kelinci", opsi: ["ci", "si", "ti", "pi"] },
      { ikon: "🌈", awal: "pe - la", benar: "ngi", kataUtuh: "PELANGI", audioKata: "kata_pelangi", opsi: ["ngi", "ni", "nyi", "gi"] },
      { ikon: "🍌", awal: "pi", benar: "sang", kataUtuh: "PISANG", audioKata: "kata_pisang", opsi: ["sang", "san", "kang", "lang"] },
      { ikon: "🎈", awal: "ba", benar: "lon", kataUtuh: "BALON", audioKata: "kata_balon", opsi: ["lon", "lan", "ron", "ton"] },
      { ikon: "🦗", awal: "be - la", benar: "lang", kataUtuh: "BELALANG", audioKata: "kata_belalang", opsi: ["lang", "lan", "kang", "sang"] }
    ];

    const bankSD36 = [
      { ikon: "🌻", awal: "fo - to - sin - te", benar: "sis", kataUtuh: "FOTOSINTESIS", audioKata: "kata_fotosintesis", opsi: ["sis", "tis", "mis", "lis"] },
      { ikon: "🌿", awal: "e - ko - sis", benar: "tem", kataUtuh: "EKOSISTEM", audioKata: "kata_ekosistem", opsi: ["tem", "tam", "tim", "ten"] },
      { ikon: "🚌", awal: "trans - por - ta", benar: "si", kataUtuh: "TRANSPORTASI", audioKata: "kata_transportasi", opsi: ["si", "ti", "di", "ni"] },
      { ikon: "📖", awal: "per - pus - ta - ka", benar: "an", kataUtuh: "PERPUSTAKAAN", audioKata: "kata_perpustakaan", opsi: ["an", "kan", "man", "san"] },
      { ikon: "🏛️", awal: "ke - ber - sih", benar: "an", kataUtuh: "KEBERSIHAN", audioKata: "kata_kebersihan", opsi: ["an", "kan", "tan", "pan"] },
      { ikon: "🌍", awal: "ling - ku", benar: "ngan", kataUtuh: "LINGKUNGAN", audioKata: "kata_lingkungan", opsi: ["ngan", "nan", "nyan", "gan"] }
    ];

    let kolam = bankDasar;
    if (jenjang === "SD1" || jenjang === "SD2") {
      kolam = level === "mudah" ? bankDasar.slice(4) : bankSD12;
    } else if (["SD3", "SD4", "SD5", "SD6"].includes(jenjang)) {
      kolam = bankSD36;
    }

    const item = this.pilihAcak(kolam);
    return { ...item, opsi: this.acak(item.opsi) };
  },

  // =========================================================
  // 5. GAME IPA (SAINS ADAPTIF + AUDIO SOAL)
  // =========================================================
  soalIPA(jenjang, level) {
    const kustom = this.ambilSoalKustomCocok("ipa-habitat-hewan", jenjang, level);
    if (kustom) {
      return {
        ikon: kustom.ikon || "🔬",
        judul: kustom.judul,
        tanya: kustom.tanya || "Pilih jawaban yang tepat:",
        audio: "",
        benar: kustom.benar,
        opsi: this.acak(kustom.opsi)
      };
    }

    const bankAnak = [
      { ikon: "🐟", judul: "Ikan Badut", tanya: "Tempat hidupnya di...", audio: "ipa_ikan_badut", benar: "🌊 Laut", opsi: ["🌊 Laut", "🏜️ Gurun", "🌲 Hutan", "❄️ Kutub"] },
      { ikon: "🐫", judul: "Unta", tanya: "Tempat hidupnya di...", audio: "ipa_unta", benar: "🏜️ Gurun Pasir", opsi: ["🏜️ Gurun Pasir", "🌊 Laut", "❄️ Kutub Es", "🌿 Rawa"] },
      { ikon: "🐧", judul: "Penguin", tanya: "Tempat hidupnya di...", audio: "ipa_penguin", benar: "❄️ Kutub Dingin", opsi: ["❄️ Kutub Dingin", "🏜️ Gurun", "🌴 Pantai", "🌋 Gunung"] },
      { ikon: "🐒", judul: "Monyet", tanya: "Makanan kesukaannya...", audio: "ipa_monyet", benar: "🍌 Pisang & Buah", opsi: ["🍌 Pisang & Buah", "🥩 Daging", "🪨 Batu", "🐟 Ikan Laut"] },
      { ikon: "🐇", judul: "Kelinci", tanya: "Makanan kesukaannya...", audio: "ipa_kelinci", benar: "🥕 Wortel & Sayur", opsi: ["🥕 Wortel & Sayur", "🦴 Tulang", "🐟 Ikan", "🐝 Madu"] },
      { ikon: "👁️", judul: "Panca Indera: Mata", tanya: "Kegunaannya untuk...", audio: "ipa_mata", benar: "👀 Melihat", opsi: ["👀 Melihat", "👂 Mendengar", "👃 Mencium", "👅 Mengecap"] }
    ];

    const bankSD12 = [
      { ikon: "🌱", judul: "Akar Tumbuhan", tanya: "Fungsi utama akar adalah...", audio: "ipa_akar", benar: "💧 Menyerap Air", opsi: ["💧 Menyerap Air", "🌸 Membuat Biji", "☀️ Menangkap Cahaya", "🍎 Menyimpan Buah"] },
      { ikon: "🦁", judul: "Singa & Harimau", tanya: "Hewan pemakan daging disebut...", audio: "ipa_karnivora", benar: "🥩 Karnivora", opsi: ["🥩 Karnivora", "🌿 Herbivora", "🍽️ Omnivora", "🦠 Pengurai"] },
      { ikon: "🐄", judul: "Sapi & Kambing", tanya: "Hewan pemakan tumbuhan disebut...", audio: "ipa_herbivora", benar: "🌿 Herbivora", opsi: ["🌿 Herbivora", "🥩 Karnivora", "🍽️ Omnivora", "🌱 Produsen"] },
      { ikon: "🧊", judul: "Es Batu Dipanaskan", tanya: "Perubahan wujud padat menjadi...", audio: "ipa_mencair", benar: "💧 Cair (Mencair)", opsi: ["💧 Cair (Mencair)", "💨 Gas", "🪨 Batu", "❄️ Salju"] },
      { ikon: "🐸", judul: "Katak", tanya: "Hidup di air dan darat disebut...", audio: "ipa_amfibi", benar: "💧 Amfibi", opsi: ["💧 Amfibi", "🦅 Unggas", "🐟 Pisces", "🦎 Reptil"] }
    ];

    const bankSD34 = [
      { ikon: "🌻", judul: "Tumbuhan Hijau", tanya: "Memasak makanan dibantu cahaya disebut...", audio: "ipa_fotosintesis", benar: "☀️ Fotosintesis", opsi: ["☀️ Fotosintesis", "🌬️ Respirasi", "💧 Evaporasi", "🦋 Metamorfosis"] },
      { ikon: "🦋", judul: "Kupu-Kupu", tanya: "Urutan metamorfosis setelah ulat adalah...", audio: "ipa_metamorfosis", benar: "🫘 Kepompong (Pupa)", opsi: ["🫘 Kepompong (Pupa)", "🥚 Telur", "🐛 Larva", "🪰 Nimfa"] },
      { ikon: "🍎", judul: "Buah Jatuh ke Tanah", tanya: "Gaya yang menarik benda ke pusat bumi...", audio: "ipa_gravitasi", benar: "🌍 Gaya Gravitasi", opsi: ["🌍 Gaya Gravitasi", "🧲 Gaya Magnet", "⚡ Gaya Listrik", "🛞 Gaya Gesek"] },
      { ikon: "🐝", judul: "Lebah & Bunga", tanya: "Hubungan saling menguntungkan disebut...", audio: "ipa_mutualisme", benar: "🤝 Mutualisme", opsi: ["🤝 Mutualisme", "🦟 Parasitisme", "🌿 Komensalisme", "⚔️ Kompetisi"] }
    ];

    const bankSD56 = [
      { ikon: "🫁", judul: "Paru-Paru Manusia", tanya: "Tempat pertukaran oksigen terjadi di...", audio: "ipa_alveolus", benar: "🫧 Alveolus", opsi: ["🫧 Alveolus", "🍽️ Lambung", "🧠 Cerebrum", "🫀 Bilik Kiri"] },
      { ikon: "🪐", judul: "Tata Surya", tanya: "Planet terbesar di tata surya adalah...", audio: "ipa_jupiter", benar: "🟠 Jupiter", opsi: ["🟠 Jupiter", "🔴 Mars", "🔵 Neptunus", "🟡 Venus"] },
      { ikon: "💡", judul: "Rangkaian Listrik", tanya: "Lampu rumah dipasang secara...", audio: "ipa_paralel", benar: "🔌 Paralel", opsi: ["🔌 Paralel", "🔗 Seri", "🔋 Terbuka", "🧲 Induksi"] },
      { ikon: "🌵", judul: "Kaktus di Gurun", tanya: "Daun berbentuk duri berfungsi untuk...", audio: "ipa_kaktus", benar: "💧 Kurangi Penguapan", opsi: ["💧 Kurangi Penguapan", "🌬️ Menangkap Angin", "❄️ Mendinginkan Akar", "🐝 Mengundang Lebah"] }
    ];

    let kolam = bankAnak;
    if (jenjang === "SD1" || jenjang === "SD2") kolam = level === "mudah" ? bankAnak.slice(3) : bankSD12;
    else if (jenjang === "SD3" || jenjang === "SD4") kolam = bankSD34;
    else if (jenjang === "SD5" || jenjang === "SD6") kolam = bankSD56;

    const item = this.pilihAcak(kolam);
    return { ...item, opsi: this.acak(item.opsi) };
  },

  // =========================================================
  // 6. GAME IPS & SOSIAL ADAPTIF (+ AUDIO SOAL)
  // =========================================================
  soalIPS(jenjang, level) {
    const kustom = this.ambilSoalKustomCocok("ips-profesi-alat", jenjang, level);
    if (kustom) {
      return {
        ikon: kustom.ikon || "🌍",
        judul: kustom.judul,
        tanya: kustom.tanya || "Pilih jawaban yang tepat:",
        audio: "",
        benar: kustom.benar,
        opsi: this.acak(kustom.opsi)
      };
    }

    const bankAnak = [
      { ikon: "🩺 🏥", judul: "Mengobati Orang Sakit", tanya: "Siapakah profesi ini?", audio: "ips_dokter", benar: "👩‍⚕️ Dokter", opsi: ["👩‍⚕️ Dokter", "👨‍🚒 Pemadam", "👨‍🍳 Koki", "👨‍✈️ Pilot"] },
      { ikon: "🚒 🧯", judul: "Memadamkan Api Kebakaran", tanya: "Siapakah profesi ini?", audio: "ips_pemadam", benar: "👨‍🚒 Pemadam", opsi: ["👨‍🚒 Pemadam", "👮 Polisi", "👩‍🏫 Guru", "👨‍🌾 Petani"] },
      { ikon: "📚 ✏️", judul: "Mengajar Siswa di Sekolah", tanya: "Siapakah profesi ini?", audio: "ips_guru", benar: "👩‍🏫 Guru", opsi: ["👩‍🏫 Guru", "👨‍🚀 Astronot", "👩‍⚕️ Dokter", "⚓ Nelayan"] },
      { ikon: "🌾 🚜", judul: "Menanam Padi di Sawah", tanya: "Siapakah profesi ini?", audio: "ips_petani", benar: "👨‍🌾 Petani", opsi: ["👨‍🌾 Petani", "👨‍✈️ Pilot", "👨‍🍳 Koki", "👮 Polisi"] },
      { ikon: "✈️ 🛫", judul: "Mengemudikan Pesawat Terbang", tanya: "Siapakah profesi ini?", audio: "ips_pilot", benar: "👨‍✈️ Pilot", opsi: ["👨‍✈️ Pilot", "⚓ Nelayan", "👨‍🚒 Pemadam", "👩‍🏫 Guru"] }
    ];

    const bankSD12 = [
      { ikon: "⭐", judul: "Lambang Bintang Emas", tanya: "Simbol Pancasila sila ke berapa?", audio: "ips_sila1", benar: "1️⃣ Sila Pertama", opsi: ["1️⃣ Sila Pertama", "2️⃣ Sila Kedua", "3️⃣ Sila Ketiga", "4️⃣ Sila Keempat"] },
      { ikon: "🌳", judul: "Lambang Pohon Beringin", tanya: "Simbol Pancasila sila ke berapa?", audio: "ips_sila3", benar: "3️⃣ Sila Ketiga", opsi: ["3️⃣ Sila Ketiga", "1️⃣ Sila Pertama", "2️⃣ Sila Kedua", "5️⃣ Sila Kelima"] },
      { ikon: "🧭", judul: "Matahari Terbit", tanya: "Matahari terbit di sebelah...", audio: "ips_timur", benar: "➡️ Timur", opsi: ["➡️ Timur", "⬅️ Barat", "⬆️ Utara", "⬇️ Selatan"] },
      { ikon: "⛵ 🐟", judul: "Pekerjaan di Pesisir Pantai", tanya: "Penduduk pantai banyak bekerja sebagai...", audio: "ips_nelayan", benar: "⚓ Nelayan", opsi: ["⚓ Nelayan", "⛏️ Penambang", "🌲 Penebang Kayu", "🏔️ Pemandu Gunung"] }
    ];

    const bankSD34 = [
      { ikon: "🎶", judul: "Alat Musik Angklung", tanya: "Berasal dari provinsi...", audio: "ips_angklung", benar: "🏛️ Jawa Barat", opsi: ["🏛️ Jawa Barat", "🏝️ Bali", "🌋 Sumatera Barat", "🌊 Sulawesi Selatan"] },
      { ikon: "🏭", judul: "Kegiatan Membuat Barang", tanya: "Dalam ekonomi disebut kegiatan...", audio: "ips_produksi", benar: "⚙️ Produksi", opsi: ["⚙️ Produksi", "🚚 Distribusi", "🛒 Konsumsi", "💰 Investasi"] },
      { ikon: "🚚", judul: "Menyalurkan Barang ke Toko", tanya: "Dalam ekonomi disebut kegiatan...", audio: "ips_distribusi", benar: "📦 Distribusi", opsi: ["📦 Distribusi", "⚙️ Produksi", "🛒 Konsumsi", "🏦 Tabungan"] },
      { ikon: "☀️ 💨", judul: "Sinar Matahari & Angin", tanya: "Termasuk sumber daya alam...", audio: "ips_sda_terbarukan", benar: "♻️ Dapat Diperbarui", opsi: ["♻️ Dapat Diperbarui", "⛽ Tidak Diperbarui", "🪨 Barang Tambang", "🏭 Buatan Pabrik"] }
    ];

    const bankSD56 = [
      { ikon: "🇮🇩", judul: "Proklamasi Kemerdekaan RI", tanya: "Dibacakan pada tanggal...", audio: "ips_proklamasi", benar: "📅 17 Agustus 1945", opsi: ["📅 17 Agustus 1945", "📅 28 Oktober 1928", "📅 1 Juni 1945", "📅 10 November 1945"] },
      { ikon: "🌏", judul: "Letak Geografis Indonesia", tanya: "Terletak di antara Samudra Hindia dan...", audio: "ips_geografis", benar: "🌊 Samudra Pasifik", opsi: ["🌊 Samudra Pasifik", "🧊 Samudra Arktik", "⛵ Samudra Atlantik", "🏜️ Laut Merah"] },
      { ikon: "🤝", judul: "Kerja Sama Negara Asia Tenggara", tanya: "Organisasi regionalnya bernama...", audio: "ips_asean", benar: "🌐 ASEAN", opsi: ["🌐 ASEAN", "🇪🇺 Uni Eropa", "🇺🇳 PBB", "🏅 OPEC"] },
      { ikon: "🇸🇬", judul: "Negara Tetangga Berikon Merlion", tanya: "Nama negara tersebut adalah...", audio: "ips_singapura", benar: "🦁 Singapura", opsi: ["🦁 Singapura", "🐘 Thailand", "🌺 Malaysia", "🌋 Filipina"] }
    ];

    let kolam = bankAnak;
    if (jenjang === "SD1" || jenjang === "SD2") kolam = bankSD12;
    else if (jenjang === "SD3" || jenjang === "SD4") kolam = bankSD34;
    else if (jenjang === "SD5" || jenjang === "SD6") kolam = bankSD56;

    const item = this.pilihAcak(kolam);
    return { ...item, opsi: this.acak(item.opsi) };
  },

  // =========================================================
  // 7. GAME BAHASA INGGRIS ADAPTIF (+ AUDIO PELAFALAN)
  // =========================================================
  soalEnglish(jenjang, level) {
    const kustom = this.ambilSoalKustomCocok("bing-kosakata-gambar", jenjang, level);
    if (kustom) {
      return {
        ikon: kustom.ikon || "🇬🇧",
        judul: kustom.judul,
        tanya: kustom.tanya || "Choose the correct answer:",
        audio: "",
        benar: kustom.benar.toUpperCase(),
        opsi: this.acak(kustom.opsi.map(x => x.toUpperCase()))
      };
    }

    const bankAnak = [
      { ikon: "🍎", judul: "Apel", tanya: "Pilih bahasa Inggrisnya:", audio: "en_apple", benar: "APPLE", opsi: ["APPLE", "BANANA", "ORANGE", "GRAPE"] },
      { ikon: "🐱", judul: "Kucing", tanya: "Pilih bahasa Inggrisnya:", audio: "en_cat", benar: "CAT", opsi: ["CAT", "DOG", "BIRD", "FISH"] },
      { ikon: "🐶", judul: "Anjing", tanya: "Pilih bahasa Inggrisnya:", audio: "en_dog", benar: "DOG", opsi: ["DOG", "CAT", "RABBIT", "TIGER"] },
      { ikon: "☀️", judul: "Matahari", tanya: "Pilih bahasa Inggrisnya:", audio: "en_sun", benar: "SUN", opsi: ["SUN", "MOON", "STAR", "CLOUD"] },
      { ikon: "📖", judul: "Buku", tanya: "Pilih bahasa Inggrisnya:", audio: "en_book", benar: "BOOK", opsi: ["BOOK", "PENCIL", "BAG", "TABLE"] },
      { ikon: "🚗", judul: "Mobil", tanya: "Pilih bahasa Inggrisnya:", audio: "en_car", benar: "CAR", opsi: ["CAR", "BUS", "TRAIN", "SHIP"] }
    ];

    const bankSD12 = [
      { ikon: "🐘", judul: level === "mudah" ? "Gajah" : "Big Gray Animal", tanya: "What animal is this?", audio: "en_elephant", benar: "ELEPHANT", opsi: ["ELEPHANT", "MONKEY", "LION", "ZEBRA"] },
      { ikon: "🌈", judul: level === "mudah" ? "Pelangi" : "Colors in the Sky", tanya: "What is this?", audio: "en_rainbow", benar: "RAINBOW", opsi: ["RAINBOW", "RAIN", "WIND", "SNOW"] },
      { ikon: "🏫", judul: level === "mudah" ? "Sekolah" : "Place to Study", tanya: "Choose the right word:", audio: "en_school", benar: "SCHOOL", opsi: ["SCHOOL", "HOSPITAL", "MARKET", "GARDEN"] },
      { ikon: "💧", judul: level === "mudah" ? "Air" : "We Drink It", tanya: "Choose the right word:", audio: "en_water", benar: "WATER", opsi: ["WATER", "FIRE", "MILK", "BREAD"] },
      { ikon: "✏️", judul: level === "mudah" ? "Pensil" : "Tool for Writing", tanya: "Choose the right word:", audio: "en_pencil", benar: "PENCIL", opsi: ["PENCIL", "ERASER", "RULER", "CHAIR"] }
    ];

    const bankSD34 = [
      { ikon: "🐘🐭", judul: "Opposite of BIG", tanya: "Lawan kata dari BIG adalah...", audio: "en_small", benar: "SMALL", opsi: ["SMALL", "TALL", "LONG", "FAST"] },
      { ikon: "🔥❄️", judul: "Opposite of HOT", tanya: "Lawan kata dari HOT adalah...", audio: "en_cold", benar: "COLD", opsi: ["COLD", "WARM", "DRY", "WET"] },
      { ikon: "📅", judul: "Day After Sunday", tanya: "Hari setelah Minggu adalah...", audio: "en_monday", benar: "MONDAY", opsi: ["MONDAY", "FRIDAY", "SATURDAY", "TUESDAY"] },
      { ikon: "👩‍⚕️", judul: "Works in a Hospital", tanya: "Profesi di rumah sakit:", audio: "en_doctor", benar: "DOCTOR", opsi: ["DOCTOR", "TEACHER", "FARMER", "PILOT"] },
      { ikon: "🌅", judul: "Greeting at 07:00 AM", tanya: "Sapaan di pagi hari:", audio: "en_good_morning", benar: "GOOD MORNING", opsi: ["GOOD MORNING", "GOOD NIGHT", "GOODBYE", "THANK YOU"] }
    ];

    const bankSD56 = [
      { ikon: "🏫", judul: "She ___ to school every day.", tanya: "Lengkapi kalimat Simple Present:", audio: "en_goes", benar: "GOES", opsi: ["GOES", "GO", "GOING", "GONE"] },
      { ikon: "⚽", judul: "They ___ playing football now.", tanya: "Lengkapi kalimat Present Continuous:", audio: "en_are", benar: "ARE", opsi: ["ARE", "IS", "AM", "WAS"] },
      { ikon: "🌍", judul: "Synonym of SMART", tanya: "Persamaan kata dari SMART:", audio: "en_clever", benar: "CLEVER", opsi: ["CLEVER", "LAZY", "SLOW", "WEAK"] },
      { ikon: "🏔️", judul: "Highest Landform", tanya: "Bentuk daratan tertinggi:", audio: "en_mountain", benar: "MOUNTAIN", opsi: ["MOUNTAIN", "VALLEY", "OCEAN", "ISLAND"] },
      { ikon: "🕒", judul: "Yesterday, I ___ a new book.", tanya: "Bentuk lampau (Past Tense) dari BUY:", audio: "en_bought", benar: "BOUGHT", opsi: ["BOUGHT", "BUY", "BUYS", "BUYING"] }
    ];

    let kolam = bankAnak;
    if (jenjang === "SD1" || jenjang === "SD2") kolam = bankSD12;
    else if (jenjang === "SD3" || jenjang === "SD4") kolam = bankSD34;
    else if (jenjang === "SD5" || jenjang === "SD6") kolam = bankSD56;

    const item = this.pilihAcak(kolam);
    return { ...item, opsi: this.acak(item.opsi) };
  }
};

// =========================================================
// SAMBUNGKAN REKAMAN SUARA ORANG TUA KE SISTEM AUDIO GAME
// =========================================================
window.addEventListener("DOMContentLoaded", () => {
  if (!window.AudioAI) return;

  const asliPujian = window.AudioAI.pujianAcak.bind(window.AudioAI);
  const asliKoreksi = window.AudioAI.koreksiAcak.bind(window.AudioAI);
  const asliPutar = window.AudioAI.putar.bind(window.AudioAI);

  window.AudioAI.pujianAcak = async function () {
    const diputar = await window.KurikulumSoal.putarSuaraKategori("pujian");
    if (!diputar) return asliPujian();
  };

  window.AudioAI.koreksiAcak = async function () {
    const diputar = await window.KurikulumSoal.putarSuaraKategori("koreksi");
    if (!diputar) return asliKoreksi();
  };

  window.AudioAI.putar = async function (namaFile) {
    if (namaFile === "selesai_stage") {
      const diputar = await window.KurikulumSoal.putarSuaraKategori("selesai");
      if (diputar) return;
    }
    return asliPutar(namaFile);
  };
});

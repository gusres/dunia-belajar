// =========================================================
// MESIN KURIKULUM & LEVEL KESULITAN (PAUD, TK, SD KELAS 1-6)
// =========================================================
window.KurikulumSoal = {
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

  // 1. GAME HITUNG BUAH SEGAR (VISUAL COUNTING -> OPERASI VISUAL)
  soalHitungBuah(jenjang, level) {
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

    // SD5 & SD6: Pecahan / Perbandingan Buah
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

  // 2. GAME BALAP LARI ANGKA (ARITMATIKA ADAPTIF)
  soalBalapHitung(jenjang, level) {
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

    // SD6: Bilangan bulat negatif, kuadrat, & persamaan aljabar sederhana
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

  // 3. GAME TEBAK HURUF & EJAAN BAKU
  soalHurufVokal(jenjang, level) {
    const bankDasar = [
      { ikon: "🍎", depan: "", belakang: "pel", huruf: "A", bunyi: "A seperti Apel", audio: "huruf_a", opsi: ["A", "I", "U", "E"] },
      { ikon: "🐟", depan: "", belakang: "kan", huruf: "I", bunyi: "I seperti Ikan", audio: "huruf_i", opsi: ["I", "A", "O", "U"] },
      { ikon: "🐍", depan: "", belakang: "lar", huruf: "U", bunyi: "U seperti Ular", audio: "huruf_u", opsi: ["U", "O", "A", "E"] },
      { ikon: "🦅", depan: "", belakang: "lang", huruf: "E", bunyi: "E seperti Elang", audio: "huruf_e", opsi: ["E", "I", "A", "O"] },
      { ikon: "💊", depan: "", belakang: "bat", huruf: "O", bunyi: "O seperti Obat", audio: "huruf_o", opsi: ["O", "U", "A", "I"] },
      { ikon: "⚽", depan: "", belakang: "ola", huruf: "B", bunyi: "B seperti Bola", audio: "", opsi: ["B", "P", "D", "K"] },
      { ikon: "🐱", depan: "", belakang: "ucing", huruf: "K", bunyi: "K seperti Kucing", audio: "", opsi: ["K", "G", "C", "T"] },
      { ikon: "🌞", depan: "", belakang: "atahari", huruf: "M", bunyi: "M seperti Matahari", audio: "", opsi: ["M", "N", "W", "B"] }
    ];

    const bankSD12 = [
      { ikon: "🌸", depan: "BU", belakang: "A", huruf: "NG", bunyi: "Bunyi sengau NG (Bunga)", audio: "", opsi: ["NG", "NY", "N", "G"] },
      { ikon: "🎵", depan: "ME", belakang: "ANYI", huruf: "NY", bunyi: "Bunyi NY (Menyanyi)", audio: "", opsi: ["NY", "NG", "N", "Y"] },
      { ikon: "🐘", depan: "GA", belakang: "AH", huruf: "J", bunyi: "Huruf J pada Gajah", audio: "", opsi: ["J", "G", "C", "Y"] },
      { ikon: "🦒", depan: "JE", belakang: "APAH", huruf: "R", bunyi: "Huruf R pada Jerapah", audio: "", opsi: ["R", "L", "N", "D"] },
      { ikon: "🦋", depan: "KUPU-", belakang: "UPU", huruf: "K", bunyi: "Kata ulang Kupu-kupu", audio: "", opsi: ["K", "G", "T", "P"] },
      { ikon: "🌈", depan: "PELA", belakang: "I", huruf: "NG", bunyi: "Bunyi NG pada Pelangi", audio: "", opsi: ["NG", "N", "NY", "G"] }
    ];

    const bankSD36 = [
      { ikon: "🏥", depan: "APOTE", belakang: "", huruf: "K", bunyi: "Kata baku KBBI: APOTEK", audio: "", opsi: ["K", "G", "H", "T"] },
      { ikon: "📝", depan: "NA", belakang: "IHAT", huruf: "S", bunyi: "Kata baku KBBI: NASIHAT", audio: "", opsi: ["S", "Z", "C", "T"] },
      { ikon: "🪪", depan: "I", belakang: "IN", huruf: "Z", bunyi: "Kata baku KBBI: IZIN", audio: "", opsi: ["Z", "J", "S", "Y"] },
      { ikon: "🏃", depan: "AKTI", belakang: "", huruf: "F", bunyi: "Kata baku KBBI: AKTIF", audio: "", opsi: ["F", "V", "P", "B"] },
      { ikon: "🔬", depan: "PRAKTI", belakang: "", huruf: "K", bunyi: "Kata baku KBBI: PRAKTIK", audio: "", opsi: ["K", "G", "T", "H"] },
      { ikon: "📅", depan: "JA", belakang: "WAL", huruf: "D", bunyi: "Kata baku KBBI: JADWAL", audio: "", opsi: ["D", "T", "G", "B"] },
      { ikon: "⚡", depan: "ENER", belakang: "I", huruf: "G", bunyi: "Kata baku KBBI: ENERGI", audio: "", opsi: ["G", "J", "K", "Z"] }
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

  // 4. GAME PABRIK SUKU KATA
  soalSukuKata(jenjang, level) {
    const bankDasar = [
      { ikon: "👕", awal: "ba", benar: "ju", kataUtuh: "BAJU", audioKata: "kata_baju", opsi: ["ju", "ku", "la", "ti"] },
      { ikon: "📚", awal: "bu", benar: "ku", kataUtuh: "BUKU", audioKata: "kata_buku", opsi: ["ku", "ju", "ta", "pi"] },
      { ikon: "⚽", awal: "bo", benar: "la", kataUtuh: "BOLA", audioKata: "kata_bola", opsi: ["la", "ti", "sa", "da"] },
      { ikon: "👀", awal: "ma", benar: "ta", kataUtuh: "MATA", audioKata: "kata_mata", opsi: ["ta", "la", "ku", "pi"] },
      { ikon: "🍞", awal: "ro", benar: "ti", kataUtuh: "ROTI", audioKata: "kata_roti", opsi: ["ti", "ju", "sa", "da"] },
      { ikon: "🎩", awal: "to", benar: "pi", kataUtuh: "TOPI", audioKata: "", opsi: ["pi", "ku", "la", "ta"] },
      { ikon: "🐄", awal: "sa", benar: "pi", kataUtuh: "SAPI", audioKata: "", opsi: ["pi", "da", "ju", "ti"] },
      { ikon: "🐴", awal: "ku", benar: "da", kataUtuh: "KUDA", audioKata: "", opsi: ["da", "la", "pi", "ku"] }
    ];

    const bankSD12 = [
      { ikon: "🚲", awal: "se - pe", benar: "da", kataUtuh: "SEPEDA", audioKata: "", opsi: ["da", "ta", "la", "ka"] },
      { ikon: "🐇", awal: "ke - lin", benar: "ci", kataUtuh: "KELINCI", audioKata: "", opsi: ["ci", "si", "ti", "pi"] },
      { ikon: "🌈", awal: "pe - la", benar: "ngi", kataUtuh: "PELANGI", audioKata: "", opsi: ["ngi", "ni", "nyi", "gi"] },
      { ikon: "🍌", awal: "pi", benar: "sang", kataUtuh: "PISANG", audioKata: "", opsi: ["sang", "san", "kang", "lang"] },
      { ikon: "🎈", awal: "ba", benar: "lon", kataUtuh: "BALON", audioKata: "", opsi: ["lon", "lan", "ron", "ton"] },
      { ikon: "🦗", awal: "be - la", benar: "lang", kataUtuh: "BELALANG", audioKata: "", opsi: ["lang", "lan", "kang", "sang"] }
    ];

    const bankSD36 = [
      { ikon: "🌻", awal: "fo - to - sin - te", benar: "sis", kataUtuh: "FOTOSINTESIS", audioKata: "", opsi: ["sis", "tis", "mis", "lis"] },
      { ikon: "🌿", awal: "e - ko - sis", benar: "tem", kataUtuh: "EKOSISTEM", audioKata: "", opsi: ["tem", "tam", "tim", "ten"] },
      { ikon: "🚌", awal: "trans - por - ta", benar: "si", kataUtuh: "TRANSPORTASI", audioKata: "", opsi: ["si", "ti", "di", "ni"] },
      { ikon: "📖", awal: "per - pus - ta - ka", benar: "an", kataUtuh: "PERPUSTAKAAN", audioKata: "", opsi: ["an", "kan", "man", "san"] },
      { ikon: "🏛️", awal: "ke - ber - sih", benar: "an", kataUtuh: "KEBERSIHAN", audioKata: "", opsi: ["an", "kan", "tan", "pan"] },
      { ikon: "🌍", awal: "ling - ku", benar: "ngan", kataUtuh: "LINGKUNGAN", audioKata: "", opsi: ["ngan", "nan", "nyan", "gan"] }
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

  // 5. GAME IPA (SAINS ADAPTIF)
  soalIPA(jenjang, level) {
    const bankAnak = [
      { ikon: "🐟", judul: "Ikan Badut", tanya: "Tempat hidupnya di...", benar: "🌊 Laut", opsi: ["🌊 Laut", "🏜️ Gurun", "🌲 Hutan", "❄️ Kutub"] },
      { ikon: "🐫", judul: "Unta", tanya: "Tempat hidupnya di...", benar: "🏜️ Gurun Pasir", opsi: ["🏜️ Gurun Pasir", "🌊 Laut", "❄️ Kutub Es", "🌿 Rawa"] },
      { ikon: "🐧", judul: "Penguin", tanya: "Tempat hidupnya di...", benar: "❄️ Kutub Dingin", opsi: ["❄️ Kutub Dingin", "🏜️ Gurun", "🌴 Pantai", "🌋 Gunung"] },
      { ikon: "🐒", judul: "Monyet", tanya: "Makanan kesukaannya...", benar: "🍌 Pisang & Buah", opsi: ["🍌 Pisang & Buah", "🥩 Daging", "🪨 Batu", "🐟 Ikan Laut"] },
      { ikon: "🐇", judul: "Kelinci", tanya: "Makanan kesukaannya...", benar: "🥕 Wortel & Sayur", opsi: ["🥕 Wortel & Sayur", "🦴 Tulang", "🐟 Ikan", "🐝 Madu"] },
      { ikon: "👁️", judul: "Panca Indera: Mata", tanya: "Kegunaannya untuk...", benar: "👀 Melihat", opsi: ["👀 Melihat", "👂 Mendengar", "👃 Mencium", "👅 Mengecap"] }
    ];

    const bankSD12 = [
      { ikon: "🌱", judul: "Akar Tumbuhan", tanya: "Fungsi utama akar adalah...", benar: "💧 Menyerap Air", opsi: ["💧 Menyerap Air", "🌸 Membuat Biji", "☀️ Menangkap Cahaya", "🍎 Menyimpan Buah"] },
      { ikon: "🦁", judul: "Singa & Harimau", tanya: "Hewan pemakan daging disebut...", benar: "🥩 Karnivora", opsi: ["🥩 Karnivora", "🌿 Herbivora", "🍽️ Omnivora", "🦠 Pengurai"] },
      { ikon: "🐄", judul: "Sapi & Kambing", tanya: "Hewan pemakan tumbuhan disebut...", benar: "🌿 Herbivora", opsi: ["🌿 Herbivora", "🥩 Karnivora", "🍽️ Omnivora", "🌱 Produsen"] },
      { ikon: "🧊", judul: "Es Batu Dipanaskan", tanya: "Perubahan wujud padat menjadi...", benar: "💧 Cair (Mencair)", opsi: ["💧 Cair (Mencair)", "💨 Gas", "🪨 Batu", "❄️ Salju"] },
      { ikon: "🐸", judul: "Katak", tanya: "Hidup di air dan darat disebut...", benar: "💧 Amfibi", opsi: ["💧 Amfibi", "🦅 Unggas", "🐟 Pisces", "🦎 Reptil"] }
    ];

    const bankSD34 = [
      { ikon: "🌻", judul: "Tumbuhan Hijau", tanya: "Memasak makanan dibantu cahaya disebut...", benar: "☀️ Fotosintesis", opsi: ["☀️ Fotosintesis", "🌬️ Respirasi", "💧 Evaporasi", "🦋 Metamorfosis"] },
      { ikon: "🦋", judul: "Kupu-Kupu", tanya: "Urutan metamorfosis setelah ulat adalah...", benar: "🫘 Kepompong (Pupa)", opsi: ["🫘 Kepompong (Pupa)", "🥚 Telur", "🐛 Larva", "🪰 Nimfa"] },
      { ikon: "🍎", judul: "Buah Jatuh ke Tanah", tanya: "Gaya yang menarik benda ke pusat bumi...", benar: "🌍 Gaya Gravitasi", opsi: ["🌍 Gaya Gravitasi", "🧲 Gaya Magnet", "⚡ Gaya Listrik", "🛞 Gaya Gesek"] },
      { ikon: "🐝", judul: "Lebah & Bunga", tanya: "Hubungan saling menguntungkan disebut...", benar: "🤝 Mutualisme", opsi: ["🤝 Mutualisme", "🦟 Parasitisme", "🌿 Komensalisme", "⚔️ Kompetisi"] }
    ];

    const bankSD56 = [
      { ikon: "🫁", judul: "Paru-Paru Manusia", tanya: "Tempat pertukaran oksigen terjadi di...", benar: "🫧 Alveolus", opsi: ["🫧 Alveolus", "🍽️ Lambung", "🧠 Cerebrum", "🫀 Bilik Kiri"] },
      { ikon: "🪐", judul: "Tata Surya", tanya: "Planet terbesar di tata surya adalah...", benar: "🟠 Jupiter", opsi: ["🟠 Jupiter", "🔴 Mars", "🔵 Neptunus", "🟡 Venus"] },
      { ikon: "💡", judul: "Rangkaian Listrik", tanya: "Lampu rumah dipasang secara...", benar: "🔌 Paralel", opsi: ["🔌 Paralel", "🔗 Seri", "🔋 Terbuka", "🧲 Induksi"] },
      { ikon: "🌵", judul: "Kaktus di Gurun", tanya: "Daun berbentuk duri berfungsi untuk...", benar: "💧 Kurangi Penguapan", opsi: ["💧 Kurangi Penguapan", "🌬️ Menangkap Angin", "❄️ Mendinginkan Akar", "🐝 Mengundang Lebah"] }
    ];

    let kolam = bankAnak;
    if (jenjang === "SD1" || jenjang === "SD2") kolam = level === "mudah" ? bankAnak.slice(3) : bankSD12;
    else if (jenjang === "SD3" || jenjang === "SD4") kolam = bankSD34;
    else if (jenjang === "SD5" || jenjang === "SD6") kolam = bankSD56;

    const item = this.pilihAcak(kolam);
    return { ...item, opsi: this.acak(item.opsi) };
  },

  // 6. GAME IPS & SOSIAL ADAPTIF
  soalIPS(jenjang, level) {
    const bankAnak = [
      { ikon: "🩺 🏥", judul: "Mengobati Orang Sakit", tanya: "Siapakah profesi ini?", benar: "👩‍⚕️ Dokter", opsi: ["👩‍⚕️ Dokter", "👨‍🚒 Pemadam", "👨‍🍳 Koki", "👨‍✈️ Pilot"] },
      { ikon: "🚒 🧯", judul: "Memadamkan Api Kebakaran", tanya: "Siapakah profesi ini?", benar: "👨‍🚒 Pemadam", opsi: ["👨‍🚒 Pemadam", "👮 Polisi", "👩‍🏫 Guru", "👨‍🌾 Petani"] },
      { ikon: "📚 ✏️", judul: "Mengajar Siswa di Sekolah", tanya: "Siapakah profesi ini?", benar: "👩‍🏫 Guru", opsi: ["👩‍🏫 Guru", "👨‍🚀 Astronot", "👩‍⚕️ Dokter", "⚓ Nelayan"] },
      { ikon: "🌾 🚜", judul: "Menanam Padi di Sawah", tanya: "Siapakah profesi 
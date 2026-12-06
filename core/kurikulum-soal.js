/**
 * core/kurikulum-soal.js — Jembatan Soal PR Kustom Orang Tua (Offline LocalStorage)
 */
(function () {
  const KUNCI_STORAGE = "db_soal_kustom_v1";

  function bacaDataMentah() {
    try {
      const raw = localStorage.getItem(KUNCI_STORAGE);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      if (parsed && typeof parsed === "object") {
        const gabungan = [];
        Object.entries(parsed).forEach(([gId, daftar]) => {
          if (Array.isArray(daftar)) {
            daftar.forEach((item, idx) => {
              gabungan.push({ id: item.id || `${gId}_${idx}`, gameId: gId, ...item });
            });
          }
        });
        return gabungan;
      }
    } catch (e) {}
    return [];
  }

  function simpanDataMentah(daftar) {
    try {
      localStorage.setItem(KUNCI_STORAGE, JSON.stringify(daftar));
      return true;
    } catch (e) {
      return false;
    }
  }

  function acak(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function normalisasiItem(item) {
    const jawaban = String(item.jawaban ?? "").trim();
    let opsi = Array.isArray(item.opsi) && item.opsi.length >= 2
      ? item.opsi.map(o => String(o).trim())
      : [jawaban];

    if (!opsi.includes(jawaban) && jawaban) {
      opsi.unshift(jawaban);
    }

    return {
      id: item.id || String(Date.now()),
      gameId: item.gameId || "",
      jenjang: (item.jenjang || "").toUpperCase(),
      level: (item.level || "").toLowerCase(),
      pertanyaan: item.pertanyaan || "Jawab pertanyaan berikut:",
      visual: item.visual || "",
      jawaban,
      opsi: acak(Array.from(new Set(opsi)))
    };
  }

  window.KurikulumSoal = {
    ambilSemuaKustom() {
      return bacaDataMentah().map(normalisasiItem);
    },

    ambilSoalKustom(gameId) {
      if (!gameId) return [];
      return bacaDataMentah()
        .filter(item => item.gameId === gameId)
        .map(normalisasiItem);
    },

    ambilSoalGame(gameId, jenjang = "", level = "") {
      const j = String(jenjang || "").toUpperCase();
      const l = String(level || "").toLowerCase();
      return bacaDataMentah()
        .filter(item => {
          if (item.gameId !== gameId) return false;
          const cocokJenjang = !item.jenjang || !j || item.jenjang.toUpperCase() === j;
          const cocokLevel = !item.level || !l || item.level.toLowerCase() === l;
          return cocokJenjang && cocokLevel;
        })
        .map(normalisasiItem);
    },

    tambahSoalKustom(soalBaru) {
      const daftar = bacaDataMentah();
      const entri = {
        id: soalBaru.id || `pr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        gameId: soalBaru.gameId || "",
        jenjang: (soalBaru.jenjang || "").toUpperCase(),
        level: (soalBaru.level || "").toLowerCase(),
        pertanyaan: String(soalBaru.pertanyaan || "").trim(),
        visual: String(soalBaru.visual || "").trim(),
        jawaban: String(soalBaru.jawaban || "").trim(),
        opsi: Array.isArray(soalBaru.opsi) ? soalBaru.opsi : []
      };
      daftar.push(entri);
      simpanDataMentah(daftar);
      return entri;
    },

    hapusSoalKustom(id) {
      const daftar = bacaDataMentah().filter(item => String(item.id) !== String(id));
      return simpanDataMentah(daftar);
    }
  };
})();

/**
 * core/split-screen.js — Mesin Split-Screen Simultan (2–4 Pemain) Terpusat
 */
(function () {
  const Q = new URLSearchParams(window.location.search);
  const MODE = Q.get("mode") || "solo";
  const JML_PEMAIN = Math.min(4, Math.max(2, parseInt(Q.get("pemain") || "2", 10)));
  const TIM = Q.get("tim") || "vs";

  let konfigurasi = null;
  let pemain = [];
  let soalZona = [];
  let rondeKe = 0;
  let totalTarget = 10;
  let rondeTerkunci = false;
  let selesaiFlag = false;

  function isAktif() {
    return MODE === "split";
  }

  function bunyi(jenis) {
    if (!window.AudioAI) return;
    try {
      if (jenis === "selesai") {
        if (window.AudioAI.playSelesai) window.AudioAI.playSelesai();
        else if (window.AudioAI.sfx) window.AudioAI.sfx("menang");
      } else if (window.AudioAI.sfx) {
        window.AudioAI.sfx(jenis);
      }
    } catch (e) {}
  }

  function terapkanTemaProfil() {
    const profil = window.SistemProfil?.ambilProfilAktif?.();
    if (profil?.temaAktif && window.UIAnak?.terapkanTema) {
      window.UIAnak.terapkanTema(profil.temaAktif);
    }
  }

  function suntikGaya() {
    if (document.getElementById("split-core-style")) return;
    const style = document.createElement("style");
    style.id = "split-core-style";
    style.textContent = `
      html.split-core-lock, body.split-core-aktif {
        margin: 0 !important;
        padding: 0 !important;
        height: 100dvh !important;
        width: 100vw !important;
        overflow: hidden !important;
        user-select: none !important;
        -webkit-tap-highlight-color: transparent;
      }
      body.split-core-aktif > *:not(.split-core-el) {
        display: none !important;
      }
      #split-core-wadah {
        height: 100dvh;
        width: 100vw;
        padding: 6px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .sc-baris {
        flex: 1;
        display: grid;
        gap: 6px;
        min-height: 0;
      }
      .sc-baris.kolom-1 { grid-template-columns: 1fr; }
      .sc-baris.kolom-2 { grid-template-columns: 1fr 1fr; }

      .sc-bilah-tengah {
        height: 36px;
        flex-shrink: 0;
        background: var(--bg-kartu, #FFF);
        border: 2px solid #CBD5E1;
        border-radius: 12px;
        padding: 0 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-weight: 900;
        font-size: 0.85rem;
      }
      .sc-btn-mini {
        border: none;
        border-radius: 8px;
        padding: 4px 10px;
        font-weight: 900;
        font-size: 0.8rem;
        color: #FFF;
        cursor: pointer;
      }
      .sc-zona {
        background: var(--bg-kartu, #FFF);
        border: 3px solid #CBD5E1;
        border-radius: 16px;
        padding: 8px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 0;
        overflow: hidden;
        transition: border-color 0.15s, background-color 0.15s, opacity 0.15s;
      }
      .sc-zona.terbalik { transform: rotate(180deg); }
      .sc-zona.menang { border-color: #22C55E; background: rgba(34, 197, 94, 0.12); }
      .sc-zona.beku { opacity: 0.55; }

      .sc-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-weight: 900;
        font-size: 0.84rem;
        flex-shrink: 0;
      }
      .sc-skor {
        background: #FFD54F;
        color: #3E2723;
        padding: 2px 8px;
        border-radius: 99px;
        font-size: 0.8rem;
        flex-shrink: 0;
      }
      .sc-konten {
        flex: 1;
        background: var(--bg-arena, #F1F5F9);
        border-radius: 12px;
        padding: 6px 8px;
        margin: 4px 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        overflow: hidden;
        min-height: 0;
      }
      .sc-visual {
        font-size: clamp(1.3rem, 4.2vw, 2rem);
        font-weight: 900;
        line-height: 1.15;
        margin-bottom: 2px;
      }
      .sc-tanya {
        font-weight: 900;
        font-size: clamp(0.82rem, 2.5vw, 1rem);
        line-height: 1.25;
      }
      .sc-opsi-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 5px;
        flex-shrink: 0;
      }
      .sc-btn-opsi {
        padding: 6px 4px;
        font-size: clamp(0.84rem, 2.7vw, 1.08rem);
        font-weight: 900;
        line-height: 1.15;
        border-radius: 10px;
        border: 2px solid #CBD5E1;
        background: var(--bg-kartu, #FFF);
        color: var(--teks-utama, #1E293B);
        cursor: pointer;
        min-height: 38px;
        word-break: break-word;
      }
      .sc-btn-opsi:active { transform: scale(0.95); }
      .sc-btn-opsi.benar { background: #22C55E !important; border-color: #15803D !important; color: #FFF !important; }
      .sc-btn-opsi.salah { background: #EF4444 !important; border-color: #B91C1C !important; color: #FFF !important; }

      #split-core-selesai {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.86);
        z-index: 9999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 14px;
      }
      .sc-kartu-selesai {
        max-width: 450px;
        width: 100%;
        text-align: center;
        padding: 20px 16px;
      }
    `;
    document.head.appendChild(style);
  }

  function bangunAntarmuka() {
    document.documentElement.classList.add("split-core-lock");
    document.body.classList.add("split-core-aktif");

    const daftarUser = (Q.get("users") || "")
      .split(",")
      .map(s => s.trim().toUpperCase())
      .filter(Boolean);

    pemain = [];
    for (let i = 0; i < JML_PEMAIN; i++) {
      const u = daftarUser[i] || "";
      pemain.push({
        username: u,
        nama: u || `Pemain ${i + 1}`,
        benar: 0,
        salah: 0,
        bekuSampai: 0
      });
    }

    const perPemainCoop = konfigurasi.targetCoopPerPemain || 5;
    totalTarget = TIM === "coop" ? JML_PEMAIN * perPemainCoop : (konfigurasi.totalRondeVS || 10);

    let indeksAtas = [1];
    let indeksBawah = [0];
    if (JML_PEMAIN === 3) {
      indeksAtas = [1];
      indeksBawah = [0, 2];
    } else if (JML_PEMAIN >= 4) {
      indeksAtas = [1, 3];
      indeksBawah = [0, 2];
    }

    const buatZona = (idx, terbalik) => `
      <div id="sc-zona-${idx}" class="sc-zona ${terbalik ? "terbalik" : ""}">
        <div class="sc-header">
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${pemain[idx].nama}</span>
          <span class="sc-skor" id="sc-skor-${idx}">⭐ 0</span>
        </div>
        <div class="sc-konten">
          <div class="sc-visual" id="sc-visual-${idx}"></div>
          <div class="sc-tanya" id="sc-tanya-${idx}">Siap...</div>
        </div>
        <div class="sc-opsi-grid" id="sc-opsi-${idx}"></div>
      </div>
    `;

    const wadah = document.createElement("div");
    wadah.id = "split-core-wadah";
    wadah.className = "split-core-el";
    wadah.innerHTML = `
      <div class="sc-baris kolom-${indeksAtas.length}">
        ${indeksAtas.map(i => buatZona(i, true)).join("")}
      </div>
      <div class="sc-bilah-tengah">
        <button class="sc-btn-mini" style="background:#64748B;" id="sc-btn-keluar">⬅️ Keluar</button>
        <span id="sc-status-tengah">⚔️ Ronde 1 / ${totalTarget}</span>
        <button class="sc-btn-mini" style="background:var(--aksen-kedua, #0288D1);" id="sc-btn-suara">🔊</button>
      </div>
      <div class="sc-baris kolom-${indeksBawah.length}">
        ${indeksBawah.map(i => buatZona(i, false)).join("")}
      </div>
    `;

    const modalSelesai = document.createElement("div");
    modalSelesai.id = "split-core-selesai";
    modalSelesai.className = "split-core-el";
    modalSelesai.innerHTML = `
      <div class="kartu-tema sc-kartu-selesai">
        <div style="font-size:3.5rem;">🏆</div>
        <h2 style="margin:6px 0; font-size:1.4rem;">Permainan Selesai!</h2>
        <p id="sc-ringkasan" style="font-size:1.05rem; font-weight:800; line-height:1.6; margin:12px 0 18px;"></p>
        <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
          <button class="tombol-anak" onclick="window.location.reload()">🔄 Main Lagi</button>
          <button class="tombol-anak" style="background:var(--aksen-kedua, #0288D1);" onclick="window.location.href='../'">🏠 Beranda</button>
        </div>
      </div>
    `;

    document.body.appendChild(wadah);
    document.body.appendChild(modalSelesai);

    document.getElementById("sc-btn-keluar").onclick = () => {
      window.location.href = "../";
    };
    const btnSuara = document.getElementById("sc-btn-suara");
    if (window.AudioAI?.isMuted) {
      btnSuara.textContent = window.AudioAI.isMuted() ? "🔇" : "🔊";
    }
    btnSuara.onclick = () => {
      if (!window.AudioAI) return;
      const muted = window.AudioAI.toggleMute();
      btnSuara.textContent = muted ? "🔇" : "🔊";
      if (!muted) bunyi("klik");
    };
  }

  function muatSoalKeZona(idx, soal) {
    soalZona[idx] = soal;
    const zona = document.getElementById(`sc-zona-${idx}`);
    if (!zona) return;
    zona.classList.remove("menang", "beku");

    const elVis = document.getElementById(`sc-visual-${idx}`);
    elVis.textContent = soal.visual || "";
    elVis.style.display = soal.visual ? "block" : "none";

    document.getElementById(`sc-tanya-${idx}`).textContent = soal.pertanyaan || "";

    const wadahOpsi = document.getElementById(`sc-opsi-${idx}`);
    wadahOpsi.innerHTML = "";
    (soal.opsi || []).forEach(pilihan => {
      const btn = document.createElement("button");
      btn.className = "sc-btn-opsi";
      btn.textContent = pilihan;
      btn.onclick = () => tanganiJawab(idx, btn, pilihan);
      wadahOpsi.appendChild(btn);
    });
  }

  function mulaiRonde() {
    if (selesaiFlag) return;

    if (TIM === "coop") {
      const totalTim = pemain.reduce((acc, p) => acc + p.benar, 0);
      document.getElementById("sc-status-tengah").textContent = `🤝 Bintang Tim: ${totalTim} / ${totalTarget}`;
      if (totalTim >= totalTarget) {
        selesaikan();
        return;
      }
      for (let i = 0; i < JML_PEMAIN; i++) {
        if (!soalZona[i]) {
          muatSoalKeZona(i, konfigurasi.buatSoal(totalTim + i));
        }
      }
    } else {
      if (rondeKe >= totalTarget) {
        selesaikan();
        return;
      }
      rondeTerkunci = false;
      document.getElementById("sc-status-tengah").textContent = `⚔️ Ronde ${rondeKe + 1} / ${totalTarget}`;
      const soalBersama = konfigurasi.buatSoal(rondeKe);
      for (let i = 0; i < JML_PEMAIN; i++) {
        pemain[i].bekuSampai = 0;
        muatSoalKeZona(i, soalBersama);
      }
    }
  }

  function tanganiJawab(idx, btn, pilihan) {
    if (selesaiFlag) return;
    const p = pemain[idx];
    const soal = soalZona[idx];
    if (!p || !soal) return;

    if (Date.now() < p.bekuSampai) return;
    if (TIM === "vs" && rondeTerkunci) return;

    const benar = String(pilihan).trim() === String(soal.jawaban).trim();
    const zona = document.getElementById(`sc-zona-${idx}`);

    if (benar) {
      btn.classList.add("benar");
      zona.classList.add("menang");
      p.benar += 1;
      document.getElementById(`sc-skor-${idx}`).textContent = `⭐ ${p.benar}`;
      bunyi("benar");

      if (TIM === "coop") {
        p.bekuSampai = Date.now() + 450;
        const totalTim = pemain.reduce((acc, item) => acc + item.benar, 0);
        document.getElementById("sc-status-tengah").textContent = `🤝 Bintang Tim: ${totalTim} / ${totalTarget}`;
        if (totalTim >= totalTarget) {
          setTimeout(selesaikan, 500);
        } else {
          setTimeout(() => {
            if (!selesaiFlag) muatSoalKeZona(idx, konfigurasi.buatSoal(totalTim + idx));
          }, 450);
        }
      } else {
        rondeTerkunci = true;
        rondeKe += 1;
        setTimeout(mulaiRonde, 750);
      }
    } else {
      btn.classList.add("salah");
      p.salah += 1;
      p.bekuSampai = Date.now() + 1200;
      zona.classList.add("beku");
      bunyi("salah");

      setTimeout(() => {
        if (!selesaiFlag && !(TIM === "vs" && rondeTerkunci)) {
          btn.classList.remove("salah");
          zona.classList.remove("beku");
        }
      }, 1200);
    }
  }

  async function selesaikan() {
    if (selesaiFlag) return;
    selesaiFlag = true;
    bunyi("selesai");

    if (window.MesinMultiplayer?.catatProgresMabar) {
      await window.MesinMultiplayer.catatProgresMabar(konfigurasi.gameId, pemain, TIM);
    }

    const headerTim = TIM === "coop" ? "🤝 Kerja Sama Tim Selesai!<br>" : "";
    document.getElementById("sc-ringkasan").innerHTML =
      headerTim +
      pemain
        .map(p => `${p.nama}: ⭐ ${p.benar} Benar${p.username ? " (Tersimpan)" : ""}`)
        .join("<br>");

    document.getElementById("split-core-selesai").style.display = "flex";
  }

  function aktifkan(opsi) {
    if (!isAktif()) return false;
    konfigurasi = opsi;
    window.addEventListener("profil-siap", terapkanTemaProfil);
    terapkanTemaProfil();
    suntikGaya();
    bangunAntarmuka();
    mulaiRonde();
    return true;
  }

  window.MesinSplitScreen = {
    isAktif,
    aktifkan
  };
})();

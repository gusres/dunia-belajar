// =========================================================
// MESIN TAMPILAN, 8 TEMA, ERGONOMI SENTUH, & SCREEN-TIME
// =========================================================

window.DAFTAR_TEMA = [
  { id: "kartun-2d", nama: "Kartun 2D", ikon: "🎨" },
  { id: "kartun-3d", nama: "Kartun 3D", ikon: "🧸" },
  { id: "retro-16bit", nama: "Retro 16-Bit", ikon: "👾" },
  { id: "roblox-obby", nama: "Roblox Obby", ikon: "🧱" },
  { id: "minecraft-voxel", nama: "Minecraft Voxel", ikon: "⛏️" },
  { id: "luar-angkasa", nama: "Luar Angkasa", ikon: "🚀" },
  { id: "kawaii-pastel", nama: "Kawaii Pastel", ikon: "🌸" },
  { id: "komik-hero", nama: "Komik Hero", ikon: "💥" }
];

const UIAnak = {
  // 1. Terapkan tema aktif dari profil
  terapkanTema(idTema) {
    const temaFinal = idTema || localStorage.getItem("tema_aktif_cadangan") || "kartun-2d";
    document.documentElement.setAttribute("data-tema", temaFinal);
    localStorage.setItem("tema_aktif_cadangan", temaFinal);
  },

  sinkronTemaProfil() {
    if (window.SistemProfil) {
      const profil = window.SistemProfil.ambilProfilAktif();
      if (profil && profil.temaAktif) {
        this.terapkanTema(profil.temaAktif);
        return;
      }
    }
    this.terapkanTema();
  },

  // 2. Pengaman Ketuk Beruntun (Input Cooldown 0,7 detik)
  aktifkanCooldown(elemenTarget, durasiMs = 700) {
    if (!elemenTarget) return;
    elemenTarget.classList.add("terkunci-sentuh");
    setTimeout(() => {
      elemenTarget.classList.remove("terkunci-sentuh");
    }, durasiMs);
  },

  // 3. Efek Perayaan Jawaban Benar (Konfeti Ringan)
  rayakanBenar(elemenKartu = null) {
    if (elemenKartu) {
      elemenKartu.classList.remove("animasi-benar");
      void elemenKartu.offsetWidth;
      elemenKartu.classList.add("animasi-benar");
    }

    const warnaKonfeti = ["#FF5252", "#FFCA28", "#66BB6A", "#29B6F6", "#AB47BC"];
    const tengahX = window.innerWidth / 2;
    const tengahY = window.innerHeight / 2;

    for (let i = 0; i < 18; i++) {
      const partikel = document.createElement("div");
      partikel.className = "partikel-konfeti";
      partikel.style.backgroundColor = warnaKonfeti[i % warnaKonfeti.length];
      partikel.style.left = tengahX + "px";
      partikel.style.top = tengahY + "px";

      const sudut = Math.random() * Math.PI * 2;
      const jarak = 60 + Math.random() * 140;
      partikel.style.setProperty("--dx", Math.cos(sudut) * jarak + "px");
      partikel.style.setProperty("--dy", Math.sin(sudut) * jarak + "px");

      document.body.appendChild(partikel);
      setTimeout(() => partikel.remove(), 1000);
    }
  },

  efekSalah(elemenKartu) {
    if (!elemenKartu) return;
    elemenKartu.classList.remove("animasi-salah");
    void elemenKartu.offsetWidth;
    elemenKartu.classList.add("animasi-salah");
  },

  // 4. Layar Wajib Mendatar (Landscape) untuk Arena Game
  aktifkanWajibLandscape() {
    if (document.getElementById("overlay-landscape")) return;

    const overlay = document.createElement("div");
    overlay.id = "overlay-landscape";
    overlay.innerHTML = `
      <div class="ikon-putar">📱</div>
      <h2 style="margin: 16px 0 8px;">Putar HP Kamu Ya!</h2>
      <p style="max-width: 320px; opacity: 0.9;">Miringkan layar HP ke posisi tidur (mendatar) supaya tombol permainannya besar dan nyaman dimainkan.</p>
    `;
    document.body.appendChild(overlay);

    const cekOrientasi = () => {
      const isPortrait = window.innerHeight > window.innerWidth;
      overlay.style.display = isPortrait ? "flex" : "none";
    };

    window.addEventListener("resize", cekOrientasi);
    cekOrientasi();
  },

  // 5. Pengingat Batas Waktu Bermain (Screen-Time dengan PIN Orang Tua)
  mulaiPantauScreenTime() {
    if (document.getElementById("overlay-screentime")) return;

    const overlay = document.createElement("div");
    overlay.id = "overlay-screentime";
    overlay.innerHTML = `
      <div style="font-size: 4rem;">😴</div>
      <h2 style="margin: 12px 0 8px;">Waktunya Istirahat Mata!</h2>
      <p style="max-width: 340px; margin-bottom: 16px;">Kamu sudah bermain cukup lama hari ini. Istirahatkan mata sebentar ya, atau minta Ayah/Bunda memasukkan PIN untuk lanjut.</p>
      <div style="display: flex; gap: 8px; justify-content: center;">
        <input id="input-pin-ortu" type="password" inputmode="numeric" maxlength="4" placeholder="PIN (1234)" style="padding: 12px; border-radius: 12px; border: none; width: 130px; text-align: center; font-size: 1.1rem;">
        <button id="btn-buka-pin" class="tombol-anak">Buka</button>
      </div>
      <p id="pesan-pin-salah" style="color: #FF8A80; margin-top: 8px; font-size: 0.9rem;"></p>
    `;
    document.body.appendChild(overlay);

    document.getElementById("btn-buka-pin").onclick = () => {
      const profil = window.SistemProfil ? window.SistemProfil.ambilProfilAktif() : null;
      const pinBenar = (profil && profil.pinOrangTua) ? profil.pinOrangTua : "1234";
      const inputPin = document.getElementById("input-pin-ortu").value;

      if (inputPin === pinBenar) {
        sessionStorage.setItem("detik_bermain_sesi", "0");
        overlay.style.display = "none";
        document.getElementById("input-pin-ortu").value = "";
        document.getElementById("pesan-pin-salah").textContent = "";
      } else {
        document.getElementById("pesan-pin-salah").textContent = "PIN belum tepat, coba tanya Ayah/Bunda.";
      }
    };

    setInterval(() => {
      const profil = window.SistemProfil ? window.SistemProfil.ambilProfilAktif() : null;
      const batasMenit = (profil && profil.batasWaktuMenit) ? profil.batasWaktuMenit : 30;
      let detikBerjalan = parseInt(sessionStorage.getItem("detik_bermain_sesi") || "0", 10);
      detikBerjalan += 10;
      sessionStorage.setItem("detik_bermain_sesi", String(detikBerjalan));

      if (detikBerjalan >= batasMenit * 60) {
        overlay.style.display = "flex";
      }
    }, 10000);
  }
};

// Otomatis aktifkan tema dan pantauan waktu saat halaman dimuat
UIAnak.sinkronTemaProfil();
window.addEventListener("profil-siap", () => UIAnak.sinkronTemaProfil());
window.addEventListener("DOMContentLoaded", () => {
  UIAnak.mulaiPantauScreenTime();
});

window.UIAnak = UIAnak;

// ============================================================================
// EKSTENSI AVATAR TIER (BINGKAI WARNA & LENCANA) UNTUK ARENA PERMAINAN
// ============================================================================
(function initAvatarArenaUI() {
  const IKON_AVATAR_100 = [
    "🐰", "🐶", "🐱", "🐻", "🐼", "🐨", "🐸", "🐷", "🐮", "🐔",
    "🐥", "🐤", "🐧", "🦆", "🐦", "🦉", "🐢", "🦀", "🐙", "🐝",
    "🐞", "🦋", "🐌", "🐛", "🦖", "🦕", "🐉", "🐊", "🦎", "🦊",
    "🦝", "🐿️", "🦔", "🐹", "🐭", "🦘", "🦡", "🦁", "🐺", "🐗",
    "🐎", "🦓", "🦒", "🐂", "🐃", "🐪", "🐫", "🦙", "🐐", "🐑",
    "🦌", "🐕", "🐈", "🐅", "🐆", "🦍", "🐒", "🐘", "🦏", "🦛",
    "🦃", "🐓", "🦚", "🦜", "🦢", "🦩", "🕊️", "🦅", "🦈", "🐬",
    "🤖", "👾", "👽", "👻", "🤡", "🤠", "🕵️", "🧙", "🧚", "🧜",
    "🦸", "🦹", "🧑‍🚀", "🧑‍🔬", "🧑‍🎨", "🧑‍🚒", "🤴", "👸", "🐲", "🦄",
    "🐳", "🐋", "🐠", "🐡", "🦑", "🦞", "🦐", "🧑‍✈️", "🧑‍🎓", "👑"
  ];

  const GAYA_TIER_10 = [
    { gelar: "Pemula",     tier: "Tier 1", gayaKode: "s0", bg: "#EFF6FF", border: "#60A5FA", teks: "#1E3A8A", badge: "✨" },
    { gelar: "Ceria",      tier: "Tier 1", gayaKode: "s1", bg: "#ECFDF5", border: "#34D399", teks: "#065F46", badge: "🌿" },
    { gelar: "Tangkas",    tier: "Tier 2", gayaKode: "s2", bg: "#FEFCE8", border: "#F59E0B", teks: "#78350F", badge: "☀️" },
    { gelar: "Petualang",  tier: "Tier 2", gayaKode: "s3", bg: "#FFF1F2", border: "#FB7185", teks: "#881337", badge: "🌺" },
    { gelar: "Ksatria",    tier: "Tier 3", gayaKode: "s4", bg: "#E0E7FF", border: "#4F46E5", teks: "#312E81", badge: "💠" },
    { gelar: "Pahlawan",   tier: "Tier 3", gayaKode: "s5", bg: "#F1F5F9", border: "#64748B", teks: "#1E293B", badge: "🥈" },
    { gelar: "Ajaib",      tier: "Tier 4", gayaKode: "s6", bg: "#F3E8FF", border: "#9333EA", teks: "#581C87", badge: "🔮" },
    { gelar: "Bintang",    tier: "Tier 4", gayaKode: "s7", bg: "#D1FAE5", border: "#059669", teks: "#064E3B", badge: "💚" },
    { gelar: "Maha",       tier: "Tier 5", gayaKode: "s8", bg: "#FEF3C7", border: "#D97706", teks: "#78350F", badge: "👑" },
    { gelar: "Legendaris", tier: "Tier 5", gayaKode: "s9", bg: "#FDF2F8", border: "#E11D48", teks: "#831843", badge: "🌈" }
  ];

  // 1. Suntikkan CSS bingkai s0-s9 & efek kilau otomatis ke seluruh halaman game
  function suntikCssBingkaiAvatar() {
    if (document.getElementById("css-bingkai-avatar-arena")) return;
    const style = document.createElement("style");
    style.id = "css-bingkai-avatar-arena";
    style.textContent = `
      .avatar-tier-arena {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        flex-shrink: 0;
        user-select: none;
        box-shadow: 0 3px 8px rgba(15, 23, 42, 0.14);
      }
      .avatar-tier-badge {
        position: absolute;
        bottom: -4px;
        right: -5px;
        background: #FFFFFF;
        border: 1.5px solid #CBD5E1;
        border-radius: 99px;
        font-size: 0.65em;
        line-height: 1.2;
        padding: 0 3px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.18);
        z-index: 2;
      }
      .bingkai-s0 { border: 2.5px solid #60A5FA !important; }
      .bingkai-s1 { border: 2.5px dashed #34D399 !important; }
      .bingkai-s2 { border: 2.5px solid #F59E0B !important; }
      .bingkai-s3 { border: 2.5px dotted #FB7185 !important; }
      .bingkai-s4 { border: 3.5px double #4F46E5 !important; }
      .bingkai-s5 { border: 3px solid #64748B !important; box-shadow: inset 0 0 0 1.5px #CBD5E1, 0 3px 8px rgba(15,23,42,0.14); }
      .bingkai-s6 { border: 3px solid #9333EA !important; box-shadow: 0 0 10px rgba(147, 51, 234, 0.32); }
      .bingkai-s7 { border: 3px solid #059669 !important; box-shadow: inset 0 0 0 1.5px #6EE7B7, 0 3px 8px rgba(15,23,42,0.14); }
      .bingkai-s8 {
        border: 3px solid #D97706 !important;
        background-image: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #FEF3C7 100%) !important;
        box-shadow: 0 0 12px rgba(245, 158, 11, 0.45);
      }
      .bingkai-s9 {
        border: 3px solid transparent !important;
        background-origin: border-box !important;
        background-clip: padding-box, border-box !important;
        background-image:
          linear-gradient(180deg, #FFF1F2, #FEFCE8),
          linear-gradient(135deg, #EF4444, #F59E0B, #10B981, #3B82F6, #8B5CF6) !important;
        box-shadow: 0 0 14px rgba(236, 72, 153, 0.42);
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  // 2. Ambil metadata lengkap tier avatar dari emoji atau profil
  function ambilInfoAvatar(ikonAtauProfil) {
    let ikon = "🐰";
    if (typeof ikonAtauProfil === "string" && ikonAtauProfil.trim()) {
      ikon = ikonAtauProfil.trim();
    } else if (ikonAtauProfil && typeof ikonAtauProfil === "object") {
      ikon = ikonAtauProfil.avatar || "🐰";
    } else {
      try {
        const kode = localStorage.getItem("db_kode_profil_aktif_v1");
        const semua = JSON.parse(localStorage.getItem("db_semua_profil_v1") || "{}");
        if (kode && semua[kode]?.avatar) ikon = semua[kode].avatar;
      } catch (_) {}
    }

    const idx = IKON_AVATAR_100.indexOf(ikon);
    const posisi = idx >= 0 ? idx : 0;
    const tierIdx = Math.min(9, Math.floor(posisi / 10));
    const gaya = GAYA_TIER_10[tierIdx];
    const kodeAngka = String(posisi + 1).padStart(3, "0");

    return {
      ikon,
      nomor: posisi + 1,
      kodeAngka,
      nama: `${gaya.gelar} #${kodeAngka}`,
      gelar: gaya.gelar,
      tier: gaya.tier,
      gayaKode: gaya.gayaKode,
      badge: gaya.badge,
      warnaBg: gaya.bg,
      warnaBorder: gaya.border,
      warnaTeks: gaya.teks
    };
  }

  // 3. Helper HTML untuk HUD, papan skor, lobi mabar & hasil akhir game
  function buatHtmlAvatar(ikonAtauProfil, opsi = {}) {
    suntikCssBingkaiAvatar();
    const info = ambilInfoAvatar(ikonAtauProfil);
    const ukuran = Number(opsi.ukuran || 46);
    const fontIkon = Math.round(ukuran * 0.56);
    const fontBadge = Math.max(10, Math.round(ukuran * 0.28));

    return `
      <span
        class="avatar-tier-arena bingkai-${info.gayaKode} ${opsi.kelasTambahan || ""}"
        style="width:${ukuran}px; height:${ukuran}px; background:${info.warnaBg}; font-size:${fontIkon}px;"
        title="${info.nama} (${info.tier})"
      >
        <span>${info.ikon}</span>
        <span class="avatar-tier-badge" style="font-size:${fontBadge}px;">${info.badge}</span>
      </span>
    `;
  }

  // 4. Helper HTML5 Canvas untuk menggambar karakter pelari berbingkai di atas <canvas>
  function gambarAvatarCanvas(ctx, ikonAtauProfil, x, y, radius = 26, opsi = {}) {
    if (!ctx) return;
    const info = ambilInfoAvatar(ikonAtauProfil);
    ctx.save();

    // Latar lingkaran & bayangan
    ctx.shadowColor = (info.gayaKode === "s8" || info.gayaKode === "s9")
      ? "rgba(245, 158, 11, 0.55)"
      : "rgba(15, 23, 42, 0.24)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = info.warnaBg;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Bingkai luar sesuai tier
    ctx.lineWidth = Math.max(2.5, radius * 0.14);
    if (info.gayaKode === "s1") ctx.setLineDash([5, 3]);
    else if (info.gayaKode === "s3") ctx.setLineDash([2, 3]);

    if (info.gayaKode === "s9") {
      const grad = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
      grad.addColorStop(0, "#EF4444");
      grad.addColorStop(0.25, "#F59E0B");
      grad.addColorStop(0.5, "#10B981");
      grad.addColorStop(0.75, "#3B82F6");
      grad.addColorStop(1, "#8B5CF6");
      ctx.strokeStyle = grad;
    } else {
      ctx.strokeStyle = info.warnaBorder;
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Cincin dalam untuk tier tinggi (s4, s5, s7, s8)
    if (["s4", "s5", "s7", "s8"].includes(info.gayaKode)) {
      ctx.beginPath();
      ctx.arc(x, y, radius - ctx.lineWidth * 0.95, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
      ctx.stroke();
    }

    // Ikon karakter di tengah (mendukung balikHorizontal agar menghadap arah lari)
    ctx.save();
    ctx.translate(x, y + radius * 0.05);
    if (opsi.balikHorizontal) ctx.scale(-1, 1);
    ctx.font = `${Math.round(radius * 1.18)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#000000";
    ctx.fillText(info.ikon, 0, 0);
    ctx.restore();

    // Lencana tier di sudut kanan bawah
    const bx = x + radius * 0.72;
    const by = y + radius * 0.72;
    const br = Math.max(8, radius * 0.36);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = info.warnaBorder;
    ctx.stroke();

    ctx.font = `${Math.round(br * 1.18)}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(info.badge, bx, by + 0.5);
    ctx.restore();
  }

  // 5. Otomatis mempercantik elemen avatar yang memakai atribut data-avatar-pemain
  function segarkanAvatarDOM() {
    suntikCssBingkaiAvatar();
    document.querySelectorAll("[data-avatar-pemain]").forEach(el => {
      const ikon = el.getAttribute("data-avatar-pemain") || el.textContent.trim();
      const ukuran = Number(el.getAttribute("data-ukuran") || 44);
      el.innerHTML = buatHtmlAvatar(ikon, { ukuran });
    });
  }

  window.UIAnak = window.UIAnak || {};
  window.UIAnak.ambilInfoAvatar = ambilInfoAvatar;
  window.UIAnak.buatHtmlAvatar = buatHtmlAvatar;
  window.UIAnak.gambarAvatarCanvas = gambarAvatarCanvas;
  window.UIAnak.segarkanAvatarDOM = segarkanAvatarDOM;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", suntikCssBingkaiAvatar);
  } else {
    suntikCssBingkaiAvatar();
  }
})();

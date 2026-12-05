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
  // Jika halaman berada di dalam folder games/, wajibkan orientasi mendatar
  if (window.location.pathname.includes("/games/")) {
    UIAnak.aktifkanWajibLandscape();
  }
});

window.UIAnak = UIAnak;

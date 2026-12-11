/* =========================================
   Modul Arsip Dokumen
   ========================================= */

let SEMUA_ARSIP = [];
let kategoriAktif = "";

const IKON_KATEGORI = {
  "SK & Surat Edaran": "bi-file-earmark-ruled",
  "Kalender Akademik": "bi-calendar-week",
  "Panduan & Pedoman": "bi-book",
  "Formulir": "bi-ui-checks",
  "Kurikulum": "bi-diagram-3",
  "Lainnya": "bi-file-earmark"
};

const CONTOH_ARSIP = [
  { kategori: "Panduan & Pedoman", judul: "Contoh: Pedoman Penulisan Skripsi", tahun: "2025/2026",
    link: "https://drive.google.com/", keterangan: "Data contoh – muncul selama website belum terhubung.", tanggal: "" }
];

function aman(teks) {
  const div = document.createElement("div");
  div.textContent = teks ?? "";
  return div.innerHTML;
}

// Tebak jenis file dari tautan Google
function jenisTautan(link) {
  if (/docs\.google\.com\/document/.test(link)) return { ikon: "bi-file-earmark-word", label: "Google Docs" };
  if (/docs\.google\.com\/spreadsheets/.test(link)) return { ikon: "bi-file-earmark-excel", label: "Google Sheets" };
  if (/docs\.google\.com\/presentation/.test(link)) return { ikon: "bi-file-earmark-slides", label: "Google Slides" };
  if (/docs\.google\.com\/forms|forms\.gle/.test(link)) return { ikon: "bi-ui-checks", label: "Google Form" };
  if (/drive\.google\.com\/drive\/folders/.test(link)) return { ikon: "bi-folder", label: "Folder" };
  if (/drive\.google\.com/.test(link)) return { ikon: "bi-file-earmark-pdf", label: "File Drive" };
  return { ikon: "bi-link-45deg", label: "Tautan" };
}

async function muatArsip() {
  if (!CONFIG.API_URL) { SEMUA_ARSIP = CONTOH_ARSIP; buatTombolKategori(); tampilkan(); return; }
  try {
    const res = await fetch(`${CONFIG.API_URL}?aksi=arsip`);
    const json = await res.json();
    if (json.status !== "ok") throw new Error(json.pesan);
    SEMUA_ARSIP = json.data || [];
    buatTombolKategori();
    tampilkan();
  } catch (err) {
    document.getElementById("daftarArsip").innerHTML =
      `<div class="col-12"><div class="alert alert-danger">Gagal memuat arsip. Coba muat ulang halaman.</div></div>`;
  }
}

function buatTombolKategori() {
  const jumlah = {};
  SEMUA_ARSIP.forEach(a => jumlah[a.kategori] = (jumlah[a.kategori] || 0) + 1);
  const daftar = [["", "Semua", SEMUA_ARSIP.length]].concat(Object.keys(jumlah).sort().map(k => [k, k, jumlah[k]]));

  const wadah = document.getElementById("tombolKategori");
  wadah.innerHTML = daftar.map(([nilai, label, n]) => `
    <button type="button" class="btn btn-sm ${nilai === kategoriAktif ? "btn-bki" : "btn-outline-success"}" data-kategori="${aman(nilai)}">
      ${nilai ? `<i class="bi ${IKON_KATEGORI[nilai] || "bi-file-earmark"} me-1"></i>` : ""}${aman(label)}
      <span class="badge bg-light text-dark ms-1">${n}</span>
    </button>`).join("");

  wadah.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    kategoriAktif = b.dataset.kategori;
    buatTombolKategori();
    tampilkan();
  }));
}

function tampilkan() {
  const kata = document.getElementById("cari").value.trim().toLowerCase();
  const data = SEMUA_ARSIP.filter(a =>
    (!kategoriAktif || a.kategori === kategoriAktif) &&
    (!kata || [a.judul, a.keterangan, a.tahun, a.kategori].join(" ").toLowerCase().includes(kata)));

  document.getElementById("ringkasan").textContent = `${data.length} dokumen`;
  const wadah = document.getElementById("daftarArsip");

  if (!data.length) {
    wadah.innerHTML = `<div class="col-12 text-center text-muted py-5"><i class="bi bi-folder-x fs-2 d-block mb-2"></i>Dokumen tidak ditemukan.</div>`;
    return;
  }

  wadah.innerHTML = data.map(a => {
    const j = jenisTautan(a.link);
    const tgl = a.tanggal ? new Date(a.tanggal + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";
    return `
      <div class="col-md-6 col-lg-4">
        <div class="card border-0 shadow-sm h-100 kartu-arsip">
          <div class="card-body d-flex gap-3">
            <div class="ikon-modul flex-shrink-0"><i class="bi ${j.ikon}"></i></div>
            <div class="flex-grow-1 min-w-0">
              <div class="small text-muted mb-1">${aman(a.kategori)}${a.tahun ? " · " + aman(a.tahun) : ""}</div>
              <h6 class="fw-bold mb-1">${aman(a.judul)}</h6>
              ${a.keterangan ? `<p class="small text-muted mb-2">${aman(a.keterangan)}</p>` : ""}
              <div class="d-flex justify-content-between align-items-center mt-auto">
                <a href="${aman(a.link)}" target="_blank" rel="noopener" class="btn btn-bki btn-sm">
                  <i class="bi bi-box-arrow-up-right me-1"></i> Buka</a>
                <small class="text-muted">${j.label}${tgl ? " · " + tgl : ""}</small>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("cari").addEventListener("input", tampilkan);
  document.getElementById("tahun").textContent = new Date().getFullYear();
  muatArsip();
});

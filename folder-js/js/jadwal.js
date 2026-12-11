/* =========================================
   Modul Jadwal Seminar & Sidang
   ========================================= */

let SEMUA_JADWAL = [];

// Contoh data selama website belum terhubung ke Sheets
const CONTOH_JADWAL = [
  { jenis: "Seminar Proposal", tanggal: hariIni(3), jam: "08.00–09.30", ruang: "Ruang 2.1",
    nama: "Contoh Mahasiswa", nim: "202100000001", judul: "Contoh judul skripsi",
    pembimbing: "Dosen A", penguji1: "Dosen B", penguji2: "", keterangan: "" }
];

const WARNA_JENIS = {
  "Seminar Proposal": "primary",
  "Ujian Komprehensif": "warning",
  "Sidang Munaqasyah": "success"
};

function hariIni(tambah = 0) {
  const t = new Date();
  t.setDate(t.getDate() + tambah);
  return t.toLocaleDateString("sv-SE"); // yyyy-mm-dd waktu lokal
}

function aman(teks) {
  const div = document.createElement("div");
  div.textContent = teks ?? "";
  return div.innerHTML;
}

function tanggalPanjang(str) {
  const [y, m, d] = str.split("-").map(Number);
  const t = new Date(y, m - 1, d);
  if (isNaN(t)) return aman(str);
  return t.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// Tautan "Tambah ke Google Calendar"
function linkKalender(j) {
  const tgl = j.tanggal.replace(/-/g, "");
  const jamAngka = (j.jam.match(/\d{1,2}[.:]\d{2}/g) || []).map(s => s.replace(/[.:]/, "").padStart(4, "0") + "00");
  const waktu = jamAngka.length >= 2 ? `${tgl}T${jamAngka[0]}/${tgl}T${jamAngka[1]}`
              : jamAngka.length === 1 ? `${tgl}T${jamAngka[0]}/${tgl}T${jamAngka[0]}`
              : `${tgl}/${tgl}`;
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${j.jenis} – ${j.nama}`,
    dates: waktu,
    ctz: "Asia/Jakarta",
    location: j.ruang || "",
    details: `Judul: ${j.judul}\nPembimbing: ${j.pembimbing}\nPenguji: ${[j.penguji1, j.penguji2].filter(Boolean).join(", ")}`
  });
  return "https://calendar.google.com/calendar/render?" + p.toString();
}

async function muatJadwal() {
  if (!CONFIG.API_URL) { SEMUA_JADWAL = CONTOH_JADWAL; tampilkan(); return; }
  try {
    const res = await fetch(`${CONFIG.API_URL}?aksi=jadwal`);
    const json = await res.json();
    if (json.status !== "ok") throw new Error(json.pesan);
    SEMUA_JADWAL = json.data || [];
    tampilkan();
  } catch (err) {
    document.getElementById("daftarJadwal").innerHTML =
      `<div class="alert alert-danger">Gagal memuat jadwal. Coba muat ulang halaman.</div>`;
  }
}

function tampilkan() {
  const kata = document.getElementById("cari").value.trim().toLowerCase();
  const jenis = document.getElementById("filterJenis").value;
  const waktu = document.querySelector('input[name="waktu"]:checked').value;
  const hari = hariIni();

  let data = SEMUA_JADWAL.filter(j => {
    if (jenis && j.jenis !== jenis) return false;
    if (waktu === "datang" ? j.tanggal < hari : j.tanggal >= hari) return false;
    if (kata) {
      const teks = [j.nama, j.nim, j.judul, j.pembimbing, j.penguji1, j.penguji2, j.ruang].join(" ").toLowerCase();
      if (!teks.includes(kata)) return false;
    }
    return true;
  });
  if (waktu === "lewat") data = data.reverse(); // yang terbaru di atas

  document.getElementById("ringkasan").textContent = `${data.length} jadwal ditemukan`;
  document.getElementById("infoCetak").textContent =
    (jenis || "Semua jenis ujian") + " · dicetak " + new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  const wadah = document.getElementById("daftarJadwal");
  if (!data.length) {
    wadah.innerHTML = `<div class="text-center text-muted py-5"><i class="bi bi-calendar-x fs-2 d-block mb-2"></i>
      ${waktu === "datang" ? "Belum ada jadwal yang akan datang." : "Tidak ada jadwal yang sesuai."}</div>`;
    return;
  }

  // Kelompokkan per tanggal
  const perTanggal = {};
  data.forEach(j => (perTanggal[j.tanggal] ??= []).push(j));

  wadah.innerHTML = Object.entries(perTanggal).map(([tgl, daftar]) => `
    <div class="mb-4 blok-tanggal">
      <h6 class="fw-bold text-bki mb-2">
        <i class="bi bi-calendar3 me-1"></i>${tanggalPanjang(tgl)}
        ${tgl === hari ? `<span class="badge bg-danger ms-1">Hari ini</span>` : ""}
      </h6>
      <div class="row g-3">
        ${daftar.map(j => `
          <div class="col-lg-6">
            <div class="card border-0 shadow-sm h-100 kartu-jadwal">
              <div class="card-body">
                <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <span class="badge text-bg-${WARNA_JENIS[j.jenis] || "secondary"}">${aman(j.jenis)}</span>
                  <span class="small fw-semibold"><i class="bi bi-clock me-1"></i>${aman(j.jam)}
                    ${j.ruang ? ` · <i class="bi bi-geo-alt"></i> ${aman(j.ruang)}` : ""}</span>
                </div>
                <h6 class="fw-bold mb-0">${aman(j.nama)}</h6>
                <div class="small text-muted mb-2">${aman(j.nim)}</div>
                <p class="small fst-italic mb-2">"${aman(j.judul)}"</p>
                <div class="small">
                  ${j.pembimbing ? `<div><i class="bi bi-person-check me-1"></i>Pembimbing: ${aman(j.pembimbing)}</div>` : ""}
                  ${j.penguji1 || j.penguji2 ? `<div><i class="bi bi-people me-1"></i>Penguji: ${aman([j.penguji1, j.penguji2].filter(Boolean).join(", "))}</div>` : ""}
                  ${j.keterangan ? `<div class="text-danger mt-1"><i class="bi bi-info-circle me-1"></i>${aman(j.keterangan)}</div>` : ""}
                </div>
                ${tgl >= hari ? `<a href="${linkKalender(j)}" target="_blank" rel="noopener"
                    class="btn btn-sm btn-outline-success mt-2 no-print"><i class="bi bi-calendar-plus me-1"></i> Tambah ke Google Calendar</a>` : ""}
              </div>
            </div>
          </div>`).join("")}
      </div>
    </div>`).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("cari").addEventListener("input", tampilkan);
  document.getElementById("filterJenis").addEventListener("change", tampilkan);
  document.querySelectorAll('input[name="waktu"]').forEach(r => r.addEventListener("change", tampilkan));
  document.getElementById("tahun").textContent = new Date().getFullYear();
  muatJadwal();
});

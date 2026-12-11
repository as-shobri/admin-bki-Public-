/* =========================================
   Logika halaman utama (dashboard)
   ========================================= */

// Mengambil data dari Google Apps Script; jika API_URL kosong/gagal, pakai data contoh
async function ambilData(aksi) {
  if (!CONFIG.API_URL) return CONFIG.contoh[aksi];
  try {
    const res = await fetch(`${CONFIG.API_URL}?aksi=${aksi}`);
    const json = await res.json();
    return json.data ?? CONFIG.contoh[aksi];
  } catch (err) {
    console.warn("Gagal memuat", aksi, err);
    return CONFIG.contoh[aksi];
  }
}

// Mencegah teks dari spreadsheet dibaca sebagai HTML
function aman(teks) {
  const div = document.createElement("div");
  div.textContent = teks ?? "";
  return div.innerHTML;
}

// ---------- Layanan: ikon + nama ----------
const PERLU_LOGIN = ["bimbingan"];

function tampilkanModul() {
  document.getElementById("daftarModul").innerHTML = CONFIG.modul.map(m => {
    const isi = `<span class="ikon-segi8" aria-hidden="true"><i class="bi ${m.ikon}"></i></span>
      <span>${aman(m.nama)}${!m.aktif ? "<small>Segera hadir</small>" : PERLU_LOGIN.includes(m.id) ? "<small>Perlu login</small>" : ""}</span>`;
    return m.aktif
      ? `<a class="ubin-layanan" href="${aman(m.link)}" title="${aman(m.ket)}">${isi}</a>`
      : `<div class="ubin-layanan nonaktif">${isi}</div>`;
  }).join("");
}

// ---------- Angka layanan (hanya jika wadahnya ada di halaman) ----------
async function tampilkanStatistik() {
  const wadah = document.getElementById("statistik");
  if (!wadah) return;
  const s = await ambilData("statistik");
  wadah.innerHTML = [["mahasiswa", s.mahasiswa], ["judul", s.judul], ["surat", s.surat], ["jadwal", s.sidang]]
    .map(([l, n]) => `<div class="col-6 col-md-3"><b>${Number(n) || 0}</b> ${l}</div>`).join("");
}

// ---------- Pengumuman: judul saja, klik untuk membaca ----------
const NAMA_BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
async function tampilkanPengumuman() {
  const data = await ambilData("pengumuman");
  const wadah = document.getElementById("daftarPengumuman");
  if (!data || !data.length) {
    wadah.innerHTML = `<p class="text-muted py-3 mb-0">Belum ada pengumuman.</p>`;
    return;
  }
  wadah.innerHTML = data.slice(0, 5).map(p => {
    const m = String(p.tanggal || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    const tgl = m ? `${+m[3]} ${NAMA_BULAN[+m[2] - 1]} ${m[1]}` : aman(p.tanggal);
    return `<details>
        <summary><span class="tgl">${tgl}</span><span class="jdl">${aman(p.judul)}</span></summary>
        ${p.isi ? `<div class="isi-pengumuman">${aman(p.isi)}</div>` : ""}
      </details>`;
  }).join("");
}

// ---------- Kontak & tahun ----------
function tampilkanKontak() {
  document.getElementById("kontakAlamat").textContent = CONFIG.kontak.alamat;
  document.getElementById("kontakEmail").textContent = CONFIG.kontak.email;
  document.getElementById("kontakWa").textContent = CONFIG.kontak.wa;
  document.getElementById("tahun").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", () => {
  tampilkanModul();
  tampilkanKontak();
  tampilkanStatistik();
  tampilkanPengumuman();
});

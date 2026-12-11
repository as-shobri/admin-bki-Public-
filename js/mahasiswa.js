/* =========================================
   Modul Data Mahasiswa (khusus staf)
   ========================================= */

let PENGGUNA = null;
let DATA = [];
let halaman = 1;
const PER_HALAMAN = 25;
const WARNA = { Aktif: "success", Cuti: "warning", "Non-aktif": "secondary", Lulus: "primary", Keluar: "danger" };
const KOLOM = ["nim", "nama", "angkatan", "jenis_kelamin", "tempat_lahir", "tanggal_lahir", "hp", "email", "alamat",
               "nama_ortu", "status", "pembimbing_akademik", "tanggal_lulus", "catatan", "diperbarui"];

let modalForm, modalImpor;

function aman(t) { const d = document.createElement("div"); d.textContent = t ?? ""; return d.innerHTML; }

function linkWa(hp) {
  const n = String(hp || "").replace(/\D/g, "");
  if (n.length < 9) return "";
  return "https://wa.me/" + (n.startsWith("0") ? "62" + n.slice(1) : n);
}

// ---------- Memuat data ----------
async function muat() {
  document.getElementById("isiTabel").innerHTML =
    `<tr><td colspan="8" class="text-center text-muted py-4"><div class="spinner-border spinner-border-sm me-2"></div> Memuat data…</td></tr>`;
  try {
    DATA = await AUTH.api("mhsDaftar");
    DATA.sort((a, b) => (b.angkatan || "").localeCompare(a.angkatan || "") || (a.nama || "").localeCompare(b.nama || ""));
    isiFilterAngkatan();
    tampilkan();
  } catch (err) {
    document.getElementById("isiTabel").innerHTML =
      `<tr><td colspan="8"><div class="alert alert-danger mb-0">${aman(err.message)}</div></td></tr>`;
  }
}

function isiFilterAngkatan() {
  const sel = document.getElementById("filterAngkatan");
  const pilih = sel.value;
  const daftar = [...new Set(DATA.map(m => m.angkatan).filter(Boolean))].sort().reverse();
  sel.innerHTML = `<option value="">Semua angkatan</option>` + daftar.map(a => `<option>${aman(a)}</option>`).join("");
  sel.value = daftar.includes(pilih) ? pilih : "";
}

function terfilter() {
  const kata = document.getElementById("cari").value.trim().toLowerCase();
  const angk = document.getElementById("filterAngkatan").value;
  const stat = document.getElementById("filterStatus").value;
  return DATA.filter(m =>
    (!angk || m.angkatan === angk) &&
    (!stat || m.status === stat) &&
    (!kata || [m.nim, m.nama, m.pembimbing_akademik].join(" ").toLowerCase().includes(kata)));
}

// ---------- Ringkasan & tabel ----------
function tampilkan() {
  const hitung = s => DATA.filter(m => m.status === s).length;
  const kartu = [
    ["Total", DATA.length, "bi-people"], ["Aktif", hitung("Aktif"), "bi-person-check"],
    ["Cuti / Non-aktif", hitung("Cuti") + hitung("Non-aktif"), "bi-pause-circle"], ["Lulus", hitung("Lulus"), "bi-mortarboard"]
  ];
  document.getElementById("ringkasan").innerHTML = kartu.map(([l, n, i]) => `
    <div class="col-6 col-md-3">
      <div class="card stat-card p-3 d-flex flex-row align-items-center gap-3">
        <div class="ikon-modul"><i class="bi ${i}"></i></div>
        <div><div class="angka">${n}</div><div class="small text-muted">${l}</div></div>
      </div>
    </div>`).join("");

  const data = terfilter();
  const jmlHal = Math.max(1, Math.ceil(data.length / PER_HALAMAN));
  halaman = Math.min(halaman, jmlHal);
  const potong = data.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN);

  document.getElementById("isiTabel").innerHTML = potong.length ? potong.map(m => {
    const wa = linkWa(m.hp);
    return `
      <tr>
        <td class="font-monospace small">${aman(m.nim)}</td>
        <td class="fw-semibold">${aman(m.nama)}</td>
        <td>${aman(m.angkatan)}</td>
        <td>${aman(m.jenis_kelamin)}</td>
        <td><span class="badge text-bg-${WARNA[m.status] || "secondary"}">${aman(m.status)}</span></td>
        <td class="small">${aman(m.pembimbing_akademik)}</td>
        <td>${wa ? `<a href="${wa}" target="_blank" rel="noopener" class="text-success" title="${aman(m.hp)}"><i class="bi bi-whatsapp"></i></a>` : ""}</td>
        <td class="text-end"><button class="btn btn-sm btn-outline-success" data-nim="${aman(m.nim)}"><i class="bi bi-pencil"></i> Edit</button></td>
      </tr>`;
  }).join("") : `<tr><td colspan="8" class="text-center text-muted py-4">Tidak ada data yang cocok.</td></tr>`;

  document.querySelectorAll("#isiTabel button[data-nim]").forEach(b =>
    b.addEventListener("click", () => bukaForm(DATA.find(m => m.nim === b.dataset.nim))));

  document.getElementById("infoHalaman").textContent = data.length
    ? `Menampilkan ${(halaman - 1) * PER_HALAMAN + 1}–${Math.min(halaman * PER_HALAMAN, data.length)} dari ${data.length} mahasiswa` : "";
  const nav = document.getElementById("navHalaman");
  nav.innerHTML = jmlHal > 1 ? `
    <button class="btn btn-outline-secondary" ${halaman === 1 ? "disabled" : ""} data-ke="${halaman - 1}">‹</button>
    <button class="btn btn-outline-secondary" disabled>${halaman} / ${jmlHal}</button>
    <button class="btn btn-outline-secondary" ${halaman === jmlHal ? "disabled" : ""} data-ke="${halaman + 1}">›</button>` : "";
  nav.querySelectorAll("button[data-ke]").forEach(b => b.addEventListener("click", () => { halaman = Number(b.dataset.ke); tampilkan(); }));
}

// ---------- Form tambah / edit ----------
function bukaForm(m) {
  const form = document.getElementById("formMhs");
  form.reset();
  form.classList.remove("was-validated");
  document.getElementById("galatForm").classList.add("d-none");
  form.dataset.nimLama = m ? m.nim : "";
  document.getElementById("judulForm").textContent = m ? "Edit Data Mahasiswa" : "Tambah Mahasiswa";
  document.getElementById("infoDiperbarui").textContent = m && m.diperbarui ? "Terakhir diperbarui: " + m.diperbarui : "";
  document.getElementById("tombolHapus").classList.toggle("d-none", !m || PENGGUNA.peran !== "admin");
  document.getElementById("tombolResetAkun").classList.toggle("d-none", !m || PENGGUNA.peran !== "admin");
  if (m) KOLOM.forEach(k => { if (form.elements[k]) form.elements[k].value = m[k] || ""; });
  else form.elements.status.value = "Aktif";
  modalForm.show();
}

async function simpanForm(e) {
  e.preventDefault();
  const form = e.target;
  const galat = document.getElementById("galatForm");
  if (!form.checkValidity()) { form.classList.add("was-validated"); return; }

  const mhs = {};
  KOLOM.forEach(k => { if (form.elements[k]) mhs[k] = form.elements[k].value.trim(); });
  const tombol = document.getElementById("tombolSimpan");
  tombol.disabled = true;
  try {
    await AUTH.api("mhsSimpan", { mhs, nimLama: form.dataset.nimLama });
    modalForm.hide();
    await muat();
  } catch (err) {
    galat.textContent = err.message;
    galat.classList.remove("d-none");
  }
  tombol.disabled = false;
}

async function hapus() {
  const nim = document.getElementById("formMhs").dataset.nimLama;
  const m = DATA.find(x => x.nim === nim);
  if (!m || !confirm(`Hapus data ${m.nama} (${m.nim})?\nData yang dihapus tidak bisa dikembalikan.\n\nTips: untuk mahasiswa yang lulus/keluar, cukup ubah statusnya.`)) return;
  try {
    await AUTH.api("mhsHapus", { nim });
    modalForm.hide();
    await muat();
  } catch (err) { alert(err.message); }
}

async function resetAkun() {
  const nim = document.getElementById("formMhs").dataset.nimLama;
  const m = DATA.find(x => x.nim === nim);
  if (!m || !confirm(`Reset akun login ${m.nama} (${m.nim})?\n\nMahasiswa harus mengaktifkan akun lagi dengan NIM + 4 digit akhir No. WA. Pastikan No. WA di data ini sudah benar.`)) return;
  try {
    await AUTH.api("mhsResetAkun", { nim });
    alert("Akun login berhasil direset. Minta mahasiswa melakukan Aktivasi Akun ulang.");
  } catch (err) { alert(err.message); }
}

// ---------- Impor ----------
let BARIS_IMPOR = [];
function bacaImpor() {
  const teks = document.getElementById("teksImpor").value;
  BARIS_IMPOR = teks.split(/\r?\n/).map(b => b.split("\t").map(s => s.trim()))
    .filter(k => k.length >= 3 && /^[0-9]{5,20}$/.test(k[0]))   // baris judul/kosong otomatis terlewati
    .map(k => ({ nim: k[0], nama: k[1], angkatan: k[2], jenis_kelamin: k[3] || "", hp: k[4] || "", status: k[5] || "Aktif" }));
  document.getElementById("pratinjauImpor").innerHTML = BARIS_IMPOR.length
    ? `<span class="text-success"><i class="bi bi-check-circle"></i> ${BARIS_IMPOR.length} baris siap diimpor.</span> Contoh: ${aman(BARIS_IMPOR[0].nim)} – ${aman(BARIS_IMPOR[0].nama)}`
    : (teks.trim() ? `<span class="text-danger">Tidak ada baris yang dikenali. Pastikan kolom pertama berisi NIM dan data ditempel dari Excel/Sheets.</span>` : "");
  document.getElementById("tombolImpor").disabled = !BARIS_IMPOR.length;
}

async function impor() {
  const tombol = document.getElementById("tombolImpor");
  const hasil = document.getElementById("hasilImpor");
  tombol.disabled = true;
  hasil.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span> Mengimpor…`;
  try {
    const r = await AUTH.api("mhsImpor", { daftar: BARIS_IMPOR });
    hasil.innerHTML = `<div class="alert alert-${r.jumlahGagal ? "warning" : "success"} mb-0">
      ${r.berhasil} data berhasil diimpor.${r.jumlahGagal ? `<br>${r.jumlahGagal} dilewati:<br><small>${r.gagal.map(aman).join("<br>")}</small>` : ""}</div>`;
    document.getElementById("teksImpor").value = "";
    BARIS_IMPOR = [];
    document.getElementById("pratinjauImpor").innerHTML = "";
    await muat();
  } catch (err) {
    hasil.innerHTML = `<div class="alert alert-danger mb-0">${aman(err.message)}</div>`;
    tombol.disabled = false;
  }
}

// ---------- Ekspor CSV (bisa dibuka di Excel) ----------
function ekspor() {
  const data = terfilter();
  const sel = v => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;          // cegah rumus berbahaya di Excel
    return `"${s.replace(/"/g, '""')}"`;
  };
  const baris = [KOLOM.map(sel).join(";")].concat(data.map(m => KOLOM.map(k =>
    sel(["nim", "hp"].includes(k) && m[k] ? "\t" + m[k] : m[k])).join(";")));   // \t agar angka 0 di depan tidak hilang
  const blob = new Blob(["﻿" + baris.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `data-mahasiswa-bki-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---------- Mulai ----------
(async () => {
  try { PENGGUNA = await AUTH.wajib(["admin", "kaprodi"]); }
  catch (err) {
    document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`;
    return;
  }
  document.getElementById("memuat").classList.add("d-none");
  document.getElementById("isi").classList.remove("d-none");
  document.getElementById("infoPengguna").textContent = `${PENGGUNA.nama} · ${PENGGUNA.peran}`;

  modalForm = new bootstrap.Modal("#modalForm");
  modalImpor = new bootstrap.Modal("#modalImpor");

  document.getElementById("tombolTambah").addEventListener("click", () => bukaForm(null));
  document.getElementById("formMhs").addEventListener("submit", simpanForm);
  document.getElementById("tombolHapus").addEventListener("click", hapus);
  document.getElementById("tombolResetAkun").addEventListener("click", resetAkun);
  document.getElementById("tombolEkspor").addEventListener("click", ekspor);
  document.getElementById("tombolMuatUlang").addEventListener("click", muat);
  document.getElementById("teksImpor").addEventListener("input", bacaImpor);
  document.getElementById("tombolImpor").addEventListener("click", impor);
  ["cari", "filterAngkatan", "filterStatus"].forEach(id =>
    document.getElementById(id).addEventListener("input", () => { halaman = 1; tampilkan(); }));

  muat();
})();

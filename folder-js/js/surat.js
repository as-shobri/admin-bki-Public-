/* =========================================
   Modul Permohonan Surat
   ========================================= */

// Daftar jenis surat dan isian khusus masing-masing.
// "nama" harus sama dengan kolom di Sheets dan {{placeholder}} di template.
const JENIS = {
  aktif: {
    label: "Aktif Kuliah", ikon: "bi-person-badge",
    ket: "Untuk tunjangan orang tua, beasiswa, BPJS, dll.",
    isian: [
      { nama: "tempat_lahir", label: "Tempat Lahir", kolom: 6, wajib: true },
      { nama: "tanggal_lahir", label: "Tanggal Lahir", tipe: "date", kolom: 6, wajib: true },
      { nama: "alamat", label: "Alamat Lengkap", tipe: "textarea", kolom: 12, wajib: true },
      { nama: "nama_ortu", label: "Nama Orang Tua/Wali", kolom: 6, wajib: true },
      { nama: "pekerjaan_ortu", label: "Pekerjaan Orang Tua/Wali", kolom: 6 },
      { nama: "keperluan", label: "Keperluan Surat", kolom: 12, wajib: true, contoh: "mengurus tunjangan gaji orang tua" }
    ]
  },
  penelitian: {
    label: "Izin Penelitian/Observasi", ikon: "bi-search",
    ket: "Untuk penelitian skripsi atau observasi mata kuliah.",
    isian: [
      { nama: "jenis_kegiatan", label: "Jenis Kegiatan", tipe: "select", kolom: 6, wajib: true,
        pilihan: ["Penelitian Skripsi", "Observasi Mata Kuliah", "Pra-Penelitian"] },
      { nama: "judul_penelitian", label: "Judul/Topik", tipe: "textarea", kolom: 12, wajib: true },
      { nama: "kepada", label: "Ditujukan Kepada (jabatan)", kolom: 6, wajib: true, contoh: "Kepala Sekolah" },
      { nama: "instansi", label: "Nama Instansi/Lembaga", kolom: 6, wajib: true, contoh: "MA Al Falah Sumber Gayam" },
      { nama: "alamat_instansi", label: "Alamat Instansi", kolom: 12, wajib: true, contoh: "Kadur, Pamekasan" },
      { nama: "waktu_mulai", label: "Tanggal Mulai", tipe: "date", kolom: 6, wajib: true },
      { nama: "waktu_selesai", label: "Tanggal Selesai", tipe: "date", kolom: 6, wajib: true }
    ]
  },
  pengantar: {
    label: "Pengantar PPL/KKN", ikon: "bi-briefcase",
    ket: "Pengantar ke lokasi PPL, KKN, atau magang.",
    isian: [
      { nama: "jenis_kegiatan", label: "Jenis Kegiatan", tipe: "select", kolom: 6, wajib: true,
        pilihan: ["Praktik Pengalaman Lapangan (PPL)", "Kuliah Kerja Nyata (KKN)", "Magang"] },
      { nama: "kepada", label: "Ditujukan Kepada (jabatan)", kolom: 6, wajib: true, contoh: "Kepala Desa" },
      { nama: "instansi", label: "Nama Instansi/Lokasi", kolom: 6, wajib: true },
      { nama: "alamat_instansi", label: "Alamat Instansi/Lokasi", kolom: 6, wajib: true },
      { nama: "waktu_mulai", label: "Tanggal Mulai", tipe: "date", kolom: 6, wajib: true },
      { nama: "waktu_selesai", label: "Tanggal Selesai", tipe: "date", kolom: 6, wajib: true }
    ]
  },
  rekomendasi: {
    label: "Rekomendasi", ikon: "bi-award",
    ket: "Untuk beasiswa, lomba, atau program tertentu.",
    isian: [
      { nama: "keperluan", label: "Nama Beasiswa/Program", kolom: 12, wajib: true, contoh: "Beasiswa KIP Kuliah" },
      { nama: "penyelenggara", label: "Penyelenggara", kolom: 8, wajib: true, contoh: "Kementerian Agama RI" },
      { nama: "ipk", label: "IPK Terakhir", kolom: 4, contoh: "3.75", pola: "[0-4]([.,][0-9]{1,2})?" }
    ]
  }
};

function aman(teks) {
  const div = document.createElement("div");
  div.textContent = teks ?? "";
  return div.innerHTML;
}

// ---------- Kartu pilihan jenis surat ----------
function buatPilihanJenis() {
  document.getElementById("pilihanJenis").innerHTML = Object.entries(JENIS).map(([id, j]) => `
    <div class="col-sm-6 col-lg-3">
      <input type="radio" class="btn-check" name="jenis" id="jenis-${id}" value="${id}" autocomplete="off">
      <label class="btn pilih-jenis w-100 h-100 text-start p-3" for="jenis-${id}">
        <i class="bi ${j.ikon} fs-4 d-block mb-1"></i>
        <span class="fw-semibold d-block">${j.label}</span>
        <small class="text-muted">${j.ket}</small>
      </label>
    </div>`).join("");

  document.querySelectorAll('input[name="jenis"]').forEach(r =>
    r.addEventListener("change", () => tampilkanIsianKhusus(r.value)));
}

// ---------- Isian khusus berganti sesuai jenis ----------
function tampilkanIsianKhusus(id) {
  const j = JENIS[id];
  document.getElementById("pesanJenis").classList.add("d-none");
  document.getElementById("kartuKhusus").classList.remove("d-none");
  document.getElementById("judulKhusus").textContent = "Keterangan Surat " + j.label;

  document.getElementById("isianKhusus").innerHTML = j.isian.map(f => {
    const attr = `class="form-${f.tipe === "select" ? "select" : "control"}" id="${f.nama}" name="${f.nama}" ${f.wajib ? "required" : ""}`;
    let input;
    if (f.tipe === "textarea") {
      input = `<textarea ${attr} rows="2" maxlength="500" placeholder="${f.contoh ? "Contoh: " + f.contoh : ""}"></textarea>`;
    } else if (f.tipe === "select") {
      input = `<select ${attr}><option value="">Pilih…</option>${f.pilihan.map(p => `<option>${p}</option>`).join("")}</select>`;
    } else {
      input = `<input type="${f.tipe || "text"}" ${attr} maxlength="200" ${f.pola ? `pattern="${f.pola}"` : ""}
                placeholder="${f.contoh ? "Contoh: " + f.contoh : ""}">`;
    }
    return `
      <div class="col-md-${f.kolom}">
        <label class="form-label" for="${f.nama}">${f.label}${f.wajib ? " *" : ""}</label>
        ${input}
        <div class="invalid-feedback">${f.label} ${f.pola ? "tidak valid" : "wajib diisi"}.</div>
      </div>`;
  }).join("");

  // Tanggal selesai tidak boleh sebelum tanggal mulai
  const mulai = document.getElementById("waktu_mulai");
  const selesai = document.getElementById("waktu_selesai");
  if (mulai && selesai) mulai.addEventListener("change", () => selesai.min = mulai.value);
}

// ---------- Kirim permohonan ----------
async function kirimKeServer(data) {
  if (!CONFIG.API_URL) {
    await new Promise(r => setTimeout(r, 600));
    return { status: "ok", data: { nomor: "UJI-" + Date.now().toString().slice(-5) } };
  }
  const res = await fetch(CONFIG.API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ aksi: "simpanSurat", data })
  });
  return res.json();
}

function aturForm() {
  const form = document.getElementById("formSurat");
  const tombol = document.getElementById("tombolKirim");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const jenis = form.querySelector('input[name="jenis"]:checked');
    if (!jenis) {
      document.getElementById("pesanJenis").classList.remove("d-none");
      document.getElementById("pilihanJenis").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      form.querySelector(":invalid")?.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    Object.keys(data).forEach(k => data[k] = String(data[k]).trim());
    if (data.ipk) data.ipk = data.ipk.replace(",", ".");

    tombol.disabled = true;
    tombol.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Mengirim…`;
    try {
      const hasil = await kirimKeServer(data);
      if (hasil.status !== "ok") throw new Error(hasil.pesan || "Gagal menyimpan");
      document.getElementById("nomorPengajuan").textContent = hasil.data.nomor;
      new bootstrap.Modal("#modalBerhasil").show();
      form.reset();
      form.classList.remove("was-validated");
      document.getElementById("kartuKhusus").classList.add("d-none");
      document.getElementById("isianKhusus").innerHTML = "";
    } catch (err) {
      alert("Permohonan gagal dikirim: " + err.message + "\nSilakan coba lagi.");
    } finally {
      tombol.disabled = false;
      tombol.innerHTML = `<i class="bi bi-send me-1"></i> Kirim Permohonan`;
    }
  });
}

// ---------- Cek status & unduh ----------
const WARNA_STATUS = { Menunggu: "warning", Diproses: "info", Selesai: "success", Ditolak: "danger" };

function aturCekStatus() {
  const form = document.getElementById("formCek");
  const hasil = document.getElementById("hasilCek");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
    const nim = document.getElementById("cekNim").value.trim();
    const hp4 = document.getElementById("cekHp").value.trim();

    if (!CONFIG.API_URL) {
      hasil.innerHTML = `<div class="alert alert-secondary mb-0">Website belum terhubung ke Google Sheets (API_URL kosong).</div>`;
      return;
    }
    hasil.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Mencari…`;

    try {
      const res = await fetch(`${CONFIG.API_URL}?aksi=cekSurat&nim=${encodeURIComponent(nim)}&hp4=${encodeURIComponent(hp4)}`);
      const json = await res.json();
      const daftar = json.data || [];
      if (!daftar.length) {
        hasil.innerHTML = `<div class="alert alert-light border mb-0">Tidak ada permohonan untuk NIM dan nomor WA tersebut.</div>`;
        return;
      }
      hasil.innerHTML = daftar.map(p => `
        <div class="border rounded p-3 mb-3 bg-white">
          <div class="d-flex flex-wrap justify-content-between gap-2 mb-1">
            <span class="fw-semibold">${aman(p.jenis)}</span>
            <span class="badge text-bg-${WARNA_STATUS[p.status] || "secondary"}">${aman(p.status)}</span>
          </div>
          <div class="small text-muted mb-2">${aman(p.nomor)} · diajukan ${aman(p.tanggal)}
            ${p.nomor_surat ? ` · No. surat: <b>${aman(p.nomor_surat)}</b>` : ""}</div>
          ${p.catatan ? `<div class="small mb-2"><i class="bi bi-chat-left-text me-1"></i>Catatan: ${aman(p.catatan)}</div>` : ""}
          ${p.link_pdf && /^https:\/\//.test(p.link_pdf)
            ? `<a href="${aman(p.link_pdf)}" target="_blank" rel="noopener" class="btn btn-bki btn-sm"><i class="bi bi-file-earmark-pdf me-1"></i> Unduh Surat (PDF)</a>`
            : ""}
        </div>`).join("");
    } catch (err) {
      hasil.innerHTML = `<div class="alert alert-danger mb-0">Gagal memuat status. Coba lagi nanti.</div>`;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  buatPilihanJenis();
  aturForm();
  aturCekStatus();
  document.getElementById("tahun").textContent = new Date().getFullYear();
});

/* =========================================
   Modul Pengajuan Judul Skripsi
   ========================================= */

function aman(teks) {
  const div = document.createElement("div");
  div.textContent = teks ?? "";
  return div.innerHTML;
}

// ---------- Membuat blok alternatif judul 1 & 2 ----------
function buatAlternatif() {
  const wadah = document.getElementById("wadahAlternatif");
  wadah.innerHTML = [1, 2].map(n => `
    <div class="card border-0 shadow-sm mb-4">
      <div class="card-body p-4">
        <h5 class="fw-bold text-bki mb-3"><span class="nomor-bagian">${n + 1}</span> Alternatif Judul ${n}</h5>
        <div class="mb-3">
          <label class="form-label" for="judul${n}">Judul *</label>
          <textarea class="form-control" id="judul${n}" name="judul${n}" rows="2" maxlength="300" required></textarea>
          <div class="invalid-feedback">Judul wajib diisi.</div>
        </div>
        <div class="mb-3">
          <label class="form-label" for="latar${n}">Latar Belakang Singkat *</label>
          <textarea class="form-control hitung" id="latar${n}" name="latar${n}" rows="5" maxlength="2000" required
            placeholder="Fenomena/masalah di lapangan, data awal, dan alasan pentingnya penelitian."></textarea>
          <div class="invalid-feedback">Latar belakang wajib diisi.</div>
          <small class="text-muted d-block text-end penghitung" data-untuk="latar${n}">0 kata</small>
        </div>
        <div>
          <label class="form-label" for="rumusan${n}">Rumusan Masalah *</label>
          <textarea class="form-control" id="rumusan${n}" name="rumusan${n}" rows="3" maxlength="1000" required
            placeholder="1. Bagaimana …&#10;2. Bagaimana …"></textarea>
          <div class="invalid-feedback">Rumusan masalah wajib diisi.</div>
        </div>
      </div>
    </div>`).join("");

  // Penghitung kata pada latar belakang
  wadah.querySelectorAll(".hitung").forEach(el => {
    el.addEventListener("input", () => {
      const kata = el.value.trim() ? el.value.trim().split(/\s+/).length : 0;
      wadah.querySelector(`[data-untuk="${el.id}"]`).textContent = `${kata} kata`;
    });
  });
}

// ---------- Kirim ke Google Apps Script ----------
async function kirimKeServer(data) {
  if (!CONFIG.API_URL) {
    // Mode uji: belum terhubung ke Sheets
    await new Promise(r => setTimeout(r, 600));
    return { status: "ok", data: { nomor: "UJI-" + Date.now().toString().slice(-5) } };
  }
  // text/plain dipakai agar Apps Script menerima tanpa masalah CORS
  const res = await fetch(CONFIG.API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ aksi: "simpanJudul", data })
  });
  return res.json();
}

function aturFormPengajuan() {
  const form = document.getElementById("formJudul");
  const tombol = document.getElementById("tombolKirim");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      form.querySelector(":invalid")?.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    Object.keys(data).forEach(k => data[k] = String(data[k]).trim());

    tombol.disabled = true;
    tombol.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Mengirim…`;

    try {
      const hasil = await kirimKeServer(data);
      if (hasil.status !== "ok") throw new Error(hasil.pesan || "Gagal menyimpan");
      document.getElementById("nomorPengajuan").textContent = hasil.data.nomor;
      new bootstrap.Modal("#modalBerhasil").show();
      form.reset();
      form.classList.remove("was-validated");
      document.querySelectorAll(".penghitung").forEach(p => p.textContent = "0 kata");
    } catch (err) {
      alert("Pengajuan gagal dikirim: " + err.message + "\nSilakan coba lagi.");
    } finally {
      tombol.disabled = false;
      tombol.innerHTML = `<i class="bi bi-send me-1"></i> Kirim Pengajuan`;
    }
  });
}

// ---------- Cek status berdasarkan NIM ----------
const WARNA_STATUS = {
  "Menunggu": "warning", "Diproses": "info", "Revisi": "secondary",
  "Disetujui": "success", "Ditolak": "danger"
};

function aturCekStatus() {
  const form = document.getElementById("formCek");
  const hasil = document.getElementById("hasilCek");

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const nim = document.getElementById("cekNim").value.trim();
    if (!nim) return;
    hasil.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Mencari…`;

    if (!CONFIG.API_URL) {
      hasil.innerHTML = `<div class="alert alert-secondary mb-0">Website belum terhubung ke Google Sheets (API_URL kosong).</div>`;
      return;
    }

    try {
      const res = await fetch(`${CONFIG.API_URL}?aksi=cekJudul&nim=${encodeURIComponent(nim)}`);
      const json = await res.json();
      const daftar = json.data || [];
      if (!daftar.length) {
        hasil.innerHTML = `<div class="alert alert-light border mb-0">Tidak ada pengajuan untuk NIM <b>${aman(nim)}</b>.</div>`;
        return;
      }
      hasil.innerHTML = daftar.map(p => `
        <div class="border rounded p-3 mb-3 bg-white">
          <div class="d-flex flex-wrap justify-content-between gap-2 mb-2">
            <span class="fw-semibold">${aman(p.nomor)} · <span class="text-muted fw-normal">${aman(p.tanggal)}</span></span>
            <span class="badge text-bg-${WARNA_STATUS[p.status] || "secondary"}">${aman(p.status || "Menunggu")}</span>
          </div>
          <ol class="small mb-2 ps-3">
            <li class="${p.judulDisetujui === "1" ? "fw-bold text-success" : ""}">${aman(p.judul1)}</li>
            <li class="${p.judulDisetujui === "2" ? "fw-bold text-success" : ""}">${aman(p.judul2)}</li>
          </ol>
          ${p.pembimbingDitetapkan ? `<div class="small"><i class="bi bi-person-check me-1"></i>Pembimbing: <b>${aman(p.pembimbingDitetapkan)}</b></div>` : ""}
          ${p.catatan ? `<div class="small mt-1"><i class="bi bi-chat-left-text me-1"></i>Catatan Kaprodi: ${aman(p.catatan)}</div>` : ""}
        </div>`).join("");
    } catch (err) {
      hasil.innerHTML = `<div class="alert alert-danger mb-0">Gagal memuat status. Coba lagi nanti.</div>`;
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  buatAlternatif();
  aturFormPengajuan();
  aturCekStatus();
  document.getElementById("tahun").textContent = new Date().getFullYear();
});

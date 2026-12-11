/* =========================================
   Beranda Mahasiswa (setelah login)
   ========================================= */
AUTH.HALAMAN_MASUK = "masuk-mahasiswa.html";

const WARNA = {
  Menunggu: "warning", Diproses: "info", Revisi: "secondary", Disetujui: "success",
  Selesai: "success", Ditolak: "danger"
};

function aman(t) { const d = document.createElement("div"); d.textContent = t ?? ""; return d.innerHTML; }
function kosong(teks, link, label) {
  return `<div class="text-muted small">${teks}${link ? ` <a href="${link}">${label}</a>` : ""}</div>`;
}
function tanggalPanjang(str) {
  const m = String(str || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return aman(str);
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function tampilkan(d) {
  const p = d.profil || {};
  document.getElementById("nama").textContent = p.nama || "-";
  document.getElementById("infoSingkat").textContent = `NIM ${p.nim || "-"} · Angkatan ${p.angkatan || "-"} · ${p.status || "-"}`;
  document.getElementById("usernameTersembunyi").value = p.nim || "";

  const baris = [["NIM", p.nim], ["Angkatan", p.angkatan], ["Status", p.status], ["Dosen PA", p.pembimbing_akademik],
                 ["No. WA", p.hp], ["Email", p.email]];
  document.getElementById("profil").innerHTML = baris.map(([k, v]) =>
    `<dt class="col-5 fw-normal text-muted">${k}</dt><dd class="col-7 mb-1">${aman(v || "-")}</dd>`).join("");

  // Jadwal
  const hari = new Date().toLocaleDateString("sv-SE");
  const jadwal = (d.jadwal || []).sort((a, b) => (a.tanggal + a.jam).localeCompare(b.tanggal + b.jam));
  document.getElementById("jadwalSaya").innerHTML = jadwal.length ? jadwal.map(j => `
    <div class="border rounded p-3 mb-2 ${j.tanggal < hari ? "opacity-50" : "border-success"}">
      <div class="d-flex flex-wrap justify-content-between gap-2">
        <span class="fw-semibold">${aman(j.jenis)}</span>
        ${j.tanggal === hari ? `<span class="badge bg-danger">Hari ini</span>` : j.tanggal < hari ? `<span class="badge bg-secondary">Selesai</span>` : ""}
      </div>
      <div class="small"><i class="bi bi-calendar3 me-1"></i>${tanggalPanjang(j.tanggal)} · <i class="bi bi-clock me-1"></i>${aman(j.jam)}
        ${j.ruang ? ` · <i class="bi bi-geo-alt"></i> ${aman(j.ruang)}` : ""}</div>
      ${j.penguji1 || j.penguji2 ? `<div class="small text-muted">Penguji: ${aman([j.penguji1, j.penguji2].filter(Boolean).join(", "))}</div>` : ""}
    </div>`).join("") : kosong("Belum ada jadwal seminar atau sidang untuk Anda.");

  // Judul
  const judul = d.judul || [];
  document.getElementById("judulSaya").innerHTML = judul.length ? judul.map(j => `
    <div class="border rounded p-3 mb-2">
      <div class="d-flex flex-wrap justify-content-between gap-2 mb-1">
        <span class="small text-muted">${aman(j.nomor)} · ${aman(j.tanggal)}</span>
        <span class="badge text-bg-${WARNA[j.status] || "secondary"}">${aman(j.status)}</span>
      </div>
      <ol class="small mb-1 ps-3">
        <li class="${j.judulDisetujui === "1" ? "fw-bold text-success" : ""}">${aman(j.judul1)}</li>
        <li class="${j.judulDisetujui === "2" ? "fw-bold text-success" : ""}">${aman(j.judul2)}</li>
      </ol>
      ${j.pembimbingDitetapkan ? `<div class="small"><i class="bi bi-person-check me-1"></i>Pembimbing: <b>${aman(j.pembimbingDitetapkan)}</b></div>` : ""}
      ${j.catatan ? `<div class="small"><i class="bi bi-chat-left-text me-1"></i>${aman(j.catatan)}</div>` : ""}
    </div>`).join("") : kosong("Anda belum mengajukan judul.", "judul.html", "Ajukan sekarang →");

  // Surat
  const surat = d.surat || [];
  document.getElementById("suratSaya").innerHTML = surat.length ? surat.map(s => `
    <div class="border rounded p-3 mb-2 d-flex flex-wrap justify-content-between align-items-center gap-2">
      <div>
        <div class="fw-semibold small">${aman(s.jenis)}</div>
        <div class="small text-muted">${aman(s.nomor)} · ${aman(s.tanggal)}${s.nomor_surat ? " · " + aman(s.nomor_surat) : ""}</div>
        ${s.catatan ? `<div class="small">${aman(s.catatan)}</div>` : ""}
      </div>
      <div class="d-flex align-items-center gap-2">
        <span class="badge text-bg-${WARNA[s.status] || "secondary"}">${aman(s.status)}</span>
        ${s.link_pdf && /^https:\/\//.test(s.link_pdf) ? `<a href="${aman(s.link_pdf)}" target="_blank" rel="noopener" class="btn btn-bki btn-sm"><i class="bi bi-file-earmark-pdf"></i> Unduh</a>` : ""}
      </div>
    </div>`).join("") : kosong("Belum ada permohonan surat.", "surat.html", "Ajukan surat →");
}

(async () => {
  let pengguna;
  try { pengguna = await AUTH.wajib(["mahasiswa"]); }
  catch (err) { document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`; return; }

  try {
    const data = await AUTH.api("mhsSaya");
    tampilkan(data);
    document.getElementById("memuat").classList.add("d-none");
    document.getElementById("isi").classList.remove("d-none");
  } catch (err) {
    document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`;
  }

  document.getElementById("tombolKeluar").addEventListener("click", () => AUTH.keluar());

  document.getElementById("formSandi").addEventListener("submit", async e => {
    e.preventDefault();
    const pesan = document.getElementById("pesanSandi");
    const tampil = (t, ok) => { pesan.className = "alert small alert-" + (ok ? "success" : "danger"); pesan.textContent = t; };
    const lama = document.getElementById("sandiLama").value;
    const baru = document.getElementById("sandiBaru").value;
    if (baru.length < 8) return tampil("Kata sandi baru minimal 8 karakter.");
    if (baru !== document.getElementById("sandiUlang").value) return tampil("Ulangan kata sandi tidak sama.");
    const tombol = document.getElementById("tombolSandi");
    tombol.disabled = true;
    try { await AUTH.api("mhsGantiSandi", { lama, baru }); tampil("Kata sandi berhasil diganti.", true); e.target.reset(); }
    catch (err) { tampil(err.message); }
    tombol.disabled = false;
  });
})();

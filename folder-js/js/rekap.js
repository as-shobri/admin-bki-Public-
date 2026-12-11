/* =========================================
   Rekap Kaprodi – ringkasan semua modul
   ========================================= */

let DATA = null;
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function aman(t) { const d = document.createElement("div"); d.textContent = t ?? ""; return d.innerHTML; }
function hariIni(tambah = 0) { const t = new Date(); t.setDate(t.getDate() + tambah); return t.toLocaleDateString("sv-SE"); }
function tgl(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${+m[3]} ${BULAN[+m[2] - 1]} ${m[1]}` : "–";
}

// Batas awal periode (yyyy-mm-dd), "" = semua
function awalPeriode() {
  const p = document.getElementById("periode").value;
  if (p === "semua") return "";
  if (p === "tahun") return new Date().getFullYear() + "-01-01";
  return hariIni(-Number(p));
}
function labelPeriode() {
  return document.getElementById("periode").selectedOptions[0].textContent;
}

// Grafik batang mendatar (urut terbesar), label & nilai langsung terbaca
function barMendatar(wadahId, pasangan, kosong) {
  const el = document.getElementById(wadahId);
  if (!pasangan.length) { el.innerHTML = `<div class="text-muted small">${kosong}</div>`; return; }
  const maks = Math.max(...pasangan.map(p => p[1]), 1);
  el.innerHTML = pasangan.map(([label, n, ket]) => `
    <div class="baris-bar" title="${aman(label)}: ${n}${ket ? " – " + aman(ket) : ""}">
      <span class="label">${aman(label)}</span>
      <span class="lintasan"><span class="isi d-block" style="width:${(n / maks) * 100}%"></span></span>
      <span class="nilai">${n}</span>
    </div>`).join("");
}

function hitungPer(daftar, kunci) {
  const h = {};
  daftar.forEach(x => { const k = x[kunci] || "(kosong)"; h[k] = (h[k] || 0) + 1; });
  return Object.entries(h).sort((a, b) => b[1] - a[1]);
}

function tampilkan() {
  const d = DATA, awal = awalPeriode(), dalam = x => !awal || (x.tanggal || "") >= awal;
  const hari = hariIni();
  document.getElementById("periodeCetak").textContent = labelPeriode() + " · data per " + d.dibuat;
  document.getElementById("ketPeriode1").textContent = labelPeriode();
  document.getElementById("ketPeriode2").textContent = labelPeriode();

  const mhsAktif = d.mahasiswa.filter(m => m.status === "Aktif");
  const judulP = d.judul.filter(dalam), suratP = d.surat.filter(dalam), bimP = d.bimbingan.filter(dalam);
  const judulTunggu = d.judul.filter(j => j.status === "Menunggu" || j.status === "Diproses");
  const suratTunggu = d.surat.filter(s => s.status === "Menunggu" || s.status === "Diproses");
  const jadwalDekat = d.jadwal.filter(j => j.tanggal >= hari && j.tanggal <= hariIni(30));
  const bimTunggu = d.bimbingan.filter(b => b.status === "Menunggu");

  // ---- Angka utama ----
  const kpi = [
    ["Mahasiswa aktif", mhsAktif.length, `dari ${d.mahasiswa.length} terdata`, "bi-people"],
    ["Judul diajukan", judulP.length, `${judulP.filter(j => j.status === "Disetujui").length} disetujui`, "bi-journal-text"],
    ["Surat diajukan", suratP.length, `${suratP.filter(s => s.status === "Selesai").length} selesai`, "bi-envelope-paper"],
    ["Ujian 30 hari ke depan", jadwalDekat.length, "seminar & sidang", "bi-calendar-event"],
    ["Bimbingan dikonfirmasi", bimP.filter(b => b.status === "Dikonfirmasi").length, labelPeriode().toLowerCase(), "bi-person-video3"]
  ];
  document.getElementById("kpi").innerHTML = kpi.map(([l, n, ket, i]) => `
    <div class="col-6 col-md-4 col-xl">
      <div class="card stat-card p-3 h-100">
        <div class="d-flex align-items-center gap-2 mb-1"><i class="bi ${i} text-bki"></i><span class="small text-muted">${l}</span></div>
        <div class="angka">${n}</div><div class="ket">${aman(ket)}</div>
      </div>
    </div>`).join("");

  // ---- Perlu tindakan ----
  const item = [
    [judulTunggu.length, "pengajuan judul belum diputuskan", CONFIG.linkSheet, "bi-journal-text"],
    [suratTunggu.length, "permohonan surat belum diproses", CONFIG.linkSheet, "bi-envelope-paper"],
    [bimTunggu.length, "catatan bimbingan menunggu tanggapan dosen", "bimbingan.html", "bi-person-video3"],
    [d.mahasiswa.filter(m => m.status === "Aktif" && !m.angkatan).length, "mahasiswa aktif tanpa angkatan", "mahasiswa.html", "bi-person-exclamation"]
  ].filter(x => x[0] > 0);
  document.getElementById("tindakan").innerHTML = item.length ? item.map(([n, teks, link, ikon]) => `
    <li class="list-group-item px-0 d-flex align-items-center gap-3">
      <span class="badge text-bg-danger fs-6">${n}</span>
      <span class="flex-grow-1 small"><i class="bi ${ikon} me-1 text-muted"></i>${teks}</span>
      ${link ? `<a href="${aman(link)}" ${link.startsWith("http") ? 'target="_blank" rel="noopener"' : ""} class="small no-print text-nowrap">Buka <i class="bi bi-arrow-right"></i></a>` : ""}
    </li>`).join("") : `<li class="list-group-item px-0 small text-success"><i class="bi bi-check2-all me-1"></i> Semua layanan sudah ditangani.</li>`;

  // ---- Judul per bulan (12 bulan terakhir) ----
  const bulan = [];
  const k = new Date(); k.setDate(1);
  for (let i = 11; i >= 0; i--) {
    const t = new Date(k.getFullYear(), k.getMonth() - i, 1);
    bulan.push({ kunci: t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0"), label: BULAN[t.getMonth()], tahun: t.getFullYear() });
  }
  bulan.forEach(b => b.n = d.judul.filter(j => j.tanggal.startsWith(b.kunci)).length);
  const maksB = Math.max(...bulan.map(b => b.n), 1);
  document.getElementById("grafikJudul").innerHTML = `
    <div class="kolom-wrap" role="img" aria-label="Jumlah pengajuan judul per bulan">
      ${bulan.map(b => `<div class="kolom" title="${b.label} ${b.tahun}: ${b.n} pengajuan">
        <span class="angka-atas">${b.n || ""}</span>
        <span class="batang" style="height:${(b.n / maksB) * 100}%"></span></div>`).join("")}
    </div>
    <div class="label-kolom mt-1">${bulan.map(b => `<span>${b.label}</span>`).join("")}</div>`;

  // ---- Mahasiswa aktif per angkatan (urut tahun) ----
  const perAngk = hitungPer(mhsAktif, "angkatan").sort((a, b) => b[0].localeCompare(a[0]));
  barMendatar("grafikAngkatan", perAngk.map(([a, n]) => ["Angkatan " + a, n]), "Belum ada data mahasiswa aktif.");

  // ---- Surat per jenis ----
  barMendatar("grafikSurat", hitungPer(suratP, "jenis"), "Belum ada permohonan surat pada periode ini.");

  // ---- Bimbingan per dosen ----
  barMendatar("grafikDosen", hitungPer(bimP.filter(b => b.status === "Dikonfirmasi"), "dosen"),
    "Belum ada bimbingan dikonfirmasi pada periode ini.");

  // ---- Mahasiswa perlu perhatian ----
  const batas = hariIni(-30);
  const disetujui = {};
  d.judul.filter(j => j.status === "Disetujui").forEach(j => {
    if (!disetujui[j.nim] || j.tanggal > disetujui[j.nim].tanggal) disetujui[j.nim] = j;
  });
  const aktifNim = new Set(mhsAktif.map(m => m.nim));
  const perhatian = Object.values(disetujui)
    .filter(j => aktifNim.size === 0 || aktifNim.has(j.nim))
    .map(j => {
      const bim = d.bimbingan.filter(b => b.nim === j.nim && b.status === "Dikonfirmasi");
      const terakhir = bim.reduce((m, b) => b.tanggal > m ? b.tanggal : m, "");
      return { ...j, terakhir, total: bim.length };
    })
    .filter(j => !j.terakhir || j.terakhir < batas)
    .sort((a, b) => (a.terakhir || "").localeCompare(b.terakhir || ""));

  document.getElementById("isiPerhatian").innerHTML = perhatian.length ? perhatian.map(j => `
    <tr>
      <td class="font-monospace">${aman(j.nim)}</td><td class="fw-semibold">${aman(j.nama)}</td>
      <td>${aman(j.pembimbing || "–")}</td><td>${tgl(j.tanggal)}</td>
      <td>${j.terakhir ? tgl(j.terakhir) : `<span class="badge text-bg-warning">Belum pernah</span>`}</td>
      <td class="text-center">${j.total}</td>
    </tr>`).join("") : `<tr><td colspan="6" class="text-center text-success py-3"><i class="bi bi-check2-all me-1"></i> Semua mahasiswa skripsi aktif bimbingan.</td></tr>`;
}

async function muat() {
  DATA = await AUTH.api("rekap");
  document.getElementById("waktuData").textContent = DATA.dibuat;
  tampilkan();
}

(async () => {
  let p;
  try { p = await AUTH.wajib(["admin", "kaprodi"]); }
  catch (err) { document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`; return; }
  document.getElementById("infoPengguna").textContent = `${p.nama} · ${p.peran}`;

  try { await muat(); }
  catch (err) { document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`; return; }
  document.getElementById("memuat").classList.add("d-none");
  document.getElementById("isi").classList.remove("d-none");

  document.getElementById("periode").addEventListener("change", tampilkan);
  document.getElementById("tombolMuat").addEventListener("click", async () => {
    try { await muat(); } catch (err) { alert(err.message); }
  });
})();

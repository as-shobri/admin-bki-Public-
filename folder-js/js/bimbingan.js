/* =========================================
   Bimbingan Skripsi – sisi dosen / kaprodi / admin
   ========================================= */

let PENGGUNA = null, DATA = [], MHS = [], idDitanggapi = "";
let modalTanggapi, modalCatat;
const WARNA = { Menunggu: "warning", Dikonfirmasi: "success", Revisi: "info", Ditolak: "danger" };

function aman(t) { const d = document.createElement("div"); d.textContent = t ?? ""; return d.innerHTML; }
function tgl(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : aman(s);
}

function kartu(b, bisaTanggapi) {
  return `
    <div class="card border-0 shadow-sm mb-2">
      <div class="card-body p-3">
        <div class="d-flex flex-wrap justify-content-between gap-2 mb-1">
          <div><span class="fw-bold">${aman(b.nama)}</span> <span class="text-muted small">${aman(b.nim)}</span></div>
          <span class="badge text-bg-${WARNA[b.status] || "secondary"}">${aman(b.status)}</span>
        </div>
        <div class="small text-muted mb-1"><i class="bi bi-calendar3"></i> ${tgl(b.tanggal)} · <i class="bi bi-person"></i> ${aman(b.dosen_nama)}</div>
        <div class="small"><b>${aman(b.bab)}</b> – ${aman(b.ringkasan)}</div>
        ${b.catatan_dosen ? `<div class="small mt-1"><i class="bi bi-chat-left-text me-1"></i>${aman(b.catatan_dosen)}</div>` : ""}
        ${b.tindak_lanjut ? `<div class="small text-success"><i class="bi bi-arrow-return-right me-1"></i>${aman(b.tindak_lanjut)}</div>` : ""}
        ${bisaTanggapi ? `<button class="btn btn-sm btn-bki mt-2" data-tanggapi="${aman(b.id)}"><i class="bi bi-reply me-1"></i>
          ${b.status === "Menunggu" ? "Tanggapi" : "Ubah tanggapan"}</button>` : ""}
      </div>
    </div>`;
}

function bolehTanggapi(b) {
  return PENGGUNA.peran === "admin" || b.dosen_username === PENGGUNA.username;
}

async function muat() {
  DATA = await AUTH.api("bimDaftar");
  tampilkan();
}

function tampilkan() {
  // Perlu ditanggapi
  const menunggu = DATA.filter(b => b.status === "Menunggu" && bolehTanggapi(b));
  document.getElementById("jumlahMenunggu").textContent = menunggu.length;
  document.getElementById("daftarMenunggu").innerHTML = menunggu.length
    ? menunggu.map(b => kartu(b, true)).join("")
    : `<div class="text-center text-muted py-5"><i class="bi bi-check2-all fs-2 d-block mb-2"></i>Tidak ada catatan yang menunggu tanggapan.</div>`;

  // Rekap per mahasiswa
  const rekap = {};
  DATA.forEach(b => {
    const r = rekap[b.nim] ??= { nim: b.nim, nama: b.nama, dosen: new Set(), ok: 0, tunggu: 0, terakhir: "" };
    r.dosen.add(b.dosen_nama);
    if (b.status === "Dikonfirmasi") { r.ok++; if (b.tanggal > r.terakhir) r.terakhir = b.tanggal; }
    if (b.status === "Menunggu") r.tunggu++;
  });
  const daftar = Object.values(rekap).sort((a, b) => a.nama.localeCompare(b.nama));
  document.getElementById("isiRekap").innerHTML = daftar.length ? daftar.map(r => `
    <tr>
      <td class="font-monospace">${aman(r.nim)}</td><td class="fw-semibold">${aman(r.nama)}</td>
      <td>${aman([...r.dosen].join(", "))}</td>
      <td class="text-center"><span class="badge text-bg-success">${r.ok}</span></td>
      <td class="text-center">${r.tunggu ? `<span class="badge text-bg-warning">${r.tunggu}</span>` : "–"}</td>
      <td>${r.terakhir ? tgl(r.terakhir) : "–"}</td>
      <td><button class="btn btn-sm btn-outline-success" data-lihat="${aman(r.nim)}">Lihat</button></td>
    </tr>`).join("") : `<tr><td colspan="7" class="text-center text-muted py-4">Belum ada data bimbingan.</td></tr>`;

  tampilkanSemua();
}

function tampilkanSemua() {
  const kata = document.getElementById("cari").value.trim().toLowerCase();
  const data = DATA.filter(b => !kata || [b.nim, b.nama, b.dosen_nama, b.bab].join(" ").toLowerCase().includes(kata));
  document.getElementById("daftarSemua").innerHTML = data.length
    ? data.map(b => kartu(b, bolehTanggapi(b))).join("")
    : `<div class="text-center text-muted py-4">Tidak ada catatan.</div>`;
}

function bukaTanggapi(id) {
  const b = DATA.find(x => x.id === id);
  if (!b) return;
  idDitanggapi = id;
  const f = document.getElementById("formTanggapi");
  f.reset();
  document.getElementById("galatTanggapi").classList.add("d-none");
  document.getElementById("ringkasanTanggapi").innerHTML =
    `<b>${aman(b.nama)}</b> (${aman(b.nim)}) · ${tgl(b.tanggal)}<br><b>${aman(b.bab)}</b><br>${aman(b.ringkasan)}`;
  if (b.status !== "Menunggu") f.querySelector(`[name=status][value="${b.status}"]`)?.click();
  f.catatan_dosen.value = b.catatan_dosen || "";
  f.tindak_lanjut.value = b.tindak_lanjut || "";
  modalTanggapi.show();
}

(async () => {
  try { PENGGUNA = await AUTH.wajib(["admin", "kaprodi", "dosen"]); }
  catch (err) { document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`; return; }

  document.getElementById("infoPengguna").textContent = `${PENGGUNA.nama} · ${PENGGUNA.peran}`;
  if (PENGGUNA.peran !== "dosen") document.getElementById("subjudul").textContent = "Pantau dan tanggapi seluruh catatan bimbingan mahasiswa.";
  modalTanggapi = new bootstrap.Modal("#modalTanggapi");
  modalCatat = new bootstrap.Modal("#modalCatat");

  try { await muat(); }
  catch (err) { document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`; return; }
  document.getElementById("memuat").classList.add("d-none");
  document.getElementById("isi").classList.remove("d-none");

  // Klik tombol di daftar (pakai satu pendengar untuk semua)
  document.getElementById("isi").addEventListener("click", e => {
    const t = e.target.closest("[data-tanggapi]");
    if (t) return bukaTanggapi(t.dataset.tanggapi);
    const l = e.target.closest("[data-lihat]");
    if (l) {
      document.getElementById("cari").value = l.dataset.lihat;
      tampilkanSemua();
      bootstrap.Tab.getOrCreateInstance(document.querySelector('[data-bs-target="#tabSemua"]')).show();
    }
  });
  document.getElementById("cari").addEventListener("input", tampilkanSemua);

  document.getElementById("formTanggapi").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, tombol = document.getElementById("tombolTanggapi");
    tombol.disabled = true;
    try {
      await AUTH.api("bimTanggapi", {
        id: idDitanggapi, status: f.querySelector("[name=status]:checked").value,
        catatan_dosen: f.catatan_dosen.value.trim(), tindak_lanjut: f.tindak_lanjut.value.trim()
      });
      modalTanggapi.hide();
      await muat();
    } catch (err) {
      const g = document.getElementById("galatTanggapi"); g.textContent = err.message; g.classList.remove("d-none");
    }
    tombol.disabled = false;
  });

  // Dosen & kaprodi bisa mencatat bimbingan langsung
  if (["dosen", "kaprodi"].includes(PENGGUNA.peran)) {
    const tombolCatat = document.getElementById("tombolCatat");
    tombolCatat.classList.remove("d-none");
    tombolCatat.addEventListener("click", async () => {
      const f = document.getElementById("formCatat");
      f.reset(); f.classList.remove("was-validated");
      document.getElementById("galatCatat").classList.add("d-none");
      f.tanggal.max = new Date().toLocaleDateString("sv-SE");
      f.tanggal.value = f.tanggal.max;
      modalCatat.show();
      if (!MHS.length) {
        try {
          MHS = await AUTH.api("bimDaftarMhs");
          document.getElementById("daftarMhs").innerHTML = MHS.map(m => `<option value="${aman(m.nim)} – ${aman(m.nama)}">`).join("");
        } catch (err) { alert(err.message); }
      }
    });

    document.getElementById("formCatat").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, galat = document.getElementById("galatCatat");
      if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
      const nim = (f.cariMhs.value.match(/^\s*(\d{5,20})/) || [])[1];
      if (!nim) { galat.textContent = "Pilih mahasiswa dari daftar (diawali NIM)."; galat.classList.remove("d-none"); return; }
      const tombol = document.getElementById("tombolCatatSimpan");
      tombol.disabled = true;
      try {
        await AUTH.api("bimCatatDosen", {
          nim, tanggal: f.tanggal.value, bab: f.bab.value.trim(), ringkasan: f.ringkasan.value.trim(),
          catatan_dosen: f.catatan_dosen.value.trim(), tindak_lanjut: f.tindak_lanjut.value.trim()
        });
        modalCatat.hide();
        await muat();
      } catch (err) { galat.textContent = err.message; galat.classList.remove("d-none"); }
      tombol.disabled = false;
    });
  }
})();

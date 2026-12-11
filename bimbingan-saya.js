/* =========================================
   Kartu Bimbingan – sisi mahasiswa
   ========================================= */
AUTH.HALAMAN_MASUK = "masuk-mahasiswa.html";

let DATA = [], PENGGUNA = null;
const WARNA = { Menunggu: "warning", Dikonfirmasi: "success", Revisi: "info", Ditolak: "danger" };

function aman(t) { const d = document.createElement("div"); d.textContent = t ?? ""; return d.innerHTML; }
function tgl(s) {
  const m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : aman(s);
}

async function muat() {
  DATA = await AUTH.api("bimSaya");
  tampilkan();
}

function tampilkan() {
  const hanya = document.getElementById("hanyaKonfirmasi").checked;
  const urut = [...DATA].sort((a, b) => a.tanggal.localeCompare(b.tanggal));   // terlama di atas, seperti kartu
  const data = hanya ? urut.filter(b => b.status === "Dikonfirmasi") : urut;
  const n = s => DATA.filter(b => b.status === s).length;

  document.getElementById("jumlahKonfirmasi").textContent = n("Dikonfirmasi");
  document.getElementById("jumlahLain").innerHTML =
    `<span class="badge text-bg-warning">${n("Menunggu")} menunggu</span> <span class="badge text-bg-info">${n("Revisi")} revisi</span>`;

  const dosen = [...new Set(DATA.filter(b => b.status === "Dikonfirmasi").map(b => b.dosen_nama))];
  document.getElementById("cetakNama").textContent = PENGGUNA.nama;
  document.getElementById("cetakNim").textContent = PENGGUNA.username;
  document.getElementById("cetakDosen").textContent = dosen.join(", ") || "-";
  document.getElementById("tanggalCetak").textContent = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  let no = 0;
  document.getElementById("isiTabel").innerHTML = data.length ? data.map(b => `
    <tr class="${b.status === "Dikonfirmasi" ? "" : "no-print"}">
      <td>${b.status === "Dikonfirmasi" ? ++no : "–"}</td>
      <td class="text-nowrap">${tgl(b.tanggal)}</td>
      <td><div class="fw-semibold">${aman(b.bab)}</div><div class="text-muted">${aman(b.ringkasan)}</div></td>
      <td><div class="fw-semibold">${aman(b.dosen_nama)}</div>
        ${b.catatan_dosen ? `<div>${aman(b.catatan_dosen)}</div>` : ""}
        ${b.tindak_lanjut ? `<div class="text-success"><i class="bi bi-arrow-return-right"></i> ${aman(b.tindak_lanjut)}</div>` : ""}</td>
      <td><span class="badge text-bg-${WARNA[b.status] || "secondary"}">${aman(b.status)}</span></td>
      <td class="no-print">${b.status === "Menunggu"
        ? `<button class="btn btn-sm btn-outline-danger" data-hapus="${aman(b.id)}" title="Hapus"><i class="bi bi-trash"></i></button>` : ""}</td>
    </tr>`).join("") : `<tr><td colspan="6" class="text-center text-muted py-4">Belum ada catatan bimbingan.</td></tr>`;

  document.querySelectorAll("[data-hapus]").forEach(btn => btn.addEventListener("click", async () => {
    if (!confirm("Hapus catatan bimbingan ini?")) return;
    try { await AUTH.api("bimHapusSaya", { id: btn.dataset.hapus }); await muat(); }
    catch (err) { alert(err.message); }
  }));
}

(async () => {
  try { PENGGUNA = await AUTH.wajib(["mahasiswa"]); }
  catch (err) { document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`; return; }

  const form = document.getElementById("formBim");
  form.tanggal.max = new Date().toLocaleDateString("sv-SE");
  form.tanggal.value = form.tanggal.max;

  try {
    const [dosen] = await Promise.all([AUTH.api("bimDaftarDosen"), muat()]);
    form.dosen.innerHTML = `<option value="">Pilih dosen…</option>` +
      dosen.map(x => `<option value="${aman(x.username)}">${aman(x.nama)}</option>`).join("");
    // Pilih otomatis dosen yang terakhir dipakai
    const terakhir = DATA[0] && DATA[0].dosen_username;
    if (terakhir && dosen.some(x => x.username === terakhir)) form.dosen.value = terakhir;
  } catch (err) {
    document.getElementById("memuat").innerHTML = `<div class="alert alert-danger">${aman(err.message)}</div>`;
    return;
  }
  document.getElementById("memuat").classList.add("d-none");
  document.getElementById("isi").classList.remove("d-none");
  document.getElementById("hanyaKonfirmasi").addEventListener("change", tampilkan);

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const pesan = document.getElementById("pesan");
    const tampil = (t, ok) => { pesan.className = "alert small alert-" + (ok ? "success" : "danger"); pesan.textContent = t; };
    if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
    const tombol = document.getElementById("tombolKirim");
    tombol.disabled = true;
    try {
      await AUTH.api("bimAjukan", {
        tanggal: form.tanggal.value, dosen: form.dosen.value,
        bab: form.bab.value.trim(), ringkasan: form.ringkasan.value.trim()
      });
      tampil("Catatan terkirim. Menunggu konfirmasi dosen.", true);
      form.bab.value = ""; form.ringkasan.value = "";
      form.classList.remove("was-validated");
      await muat();
    } catch (err) { tampil(err.message); }
    tombol.disabled = false;
  });
})();

/* =========================================
   Login staf – dipakai semua halaman khusus staf
   Pemakaian di halaman staf:
     const pengguna = await AUTH.wajib(["admin", "kaprodi"]);
     const hasil = await AUTH.api("namaAksi", { ...data });
   ========================================= */

const AUTH = {
  KUNCI: "sesiProdiBKI",
  HALAMAN_MASUK: "masuk.html",   // halaman mahasiswa mengganti ini menjadi "masuk-mahasiswa.html"

  ambil() {
    try {
      const s = JSON.parse(localStorage.getItem(this.KUNCI) || "null");
      if (!s || !s.token || Date.now() > s.kedaluwarsa) return null;
      return s;
    } catch (e) { return null; }
  },

  simpan(token, pengguna, berlakuDetik) {
    try {
      localStorage.setItem(this.KUNCI, JSON.stringify({
        token, pengguna, kedaluwarsa: Date.now() + berlakuDetik * 1000
      }));
    } catch (e) { /* penyimpanan browser tidak tersedia */ }
  },

  hapus() {
    try { localStorage.removeItem(this.KUNCI); } catch (e) {}
  },

  keHalamanMasuk() {
    const halaman = location.pathname.split("/").pop() || "panel.html";
    location.href = this.HALAMAN_MASUK + "?kembali=" + encodeURIComponent(halaman);
  },

  // Memanggil Apps Script dengan token sesi
  async api(aksi, data = {}) {
    if (!CONFIG.API_URL) throw new Error("Website belum terhubung ke Google Sheets (API_URL kosong).");
    const s = this.ambil();
    const res = await fetch(CONFIG.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ aksi, data, token: s ? s.token : "" })
    });
    const json = await res.json();
    if (json.status !== "ok") {
      if (json.pesan === "SESI_HABIS") { this.hapus(); this.keHalamanMasuk(); throw new Error("Sesi berakhir, silakan masuk lagi."); }
      throw new Error(json.pesan || "Terjadi kesalahan");
    }
    return json.data;
  },

  // Wajib login (dan opsional: peran tertentu) untuk membuka halaman
  async wajib(peranDiizinkan) {
    const s = this.ambil();
    if (!s) { this.keHalamanMasuk(); return new Promise(() => {}); }
    const pengguna = await this.api("sesi");   // memastikan sesi masih berlaku di server
    if (peranDiizinkan && !peranDiizinkan.includes(pengguna.peran)) {
      document.body.innerHTML = `<div class="container py-5 text-center">
        <h4>Akses ditolak</h4><p>Halaman ini tidak tersedia untuk peran Anda.</p>
        <a href="${pengguna.peran === "mahasiswa" ? "mahasiswa-saya.html" : "panel.html"}" class="btn btn-success">Kembali</a></div>`;
      return new Promise(() => {});
    }
    return pengguna;
  },

  async keluar() {
    try { await this.api("keluar"); } catch (e) {}
    this.hapus();
    location.href = this.HALAMAN_MASUK;
  }
};

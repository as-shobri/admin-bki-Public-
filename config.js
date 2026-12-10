/* =========================================
   PENGATURAN WEBSITE – cukup ubah file ini
   ========================================= */
const CONFIG = {
  // Tempel URL Web App Google Apps Script di sini (setelah di-deploy).
  // Selama masih kosong, website memakai data contoh.
  API_URL: "https://script.google.com/macros/s/AKfycbw503kwmZ4rQQYkkSSGftSbOR_mjZNSI7Xy_wwGMY634EyESm85bQuiz9eKFLLBOChAwQ/exec",

  kontak: {
    alamat: "Jl. Sumber Gayam, Kadur, Kec. Kadur, Kab. Pamekasan",
    email: "bki.staifapamekasan2026.ac.id",
    wa: "0878-6382-6963"
  },

  // Daftar modul layanan. Ubah "aktif" menjadi true jika halamannya sudah dibuat.
  modul: [
    { id: "mahasiswa", nama: "Data Mahasiswa",        ikon: "bi-people",          link: "mahasiswa.html", aktif: false,
      ket: "Data induk mahasiswa per angkatan dan status." },
    { id: "judul",     nama: "Pengajuan Judul Skripsi", ikon: "bi-journal-text",  link: "judul.html",     aktif: true,
      ket: "Ajukan 2 alternatif judul beserta latar belakang." },
    { id: "surat",     nama: "Permohonan Surat",       ikon: "bi-envelope-paper", link: "surat.html",     aktif: true,
      ket: "Surat aktif kuliah, izin penelitian, rekomendasi." },
    { id: "jadwal",    nama: "Jadwal Seminar & Sidang", ikon: "bi-calendar-event", link: "jadwal.html",   aktif: false,
      ket: "Jadwal seminar proposal dan sidang munaqasyah." },
    { id: "bimbingan", nama: "Kartu Bimbingan",        ikon: "bi-person-video3",  link: "bimbingan.html", aktif: false,
      ket: "Catatan konsultasi skripsi dengan dosen pembimbing." },
    { id: "arsip",     nama: "Arsip Dokumen",          ikon: "bi-folder2-open",   link: "arsip.html",     aktif: false,
      ket: "SK, kalender akademik, panduan, dan formulir." },
    { id: "rekap",     nama: "Rekap Kaprodi",          ikon: "bi-bar-chart-line", link: "rekap.html",     aktif: false,
      ket: "Ringkasan data layanan untuk Ketua Prodi." }
  ],

  // Data contoh (dipakai selama API_URL masih kosong)
  contoh: {
    statistik: { mahasiswa: 0, judul: 0, surat: 0, sidang: 0 },
    pengumuman: [
      { tanggal: "2026-12-10", judul: "Website administrasi Prodi BKI mulai dibangun",
        isi: "Layanan akan dibuka bertahap. Pantau halaman ini untuk informasi terbaru." }
    ]
  }
};

const CONFIG = {
  // ✏️ 1. URL Apps Script (berakhiran /exec), di antara tanda kutip
  API_URL: "https://script.google.com/macros/s/AKfycbw503kwmZ4rQQYkkSSGftSbOR_mjZNSI7Xy_wwGMY634EyESm85bQuiz9eKFLLBOChAwQ/exec",

  // ✏️ 2. Link spreadsheet Database Prodi BKI (boleh dikosongkan: "")
  linkSheet: "https://docs.google.com/spreadsheets/d/1zIWozs49zECSHUgEDlEpEGIuYkXb4r3Ul10oiblp_wU/edit?usp=sharing",

  // ✏️ 3. Kontak prodi
  kontak: {
    alamat: "Jl. Sumber Gayam, Kadur, Kec. Kadur, Kab. Pamekasan",
    email: "bki.staifapamekasan2026@gmail.com",
    wa: "0878-6382-6963"
  },

  modul: [
    { id: "judul",     nama: "Pengajuan Judul Skripsi", ikon: "bi-journal-text",   link: "judul.html",     aktif: true,
      ket: "Ajukan 2 alternatif judul beserta latar belakang." },
    { id: "surat",     nama: "Permohonan Surat",        ikon: "bi-envelope-paper", link: "surat.html",     aktif: true,
      ket: "Surat aktif kuliah, izin penelitian, rekomendasi." },
    { id: "jadwal",    nama: "Jadwal Seminar & Sidang", ikon: "bi-calendar-event", link: "jadwal.html",    aktif: true,
      ket: "Jadwal seminar proposal dan sidang munaqasyah." },
    { id: "arsip",     nama: "Arsip Dokumen",           ikon: "bi-folder2-open",   link: "arsip.html",     aktif: true,
      ket: "SK, kalender akademik, panduan, dan formulir." },
    { id: "bimbingan", nama: "Kartu Bimbingan",         ikon: "bi-person-video3",  link: "bimbingan-saya.html", aktif: true,
      ket: "Catatan konsultasi skripsi dengan dosen pembimbing." }
  ],

  contoh: {
    statistik: { mahasiswa: 0, judul: 0, surat: 0, sidang: 0 },
    pengumuman: [
      { tanggal: "2026-12-10", judul: "Website administrasi Prodi BKI mulai dibangun",
        isi: "Layanan akan dibuka bertahap. Pantau halaman ini untuk informasi terbaru." }
    ]
  }
};

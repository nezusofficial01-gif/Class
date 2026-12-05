# Project memory

## Product intent & audience

- "Class Info" — website pribadi kelas semester 5, publik view-only tanpa login untuk membaca; sepenuhnya Bahasa Indonesia.
- Fitur inti: Home (statistik + deadline terdekat + pengumuman), Tugas (filter status & mata kuliah), Kalender (deadline per bulan), Mata Kuliah, Materi (link Google Drive), Pengumuman.
- Detail tugas ditampilkan lewat panel slide-in (drawer kanan desktop, bottom sheet ≤640px) dengan route `/tugas/:id` — id tak dikenal menampilkan "Tugas tidak ditemukan".
- Sumber data: Firebase (Firestore + Authentication), tanpa data contoh lokal.
- Fitur yang sengaja dihapus dan tidak boleh muncul lagi: konsep role admin/student, progress per mahasiswa, notifikasi, analytics, activity log, registrasi publik.

## Brand personality & voice

- Productivity tool kelas: informatif, rapi, tenang; bahasa lugas dan ramah (sapaan "Selamat pagi/siang/sore/malam").

## Visual design & UX direction

- Gaya "Smart Notes": light default, flat minimalist, radius 6–8px, whitespace lega; dark mode didukung penuh.
- Palet: primary teal `#0F766E`; latar `#F8FAFC`; kartu putih; secondary fill `#F1F5F9`; border `#E2E8F0`; teks `#1E293B`/`#64748B`; filter aktif `#F0FDFA` border `#CCFBF1`. Font Inter, judul 20–26px bold, menu 14px; ikon outline Lucide 16–18px.
- Layout: sidebar kiri putih ±238px (logo teal "Class Info", tombol teal "Lihat tugas", menu Home/Tugas/Kalender/Mata Kuliah/Materi/Pengumuman; menu aktif blok teal), top bar dengan search, pill filter, toggle dark mode. Mobile: sidebar jadi drawer dengan overlay.
- Baris tugas dapat diklik + keyboard (Enter/Space, ring fokus teal) di Home, Tugas, dan Kalender; membuka panel detail.
- Panel detail: tombol tutup, Esc menutup, fokus kembali ke baris asal (via atribut penanda).
- Akses pemilik tanpa mengubah tampilan pengunjung: tombol kecil "Masuk pemilik" di bawah sidebar; setelah login muncul "Mode edit" di top bar dan "Keluar". Mode edit = tombol tambah/edit/hapus (hapus lewat dialog konfirmasi) dengan form modal sederhana. Pengunjung tidak melihat tombol edit apa pun.
- Setiap halaman punya empty state.

## Decisions, constraints & rationale

- Stack: Vite + React + TS + Tailwind + React Router + lucide-react + Firebase (Firestore & Auth); alias `@/` (lihat `.bolt/prompt`).
- **Config Firebase di-hardcode di file inisialisasi** (project `class-information-system`), bukan dari `import.meta.env` — env tidak terbaca di preview. `.env`/`.env.example` dihapus dan tidak dibutuhkan lagi.
- Email pemilik: konstanta `OWNER_EMAIL = "nezus.official.01@gmail.com"` di satu file; frontend auto sign-out email lain.
- Akses: read terbuka; write hanya pemilik. `firestore.rules` menegakkan hal yang sama (read true, write hanya `isOwner()`: email cocok + `email_verified`), default-deny di luar 4 koleksi.
- Layar "Konfigurasi Firebase belum selesai" dan pengecekan env-nya dihapus — jangan dibuat ulang.
- Koleksi Firestore: `courses` (nama, dosen, jadwal, urutan), `tasks` (judul, courseId, deadline timestamp, catatan, **attachments: array `{label, url}`**, createdAt), `resources` (judul, courseId, kategori, driveUrl, createdAt), `announcements` (judul, isi, tanggal, createdAt). Data lama tanpa `attachments` dibaca sebagai array kosong.
- Seed 7 mata kuliah semester 5 berjalan otomatis saat `courses` kosong.
- Semua data memakai listener realtime `onSnapshot` dengan state loading dan error yang ditangani.
- Validasi form: judul wajib; **mata kuliah wajib dipilih** untuk tugas (form menolak simpan tanpa itu; tugas lama tanpa courseId tampil "Tanpa mata kuliah" + peringatan pemilik di Mode edit); deadline wajib; URL (materi & lampiran) harus `https://`.
- Lampiran tugas: editor multi-baris (Nama + Link) di form; kartu lampiran dengan ikon, nama, domain, tombol "Buka" (`target="_blank"`, `rel="noopener noreferrer"`).
- Preview Drive: hanya `drive.google.com`/`docs.google.com` di-iframe (bentuk `/preview`, tinggi 360px, atribut `sandbox`, `loading="lazy"`) + tombol "Buka di tab baru" + pesan fallback soal izin akses file "Siapa saja yang memiliki link". Catatan berisi URL dibiarkan apa adanya (tanpa transformasi).
- Struktur: `@/components` (Layout, Sidebar, TopBar, dll.). Tidak ada SessionContext sama sekali.

## Open questions & assumptions

- Setup sisa yang harus dilakukan user di Firebase Console: aktifkan Google sign-in, tambahkan domain preview/hosting ke Authorized domains, buat Firestore production, publish `firestore.rules`.
- Koneksi Firebase nyata belum diuji (login Google, onSnapshot, CRUD/penulisan attachments, seed otomatis, tolak-akses write) dan render iframe Drive nyata belum terverifikasi. Build, type check, dan lint lolos (0 error; ~10 peringatan kecil struktur file React, tidak memengaruhi fungsi).
- Belum diverifikasi visual: panel detail (drawer/bottom sheet), perilaku fokus nyata, dark mode, drawer mobile.
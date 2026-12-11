# Basecamp Pendakian Gunung Buthak via Kucur

Aplikasi web resmi untuk **Basecamp Pendakian Gunung Buthak via Jalur Kucur** (Desa Kucur, Kec. Dau, Kab. Malang, Jawa Timur — 774 mdpl hingga puncak 2.868 mdpl).

## Fitur Utama

- **Informasi & Telemetri Basecamp**: Status jalur (`BUKA`/`TUTUP`), sisa kuota pendaki harian, jam start resmi (`Camping 00.00–15.00 WIB` & `Tektok 00.00–03.00 WIB`), dan kontak darurat Posko Ranger 24 Jam.
- **Prakiraan Cuaca Langsung (`Open-Meteo Weather API`)**: Suhu real-time untuk Basecamp (`774m`), area tengah/grid, dan Puncak (`2.868m`), kelembapan, kecepatan angin, peluang hujan, prakiraan per 3 jam, serta prakiraan 3 hari mendatang (`src/lib/weatherService.ts`, `src/components/WeatherWidget.tsx`).
- **Profil Elevasi Jalur Kucur & Unduh GPX Resmi**: Kurva elevasi 101 titik dari file GPX asli (`public/gpx/gunung-buthak-via-kucur.gpx`), 9 waypoint resmi (`BC`, `PR`, `P1`, `P2B`, `P2`, `P3`, `P4B`, `P5`, `PK`) lengkap dengan 3 titik sumber mata air, tabel pos, tips pemula vs berpengalaman, dan tombol unduh `.gpx`.
- **Pendopo, Fasilitas & List Logistik Dasar**: Detail area istirahat & pendopo, tempat foto asli basecamp, tarif parkir, dan katalog interaktif logistik dasar + sewa alat dengan status stok.
- **Registrasi SIMAKSI & Cetak E-SIMAKSI**: Formulir pendaftaran pendakian, deklarasi sampah wajib bawa turun, dan kartu E-SIMAKSI siap cetak (`@media print`) dengan QR Code SVG (`qrcode`) serta Barcode 1D Code-39 SVG.
- **Portal Admin Terpisah (`/admin`)**: Dashboard petugas untuk verifikasi SIMAKSI & audit sampah, ubah status jalur & kuota, editor pos elevasi, pengelolaan katalog logistik/stok, dan unggah foto asli pendopo/parkir/warung.
- **Dukungan Supabase Opsional**: Otomatis terhubung ke Supabase Database, Storage (`basecamp-photos`), dan Auth bila `.env.local` diisi (lihat `SUPABASE_SETUP.md` dan `supabase/schema.sql`), dengan fallback otomatis ke `localStorage` untuk mode lokal.

## Menjalankan Secara Lokal

```powershell
npm install
npm run dev
```

- Halaman Pendaki: `http://localhost:5173/`
- Portal Admin (Mode Lokal): `http://localhost:5173/admin` (ID: `admin`, PIN: `kucur2868`)

## Perintah Pemeriksaan

```powershell
npm run build   # TypeScript check + production build (Vite)
npm run lint    # oxlint check
```

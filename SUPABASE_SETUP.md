# Panduan Menghubungkan ke Supabase (Basecamp Gunung Buthak via Kucur)

Aplikasi ini sudah mendukung **Supabase Database, Supabase Storage (foto asli pendopo/parkir/warung), dan Supabase Auth (`/admin`)**, dengan fallback otomatis ke `localStorage` jika file `.env.local` belum diisi.

## Langkah 1 — Buat / Buka Project Supabase
1. Masuk ke [https://supabase.com/dashboard](https://supabase.com/dashboard) dan buat project baru (atau pilih project yang sudah ada).
2. Buka **SQL Editor** → **New query**.
3. Salin seluruh isi file [`supabase/schema.sql`](./supabase/schema.sql), lalu klik **Run**.
   - Skrip ini akan membuat tabel `basecamp_telemetry`, `pendopo_info`, `trail_checkpoints`, `logistics_items`, `registrations`, bucket Storage `basecamp-photos`, aturan RLS, dan data awal Jalur Kucur.

## Langkah 2 — Buat Akun Admin di Supabase Auth
1. Di Supabase Dashboard, buka **Authentication** → **Users** → **Add user** → **Create new user**.
2. Masukkan email dan password untuk petugas basecamp (misalnya `admin@buthakkucur.id`).
3. (Disarankan) Pastikan **Allow anonymous sign-ins** dalam kondisi nonaktif di **Authentication** → **Providers / Settings** agar hanya petugas terdaftar yang dapat login ke `/admin`.

## Langkah 3 — Isi `.env.local`
1. Di Supabase Dashboard, buka **Project Settings** → **API**.
2. Salin **Project URL** dan **anon / publishable key**.
3. Di root folder proyek ini, buat file `.env.local` (salin dari `.env.example`):

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

4. Restart dev server (`npm run dev`).
   - Pada Portal Admin (`/admin`), tampilan login akan otomatis beralih ke **Login Petugas Supabase (Email & Password)** dan setiap perubahan pada SIMAKSI, kuota, profil elevasi, katalog logistik, serta unggahan foto pendopo akan langsung tersimpan ke Supabase Cloud.

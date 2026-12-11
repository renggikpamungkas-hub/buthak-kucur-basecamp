-- ============================================================================
-- Basecamp Pendakian Gunung Buthak via Kucur — Supabase Schema & Seed
-- Jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Tabel Pengaturan & Telemetri Basecamp (single row id = 1)
create table if not exists public.basecamp_telemetry (
  id integer primary key default 1 check (id = 1),
  status text not null,
  is_open boolean not null default true,
  daily_quota_total integer not null default 120 check (daily_quota_total > 0),
  daily_quota_used integer not null default 46 check (daily_quota_used >= 0),
  basecamp_temp_c integer not null default 17,
  summit_temp_c integer not null default 7,
  wind_speed_kmh integer not null default 14,
  weather_summary text not null,
  camping_window text not null,
  tektok_window text not null,
  tektok_cut_off text not null,
  elevation_start integer not null default 980,
  elevation_summit integer not null default 2868,
  coordinates text not null,
  address text not null,
  ranger_hotline text not null,
  simaksi_fee_per_person integer not null default 20000 check (simaksi_fee_per_person >= 0),
  updated_at timestamptz not null default now()
);

-- 2. Tabel Info Area Istirahat & Pendopo (single row id = 1)
create table if not exists public.pendopo_info (
  id integer primary key default 1 check (id = 1),
  title text not null,
  subtitle text not null,
  location_note text not null,
  capacity_text text not null,
  stay_policy text not null,
  amenities jsonb not null default '[]'::jsonb,
  parking_motor_price integer not null default 10000 check (parking_motor_price >= 0),
  parking_car_price integer not null default 25000 check (parking_car_price >= 0),
  custom_photo_url text not null default '',
  custom_photo_caption text not null default '',
  parking_photo_url text not null default '',
  warung_photo_url text not null default '',
  updated_at timestamptz not null default now()
);

-- 3. Tabel Pos & Profil Elevasi Jalur Kucur
create table if not exists public.trail_checkpoints (
  id text primary key,
  sort_order integer not null,
  code text not null,
  name text not null,
  elevation integer not null check (elevation >= 0),
  distance_km numeric(5,2) not null check (distance_km >= 0),
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  cumulative_time text not null,
  difficulty text not null check (difficulty in ('Landai', 'Sedang', 'Menantang', 'Ekstra Waspada')),
  water_source text not null,
  landscape text not null,
  image text not null,
  description text not null,
  beginner_tip text not null,
  experienced_tip text not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_trail_checkpoints_sort
  on public.trail_checkpoints (sort_order);

-- 4. Tabel Katalog Logistik Dasar, Sewa Alat & Parkir
create table if not exists public.logistics_items (
  id text primary key,
  name text not null,
  category text not null check (category in ('Logistik Dasar', 'Sewa Alat', 'Parkir & Layanan')),
  price integer not null check (price >= 0),
  unit text not null,
  stock_status text not null check (stock_status in ('Tersedia', 'Terbatas', 'Habis')),
  stock_note text not null,
  description text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_logistics_items_category
  on public.logistics_items (category);

-- 5. Tabel Registrasi SIMAKSI & Audit Sampah
create table if not exists public.registrations (
  booking_code text primary key,
  created_at_label text not null,
  created_at timestamptz not null default now(),
  leader_name text not null,
  leader_nik text not null,
  leader_phone text not null,
  origin_city text not null,
  emergency_contact_name text not null,
  emergency_contact_phone text not null,
  trip_type text not null check (trip_type in ('Camping (2H1M)', 'Tektok (1 Hari)')),
  experience_level text not null check (experience_level in ('Pemula', 'Campuran', 'Berpengalaman')),
  hike_date date not null,
  return_date date not null,
  members jsonb not null default '[]'::jsonb,
  trash_declaration jsonb not null default '{"plasticBottles":0,"foodWrappers":0,"gasCanisters":0}'::jsonb,
  trash_verified_down jsonb,
  logistics_order jsonb not null default '[]'::jsonb,
  total_fee integer not null default 0 check (total_fee >= 0),
  status text not null check (
    status in (
      'Terverifikasi Online',
      'Menunggu Check-in Basecamp',
      'Sedang Mendaki',
      'Selesai & Lulus Audit Sampah',
      'Dibatalkan'
    )
  )
);

create index if not exists idx_registrations_created_at
  on public.registrations (created_at desc);
create index if not exists idx_registrations_hike_date
  on public.registrations (hike_date);

-- ============================================================================
-- Grant akses schema & tabel untuk PostgREST (anon & authenticated)
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.basecamp_telemetry, public.pendopo_info, public.trail_checkpoints, public.logistics_items to anon, authenticated;
grant insert, update, delete on public.basecamp_telemetry, public.pendopo_info, public.trail_checkpoints, public.logistics_items to authenticated;

grant select, insert on public.registrations to anon, authenticated;
grant update, delete on public.registrations to authenticated;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.basecamp_telemetry enable row level security;
alter table public.pendopo_info enable row level security;
alter table public.trail_checkpoints enable row level security;
alter table public.logistics_items enable row level security;
alter table public.registrations enable row level security;

-- Public read untuk info basecamp, pendopo, jalur, dan logistik
drop policy if exists "public_read_telemetry" on public.basecamp_telemetry;
create policy "public_read_telemetry"
  on public.basecamp_telemetry for select
  to anon, authenticated
  using (true);

drop policy if exists "admin_write_telemetry" on public.basecamp_telemetry;
create policy "admin_write_telemetry"
  on public.basecamp_telemetry for all
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "public_read_pendopo" on public.pendopo_info;
create policy "public_read_pendopo"
  on public.pendopo_info for select
  to anon, authenticated
  using (true);

drop policy if exists "admin_write_pendopo" on public.pendopo_info;
create policy "admin_write_pendopo"
  on public.pendopo_info for all
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "public_read_checkpoints" on public.trail_checkpoints;
create policy "public_read_checkpoints"
  on public.trail_checkpoints for select
  to anon, authenticated
  using (true);

drop policy if exists "admin_write_checkpoints" on public.trail_checkpoints;
create policy "admin_write_checkpoints"
  on public.trail_checkpoints for all
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "public_read_logistics" on public.logistics_items;
create policy "public_read_logistics"
  on public.logistics_items for select
  to anon, authenticated
  using (true);

drop policy if exists "admin_write_logistics" on public.logistics_items;
create policy "admin_write_logistics"
  on public.logistics_items for all
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

-- Registrasi: pendaki publik dapat mendaftar (INSERT) & cek pass (SELECT),
-- sementara perubahan status / audit / hapus khusus petugas terautentikasi (authenticated)
drop policy if exists "public_read_registrations" on public.registrations;
create policy "public_read_registrations"
  on public.registrations for select
  to anon, authenticated
  using (true);

drop policy if exists "public_insert_registrations" on public.registrations;
create policy "public_insert_registrations"
  on public.registrations for insert
  to anon, authenticated
  with check (char_length(booking_code) > 4 and char_length(leader_name) > 1);

drop policy if exists "admin_update_registrations" on public.registrations;
create policy "admin_update_registrations"
  on public.registrations for update
  to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

drop policy if exists "admin_delete_registrations" on public.registrations;
create policy "admin_delete_registrations"
  on public.registrations for delete
  to authenticated
  using ((select auth.uid()) is not null);

-- ============================================================================
-- Supabase Storage Bucket untuk Foto Asli Basecamp & Pendopo
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('basecamp-photos', 'basecamp-photos', true)
on conflict (id) do nothing;

drop policy if exists "public_read_basecamp_photos" on storage.objects;
create policy "public_read_basecamp_photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'basecamp-photos');

-- Storage upsert membutuhkan INSERT + SELECT + UPDATE untuk authenticated admin
drop policy if exists "admin_insert_basecamp_photos" on storage.objects;
create policy "admin_insert_basecamp_photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'basecamp-photos' and (select auth.uid()) is not null);

drop policy if exists "admin_update_basecamp_photos" on storage.objects;
create policy "admin_update_basecamp_photos"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'basecamp-photos' and (select auth.uid()) is not null)
  with check (bucket_id = 'basecamp-photos' and (select auth.uid()) is not null);

drop policy if exists "admin_delete_basecamp_photos" on storage.objects;
create policy "admin_delete_basecamp_photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'basecamp-photos' and (select auth.uid()) is not null);

-- ============================================================================
-- Seed Data Awal Basecamp Gunung Buthak via Kucur
-- ============================================================================
insert into public.basecamp_telemetry (
  id, status, is_open, daily_quota_total, daily_quota_used,
  basecamp_temp_c, summit_temp_c, wind_speed_kmh, weather_summary,
  camping_window, tektok_window, tektok_cut_off,
  elevation_start, elevation_summit, coordinates, address, ranger_hotline, simaksi_fee_per_person
) values (
  1,
  'BUKA — KONDISI KONDUSIF',
  true,
  120,
  46,
  21,
  9,
  12,
  'Cerah Berawan • Kabut Tipis Pagi',
  '00.00 – 15.00 WIB',
  '00.00 – 03.00 WIB',
  'Maksimal turun basecamp 12.00 WIB',
  774,
  2868,
  '7°57''57.5"S 112°32''48.3"E',
  'Dusun Kucur (dekat area GKJW Kucur), Kec. Dau, Kab. Malang, Jawa Timur',
  '+62 812-3456-7890 (Posko Ranger Kucur)',
  20000
) on conflict (id) do nothing;

insert into public.pendopo_info (
  id, title, subtitle, location_note, capacity_text, stay_policy, amenities,
  parking_motor_price, parking_car_price, custom_photo_url, custom_photo_caption,
  parking_photo_url, warung_photo_url
) values (
  1,
  'Area Istirahat & Pendopo Basecamp Asri',
  'Ruang Transit, Briefing Keselamatan & Pemulihan Pendaki',
  'Berada di area perkampungan sejuk Desa Kucur (dekat GKJW Kucur), akses jalan beraspal dan paving nyaman untuk motor maupun mobil.',
  'Menampung ±45–60 pendaki (area pendopo terbuka + ruang istirahat berkarpet)',
  'Gratis transit & istirahat bagi pendaki teregistrasi SIMAKSI. Pendaki dari luar kota yang tiba malam hari diperbolehkan beristirahat di pendopo sebelum start dini hari.',
  '[
    "Karpet & bangku kayu bersih untuk istirahat dan repacking carrier",
    "Colokan listrik / terminal pengisian daya ponsel & powerbank gratis",
    "Akses Wi-Fi posko untuk unduh peta GPX offline sebelum berangkat",
    "Warung Basecamp: minuman hangat (kopi, teh, jahe), nasi bungkus & mie instan",
    "Mushola nyaman, 4 kamar mandi air pegunungan jernih & area bilas sepatu lumpur",
    "Penitipan tas non-pendakian & barang berharga dengan label nomor di posko"
  ]'::jsonb,
  10000,
  25000,
  '',
  'Foto ilustrasi pendopo (dapat diganti foto asli melalui Portal Admin /admin)',
  '',
  ''
) on conflict (id) do nothing;

insert into public.trail_checkpoints (
  id, sort_order, code, name, elevation, distance_km, duration_minutes, cumulative_time,
  difficulty, water_source, landscape, image, description, beginner_tip, experienced_tip
) values
  ('basecamp', 1, 'BC', 'Basecamp Kucur', 774, 0, 0, '0j 00m', 'Landai',
   'Tersedia melimpah (Air pegunungan bersih & isi ulang)', 'Kawasan Sejuk & Asri Desa Kucur', '/images/basecamp-pendopo.jpg',
   'Titik awal resmi pendakian Gunung Buthak via Kucur pada ketinggian ±774 mdpl (-7.96598, 112.54676). Pendaki melakukan verifikasi E-SIMAKSI, cek KTP/SIM & surat sehat, mengunduh jalur GPX resmi, dan mengikuti briefing petugas sebelum berjalan menuju Pintu Rimba.',
   'Manfaatkan pendopo untuk istirahat dan cek ulang seluruh perlengkapan. Isi penuh botol minum minimal 2L per orang.',
   'Unduh file GPX Jalur Kucur di Wi-Fi pendopo dan patuhi jam start resmi: Camping 00.00–15.00 WIB atau Tektok 00.00–03.00 WIB.'),
  ('pintu-rimba', 2, 'PR', 'Pintu Rimba — Hutan Pinus Kucur', 922, 1.69, 45, '0j 45m', 'Landai',
   'Tidak ada', 'Hutan Pinus & Batas Kebun Warga', '/images/hutan-pinus.jpg',
   'Setelah ±1,69 km melewati jalan paving desa dan kebun warga, pendaki tiba di Pintu Rimba (922 mdpl). Kawasan mulai dinaungi tegakan hutan pinus yang teduh dan sejuk dengan trek tanah padat.',
   'Gunakan ritme jalan santai saat peralihan dari jalan paving ke trek tanah hutan pinus.',
   'Cek ulang ikatan tali sepatu dan pastikan perekaman track GPX berjalan aktif dari Pintu Rimba.'),
  ('pos-1', 3, 'P1', 'Pos 1 Buthak Kucur', 1118, 2.93, 45, '1j 30m', 'Sedang',
   'Tidak ada (sumber air terdekat di 4,26 km)', 'Hutan Pegunungan Bawah', '/images/hutan-pinus.jpg',
   'Pos 1 Buthak Kucur berada pada 2,93 km dari basecamp di ketinggian 1.118 mdpl. Di bawah kanopi hutan rapat yang asri, jalur mulai menanjak bertahap dengan vegetasi pakis dan semak alami.',
   'Berhenti singkat 5–10 menit untuk mengatur napas dan minum seteguk air, jangan menunggu haus.',
   'Jaga kekompakan tim karena vegetasi makin rapat; selalu ikuti pita penanda resmi.'),
  ('pos-2-bayangan', 4, 'P2B', 'Pos 2 Bayangan (Sumber Air 1)', 1394, 4.33, 70, '2j 40m', 'Menantang',
   'Sumber Air 1 tersedia di km 4,26 (1.376 mdpl)', 'Rimba Lebat & Aliran Sumber Air 1', '/images/hutan-pinus.jpg',
   'Berjarak 4,33 km di ketinggian 1.394 mdpl, tepat selepas melewati Sumber Air 1 (km 4,26 / 1.376 mdpl). Segmen ini menjadi titik pengisian ulang air sebelum memasuki tanjakan yang lebih curam menuju Pos 2.',
   'Isi ulang botol air di Sumber Air 1 jika persediaan menipis, lalu istirahat singkat sebelum tanjakan akar.',
   'Perhatikan jalur basah di sekitar aliran sumber air; cek cadangan air untuk menuju Pos 2 dan Pos 3 Sokro.'),
  ('pos-2', 5, 'P2', 'Pos 2 Buthak Kucur (Sumber Air 2 & 3)', 1673, 6.46, 100, '4j 20m', 'Menantang',
   'Sumber Mata Air 2 (km 5,83 · 1.667m) & Sumber Mata Air 3 (km 6,86 · 1.663m)', 'Hutan Lumut & Sumber Mata Air Pegunungan', '/images/hutan-pinus.jpg',
   'Pos 2 Buthak Kucur (1.673 mdpl, 6,46 km) dikelilingi oleh Sumber Mata Air 2 (5,83 km) sebelum pos dan Sumber Mata Air 3 (6,86 km) sesudah pos. Selepas Pos 2, jalur menjadi lebih teknikal dengan tanjakan konsisten.',
   'Gunakan tracking pole untuk tumpuan lutut dan pastikan membawa minimal 2L air dari Sumber Mata Air 2 atau 3 karena pos atas sudah jauh dari air.',
   'Ini titik pengisian air krusial terakhir di jalur bawah sebelum punggungan Sokro dan Pos Bayangan 4.'),
  ('pos-3-sokro', 6, 'P3', 'Pos 3 Sokro', 1890, 7.90, 80, '5j 40m', 'Menantang',
   'Tidak ada', 'Hutan Lumut & Punggungan Sokro', '/images/pohon-barusan.jpg',
   'Pos 3 Sokro di ketinggian 1.890 mdpl (7,90 km) merupakan titik transit penting di punggungan hutan lumut yang sejuk dan berkabut. Medan dari Pos 2 ke Sokro menanjak tajam sebelum sedikit melandai di area punggungan.',
   'Istirahat sejenak sambil makan camilan kalori tinggi; udara mulai dingin menembus 1.900 mdpl.',
   'Segmen selepas Pos 3 Sokro menuju Pos Bayangan 4 terus menanjak ±415 mdpl dalam 2,1 km.'),
  ('pos-4-bayangan', 7, 'P4B', 'Pos Bayangan 4 — Pohon Barusan', 2306, 10.06, 105, '7j 25m', 'Ekstra Waspada',
   'Tidak ada', 'Pohon Barusan & Punggungan Sub-Alpin', '/images/pohon-barusan.jpg',
   'Kawasan Pohon Barusan & Pos Bayangan 4 pada ketinggian 2.306 mdpl (10,06 km). Pohon-pohon tua berkarakter kuat menandai transisi menuju punggungan terbuka dengan pemandangan pegunungan Malang yang mulai lapang.',
   'Kenakan jaket windbreaker & siapkan headlamp bila mendekati sore hari karena angin punggungan mulai kencang.',
   'Jalur sempat naik-turun punggungan (rolling di ~2.400m → 2.361m) sebelum tanjakan akhir menuju Pos 5.'),
  ('pos-5', 8, 'P5', 'Pos 5 Buthak Kucur — Savana Camp Area', 2667, 12.52, 115, '9j 20m', 'Sedang',
   'Sumber mata air savana (berjalan turun ±10 mnt dari area camp)', 'Savana Luas Gunung Buthak', '/images/hero-savana.jpg',
   'Hamparan Savana Luas & Camp Area di ketinggian 2.667 mdpl (12,52 km). Area mendirikan tenda yang lapang dan memukau dengan panorama 360 derajat serta semak edelweiss yang wajib dilindungi bersama.',
   'Dirikan tenda membelakangi arah angin dominan, pasang pasak penuh, dan simpan sampah dalam trash bag tertutup.',
   'Dilarang keras membuat api unggun atau parit di padang savana; persiapkan summit attack pukul 04.15 WIB.'),
  ('puncak-buthak', 9, 'PK', 'Puncak Gunung Buthak via Kucur', 2868, 14.54, 100, '11j 00m', 'Sedang',
   'Tidak ada', 'Panorama Pegunungan 360°', '/images/hero-savana.jpg',
   'Titik tertinggi Gunung Buthak (2.868 mdpl; lintasan GPS track mencapai ±2.817 mdpl di 14,54 km, total PP 28,92 km). Menyuguhkan panorama pegunungan Jawa Timur yang memukau—Gunung Kawi, Arjuno-Welirang, Panderman, hingga Semeru.',
   'Untuk summit attack dari Pos 5 Savana (±2 km), cukup bawa daypack ringan berisi air hangat, camilan, P3K, jas hujan, dan headlamp.',
   'Setelah menikmati puncak, segera turun kembali melalui jalur resmi Kucur dan wajib melapor check-out serta audit sampah di basecamp.')
on conflict (id) do nothing;

insert into public.logistics_items (
  id, name, category, price, unit, stock_status, stock_note, description
) values
  ('air-mineral', 'Air Mineral 1.5 Liter', 'Logistik Dasar', 8000, 'botol', 'Tersedia', 'Stok Warung Basecamp (>40 botol)', 'Bekal hidrasi utama wajib (disarankan minimal 2 botol per pendaki).'),
  ('gas-portable', 'Gas Kaleng Portable 230g', 'Logistik Dasar', 22000, 'kaleng', 'Tersedia', 'Wajib bawa turun kaleng kosong', 'Tabung gas standar untuk kompor gunung selama camp di area savana.'),
  ('paket-darurat', 'Paket Logistik Hangat (Mie, Roti, Kopi & Gula Aren)', 'Logistik Dasar', 25000, 'paket', 'Tersedia', 'Disiapkan segar di warung posko', 'Cadangan energi cepat saji & penambah kalori untuk 1 pendaki.'),
  ('nasi-bekal', 'Nasi Bungkus Bekal Pendakian (Ayam/Telur + Sambal)', 'Logistik Dasar', 15000, 'porsi', 'Terbatas', 'Pesan saat malam / pagi sebelum start', 'Bekal makan praktis di Pos 2 atau Pohon Barusan sebelum camp.'),
  ('jas-hujan', 'Jas Hujan Ponco Tebal & Trash Bag (2 Lbr)', 'Logistik Dasar', 20000, 'paket', 'Tersedia', 'Wajib punya saat musim hujan', 'Pelindung hujan ringkas lengkap dengan 2 lembar kantong sampah.'),
  ('sewa-tenda', 'Sewa Tenda Dome Kapasitas 4 Orang (Double Layer)', 'Sewa Alat', 65000, 'paket/trip', 'Tersedia', 'Lengkap frame, pasak & flysheet', 'Tenda tahan angin savana yang sudah dicek kelengkapannya oleh petugas.'),
  ('sewa-kompor', 'Sewa Kompor Portable + Nesting Set', 'Sewa Alat', 25000, 'set/trip', 'Tersedia', 'Belum termasuk tabung gas', 'Paket alat masak praktis untuk 2–4 pendaki di Savana Buthak.'),
  ('sewa-sb', 'Sewa Sleeping Bag Polar & Matras Spons', 'Sewa Alat', 25000, 'set/trip', 'Tersedia', 'Dicuci higienis setiap selesai pakai', 'Mengatasi suhu malam Savana Buthak yang dapat turun hingga 7°C.'),
  ('sewa-pole', 'Sewa Tracking Pole (Sepasang)', 'Sewa Alat', 20000, 'pasang/trip', 'Terbatas', 'Sangat disarankan di Tanjakan Pos 2', 'Membantu stabilitas & mengurangi beban lutut pada jalur akar Kucur.'),
  ('sewa-headlamp', 'Sewa Headlamp + Baterai Cadangan', 'Sewa Alat', 15000, 'unit/trip', 'Tersedia', 'Wajib untuk Tektok & Summit 04.00', 'Penerangan tangan bebas yang krusial saat pendakian dini hari.'),
  ('parkir-motor', 'Titip Parkir Motor (24 Jam / Malam)', 'Parkir & Layanan', 10000, 'unit/malam', 'Tersedia', 'Area beratap & dijaga petugas 24 jam', 'Parkir aman di halaman Basecamp Resmi Kucur.'),
  ('parkir-mobil', 'Titip Parkir Mobil (24 Jam / Malam)', 'Parkir & Layanan', 25000, 'unit/malam', 'Tersedia', 'Area parkir dekat posko', 'Akses kendaraan roda empat hingga area parkir basecamp Kucur.')
on conflict (id) do nothing;

insert into public.registrations (
  booking_code, created_at_label, leader_name, leader_nik, leader_phone, origin_city,
  emergency_contact_name, emergency_contact_phone, trip_type, experience_level,
  hike_date, return_date, members, trash_declaration, logistics_order, total_fee, status
) values
  (
    'BTK-KCR-2612-0104',
    '2026-12-08 09:15 WIB',
    'Raka Pratama Wijaya',
    '3507121904980003',
    '0813-3489-1120',
    'Malang',
    'Siti Aminah (Ibu)',
    '0812-3310-8891',
    'Camping (2H1M)',
    'Campuran',
    '2026-12-12',
    '2026-12-13',
    '[{"name":"Raka Pratama Wijaya","age":"28","domisili":"Malang"},{"name":"Nadia Kusuma","age":"25","domisili":"Surabaya"},{"name":"Dimas Setiawan","age":"26","domisili":"Sidoarjo"}]'::jsonb,
    '{"plasticBottles":6,"foodWrappers":12,"gasCanisters":2}'::jsonb,
    '[{"itemId":"air-mineral","name":"Air Mineral 1.5 Liter","qty":3,"subtotal":24000},{"itemId":"parkir-motor","name":"Titip Parkir Motor (24 Jam / Malam)","qty":2,"subtotal":20000}]'::jsonb,
    104000,
    'Sedang Mendaki'
  ),
  (
    'BTK-KCR-2612-0118',
    '2026-12-08 13:40 WIB',
    'Aulia Putri Rahmadani',
    '3573045207010002',
    '0857-9081-4421',
    'Batu',
    'Bambang Hermawan (Ayah)',
    '0811-3667-2019',
    'Tektok (1 Hari)',
    'Pemula',
    '2026-12-14',
    '2026-12-14',
    '[{"name":"Aulia Putri Rahmadani","age":"25","domisili":"Batu"},{"name":"Fajar Ramadhan","age":"24","domisili":"Batu"}]'::jsonb,
    '{"plasticBottles":4,"foodWrappers":6,"gasCanisters":0}'::jsonb,
    '[{"itemId":"sewa-pole","name":"Sewa Tracking Pole (Sepasang)","qty":2,"subtotal":40000}]'::jsonb,
    80000,
    'Menunggu Check-in Basecamp'
  )
on conflict (booking_code) do nothing;

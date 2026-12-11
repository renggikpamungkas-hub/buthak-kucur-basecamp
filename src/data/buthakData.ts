export interface TrailCheckpoint {
  id: string;
  code: string;
  name: string;
  elevation: number;
  distanceKm: number;
  durationMinutes: number;
  cumulativeTime: string;
  difficulty: 'Landai' | 'Sedang' | 'Menantang' | 'Ekstra Waspada';
  waterSource: string;
  landscape: string;
  image: string;
  description: string;
  beginnerTip: string;
  experiencedTip: string;
}

export interface FacilityItem {
  id: string;
  title: string;
  subtitle: string;
  hours: string;
  capacityOrSpec: string;
  description: string;
  highlights: string[];
  iconName: 'coffee' | 'car' | 'shield' | 'tent' | 'droplets' | 'compass';
}

export interface LogisticsItem {
  id: string;
  name: string;
  category: 'Logistik Dasar' | 'Sewa Alat' | 'Parkir & Layanan';
  price: number;
  unit: string;
  stockStatus: 'Tersedia' | 'Terbatas' | 'Habis';
  stockNote: string;
  description: string;
}

export interface GearItem {
  id: string;
  name: string;
  category: 'Wajib Keselamatan' | 'Pakaian & Camp' | 'Logistik & Navigasi';
  mandatoryForBeginner: boolean;
  mandatoryForExpert: boolean;
  note: string;
}

export interface PendopoInfo {
  title: string;
  subtitle: string;
  locationNote: string;
  capacityText: string;
  stayPolicy: string;
  amenities: string[];
  parkingMotorPrice: number;
  parkingCarPrice: number;
  customPhotoUrl: string;
  customPhotoCaption: string;
  parkingPhotoUrl: string;
  warungPhotoUrl: string;
}

export interface BasecampTelemetry {
  status: string;
  isOpen: boolean;
  dailyQuotaTotal: number;
  dailyQuotaUsed: number;
  basecampTempC: number;
  summitTempC: number;
  windSpeedKmh: number;
  weatherSummary: string;
  campingWindow: string;
  tektokWindow: string;
  tektokCutOff: string;
  elevationStart: number;
  elevationSummit: number;
  coordinates: string;
  address: string;
  rangerHotline: string;
  simaksiFeePerPerson: number;
}

export interface SimaksiRegistration {
  bookingCode: string;
  createdAt: string;
  leaderName: string;
  leaderNik: string;
  leaderPhone: string;
  originCity: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  tripType: 'Camping (2H1M)' | 'Tektok (1 Hari)';
  experienceLevel: 'Pemula' | 'Campuran' | 'Berpengalaman';
  hikeDate: string;
  returnDate: string;
  members: { name: string; age: string; domisili: string }[];
  trashDeclaration: {
    plasticBottles: number;
    foodWrappers: number;
    gasCanisters: number;
  };
  trashVerifiedDown?: {
    plasticBottles: number;
    foodWrappers: number;
    gasCanisters: number;
    note?: string;
  };
  logisticsOrder: { itemId: string; name: string; qty: number; subtotal: number }[];
  totalFee: number;
  status:
    | 'Terverifikasi Online'
    | 'Menunggu Check-in Basecamp'
    | 'Sedang Mendaki'
    | 'Selesai & Lulus Audit Sampah'
    | 'Dibatalkan';
}

export const GPX_ELEVATION_CURVE: { d: number; e: number }[] = [
  { d: 0, e: 775 }, { d: 0.15, e: 787 }, { d: 0.29, e: 796 }, { d: 0.44, e: 812 }, { d: 0.58, e: 828 },
  { d: 0.73, e: 838 }, { d: 0.87, e: 855 }, { d: 1.02, e: 872 }, { d: 1.16, e: 884 }, { d: 1.31, e: 890 },
  { d: 1.45, e: 891 }, { d: 1.6, e: 904 }, { d: 1.69, e: 919 }, { d: 2, e: 984 }, { d: 2.03, e: 989 },
  { d: 2.18, e: 1010 }, { d: 2.33, e: 1038 }, { d: 2.47, e: 1054 }, { d: 2.62, e: 1077 }, { d: 2.76, e: 1095 },
  { d: 2.91, e: 1120 }, { d: 3.05, e: 1149 }, { d: 3.2, e: 1174 }, { d: 3.34, e: 1197 }, { d: 3.49, e: 1219 },
  { d: 3.63, e: 1236 }, { d: 3.78, e: 1265 }, { d: 3.93, e: 1299 }, { d: 4.07, e: 1330 }, { d: 4.22, e: 1359 },
  { d: 4.36, e: 1387 }, { d: 4.51, e: 1406 }, { d: 4.65, e: 1441 }, { d: 4.8, e: 1470 }, { d: 4.94, e: 1502 },
  { d: 5.09, e: 1518 }, { d: 5.23, e: 1547 }, { d: 5.38, e: 1574 }, { d: 5.52, e: 1604 }, { d: 5.67, e: 1638 },
  { d: 5.82, e: 1659 }, { d: 5.96, e: 1668 }, { d: 6.11, e: 1665 }, { d: 6.25, e: 1696 }, { d: 6.4, e: 1677 },
  { d: 6.54, e: 1678 }, { d: 6.69, e: 1699 }, { d: 6.83, e: 1724 }, { d: 6.98, e: 1756 }, { d: 7.12, e: 1788 },
  { d: 7.27, e: 1821 }, { d: 7.41, e: 1857 }, { d: 7.56, e: 1899 }, { d: 7.71, e: 1890 }, { d: 7.85, e: 1902 },
  { d: 8, e: 1898 }, { d: 8.14, e: 1909 }, { d: 8.29, e: 1924 }, { d: 8.43, e: 1949 }, { d: 8.58, e: 1979 },
  { d: 8.72, e: 2006 }, { d: 8.87, e: 2037 }, { d: 9.01, e: 2074 }, { d: 9.16, e: 2102 }, { d: 9.3, e: 2142 },
  { d: 9.45, e: 2133 }, { d: 9.59, e: 2162 }, { d: 9.74, e: 2196 }, { d: 9.89, e: 2221 }, { d: 10.03, e: 2246 },
  { d: 10.18, e: 2277 }, { d: 10.32, e: 2327 }, { d: 10.47, e: 2378 }, { d: 10.61, e: 2409 }, { d: 10.76, e: 2397 },
  { d: 10.9, e: 2365 }, { d: 11.05, e: 2361 }, { d: 11.19, e: 2365 }, { d: 11.34, e: 2385 }, { d: 11.48, e: 2431 },
  { d: 11.63, e: 2435 }, { d: 11.78, e: 2484 }, { d: 11.92, e: 2530 }, { d: 12.07, e: 2578 }, { d: 12.21, e: 2610 },
  { d: 12.36, e: 2618 }, { d: 12.5, e: 2612 }, { d: 12.65, e: 2606 }, { d: 12.79, e: 2605 }, { d: 12.94, e: 2622 },
  { d: 13.08, e: 2656 }, { d: 13.23, e: 2675 }, { d: 13.38, e: 2666 }, { d: 13.52, e: 2694 }, { d: 13.67, e: 2675 },
  { d: 13.81, e: 2714 }, { d: 13.96, e: 2762 }, { d: 14.1, e: 2791 }, { d: 14.25, e: 2795 }, { d: 14.39, e: 2815 },
  { d: 14.54, e: 2817 },
];

export const INITIAL_BASECAMP_TELEMETRY: BasecampTelemetry = {
  status: 'BUKA — KONDISI KONDUSIF',
  isOpen: true,
  dailyQuotaTotal: 120,
  dailyQuotaUsed: 46,
  basecampTempC: 21,
  summitTempC: 9,
  windSpeedKmh: 12,
  weatherSummary: 'Cerah Berawan • Kabut Tipis Pagi',
  campingWindow: '00.00 – 15.00 WIB',
  tektokWindow: '00.00 – 03.00 WIB',
  tektokCutOff: 'Maksimal turun basecamp 12.00 WIB',
  elevationStart: 774,
  elevationSummit: 2868,
  coordinates: '7°57\'57.5"S 112°32\'48.3"E',
  address: 'Dusun Kucur (dekat area GKJW Kucur), Kec. Dau, Kab. Malang, Jawa Timur',
  rangerHotline: '+62 812-3456-7890 (Posko Ranger Kucur)',
  simaksiFeePerPerson: 20000,
};

export const INITIAL_PENDOPO_INFO: PendopoInfo = {
  title: 'Area Istirahat & Pendopo Basecamp Asri',
  subtitle: 'Ruang Transit, Briefing Keselamatan & Pemulihan Pendaki',
  locationNote:
    'Berada di area perkampungan sejuk Desa Kucur (dekat GKJW Kucur), akses jalan beraspal dan paving nyaman untuk motor maupun mobil.',
  capacityText: 'Menampung ±45–60 pendaki (area pendopo terbuka + ruang istirahat berkarpet)',
  stayPolicy:
    'Gratis transit & istirahat bagi pendaki teregistrasi SIMAKSI. Pendaki dari luar kota yang tiba malam hari diperbolehkan beristirahat di pendopo sebelum start dini hari.',
  amenities: [
    'Karpet & bangku kayu bersih untuk istirahat dan repacking carrier',
    'Colokan listrik / terminal pengisian daya ponsel & powerbank gratis',
    'Akses Wi-Fi posko untuk unduh peta GPX offline sebelum berangkat',
    'Warung Basecamp: minuman hangat (kopi, teh, jahe), nasi bungkus & mie instan',
    'Mushola nyaman, 4 kamar mandi air pegunungan jernih & area bilas sepatu lumpur',
    'Penitipan tas non-pendakian & barang berharga dengan label nomor di posko',
  ],
  parkingMotorPrice: 10000,
  parkingCarPrice: 25000,
  customPhotoUrl: '',
  customPhotoCaption: 'Foto ilustrasi pendopo (dapat diganti foto asli melalui Portal Admin /admin)',
  parkingPhotoUrl: '',
  warungPhotoUrl: '',
};

export const INITIAL_TRAIL_CHECKPOINTS: TrailCheckpoint[] = [
  {
    id: 'basecamp',
    code: 'BC',
    name: 'Basecamp Kucur',
    elevation: 774,
    distanceKm: 0,
    durationMinutes: 0,
    cumulativeTime: '0j 00m',
    difficulty: 'Landai',
    waterSource: 'Tersedia melimpah (Air pegunungan bersih & isi ulang)',
    landscape: 'Kawasan Sejuk & Asri Desa Kucur',
    image: '/images/basecamp-pendopo.jpg',
    description:
      'Titik awal resmi pendakian Gunung Buthak via Kucur pada ketinggian ±774 mdpl (-7.96598, 112.54676). Pendaki melakukan verifikasi E-SIMAKSI, cek KTP/SIM & surat sehat, mengunduh jalur GPX resmi, dan mengikuti briefing petugas sebelum berjalan menuju Pintu Rimba.',
    beginnerTip:
      'Manfaatkan pendopo untuk istirahat dan cek ulang seluruh perlengkapan. Isi penuh botol minum minimal 2L per orang.',
    experiencedTip:
      'Unduh file GPX Jalur Kucur di Wi-Fi pendopo dan patuhi jam start resmi: Camping 00.00–15.00 WIB atau Tektok 00.00–03.00 WIB.',
  },
  {
    id: 'pintu-rimba',
    code: 'PR',
    name: 'Pintu Rimba — Hutan Pinus Kucur',
    elevation: 922,
    distanceKm: 1.69,
    durationMinutes: 45,
    cumulativeTime: '0j 45m',
    difficulty: 'Landai',
    waterSource: 'Tidak ada',
    landscape: 'Hutan Pinus & Batas Kebun Warga',
    image: '/images/hutan-pinus.jpg',
    description:
      'Setelah ±1,69 km melewati jalan paving desa dan kebun warga, pendaki tiba di Pintu Rimba (922 mdpl). Kawasan mulai dinaungi tegakan hutan pinus yang teduh dan sejuk dengan trek tanah padat.',
    beginnerTip:
      'Gunakan ritme jalan santai saat peralihan dari jalan paving ke trek tanah hutan pinus.',
    experiencedTip:
      'Cek ulang ikatan tali sepatu dan pastikan perekaman track GPX berjalan aktif dari Pintu Rimba.',
  },
  {
    id: 'pos-1',
    code: 'P1',
    name: 'Pos 1 Buthak Kucur',
    elevation: 1118,
    distanceKm: 2.93,
    durationMinutes: 45,
    cumulativeTime: '1j 30m',
    difficulty: 'Sedang',
    waterSource: 'Tidak ada (sumber air terdekat di 4,26 km)',
    landscape: 'Hutan Pegunungan Bawah',
    image: '/images/hutan-pinus.jpg',
    description:
      'Pos 1 Buthak Kucur berada pada 2,93 km dari basecamp di ketinggian 1.118 mdpl. Di bawah kanopi hutan rapat yang asri, jalur mulai menanjak bertahap dengan vegetasi pakis dan semak alami.',
    beginnerTip:
      'Berhenti singkat 5–10 menit untuk mengatur napas dan minum seteguk air, jangan menunggu haus.',
    experiencedTip:
      'Jaga kekompakan tim karena vegetasi makin rapat; selalu ikuti pita penanda resmi.',
  },
  {
    id: 'pos-2-bayangan',
    code: 'P2B',
    name: 'Pos 2 Bayangan (Sumber Air 1)',
    elevation: 1394,
    distanceKm: 4.33,
    durationMinutes: 70,
    cumulativeTime: '2j 40m',
    difficulty: 'Menantang',
    waterSource: 'Sumber Air 1 tersedia di km 4,26 (1.376 mdpl)',
    landscape: 'Rimba Lebat & Aliran Sumber Air 1',
    image: '/images/hutan-pinus.jpg',
    description:
      'Berjarak 4,33 km di ketinggian 1.394 mdpl, tepat selepas melewati Sumber Air 1 (km 4,26 / 1.376 mdpl). Segmen ini menjadi titik pengisian ulang air sebelum memasuki tanjakan yang lebih curam menuju Pos 2.',
    beginnerTip:
      'Isi ulang botol air di Sumber Air 1 jika persediaan menipis, lalu istirahat singkat sebelum tanjakan akar.',
    experiencedTip:
      'Perhatikan jalur basah di sekitar aliran sumber air; cek cadangan air untuk menuju Pos 2 dan Pos 3 Sokro.',
  },
  {
    id: 'pos-2',
    code: 'P2',
    name: 'Pos 2 Buthak Kucur (Sumber Air 2 & 3)',
    elevation: 1673,
    distanceKm: 6.46,
    durationMinutes: 100,
    cumulativeTime: '4j 20m',
    difficulty: 'Menantang',
    waterSource: 'Sumber Mata Air 2 (km 5,83 · 1.667m) & Sumber Mata Air 3 (km 6,86 · 1.663m)',
    landscape: 'Hutan Lumut & Sumber Mata Air Pegunungan',
    image: '/images/hutan-pinus.jpg',
    description:
      'Pos 2 Buthak Kucur (1.673 mdpl, 6,46 km) dikelilingi oleh Sumber Mata Air 2 (5,83 km) sebelum pos dan Sumber Mata Air 3 (6,86 km) sesudah pos. Selepas Pos 2, jalur menjadi lebih teknikal dengan tanjakan konsisten.',
    beginnerTip:
      'Gunakan tracking pole untuk tumpuan lutut dan pastikan membawa minimal 2L air dari Sumber Mata Air 2 atau 3 karena pos atas sudah jauh dari air.',
    experiencedTip:
      'Ini titik pengisian air krusial terakhir di jalur bawah sebelum punggungan Sokro dan Pos Bayangan 4.',
  },
  {
    id: 'pos-3-sokro',
    code: 'P3',
    name: 'Pos 3 Sokro',
    elevation: 1890,
    distanceKm: 7.9,
    durationMinutes: 80,
    cumulativeTime: '5j 40m',
    difficulty: 'Menantang',
    waterSource: 'Tidak ada',
    landscape: 'Hutan Lumut & Punggungan Sokro',
    image: '/images/pohon-barusan.jpg',
    description:
      'Pos 3 Sokro di ketinggian 1.890 mdpl (7,90 km) merupakan titik transit penting di punggungan hutan lumut yang sejuk dan berkabut. Medan dari Pos 2 ke Sokro menanjak tajam sebelum sedikit melandai di area punggungan.',
    beginnerTip:
      'Istirahat sejenak sambil makan camilan kalori tinggi; udara mulai dingin menembus 1.900 mdpl.',
    experiencedTip:
      'Segmen selepas Pos 3 Sokro menuju Pos Bayangan 4 terus menanjak ±415 mdpl dalam 2,1 km.',
  },
  {
    id: 'pos-4-bayangan',
    code: 'P4B',
    name: 'Pos Bayangan 4 — Pohon Barusan',
    elevation: 2306,
    distanceKm: 10.06,
    durationMinutes: 105,
    cumulativeTime: '7j 25m',
    difficulty: 'Ekstra Waspada',
    waterSource: 'Tidak ada',
    landscape: 'Pohon Barusan & Punggungan Sub-Alpin',
    image: '/images/pohon-barusan.jpg',
    description:
      'Kawasan Pohon Barusan & Pos Bayangan 4 pada ketinggian 2.306 mdpl (10,06 km). Pohon-pohon tua berkarakter kuat menandai transisi menuju punggungan terbuka dengan pemandangan pegunungan Malang yang mulai lapang.',
    beginnerTip:
      'Kenakan jaket windbreaker & siapkan headlamp bila mendekati sore hari karena angin punggungan mulai kencang.',
    experiencedTip:
      'Jalur sempat naik-turun punggungan (rolling di ~2.400m → 2.361m) sebelum tanjakan akhir menuju Pos 5.',
  },
  {
    id: 'pos-5',
    code: 'P5',
    name: 'Pos 5 Buthak Kucur — Savana Camp Area',
    elevation: 2667,
    distanceKm: 12.52,
    durationMinutes: 115,
    cumulativeTime: '9j 20m',
    difficulty: 'Sedang',
    waterSource: 'Sumber mata air savana (berjalan turun ±10 mnt dari area camp)',
    landscape: 'Savana Luas Gunung Buthak',
    image: '/images/hero-savana.jpg',
    description:
      'Hamparan Savana Luas & Camp Area di ketinggian 2.667 mdpl (12,52 km). Area mendirikan tenda yang lapang dan memukau dengan panorama 360 derajat serta semak edelweiss yang wajib dilindungi bersama.',
    beginnerTip:
      'Dirikan tenda membelakangi arah angin dominan, pasang pasak penuh, dan simpan sampah dalam trash bag tertutup.',
    experiencedTip:
      'Dilarang keras membuat api unggun atau parit di padang savana; persiapkan summit attack pukul 04.15 WIB.',
  },
  {
    id: 'puncak-buthak',
    code: 'PK',
    name: 'Puncak Gunung Buthak via Kucur',
    elevation: 2868,
    distanceKm: 14.54,
    durationMinutes: 100,
    cumulativeTime: '11j 00m',
    difficulty: 'Sedang',
    waterSource: 'Tidak ada',
    landscape: 'Panorama Pegunungan 360°',
    image: '/images/hero-savana.jpg',
    description:
      'Titik tertinggi Gunung Buthak (2.868 mdpl; lintasan GPS track mencapai ±2.817 mdpl di 14,54 km, total PP 28,92 km). Menyuguhkan panorama pegunungan Jawa Timur yang memukau—Gunung Kawi, Arjuno-Welirang, Panderman, hingga Semeru.',
    beginnerTip:
      'Untuk summit attack dari Pos 5 Savana (±2 km), cukup bawa daypack ringan berisi air hangat, camilan, P3K, jas hujan, dan headlamp.',
    experiencedTip:
      'Setelah menikmati puncak, segera turun kembali melalui jalur resmi Kucur dan wajib melapor check-out serta audit sampah di basecamp.',
  },
];

export const BASECAMP_FACILITIES: FacilityItem[] = [
  {
    id: 'pendopo',
    title: 'Area Istirahat & Pendopo Basecamp',
    subtitle: 'Transit, Briefing & Pemulihan Pendaki',
    hours: '24 Jam',
    capacityOrSpec: 'Kapasitas ±45–60 pendaki',
    description:
      'Pendopo kayu sejuk dan asri di Desa Kucur untuk beristirahat sebelum berangkat maupun memulihkan tenaga setelah turun gunung.',
    highlights: [
      'Karpet & bangku istirahat bersih (gratis bagi pendaki terdaftar)',
      'Stopkontak pengisian daya ponsel & powerbank gratis',
      'Wi-Fi posko untuk unduh peta GPX jalur Kucur',
      'Warung pendaki: teh/kopi hangat, gorengan & makan berat',
    ],
    iconName: 'coffee',
  },
  {
    id: 'parkir',
    title: 'Area Parkir Aman & Terjaga',
    subtitle: 'Kendaraan Roda Dua & Roda Empat',
    hours: '24 Jam (Penjagaan Bergilir)',
    capacityOrSpec: '85 Motor • 18 Mobil',
    description:
      'Lahan parkir tertata di area basecamp dengan pencahayaan malam memadai dan sistem kartu parkir petugas.',
    highlights: [
      'Tarif transparan: Motor Rp 10.000/malam',
      'Tarif Mobil Rp 25.000/malam',
      'Area beratap untuk kendaraan roda dua & helm',
      'Penitipan barang non-pendakian di posko basecamp',
    ],
    iconName: 'car',
  },
  {
    id: 'sanitasi',
    title: 'Mushola, Toilet & Air Pegunungan',
    subtitle: 'Sanitasi Terawat & Bersih',
    hours: '24 Jam',
    capacityOrSpec: '4 Kamar Mandi • 1 Mushola',
    description:
      'Air pegunungan jernih mengalir sepanjang waktu untuk wudhu, mandi bersih seusai mendaki, dan mencuci sepatu berlumpur.',
    highlights: [
      'Mushola nyaman dengan mukena & sarung bersih',
      'Kamar mandi & bilik ganti terpisah pria/wanita',
      'Keran khusus bilas sepatu & trekking pole',
      'Isi ulang air bersih (wajib dimasak/filter untuk minum)',
    ],
    iconName: 'droplets',
  },
  {
    id: 'registrasi-sar',
    title: 'Posko Informasi, SIMAKSI & Ranger',
    subtitle: 'Verifikasi, Unduh GPX & Tanggap Darurat',
    hours: 'Posko Siaga 24 Jam',
    capacityOrSpec: 'Tim Ranger & LMDH Kucur',
    description:
      'Pusat verifikasi identitas, surat keterangan sehat, cek logistik naik-turun, serta pemantauan jam lapor seluruh rombongan.',
    highlights: [
      'Briefing wajib bagi pendaki pemula & jalur GPX',
      'Audit kemasan potensi sampah saat naik dan turun',
      'Peralatan P3K dasar, oksigen portable & tandu evakuasi',
      'Kontrol cut-off time Camping (15.00) & Tektok (03.00)',
    ],
    iconName: 'shield',
  },
];

export const INITIAL_LOGISTICS_CATALOG: LogisticsItem[] = [
  {
    id: 'air-mineral',
    name: 'Air Mineral 1.5 Liter',
    category: 'Logistik Dasar',
    price: 8000,
    unit: 'botol',
    stockStatus: 'Tersedia',
    stockNote: 'Stok Warung Basecamp (>40 botol)',
    description: 'Bekal hidrasi utama wajib (disarankan minimal 2 botol per pendaki).',
  },
  {
    id: 'gas-portable',
    name: 'Gas Kaleng Portable 230g',
    category: 'Logistik Dasar',
    price: 22000,
    unit: 'kaleng',
    stockStatus: 'Tersedia',
    stockNote: 'Wajib bawa turun kaleng kosong',
    description: 'Tabung gas standar untuk kompor gunung selama camp di area savana.',
  },
  {
    id: 'paket-darurat',
    name: 'Paket Logistik Hangat (Mie, Roti, Kopi & Gula Aren)',
    category: 'Logistik Dasar',
    price: 25000,
    unit: 'paket',
    stockStatus: 'Tersedia',
    stockNote: 'Disiapkan segar di warung posko',
    description: 'Cadangan energi cepat saji & penambah kalori untuk 1 pendaki.',
  },
  {
    id: 'nasi-bekal',
    name: 'Nasi Bungkus Bekal Pendakian (Ayam/Telur + Sambal)',
    category: 'Logistik Dasar',
    price: 15000,
    unit: 'porsi',
    stockStatus: 'Terbatas',
    stockNote: 'Pesan saat malam / pagi sebelum start',
    description: 'Bekal makan praktis di Pos 2 atau Pohon Barusan sebelum camp.',
  },
  {
    id: 'jas-hujan',
    name: 'Jas Hujan Ponco Tebal & Trash Bag (2 Lbr)',
    category: 'Logistik Dasar',
    price: 20000,
    unit: 'paket',
    stockStatus: 'Tersedia',
    stockNote: 'Wajib punya saat musim hujan',
    description: 'Pelindung hujan ringkas lengkap dengan 2 lembar kantong sampah.',
  },
  {
    id: 'sewa-tenda',
    name: 'Sewa Tenda Dome Kapasitas 4 Orang (Double Layer)',
    category: 'Sewa Alat',
    price: 65000,
    unit: 'paket/trip',
    stockStatus: 'Tersedia',
    stockNote: 'Lengkap frame, pasak & flysheet',
    description: 'Tenda tahan angin savana yang sudah dicek kelengkapannya oleh petugas.',
  },
  {
    id: 'sewa-kompor',
    name: 'Sewa Kompor Portable + Nesting Set',
    category: 'Sewa Alat',
    price: 25000,
    unit: 'set/trip',
    stockStatus: 'Tersedia',
    stockNote: 'Belum termasuk tabung gas',
    description: 'Paket alat masak praktis untuk 2–4 pendaki di Savana Buthak.',
  },
  {
    id: 'sewa-sb',
    name: 'Sewa Sleeping Bag Polar & Matras Spons',
    category: 'Sewa Alat',
    price: 25000,
    unit: 'set/trip',
    stockStatus: 'Tersedia',
    stockNote: 'Dicuci higienis setiap selesai pakai',
    description: 'Mengatasi suhu malam Savana Buthak yang dapat turun hingga 7°C.',
  },
  {
    id: 'sewa-pole',
    name: 'Sewa Tracking Pole (Sepasang)',
    category: 'Sewa Alat',
    price: 20000,
    unit: 'pasang/trip',
    stockStatus: 'Terbatas',
    stockNote: 'Sangat disarankan di Tanjakan Pos 2',
    description: 'Membantu stabilitas & mengurangi beban lutut pada jalur akar Kucur.',
  },
  {
    id: 'sewa-headlamp',
    name: 'Sewa Headlamp + Baterai Cadangan',
    category: 'Sewa Alat',
    price: 15000,
    unit: 'unit/trip',
    stockStatus: 'Tersedia',
    stockNote: 'Wajib untuk Tektok & Summit 04.00',
    description: 'Penerangan tangan bebas yang krusial saat pendakian dini hari.',
  },
  {
    id: 'parkir-motor',
    name: 'Titip Parkir Motor (24 Jam / Malam)',
    category: 'Parkir & Layanan',
    price: 10000,
    unit: 'unit/malam',
    stockStatus: 'Tersedia',
    stockNote: 'Area beratap & dijaga petugas 24 jam',
    description: 'Parkir aman di halaman Basecamp Resmi Kucur.',
  },
  {
    id: 'parkir-mobil',
    name: 'Titip Parkir Mobil (24 Jam / Malam)',
    category: 'Parkir & Layanan',
    price: 25000,
    unit: 'unit/malam',
    stockStatus: 'Tersedia',
    stockNote: 'Area parkir dekat posko',
    description: 'Akses kendaraan roda empat hingga area parkir basecamp Kucur.',
  },
];

export const GEAR_CHECKLIST: GearItem[] = [
  {
    id: 'identitas',
    name: 'KTP/SIM Asli, Surat Keterangan Sehat & E-SIMAKSI',
    category: 'Wajib Keselamatan',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Diperiksa petugas saat check-in naik dan check-out turun di posko Kucur.',
  },
  {
    id: 'gpx-offline',
    name: 'Aplikasi Peta Offline & File GPX Jalur Kucur',
    category: 'Logistik & Navigasi',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Tersedia Wi-Fi posko di pendopo untuk mengunduh peta sebelum berangkat.',
  },
  {
    id: 'sepatu',
    name: 'Sepatu Gunung / Trail Running dengan Sol Bergigi',
    category: 'Wajib Keselamatan',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Wajib untuk pijakan aman di tanjakan akar Pos 2 hingga Pohon Barusan.',
  },
  {
    id: 'jaket-hujan',
    name: 'Jaket Tahan Angin/Dingin & Jas Hujan (Raincoat)',
    category: 'Wajib Keselamatan',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Suhu puncak & savana bisa mencapai 7°C dengan angin cukup kencang.',
  },
  {
    id: 'headlamp',
    name: 'Headlamp / Senter + Baterai Cadangan',
    category: 'Wajib Keselamatan',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Dilarang mendaki hanya mengandalkan lampu flash ponsel.',
  },
  {
    id: 'p3k',
    name: 'P3K Pribadi & Obat Khusus (Plaster, Antiseptik, Garam Oralit)',
    category: 'Wajib Keselamatan',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Sertakan obat pribadi bila memiliki riwayat alergi, maag, atau asma.',
  },
  {
    id: 'trashbag',
    name: 'Trash Bag / Kantong Sampah Wajib (Minimal 2 Lembar)',
    category: 'Wajib Keselamatan',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Untuk membawa turun seluruh sampah organik maupun anorganik.',
  },
  {
    id: 'tenda-tidur',
    name: 'Tenda Double-Layer, Sleeping Bag & Matras (Untuk Camping)',
    category: 'Pakaian & Camp',
    mandatoryForBeginner: true,
    mandatoryForExpert: false,
    note: 'Pendaki tektok tidak wajib membawa tenda, cukup emergency blanket.',
  },
  {
    id: 'baju-ganti',
    name: 'Pakaian Ganti Kering & Kaus Kaki Hangat (Disimpan dalam Drybag)',
    category: 'Pakaian & Camp',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Mencegah hipotermia akibat pakaian basah oleh keringat atau hujan.',
  },
  {
    id: 'air-logistik',
    name: 'Air Minum Minimal 2–2.5 Liter/Orang & Logistik Kalori Tinggi',
    category: 'Logistik & Navigasi',
    mandatoryForBeginner: true,
    mandatoryForExpert: true,
    note: 'Jarak tempuh Kucur cukup panjang; isi ulang penuh sebelum meninggalkan basecamp.',
  },
];

export const CONSERVATION_PILLARS = [
  {
    number: '01',
    title: 'Wajib Bawa Turun Sampah (Zero Waste)',
    description:
      'Setiap bungkus makanan, botol plastik, dan kaleng gas dicatat saat registrasi di basecamp dan diaudit kembali oleh petugas saat pendaki melapor turun.',
  },
  {
    number: '02',
    title: 'Dilarang Membuat Api Unggun',
    description:
      'Kawasan Hutan Pinus, Pohon Barusan, dan Savana Buthak sangat rentan kebakaran lahan. Gunakan kompor portable secara aman di area datar.',
  },
  {
    number: '03',
    title: 'Jaga Flora Edelweiss & Satwa Liar',
    description:
      'Dilarang keras memetik bunga edelweiss, memotong ranting pohon, atau memberi makan serta mengganggu satwa di sepanjang jalur Kucur.',
  },
  {
    number: '04',
    title: 'Patuhi Jam Start & Lapor Posko',
    description:
      'Camping berangkat pukul 00.00–15.00 WIB, Tektok pukul 00.00–03.00 WIB (turun maksimal 12.00 WIB). Wajib melapor posko saat tiba kembali.',
  },
];

export const INITIAL_REGISTRATIONS: SimaksiRegistration[] = [
  {
    bookingCode: 'BTK-KCR-2612-0104',
    createdAt: '2026-12-08 09:15 WIB',
    leaderName: 'Raka Pratama Wijaya',
    leaderNik: '3507121904980003',
    leaderPhone: '0813-3489-1120',
    originCity: 'Malang',
    emergencyContactName: 'Siti Aminah (Ibu)',
    emergencyContactPhone: '0812-3310-8891',
    tripType: 'Camping (2H1M)',
    experienceLevel: 'Campuran',
    hikeDate: '2026-12-12',
    returnDate: '2026-12-13',
    members: [
      { name: 'Raka Pratama Wijaya', age: '28', domisili: 'Malang' },
      { name: 'Nadia Kusuma', age: '25', domisili: 'Surabaya' },
      { name: 'Dimas Setiawan', age: '26', domisili: 'Sidoarjo' },
    ],
    trashDeclaration: {
      plasticBottles: 6,
      foodWrappers: 12,
      gasCanisters: 2,
    },
    logisticsOrder: [
      { itemId: 'air-mineral', name: 'Air Mineral 1.5 Liter', qty: 3, subtotal: 24000 },
      { itemId: 'parkir-motor', name: 'Titip Parkir Motor (24 Jam / Malam)', qty: 2, subtotal: 20000 },
    ],
    totalFee: 104000,
    status: 'Sedang Mendaki',
  },
  {
    bookingCode: 'BTK-KCR-2612-0118',
    createdAt: '2026-12-08 13:40 WIB',
    leaderName: 'Aulia Putri Rahmadani',
    leaderNik: '3573045207010002',
    leaderPhone: '0857-9081-4421',
    originCity: 'Batu',
    emergencyContactName: 'Bambang Hermawan (Ayah)',
    emergencyContactPhone: '0811-3667-2019',
    tripType: 'Tektok (1 Hari)',
    experienceLevel: 'Pemula',
    hikeDate: '2026-12-14',
    returnDate: '2026-12-14',
    members: [
      { name: 'Aulia Putri Rahmadani', age: '25', domisili: 'Batu' },
      { name: 'Fajar Ramadhan', age: '24', domisili: 'Batu' },
    ],
    trashDeclaration: {
      plasticBottles: 4,
      foodWrappers: 6,
      gasCanisters: 0,
    },
    logisticsOrder: [
      { itemId: 'sewa-pole', name: 'Sewa Tracking Pole (Sepasang)', qty: 2, subtotal: 40000 },
    ],
    totalFee: 80000,
    status: 'Menunggu Check-in Basecamp',
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

import { useState } from 'react';
import {
  Coffee,
  Car,
  Droplets,
  Shield,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  ArrowDownRight,
  Users,
  MapPin,
  Camera,
  ExternalLink,
} from 'lucide-react';
import {
  BASECAMP_FACILITIES,
  formatRupiah,
  type FacilityItem,
  type LogisticsItem,
  type PendopoInfo,
} from '../data/buthakData';

interface FacilitiesLogisticsProps {
  pendopo: PendopoInfo;
  logisticsCatalog: LogisticsItem[];
  selectedLogistics: Record<string, number>;
  onUpdateQty: (itemId: string, delta: number) => void;
  onClearLogistics: () => void;
  onOpenAdmin: () => void;
}

const FACILITY_ICONS: Record<FacilityItem['iconName'], typeof Coffee> = {
  coffee: Coffee,
  car: Car,
  droplets: Droplets,
  shield: Shield,
  tent: Coffee,
  compass: Shield,
};

const STOCK_BADGE: Record<LogisticsItem['stockStatus'], string> = {
  Tersedia: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  Terbatas: 'bg-amber-100 text-amber-900 border-amber-200',
  Habis: 'bg-rose-100 text-rose-900 border-rose-200',
};

export function FacilitiesLogistics({
  pendopo,
  logisticsCatalog,
  selectedLogistics,
  onUpdateQty,
  onClearLogistics,
  onOpenAdmin,
}: FacilitiesLogisticsProps) {
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | LogisticsItem['category']>(
    'Semua',
  );

  const filteredItems =
    categoryFilter === 'Semua'
      ? logisticsCatalog
      : logisticsCatalog.filter((item) => item.category === categoryFilter);

  const selectedList = logisticsCatalog
    .filter((item) => (selectedLogistics[item.id] ?? 0) > 0)
    .map((item) => ({
      ...item,
      qty: selectedLogistics[item.id],
      subtotal: selectedLogistics[item.id] * item.price,
    }));

  const totalEstimate = selectedList.reduce((acc, item) => acc + item.subtotal, 0);

  const countByCategory = {
    Semua: logisticsCatalog.length,
    'Logistik Dasar': logisticsCatalog.filter((i) => i.category === 'Logistik Dasar').length,
    'Sewa Alat': logisticsCatalog.filter((i) => i.category === 'Sewa Alat').length,
    'Parkir & Layanan': logisticsCatalog.filter((i) => i.category === 'Parkir & Layanan').length,
  };

  const mainPhotoSrc = pendopo.customPhotoUrl || '/images/basecamp-pendopo.jpg';
  const hasRealPhoto = Boolean(pendopo.customPhotoUrl);

  return (
    <section
      id="fasilitas-logistik"
      className="py-16 sm:py-24 bg-[#EAE5DA]/60 border-y border-[#16302B]/10 no-print"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Detailed Rest Area & Pendopo Showcase */}
        <div className="grid lg:grid-cols-12 gap-8 items-start mb-12">
          <div className="lg:col-span-6 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B85D3B]">
                Area Istirahat &amp; Pendopo Basecamp
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#16302B] mt-2">
                {pendopo.title}
              </h2>
              <p className="text-sm font-medium text-[#234F43] mt-1">{pendopo.subtitle}</p>
            </div>

            <p className="text-sm sm:text-base text-[#1E2421]/85 leading-relaxed">
              {pendopo.locationNote}
            </p>

            {/* Key Pendopo Specs Box */}
            <div className="rounded-2xl bg-white p-5 border border-[#16302B]/10 shadow-xs space-y-3">
              <div className="flex items-start gap-2.5 text-sm">
                <Users className="w-4 h-4 text-[#234F43] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#16302B]">Kapasitas Pendopo:</strong>{' '}
                  <span className="text-[#1E2421]/80">{pendopo.capacityText}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <MapPin className="w-4 h-4 text-[#B85D3B] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#16302B]">Aturan Istirahat / Menginap:</strong>{' '}
                  <span className="text-[#1E2421]/80">{pendopo.stayPolicy}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-[#16302B]/10">
                <span className="text-xs font-bold uppercase tracking-wider text-[#234F43] block mb-2">
                  Kelengkapan Area Istirahat &amp; Pendopo
                </span>
                <ul className="grid sm:grid-cols-2 gap-2">
                  {pendopo.amenities.map((amenity) => (
                    <li
                      key={amenity}
                      className="flex items-start gap-1.5 text-xs text-[#1E2421]/85 leading-relaxed"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{amenity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Real Basecamp Photo Slot + Sub-gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="relative rounded-3xl overflow-hidden shadow-lg border border-[#16302B]/15 bg-[#16302B]">
              <img
                src={mainPhotoSrc}
                alt="Area Istirahat dan Pendopo Basecamp Resmi Gunung Buthak via Kucur"
                className="w-full h-[320px] sm:h-[400px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F1C]/90 via-[#0E1F1C]/20 to-transparent" />
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md ${
                    hasRealPhoto
                      ? 'bg-emerald-500/90 text-white'
                      : 'bg-black/55 text-amber-200 border border-white/20'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  {hasRealPhoto ? 'Foto Asli Basecamp Kucur' : 'Slot Foto Asli Pendopo Basecamp'}
                </span>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-medium backdrop-blur-md border border-white/25 transition-colors cursor-pointer"
                >
                  Unggah Foto Asli di Admin
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="font-serif text-xl sm:text-2xl font-medium">
                  Area Istirahat, Pendopo &amp; Parkir Terjaga 24 Jam
                </p>
                <p className="text-xs sm:text-sm text-[#EAE5DA]/85 mt-1">
                  {pendopo.customPhotoCaption}
                </p>
              </div>
            </div>

            {/* Optional Extra Real Photos uploaded from Admin */}
            {(pendopo.parkingPhotoUrl || pendopo.warungPhotoUrl) && (
              <div className="grid grid-cols-2 gap-3">
                {pendopo.parkingPhotoUrl && (
                  <div className="relative rounded-2xl overflow-hidden border border-[#16302B]/15 h-32">
                    <img
                      src={pendopo.parkingPhotoUrl}
                      alt="Area Parkir Asli Basecamp Kucur"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[11px] font-medium">
                      Area Parkir Basecamp
                    </span>
                  </div>
                )}
                {pendopo.warungPhotoUrl && (
                  <div className="relative rounded-2xl overflow-hidden border border-[#16302B]/15 h-32">
                    <img
                      src={pendopo.warungPhotoUrl}
                      alt="Warung Logistik Asli Basecamp Kucur"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[11px] font-medium">
                      Warung &amp; Ruang Istirahat
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* All 4 Basecamp Facility Cards (Full Highlights) */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {BASECAMP_FACILITIES.map((facility) => {
            const Icon = FACILITY_ICONS[facility.iconName];
            const dynamicHighlights =
              facility.id === 'parkir'
                ? [
                    `Tarif Motor: ${formatRupiah(pendopo.parkingMotorPrice)}/malam`,
                    `Tarif Mobil: ${formatRupiah(pendopo.parkingCarPrice)}/malam`,
                    ...facility.highlights.slice(2),
                  ]
                : facility.highlights;

            return (
              <div
                key={facility.id}
                className="rounded-2xl bg-white p-5 border border-[#16302B]/10 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-[#16302B]/10 text-[#16302B] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-sans font-semibold text-sm text-[#16302B] leading-snug">
                        {facility.title}
                      </h3>
                      <p className="text-[11px] font-mono text-[#234F43]">{facility.hours}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#1E2421]/75 leading-relaxed mb-3">
                    {facility.description}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-3 border-t border-[#16302B]/10">
                  {dynamicHighlights.map((hl) => (
                    <li
                      key={hl}
                      className="flex items-start gap-1.5 text-[11px] text-[#1E2421]/85"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Interactive Basic Logistics & Rental Estimator */}
        <div className="bg-white rounded-3xl border border-[#16302B]/10 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#16302B]/10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#234F43]">
                List Logistik Dasar, Sewa Alat &amp; Parkir
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#16302B] mt-1">
                Katalog Kebutuhan Resmi Basecamp Kucur
              </h3>
              <p className="text-sm text-[#1E2421]/75 mt-1">
                Cek ketersediaan stok, tarif sewa alat, makanan bekal, dan parkir. Item yang dipilih
                otomatis masuk ke ringkasan registrasi SIMAKSI.
              </p>
            </div>

            {/* Category Filters with Counts */}
            <div className="flex flex-wrap gap-2">
              {(['Semua', 'Logistik Dasar', 'Sewa Alat', 'Parkir & Layanan'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#16302B] text-[#F6F4EF] border-[#16302B]'
                        : 'bg-[#F6F4EF] text-[#1E2421]/80 border-[#16302B]/10 hover:bg-[#EAE5DA]'
                    }`}
                  >
                    {cat} ({countByCategory[cat]})
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 pt-6">
            {/* Catalog Grid */}
            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-3.5">
              {filteredItems.map((item) => {
                const qty = selectedLogistics[item.id] ?? 0;
                const isOutOfStock = item.stockStatus === 'Habis';
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl p-4 border transition-all flex flex-col justify-between ${
                      isOutOfStock
                        ? 'bg-neutral-50 border-neutral-200 opacity-75'
                        : qty > 0
                          ? 'bg-[#F6F4EF] border-[#234F43] shadow-xs'
                          : 'bg-white border-[#16302B]/10 hover:border-[#16302B]/25'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#EAE5DA] text-[#16302B]">
                            {item.category}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                              STOCK_BADGE[item.stockStatus]
                            }`}
                          >
                            {item.stockStatus}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#16302B] shrink-0">
                          {formatRupiah(item.price)}
                          <span className="text-[11px] font-normal text-[#1E2421]/60">
                            /{item.unit}
                          </span>
                        </span>
                      </div>
                      <h4 className="font-sans font-semibold text-sm text-[#16302B] mt-1.5">
                        {item.name}
                      </h4>
                      <p className="text-xs text-[#1E2421]/70 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#16302B]/10 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[#234F43] font-medium">
                        {item.stockNote}
                      </span>
                      <div className="inline-flex items-center gap-1.5 bg-[#F6F4EF] rounded-xl p-1 border border-[#16302B]/15">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          disabled={qty === 0}
                          aria-label={`Kurangi ${item.name}`}
                          className="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#16302B] hover:bg-white disabled:opacity-35 transition-colors cursor-pointer"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="w-8 text-center font-mono text-sm font-bold text-[#16302B]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          disabled={isOutOfStock}
                          aria-label={`Tambah ${item.name}`}
                          className="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center bg-[#16302B] text-white hover:bg-[#234F43] disabled:opacity-35 transition-colors cursor-pointer"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary Drawer */}
            <div className="lg:col-span-4">
              <div className="rounded-2xl bg-[#16302B] text-[#F6F4EF] p-5 sticky top-28">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#D48C2A]" />
                    <h4 className="font-serif text-lg font-semibold">Ringkasan Logistik</h4>
                  </div>
                  {selectedList.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearLogistics}
                      className="text-xs text-amber-300 hover:text-amber-200 underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {selectedList.length === 0 ? (
                  <p className="text-sm text-[#EAE5DA]/75 py-6 leading-relaxed">
                    Belum ada logistik dasar, sewa alat, atau parkir yang dipilih. Anda dapat
                    menambahkan air mineral, nasi bekal, gas portable, tenda, tracking pole, atau
                    parkir kendaraan di sini.
                  </p>
                ) : (
                  <div className="py-4 space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {selectedList.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-2 text-xs">
                        <div>
                          <p className="font-medium text-white">{item.name}</p>
                          <p className="text-[#EAE5DA]/65 font-mono">
                            {item.qty} × {formatRupiah(item.price)}
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-amber-200 shrink-0">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 border-t border-white/15 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#EAE5DA]/80">Estimasi Logistik &amp; Parkir</span>
                    <span className="font-mono text-lg font-bold text-white">
                      {formatRupiah(totalEstimate)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#EAE5DA]/70 leading-relaxed">
                    Pembayaran dilakukan langsung saat check-in di posko basecamp setelah petugas
                    mengecek stok &amp; perlengkapan tim.
                  </p>
                  <a
                    href="#registrasi-simaksi"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D48C2A] hover:bg-[#b87318] text-[#0E1F1C] font-semibold text-sm transition-colors"
                  >
                    Lanjutkan ke Registrasi SIMAKSI
                    <ArrowDownRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

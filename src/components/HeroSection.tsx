import { ArrowRight, Compass, MapPin, ShieldCheck, Trees, Clock } from 'lucide-react';
import type { BasecampTelemetry, TrailCheckpoint } from '../data/buthakData';

interface HeroSectionProps {
  telemetry: BasecampTelemetry;
  checkpoints: TrailCheckpoint[];
}

export function HeroSection({ telemetry, checkpoints }: HeroSectionProps) {
  const firstCp = checkpoints[0];
  const lastCp = checkpoints[checkpoints.length - 1];
  const startElev = firstCp?.elevation ?? telemetry.elevationStart;
  const peakElev = lastCp?.elevation ?? telemetry.elevationSummit;
  const totalDistance = lastCp?.distanceKm ?? 14.54;

  return (
    <section id="beranda" className="relative overflow-hidden bg-[#0E1F1C] text-[#F6F4EF] no-print">
      {/* Background Photo */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-savana.jpg"
          alt="Panorama Savana Luas dan Puncak Gunung Buthak saat matahari terbit"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1F1C]/80 via-[#0E1F1C]/60 to-[#0E1F1C]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E1F1C]/90 via-[#0E1F1C]/45 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-amber-200 mb-6">
            <MapPin className="w-3.5 h-3.5 text-[#D48C2A]" />
            <span>Titik Awal Resmi • {telemetry.address} • {peakElev} MDPL</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-[1.1] mb-6">
            Basecamp Pendakian Gunung Buthak via Kucur
          </h1>

          <p className="text-base sm:text-lg text-[#EAE5DA]/90 leading-relaxed mb-8 max-w-2xl">
            Titik awal resmi bagi para pendaki yang ingin menikmati keindahan alam Gunung Buthak.
            Berlokasi di kawasan sejuk dan asri, kami menyediakan layanan informasi pendakian,
            registrasi SIMAKSI, area istirahat pendopo, parkir terjaga, dan logistik dasar menuju
            hutan pinus, pohon barusan, hingga savana luas.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <a
              href="#registrasi-simaksi"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D48C2A] hover:bg-[#b87318] text-[#0E1F1C] font-semibold text-sm sm:text-base transition-all shadow-lg shadow-black/25"
            >
              Registrasi Pendakian Online
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#jalur-kucur"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-medium text-sm sm:text-base backdrop-blur-sm transition-all"
            >
              <Compass className="w-4 h-4 text-amber-300" />
              Eksplorasi Jalur Kucur
            </a>
          </div>
        </div>

        {/* Key Basecamp Metrics Strip */}
        <div className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
              <Trees className="w-4 h-4" />
              Elevasi Jalur
            </div>
            <p className="font-mono text-xl sm:text-2xl font-semibold text-white">
              {startElev}–{peakElev} m
            </p>
            <p className="text-xs text-[#EAE5DA]/75 mt-1">
              Total elevation gain +{peakElev - startElev} mdpl
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
              <Clock className="w-4 h-4" />
              Estimasi Tempuh
            </div>
            <p className="font-mono text-xl sm:text-2xl font-semibold text-white">9 – 11 Jam</p>
            <p className="text-xs text-[#EAE5DA]/75 mt-1">
              Lintasan GPX ±{totalDistance.toFixed(1)} km naik (PP ±28,9 km)
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
              <Compass className="w-4 h-4" />
              Karakteristik Trek
            </div>
            <p className="font-serif text-xl sm:text-2xl font-semibold text-white">
              Menantang &amp; Asri
            </p>
            <p className="text-xs text-[#EAE5DA]/75 mt-1">
              Hutan pinus, pohon barusan &amp; savana luas
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-1.5">
              <ShieldCheck className="w-4 h-4" />
              Jam Keberangkatan
            </div>
            <p className="font-mono text-sm sm:text-base font-semibold text-white">
              Camp: {telemetry.campingWindow}
            </p>
            <p className="text-xs text-[#EAE5DA]/75 mt-1">
              Tektok: {telemetry.tektokWindow}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

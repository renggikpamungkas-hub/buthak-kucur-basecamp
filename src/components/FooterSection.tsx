import { MapPin, Phone, Clock, Mountain, Lock } from 'lucide-react';
import type { BasecampTelemetry } from '../data/buthakData';

const CURRENT_YEAR = new Date().getFullYear();

interface FooterSectionProps {
  telemetry: BasecampTelemetry;
  onOpenAdmin: () => void;
}

export function FooterSection({ telemetry, onOpenAdmin }: FooterSectionProps) {
  return (
    <footer
      id="kontak-darurat"
      className="bg-[#0E1F1C] text-[#EAE5DA] border-t border-white/10 no-print"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#234F43] text-white flex items-center justify-center">
                <Mountain className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-lg font-semibold text-white block">
                  Basecamp Gunung Buthak via Kucur
                </span>
                <span className="text-xs text-amber-300">
                  Titik Awal Resmi Pendakian • {telemetry.elevationSummit} MDPL
                </span>
              </div>
            </div>
            <p className="text-sm text-[#EAE5DA]/75 leading-relaxed max-w-md">
              Melayani registrasi pendaki, informasi kondisi jalur, area istirahat pendopo sejuk,
              parkir terjaga, dan logistik dasar demi pengalaman mendaki Gunung Buthak yang aman,
              tertib, dan lestari.
            </p>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <h4 className="font-serif text-base font-semibold text-white">Lokasi &amp; Operasional</h4>
            <p className="flex items-start gap-2.5 text-[#EAE5DA]/80">
              <MapPin className="w-4 h-4 text-[#D48C2A] shrink-0 mt-0.5" />
              <span>{telemetry.address}</span>
            </p>
            <p className="flex items-start gap-2.5 text-[#EAE5DA]/80">
              <Clock className="w-4 h-4 text-[#D48C2A] shrink-0 mt-0.5" />
              <span>
                Camping: {telemetry.campingWindow} • Tektok: {telemetry.tektokWindow} (
                {telemetry.tektokCutOff})
              </span>
            </p>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <h4 className="font-serif text-base font-semibold text-white">Kontak Posko &amp; Admin</h4>
            <p className="flex items-start gap-2.5 text-[#EAE5DA]/80 font-mono text-xs sm:text-sm">
              <Phone className="w-4 h-4 text-[#D48C2A] shrink-0 mt-0.5" />
              <span>{telemetry.rangerHotline}</span>
            </p>
            <p className="text-xs text-[#EAE5DA]/65 leading-relaxed">
              Koordinat Basecamp:{' '}
              <span className="font-mono text-amber-200">{telemetry.coordinates}</span>
            </p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-amber-200 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Masuk Portal Admin (/admin)
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#EAE5DA]/60">
          <p>
            © {CURRENT_YEAR} Basecamp Resmi Pendakian Gunung Buthak via Kucur. Jaga kelestarian alam
            &amp; bawa turun sampahmu.
          </p>
          <p className="font-mono">Salam Lestari • {telemetry.elevationSummit} MDPL</p>
        </div>
      </div>
    </footer>
  );
}

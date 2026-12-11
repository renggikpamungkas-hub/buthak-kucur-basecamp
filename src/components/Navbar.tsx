import { useState } from 'react';
import { Mountain, Menu, X, Compass, Thermometer, Users, ShieldCheck, Lock } from 'lucide-react';
import type { BasecampTelemetry } from '../data/buthakData';

interface NavbarProps {
  telemetry: BasecampTelemetry;
  liveBasecampTempC?: number;
  liveSummitTempC?: number;
  liveConditionLabel?: string;
  quotaUsed: number;
  logisticsCount: number;
  onOpenAdmin: () => void;
}

export function Navbar({
  telemetry,
  liveBasecampTempC,
  liveSummitTempC,
  liveConditionLabel,
  quotaUsed,
  logisticsCount,
  onOpenAdmin,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#cuaca-buthak', label: 'Cuaca' },
    { href: '#jalur-kucur', label: 'Jalur Kucur' },
    { href: '#fasilitas-logistik', label: 'Pendopo & Logistik' },
    { href: '#registrasi-simaksi', label: 'Registrasi SIMAKSI' },
    { href: '#panduan-konservasi', label: 'Panduan' },
  ];

  const remainingQuota = Math.max(0, telemetry.dailyQuotaTotal - quotaUsed);
  const displayBasecampTemp = liveBasecampTempC ?? telemetry.basecampTempC;
  const displaySummitTemp = liveSummitTempC ?? telemetry.summitTempC;

  return (
    <header className="sticky top-0 z-50 no-print">
      {/* Live Basecamp Telemetry Bar */}
      <div className="bg-[#0E1F1C] text-[#EAE5DA] text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                telemetry.isOpen ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  telemetry.isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                }`}
              />
              {telemetry.status}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[#EAE5DA]/80">
              <Users className="w-4 h-4 text-[#D48C2A]" />
              Sisa Kuota Hari Ini:{' '}
              <strong className="font-mono text-white">
                {remainingQuota}/{telemetry.dailyQuotaTotal}
              </strong>
            </span>
            <a
              href="#cuaca-buthak"
              className="hidden md:inline-flex items-center gap-1.5 text-[#EAE5DA]/85 hover:text-white transition-colors"
            >
              <Thermometer className="w-4 h-4 text-[#D48C2A]" />
              Basecamp {displayBasecampTemp}°C • Puncak {displaySummitTemp}°C
              {liveConditionLabel ? ` (${liveConditionLabel})` : ''}
            </a>
          </div>
          <div className="flex items-center gap-3 text-[#EAE5DA]/75 font-mono text-[11px]">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 text-[#EAE5DA]/80 hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3 text-[#D48C2A]" />
              Portal Admin
            </button>
            <a
              href="#kontak-darurat"
              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Posko Ranger 24 Jam
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-[#F6F4EF]/95 backdrop-blur-md border-b border-[#16302B]/10 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#beranda" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#16302B] text-[#F6F4EF] flex items-center justify-center shadow-sm group-hover:bg-[#234F43] transition-colors">
              <Mountain className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif font-semibold text-base sm:text-lg text-[#16302B] block leading-tight">
                Basecamp Buthak
              </span>
              <span className="text-[11px] uppercase tracking-[0.14em] text-[#234F43] font-semibold block">
                Jalur Resmi Via Kucur
              </span>
            </div>
          </a>

          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#1E2421]/80 hover:text-[#16302B] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {logisticsCount > 0 && (
              <a
                href="#fasilitas-logistik"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAE5DA] text-[#16302B] text-xs font-semibold border border-[#16302B]/15 hover:bg-[#dfd8c8] transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#B85D3B]" />
                {logisticsCount} Logistik Dipilih
              </a>
            )}
            <a
              href="#registrasi-simaksi"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#16302B] text-[#F6F4EF] text-sm font-semibold hover:bg-[#234F43] transition-colors shadow-xs"
            >
              Daftar Pendakian
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="lg:hidden p-2 rounded-lg text-[#16302B] hover:bg-[#EAE5DA] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#16302B]/10 bg-[#F6F4EF] px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E2421] hover:bg-[#EAE5DA]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#234F43] hover:bg-[#EAE5DA]"
            >
              Portal Admin Petugas (/admin)
            </button>
            <a
              href="#registrasi-simaksi"
              onClick={() => setMobileOpen(false)}
              className="block text-center mt-2 px-4 py-2.5 rounded-xl bg-[#16302B] text-[#F6F4EF] text-sm font-semibold"
            >
              Daftar SIMAKSI Sekarang
            </a>
          </div>
        )}
      </nav>
    </header>
  );
}

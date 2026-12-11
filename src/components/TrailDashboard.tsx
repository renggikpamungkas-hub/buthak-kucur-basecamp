import { useMemo, useState } from 'react';
import { Bookmark, CalendarDays, Compass, Download, House, Map, MapPin, Mountain, PackageOpen, Phone, UserRound } from 'lucide-react';
import type { BasecampTelemetry, SimaksiRegistration, TrailCheckpoint } from '../data/buthakData';
import type { LiveButhakWeather } from '../lib/weatherService';

interface TrailDashboardProps {
  telemetry: BasecampTelemetry;
  checkpoints: TrailCheckpoint[];
  registrations: SimaksiRegistration[];
  weather: LiveButhakWeather | null;
  quotaUsed: number;
  onOpenAdmin: () => void;
  onOpenPanel: (panel: 'trail' | 'weather' | 'logistics' | 'registration') => void;
}

const fallbackForecast = [
  { timeLabel: 'Now', tempSummitC: 14, label: 'Berkabut', windKmh: 12 },
  { timeLabel: '12PM', tempSummitC: 14, label: 'Cerah berawan', windKmh: 13 },
  { timeLabel: '3PM', tempSummitC: 12, label: 'Berawan', windKmh: 15 },
  { timeLabel: '6PM', tempSummitC: 10, label: 'Kabut tipis', windKmh: 10 },
  { timeLabel: '9PM', tempSummitC: 8, label: 'Dingin', windKmh: 8 },
];

export function TrailDashboard({ telemetry, checkpoints, registrations, weather, quotaUsed, onOpenAdmin, onOpenPanel }: TrailDashboardProps) {
  const [selectedHour, setSelectedHour] = useState(0);
  const [selectedRoute, setSelectedRoute] = useState('Basecamp');
  const remainingQuota = Math.max(0, telemetry.dailyQuotaTotal - quotaUsed);
  const registration = registrations[0];
  const forecast = useMemo(() => weather?.hourlyNext.slice(0, 5) ?? fallbackForecast, [weather]);
  const currentWeather = forecast[selectedHour] ?? forecast[0];
  const selectRoute = (route: string) => { setSelectedRoute(route); onOpenPanel('trail'); };

  return (
    <div className="topo-bg min-h-screen lg:h-screen lg:overflow-hidden flex flex-col justify-between text-[#2C261E] relative overflow-x-hidden pb-28">
      <div className="max-w-[1280px] mx-auto w-full px-4 md:px-8 pt-3 flex flex-1 gap-6">
        <aside className="hidden lg:flex flex-col items-center gap-4 w-20 shrink-0 pt-2 relative z-20">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="w-14 h-14 rounded-2xl bg-[#5B6D44] text-white flex items-center justify-center shadow-lg shadow-[#5B6D44]/25" aria-label="Beranda"><Mountain className="w-7 h-7" /></button>
          <nav className="flex flex-col gap-3 mt-4">
            <button type="button" className="tactile-card w-16 h-16 flex flex-col gap-1 items-center justify-center text-[#5B6D44]" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><House className="w-5 h-5" /><span className="text-[10px] font-semibold">Home</span></button>
            <button type="button" className="tactile-card w-16 h-16 flex flex-col gap-1 items-center justify-center text-[#4A4238]" onClick={() => onOpenPanel('trail')}><Map className="w-5 h-5" /><span className="text-[10px] font-semibold">Jalur</span></button>
            <button type="button" className="tactile-card w-16 h-16 flex flex-col gap-1 items-center justify-center text-[#4A4238]" onClick={() => onOpenPanel('logistics')}><PackageOpen className="w-5 h-5" /><span className="text-[10px] font-semibold">Sewa Alat</span></button>
            <button type="button" className="tactile-card w-16 h-16 flex flex-col gap-1 items-center justify-center text-[#4A4238]" onClick={() => onOpenPanel('registration')}><CalendarDays className="w-5 h-5" /><span className="text-[10px] font-semibold">Booking</span></button>
            <button type="button" className="tactile-card w-16 h-16 flex flex-col gap-1 items-center justify-center text-[#4A4238]" onClick={onOpenAdmin}><UserRound className="w-5 h-5" /><span className="text-[10px] font-semibold">Profil</span></button>
          </nav>
        </aside>

        <main className="flex-1 relative overflow-hidden min-h-[780px] lg:min-h-0">
          <div className="absolute inset-x-0 bottom-12 z-0 flex justify-center items-end pointer-events-none select-none" aria-hidden="true"><img src="/images/diorama-buthak.png" alt="" className="w-[640px] xl:w-[740px] max-w-none h-auto object-contain diorama-seamless -translate-x-4 xl:-translate-x-8 translate-y-6" /></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 h-full pb-20">
            <section className="lg:col-span-4 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="px-1"><p className="text-[11px] font-bold tracking-[.18em] text-[#4A4238] uppercase mb-2">BASECAMP BUTHAK VIA KUCUR</p><h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1F1B16]">Halo, Pendaki 👋</h1><p className="text-[#4A4238] text-sm md:text-base mt-1">Siap mendaki Gunung Buthak hari ini?</p></div>
                <button type="button" onClick={() => onOpenPanel('registration')} className="tactile-card w-full p-4 flex items-stretch justify-between relative overflow-hidden text-left">
                  <div className="pr-3 flex-1 min-w-0"><span className="text-[11px] font-bold tracking-widest uppercase text-[#4A4238]">SIMAKSI PASS</span><h2 className="text-xl font-extrabold text-[#1F1B16] mt-0.5">Gunung Buthak</h2><p className="text-sm text-[#4A4238]">Jalur Resmi Via Kucur</p><div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#D8CDBD]/70"><div><span className="text-[11px] text-[#4A4238] block">Status</span><span className="text-sm font-bold text-[#4D6336]">● {telemetry.isOpen ? 'Terbuka' : 'Tutup'}</span></div><div><span className="text-[11px] text-[#4A4238] block">Kuota</span><span className="text-sm font-bold text-[#1F1B16]">{remainingQuota} Tersisa</span></div></div>{registration && <span className="mt-2 inline-block text-[10px] text-[#4A4238]">Pass aktif · {registration.bookingCode}</span>}</div>
                  <div className="border-l-2 border-dashed border-[#CFC2AF] pl-3 flex flex-col items-center justify-between w-20 shrink-0"><svg viewBox="0 0 80 56" className="w-16 h-12" aria-label="Ilustrasi gunung"><rect width="80" height="56" rx="12" fill="#EDE6D8" /><path d="M12 46L32 18L48 38L58 26L70 46H12Z" fill="#6B7B4C" /><path d="M32 18L40 29L33 32L27 26L32 18Z" fill="#FAF7F2" /><circle cx="58" cy="15" r="5" fill="#E09F5A" /></svg><div className="w-full h-6 bg-[repeating-linear-gradient(90deg,#2C261E_0px,#2C261E_2px,transparent_2px,transparent_5px)] opacity-80 rounded-sm" /></div>
                </button>
              </div>
              <div className="tactile-card max-w-[260px] p-4 flex items-center gap-3"><div className="w-12 h-12 rounded-2xl bg-[#EFE7D6]/80 flex items-center justify-center text-2xl shrink-0">⛺</div><div><span className="text-[11px] font-bold uppercase tracking-wider text-[#4A4238]">Waktu Terbaik</span><div className="font-bold text-[#1F1B16] text-sm">Mei – Oktober</div><p className="text-xs text-[#4A4238]">Musim kemarau, jalur kering</p></div></div>
            </section>

            <div className="hidden lg:block lg:col-span-4 pointer-events-none" aria-hidden="true" />

            <section className="lg:col-span-4 flex flex-col justify-between gap-3">
              <div className="relative z-10 bg-gradient-to-br from-[#5A6B40] to-[#43512E] text-white rounded-[24px] p-4 shadow-[0_16px_35px_-10px_rgba(67,81,46,0.4)] border-t border-white/30"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><span className="text-4xl text-white">⛅</span><div><div className="text-3xl font-extrabold text-white">{weather?.currentSummitTempC ?? 14}°C</div><div className="text-xs text-white/85">Puncak - {weather?.condition.label ?? 'Berkabut'}</div></div></div><span className="text-[10px] text-white bg-white/15 px-2 py-1 rounded-full">{telemetry.elevationSummit.toLocaleString('id-ID')} MDPL</span></div><div className="grid grid-cols-5 gap-1 mt-3 pt-3 border-t border-white/20 text-center text-[10px]">{forecast.map((item, index) => <button key={`${item.timeLabel}-${index}`} type="button" onClick={() => setSelectedHour(index)} className={`rounded-lg py-1 text-white transition-all ${selectedHour === index ? 'bg-white/20 -translate-y-0.5' : 'hover:bg-white/10'}`}><span className="block text-white/85">{item.timeLabel}</span><span className="block text-base text-white">{index === 0 ? '⛅' : '☀️'}</span><strong className="text-white">{item.tempSummitC}°</strong></button>)}</div><p className="text-center text-[10px] text-white/85 mt-2">{currentWeather.label} · angin {currentWeather.windKmh} km/j</p></div>

              <div className="tactile-card p-3.5"><div className="flex items-center justify-between mb-2"><h3 className="font-bold text-[#1F1B16]">Peta Jalur & Pos</h3><span className="text-xs text-[#4D6336] font-semibold">{Math.max(0, checkpoints.length - 1)} Pos</span></div><div className="relative h-20 rounded-xl overflow-hidden bg-[#DFE8D7]/80 bg-[repeating-radial-gradient(ellipse_at_40%_50%,transparent_0_12px,#B8CBAE_13px_14px,transparent_15px_24px)] border border-white/70"><svg viewBox="0 0 320 100" className="absolute inset-1 w-[calc(100%-8px)] h-[calc(100%-8px)]" aria-label="Peta topografi jalur"><path d="M25 82 C75 75 88 56 122 54 S169 35 203 40 S240 20 278 10" fill="none" stroke="#465F3A" strokeWidth="3" strokeDasharray="7 5" /><circle cx="25" cy="82" r="7" fill="#D65C48" stroke="white" strokeWidth="3" /><circle cx="122" cy="54" r="5" fill="#465F3A" /><circle cx="203" cy="40" r="5" fill="#465F3A" /><circle cx="278" cy="10" r="6" fill="#465F3A" /></svg><button type="button" onClick={() => selectRoute('Basecamp')} className={`absolute left-1 bottom-1 text-[10px] font-bold ${selectedRoute === 'Basecamp' ? 'text-[#D65C48]' : 'text-[#324631]'}`}><MapPin className="inline w-3 h-3" /> Basecamp</button><button type="button" onClick={() => selectRoute('Pos 1')} className={`absolute left-[31%] top-[50%] text-[10px] font-bold ${selectedRoute === 'Pos 1' ? 'text-[#D65C48]' : 'text-[#324631]'}`}>Pos 1</button><button type="button" onClick={() => selectRoute('Pos 3')} className={`absolute right-[15%] top-[20%] text-[10px] font-bold ${selectedRoute === 'Pos 3' ? 'text-[#D65C48]' : 'text-[#324631]'}`}>Pos 3</button><button type="button" onClick={() => selectRoute('Puncak')} className={`absolute right-1 top-1 text-[10px] font-bold ${selectedRoute === 'Puncak' ? 'text-[#D65C48]' : 'text-[#324631]'}`}>▲ Puncak</button></div><div className="flex items-center justify-between mt-2"><span className="text-[10px] text-[#4A4238]">Titik: <strong className="text-[#4D6336]">{selectedRoute}</strong></span><button type="button" onClick={() => onOpenPanel('trail')} className="bg-[#FAF7F2]/80 px-2 py-1 rounded-lg text-[10px] font-bold text-[#536541] shadow-sm"><Download className="inline w-3 h-3 mr-1" />Unduh Peta</button></div></div>

              <div className="tactile-card p-3.5"><div className="flex items-center justify-between mb-1"><h3 className="font-bold text-[#1F1B16]">Layanan Basecamp</h3><button type="button" onClick={() => onOpenPanel('logistics')} className="text-[10px] font-semibold text-[#4D6336]">Lihat semua</button></div>{[['Sewa Tenda & Matras', '/images/basecamp-pendopo.jpg', 'logistics'], ['Jasa Porter & Guide', '/images/hutan-pinus.jpg', 'logistics'], ['Registrasi SIMAKSI', '/images/pohon-barusan.jpg', 'registration']].map(([label, image, panel]) => <button type="button" key={label} onClick={() => onOpenPanel(panel as 'logistics' | 'registration')} className="w-full flex items-center gap-2 py-1 text-left"><span className="w-8 h-8 rounded-lg bg-cover bg-center shrink-0" style={{ backgroundImage: `url(${image})` }} /><span className="flex-1 text-xs font-semibold text-[#4A4238]">{label}</span><Bookmark className="w-3.5 h-3.5 text-[#7E8974]" /></button>)}</div>
            </section>
          </div>
        </main>
      </div>

      <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[#FAF7F2]/65 backdrop-blur-lg px-6 py-2.5 rounded-full shadow-[0_12px_35px_rgba(44,38,30,0.16)] border border-white/75 flex items-center gap-6 md:gap-8"><button type="button" className="flex flex-col items-center gap-0.5 text-[#5B6D44] text-[10px] font-semibold" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Compass className="w-5 h-5" />Jelajah</button><button type="button" className="flex flex-col items-center gap-0.5 text-[#4A4238] text-[10px]" onClick={() => onOpenPanel('trail')}><Map className="w-5 h-5" />Rute</button><button type="button" className="w-12 h-12 -mt-7 rounded-full bg-[#5B6D44] text-white flex flex-col items-center justify-center shadow-lg shadow-[#5B6D44]/30" onClick={() => onOpenPanel('registration')}><CalendarDays className="w-5 h-5" /><span className="text-[9px]">Booking</span></button><a href={`tel:${telemetry.rangerHotline.replace(/[^+\d]/g, '')}`} className="flex flex-col items-center gap-0.5 text-[#4A4238] text-[10px]"><Phone className="w-5 h-5" />Kontak</a><button type="button" className="flex flex-col items-center gap-0.5 text-[#4A4238] text-[10px]" onClick={onOpenAdmin}><UserRound className="w-5 h-5" />Profil</button></nav>
    </div>
  );
}

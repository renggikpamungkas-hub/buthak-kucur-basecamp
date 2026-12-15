import { useMemo, useState } from 'react';
import { Bookmark, CalendarDays, Compass, Download, House, Map, MapPin, MoreVertical, Mountain, PackageOpen, Phone, UserRound } from 'lucide-react';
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
  const selectRoute = (route: string) => { setSelectedRoute(route); onOpenPanel('trail'); };

  return (
    <div className="topo-bg trail-dashboard-root min-h-screen flex flex-col justify-between text-[#2C261E] relative overflow-x-hidden pb-6">
      <div className="trail-dashboard-frame mx-auto w-full px-4 md:px-5 xl:px-7 pt-5 md:pt-6 flex flex-1 gap-5 xl:gap-7">
        <aside className="hidden md:flex flex-col items-center gap-6 w-16 shrink-0 pt-2 relative z-20">
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="tactile-card w-16 h-16 rounded-2xl text-[#4D6336] flex items-center justify-center" aria-label="Beranda"><Mountain className="w-7 h-7" /></button>
          <nav className="flex flex-col gap-6 mt-[14px]">
            <button type="button" className="tactile-card w-16 h-16 rounded-2xl flex flex-col gap-1 items-center justify-center text-[#4D6336]" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><House className="w-5 h-5" /><span className="text-[10px] font-bold">Home</span></button>
            <button type="button" className="tactile-card w-16 h-16 rounded-2xl flex flex-col gap-1 items-center justify-center text-[#5C5346] hover:text-[#4D6336]" onClick={() => onOpenPanel('trail')}><Map className="w-5 h-5" /><span className="text-[10px] font-semibold">Jalur</span></button>
            <button type="button" className="tactile-card w-16 h-16 rounded-2xl flex flex-col gap-1 items-center justify-center text-[#5C5346] hover:text-[#4D6336]" onClick={() => onOpenPanel('logistics')}><PackageOpen className="w-5 h-5" /><span className="text-[10px] font-semibold">Sewa Alat</span></button>
            <button type="button" className="tactile-card w-16 h-16 rounded-2xl flex flex-col gap-1 items-center justify-center text-[#5C5346] hover:text-[#4D6336]" onClick={() => onOpenPanel('registration')}><CalendarDays className="w-5 h-5" /><span className="text-[10px] font-semibold">Booking</span></button>
            <button type="button" className="tactile-card w-16 h-16 rounded-2xl flex flex-col gap-1 items-center justify-center text-[#5C5346] hover:text-[#4D6336]" onClick={onOpenAdmin}><UserRound className="w-5 h-5" /><span className="text-[10px] font-semibold">Profil</span></button>
          </nav>
        </aside>

        <main className="trail-dashboard-stage flex-1 min-w-0 relative min-h-[740px] flex flex-col justify-between">
          <div className="trail-dashboard-art absolute inset-x-0 bottom-8 z-0 flex justify-center items-end pointer-events-none select-none" aria-hidden="true"><img src="/images/diorama-buthak.png" alt="" className="diorama-seamless pointer-events-none select-none" /></div>

          <div className="trail-dashboard-grid relative z-10 grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-6 lg:grid-cols-12 lg:gap-5 flex-1 pb-20">
            <section className="md:col-span-1 md:pt-[14px] lg:col-span-5 flex flex-col justify-between gap-6">
              <div>
                <div className="px-1 md:px-1.5">
                  <h1 className="font-sans text-[32px] md:text-[36px] font-extrabold tracking-tight text-[#1F1B16] leading-tight">Halo, Pendaki 👋</h1>
                  <p className="text-[#5C5346] text-sm mt-1">Siap mendaki Gunung Buthak hari ini?</p>
                </div>

                <button type="button" onClick={() => onOpenPanel('registration')} className="tactile-card w-full max-w-[390px] p-4 mt-[14px] md:ml-1.5 md:w-[328px] md:shrink-0 flex items-stretch justify-between relative text-left">
                  <span className="hidden sm:block absolute right-[104px] -top-2 w-4 h-4 rounded-full bg-[#F4EFE6]" aria-hidden="true" />
                  <span className="hidden sm:block absolute right-[104px] -bottom-2 w-4 h-4 rounded-full bg-[#F4EFE6]" aria-hidden="true" />
                  <div className="pr-4 flex-1 min-w-0">
                    <span className="text-[11px] font-bold tracking-widest uppercase text-[#6E655A]">SIMAKSI PASS</span>
                    <h2 className="font-sans text-xl font-extrabold text-[#1F1B16] mt-0.5 leading-snug">Gunung Buthak</h2>
                    <p className="text-sm text-[#5C5346]">Jalur Resmi Via Kucur</p>
                    <div className="grid grid-cols-2 gap-2 mt-3 pt-2 border-t border-[#D8CDBD]/70">
                      <div>
                        <span className="text-[11px] text-[#6E655A] block">Status:</span>
                        <span className="text-sm font-bold text-[#4D6336]">{telemetry.isOpen ? 'Terbuka' : 'Tutup'}</span>
                      </div>
                      <div>
                        <span className="text-[11px] text-[#6E655A] block">Kuota:</span>
                        <span className="text-sm font-bold text-[#1F1B16]">{remainingQuota} Tersisa</span>
                      </div>
                    </div>
                    {registration && <span className="sr-only">Kode booking {registration.bookingCode}</span>}
                  </div>
                  <div className="border-l-2 border-dashed border-[#D5C9B6] pl-3 flex flex-col items-center justify-between w-20 shrink-0">
                    <svg viewBox="0 0 80 56" className="w-16 h-12" aria-label="Ilustrasi gunung"><rect width="80" height="56" rx="12" fill="#EDE6D8" /><path d="M12 46L32 18L48 38L58 26L70 46H12Z" fill="#6B7B4C" /><path d="M32 18L40 29L33 32L27 26L32 18Z" fill="#FAF7F2" /><circle cx="58" cy="15" r="5" fill="#E09F5A" /></svg>
                    <div className="w-full h-6 bg-[repeating-linear-gradient(90deg,#2C261E_0px,#2C261E_2px,transparent_2px,transparent_5px)] opacity-85 rounded-sm" />
                  </div>
                </button>
              </div>

              <div className="tactile-card max-w-[200px] py-[19px] px-4 mb-6 flex items-center justify-between gap-3 md:-translate-x-9 md:translate-y-[12px] lg:translate-x-0 lg:translate-y-0">
                <div>
                  <span className="text-xs font-semibold text-[#5C5346] block">Waktu Terbaik</span>
                  <div className="font-sans font-extrabold text-[#1F1B16] text-sm mt-0.5">Mei – Oktober</div>
                  <p className="text-xs text-[#6E655A] mt-0.5">Musim Kemarau</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#EFE7D6]/80 flex items-center justify-center text-2xl shrink-0">⛺</div>
              </div>
            </section>

            <div className="hidden lg:block lg:col-span-3 pointer-events-none" aria-hidden="true" />

            <section className="md:col-span-1 md:w-[282px] md:translate-x-[-6px] lg:col-span-4 lg:w-auto lg:translate-x-0 flex flex-col justify-between gap-4">
              <div className="relative z-10 md:translate-y-[3px] bg-gradient-to-br from-[#627344] to-[#46552F] text-white rounded-[24px] px-4 py-3 shadow-[0_18px_36px_-10px_rgba(67,81,46,0.45)] border border-white/25">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl text-white">⛅</span>
                    <div>
                      <div className="text-3xl font-extrabold text-white leading-none">{weather?.currentSummitTempC ?? 14}°C</div>
                      <div className="text-xs text-white/85 mt-1">Puncak - {weather?.condition.label ?? 'Berkabut'}</div>
                    </div>
                  </div>
                  <span className="text-[10px] text-white bg-white/15 px-2.5 py-1 rounded-full">{telemetry.elevationSummit.toLocaleString('id-ID')} MDPL</span>
                </div>
                <div className="grid grid-cols-5 gap-1 mt-2 pt-2 border-t border-white/20 text-center text-[10px]">
                  {forecast.map((item, index) => (
                    <button key={`${item.timeLabel}-${index}`} type="button" onClick={() => setSelectedHour(index)} className={`rounded-lg py-1 text-white transition-all ${selectedHour === index ? 'bg-white/20 -translate-y-0.5' : 'hover:bg-white/10'}`}>
                      <span className="block text-white/85">{item.timeLabel}</span>
                      <span className="block text-base text-white my-0.5">{index === 0 ? '⛅' : '☀️'}</span>
                      <strong className="text-white">{item.tempSummitC}°</strong>
                    </button>
                  ))}
                </div>
              </div>

              <div className="tactile-card p-3 md:-translate-y-[85px] md:relative md:z-10 lg:translate-y-0">
                <div className="flex items-center justify-between pt-1 mb-1">
                  <h3 className="font-sans font-bold text-base text-[#1F1B16]">Peta Jalur & Pos</h3>
                  <button type="button" onClick={() => onOpenPanel('trail')} className="text-[#6E655A] hover:text-[#1F1B16]" aria-label={`Detail jalur, ${Math.max(0, checkpoints.length - 1)} pos`}>
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <div className="relative h-56 rounded-2xl overflow-hidden bg-[#DFE8D7]/90 bg-[repeating-radial-gradient(ellipse_at_40%_50%,transparent_0_16px,#B8CBAE_17px_18px,transparent_19px_30px)] border border-white/75">
                  <svg viewBox="0 0 320 140" className="absolute inset-1 w-[calc(100%-8px)] h-[calc(100%-8px)]" aria-label="Peta topografi jalur">
                    <path d="M28 112 C80 105 95 76 130 72 S175 45 212 52 S250 26 286 16" fill="none" stroke="#465F3A" strokeWidth="3" strokeDasharray="6 5" />
                    <circle cx="28" cy="112" r="7" fill="#D65C48" stroke="white" strokeWidth="3" />
                    <circle cx="130" cy="72" r="5" fill="#465F3A" />
                    <circle cx="212" cy="52" r="5" fill="#465F3A" />
                    <circle cx="286" cy="16" r="6" fill="#465F3A" />
                  </svg>
                  <button type="button" onClick={() => selectRoute('Basecamp')} className={`absolute left-2 bottom-2 text-[11px] font-bold ${selectedRoute === 'Basecamp' ? 'text-[#D65C48]' : 'text-[#324631]'}`}><MapPin className="inline w-3.5 h-3.5" /> Basecamp</button>
                  <button type="button" onClick={() => selectRoute('Pos 1')} className={`absolute left-[34%] top-[60%] text-[11px] font-bold ${selectedRoute === 'Pos 1' ? 'text-[#D65C48]' : 'text-[#324631]'}`}>Pos 1</button>
                  <button type="button" onClick={() => selectRoute('Pos 3')} className={`absolute right-[24%] top-[24%] text-[11px] font-bold ${selectedRoute === 'Pos 3' ? 'text-[#D65C48]' : 'text-[#324631]'}`}>Pos 3</button>
                  <button type="button" onClick={() => selectRoute('Puncak')} className={`absolute right-2 top-2 text-[11px] font-bold ${selectedRoute === 'Puncak' ? 'text-[#D65C48]' : 'text-[#324631]'}`}>▲ Puncak</button>
                  <button type="button" onClick={() => onOpenPanel('trail')} className="absolute right-2 bottom-2 bg-[#FAF7F2]/90 px-2.5 py-1 rounded-lg text-[10px] font-bold text-[#324631] shadow-sm border border-white/80"><Download className="inline w-3 h-3 mr-1" />Unduh Peta</button>
                </div>
                <span className="sr-only" aria-live="polite">Titik terpilih: {selectedRoute}</span>
              </div>

              <div className="tactile-card p-[11px] md:w-[230px] md:self-end md:translate-x-[-7px] md:-translate-y-3 md:relative md:z-10 lg:translate-x-0 lg:translate-y-0">
                <div className="flex items-center justify-between mb-0">
                  <h3 className="font-sans font-bold text-base text-[#1F1B16]">Layanan Basecamp</h3>
                  <button type="button" onClick={() => onOpenPanel('logistics')} className="text-[10px] font-semibold text-[#4D6336]">Lihat semua</button>
                </div>
                <div className="space-y-1">
                  {[['Sewa Tenda & Matras', '/images/basecamp-pendopo.jpg', 'logistics'], ['Jasa Porter & Guide', '/images/hutan-pinus.jpg', 'logistics'], ['Registrasi SIMAKSI', '/images/pohon-barusan.jpg', 'registration']].map(([label, image, panel]) => (
                    <button type="button" key={label} onClick={() => onOpenPanel(panel as 'logistics' | 'registration')} className="w-full flex items-center gap-2.5 py-0.5 text-left hover:translate-x-0.5 transition-transform">
                      <span className="w-9 h-9 rounded-xl bg-cover bg-center shrink-0 border border-white/70" style={{ backgroundImage: `url(${image})` }} />
                      <span className="flex-1 text-xs font-semibold text-[#4A4238]">{label}</span>
                      <Bookmark className="w-3.5 h-3.5 text-[#7E8974]" />
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      <nav className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[min(462px,calc(100vw-32px))] z-50 bg-[#FAF7F2]/90 backdrop-blur-lg px-8 py-2 rounded-[24px] shadow-[0_12px_35px_rgba(44,38,30,0.16)] border border-white/80 flex items-center justify-between">
        <button type="button" className="flex flex-col items-center gap-1 text-[#4D6336] text-[10px] font-bold" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <span className="w-7 h-7 rounded-full bg-[#5B6D44] text-white flex items-center justify-center"><Compass className="w-4 h-4" /></span>
          Jelajah
        </button>
        <button type="button" className="flex flex-col items-center gap-1 text-[#5C5346] hover:text-[#4D6336] text-[10px] font-medium" onClick={() => onOpenPanel('trail')}><Map className="w-5 h-5" />Rute</button>
        <button type="button" className="flex flex-col items-center gap-1 text-[#5C5346] hover:text-[#4D6336] text-[10px] font-medium" onClick={() => onOpenPanel('registration')}><CalendarDays className="w-5 h-5" />Booking</button>
        <a href={`tel:${telemetry.rangerHotline.replace(/[^+\d]/g, '')}`} className="flex flex-col items-center gap-1 text-[#5C5346] hover:text-[#4D6336] text-[10px] font-medium"><Phone className="w-5 h-5" />Kontak</a>
        <button type="button" className="flex flex-col items-center gap-1 text-[#5C5346] hover:text-[#4D6336] text-[10px] font-medium" onClick={onOpenAdmin}><UserRound className="w-5 h-5" />Profil</button>
      </nav>
    </div>
  );
}

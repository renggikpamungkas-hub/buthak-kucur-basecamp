import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Moon,
  RefreshCw,
  Sun,
  Thermometer,
  Umbrella,
  Wind,
  ShieldAlert,
} from 'lucide-react';
import type { BasecampTelemetry } from '../data/buthakData';
import type { LiveButhakWeather, WeatherIconKey } from '../lib/weatherService';

interface WeatherWidgetProps {
  telemetry: BasecampTelemetry;
  weather: LiveButhakWeather | null;
  loading: boolean;
  error: string;
  onRefresh: () => void;
}

function WeatherGlyph({ icon, className }: { icon: WeatherIconKey; className?: string }) {
  switch (icon) {
    case 'sun':
      return <Sun className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'cloud-sun':
      return <CloudSun className={className} />;
    case 'fog':
      return <CloudFog className={className} />;
    case 'drizzle':
      return <CloudDrizzle className={className} />;
    case 'rain':
      return <CloudRain className={className} />;
    case 'storm':
      return <CloudLightning className={className} />;
    default:
      return <Cloud className={className} />;
  }
}

const ADVISORY_BADGE = {
  Aman: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
  Waspada: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  'Siaga Cuaca': 'bg-rose-500/20 text-rose-200 border-rose-400/35',
};

export function WeatherWidget({
  telemetry,
  weather,
  loading,
  error,
  onRefresh,
}: WeatherWidgetProps) {
  const basecampTemp = weather?.currentBasecampTempC ?? telemetry.basecampTempC;
  const summitTemp = weather?.currentSummitTempC ?? telemetry.summitTempC;
  const windSpeed = weather?.windKmh ?? telemetry.windSpeedKmh;
  const conditionLabel = weather?.condition.label ?? telemetry.weatherSummary;
  const advisoryLevel = weather?.condition.advisoryLevel ?? 'Aman';
  const advisoryText =
    weather?.condition.advisoryText ??
    'Pantau pembaruan cuaca di posko basecamp sebelum berangkat.';

  return (
    <section id="cuaca-buthak" className="py-12 sm:py-16 bg-[#16302B] text-[#F6F4EF] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Prakiraan Cuaca Langsung Hari Ini
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1.5">
              Kondisi Cuaca Jalur Kucur &amp; Puncak Gunung Buthak
            </h2>
            <p className="text-xs sm:text-sm text-[#EAE5DA]/75 mt-1">
              {weather
                ? `Sumber langsung: Open-Meteo Weather API (Grid ${weather.gridElevationM} mdpl • Diperbarui ${weather.fetchedAtLabel})`
                : 'Menampilkan estimasi posko (sedang menyambungkan ke Open-Meteo Weather API...)'}
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs sm:text-sm font-semibold text-white transition-colors self-start cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-amber-300 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Memuat Prakiraan...' : 'Perbarui Cuaca'}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-amber-500/15 border border-amber-400/30 px-4 py-3 text-xs text-amber-100">
            Gagal mengambil prakiraan langsung ({error}). Menampilkan data cadangan posko basecamp.
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Current Live Conditions Across Elevations */}
          <div className="lg:col-span-5 rounded-3xl bg-[#0E1F1C] border border-white/10 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#234F43] text-amber-300 flex items-center justify-center shrink-0">
                    <WeatherGlyph
                      icon={weather?.condition.icon ?? 'cloud-sun'}
                      className="w-8 h-8"
                    />
                  </div>
                  <div>
                    <span className="text-xs text-[#EAE5DA]/70 block">Cuaca Saat Ini</span>
                    <h3 className="font-serif text-2xl font-semibold text-white leading-tight">
                      {conditionLabel}
                    </h3>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border shrink-0 ${ADVISORY_BADGE[advisoryLevel]}`}
                >
                  {advisoryLevel}
                </span>
              </div>

              {/* 3 Elevation Temperatures */}
              <div className="grid grid-cols-3 gap-2.5 mt-6">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3 text-center">
                  <span className="text-[11px] text-[#EAE5DA]/70 block">
                    Basecamp ({telemetry.elevationStart}m)
                  </span>
                  <span className="font-mono text-2xl font-bold text-white mt-1 block">
                    {basecampTemp}°C
                  </span>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3 text-center">
                  <span className="text-[11px] text-[#EAE5DA]/70 block">
                    Grid (~{weather?.gridElevationM ?? 1490}m)
                  </span>
                  <span className="font-mono text-2xl font-bold text-amber-300 mt-1 block">
                    {weather?.currentGridTempC ?? 17}°C
                  </span>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-3 text-center">
                  <span className="text-[11px] text-[#EAE5DA]/70 block">
                    Puncak ({telemetry.elevationSummit}m)
                  </span>
                  <span className="font-mono text-2xl font-bold text-sky-300 mt-1 block">
                    {summitTemp}°C
                  </span>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                <div className="rounded-xl bg-white/5 px-3 py-2.5 flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-sky-300 shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#EAE5DA]/65 block">Kelembapan</span>
                    <span className="font-mono text-xs font-semibold text-white">
                      {weather?.humidityPct ?? 85}%
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 flex items-center gap-2">
                  <Wind className="w-4 h-4 text-emerald-300 shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#EAE5DA]/65 block">Angin</span>
                    <span className="font-mono text-xs font-semibold text-white">
                      {windSpeed} km/j
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 flex items-center gap-2">
                  <Umbrella className="w-4 h-4 text-amber-300 shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#EAE5DA]/65 block">Peluang Hujan</span>
                    <span className="font-mono text-xs font-semibold text-white">
                      {weather?.currentRainProbPct ?? 20}%
                    </span>
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 px-3 py-2.5 flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-rose-300 shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#EAE5DA]/65 block">Curah Hujan</span>
                    <span className="font-mono text-xs font-semibold text-white">
                      {weather?.precipitationMm ?? 0} mm
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-[#16302B] border border-white/10 p-3.5 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <p className="text-xs text-[#EAE5DA]/90 leading-relaxed">{advisoryText}</p>
            </div>
          </div>

          {/* Right: Hourly (Every 3h) + 3-Day Forecast */}
          <div className="lg:col-span-7 space-y-5">
            {/* Hourly Forecast */}
            <div className="rounded-3xl bg-[#0E1F1C] border border-white/10 p-5 sm:p-6">
              <h3 className="font-serif text-lg font-semibold text-white mb-4">
                Prakiraan Per 3 Jam Berikutnya (Kawasan Kucur – Buthak)
              </h3>
              {weather && weather.hourlyNext.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                  {weather.hourlyNext.map((slot) => (
                    <div
                      key={slot.timeIso}
                      className="rounded-2xl bg-white/5 border border-white/10 p-3 text-center flex flex-col items-center justify-between gap-1.5"
                    >
                      <span className="font-mono text-[11px] font-semibold text-amber-200">
                        {slot.timeLabel}
                      </span>
                      <WeatherGlyph icon={slot.icon} className="w-6 h-6 text-white my-0.5" />
                      <span className="text-[11px] text-[#EAE5DA]/85 leading-tight">
                        {slot.label}
                      </span>
                      <div className="font-mono text-xs text-white font-bold">
                        {slot.tempBasecampC}° /{' '}
                        <span className="text-sky-300">{slot.tempSummitC}°</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#EAE5DA]/65">
                        Hujan {slot.rainProbPct}% • {slot.windKmh}km/j
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#EAE5DA]/70 py-4">
                  Memuat prakiraan per jam dari Open-Meteo...
                </p>
              )}
            </div>

            {/* 3-Day Forecast */}
            <div className="rounded-3xl bg-[#0E1F1C] border border-white/10 p-5 sm:p-6">
              <h3 className="font-serif text-lg font-semibold text-white mb-4">
                Prakiraan 3 Hari Mendatang (Basecamp &amp; Puncak)
              </h3>
              {weather && weather.dailyForecast.length > 0 ? (
                <div className="grid sm:grid-cols-3 gap-3">
                  {weather.dailyForecast.map((day) => (
                    <div
                      key={day.dateIso}
                      className="rounded-2xl bg-white/5 border border-white/10 p-4 flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-white">{day.dayLabel}</span>
                        <WeatherGlyph icon={day.icon} className="w-5 h-5 text-amber-300" />
                      </div>
                      <p className="text-xs text-[#EAE5DA]/85">{day.label}</p>
                      <div className="pt-2 border-t border-white/10 space-y-1 text-[11px] font-mono">
                        <div className="flex justify-between">
                          <span className="text-[#EAE5DA]/65">Basecamp:</span>
                          <span className="text-white font-semibold">
                            {day.tempMinBasecampC}°–{day.tempMaxBasecampC}°C
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#EAE5DA]/65">Puncak:</span>
                          <span className="text-sky-300 font-semibold">
                            {day.tempMinSummitC}°–{day.tempMaxSummitC}°C
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#EAE5DA]/65">Peluang Hujan:</span>
                          <span className="text-amber-200">{day.rainProbMaxPct}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#EAE5DA]/70 py-4">
                  Memuat prakiraan 3 hari dari Open-Meteo...
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

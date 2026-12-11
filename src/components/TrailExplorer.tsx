import { useState } from 'react';
import {
  Droplets,
  Mountain,
  Clock,
  Footprints,
  Sparkles,
  Award,
  MapPin,
  TrendingUp,
  Timer,
  Download,
} from 'lucide-react';
import { GPX_ELEVATION_CURVE, type BasecampTelemetry, type TrailCheckpoint } from '../data/buthakData';

interface TrailExplorerProps {
  checkpoints: TrailCheckpoint[];
  telemetry: BasecampTelemetry;
}

const DIFFICULTY_STYLES: Record<TrailCheckpoint['difficulty'], string> = {
  Landai: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  Sedang: 'bg-amber-100 text-amber-900 border-amber-200',
  Menantang: 'bg-orange-100 text-orange-900 border-orange-200',
  'Ekstra Waspada': 'bg-rose-100 text-rose-900 border-rose-200',
};

const DIFFICULTY_DOT_COLOR: Record<TrailCheckpoint['difficulty'], string> = {
  Landai: '#10b981',
  Sedang: '#d48c2a',
  Menantang: '#ea580c',
  'Ekstra Waspada': '#e11d48',
};

export function TrailExplorer({ checkpoints, telemetry }: TrailExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>('pos-4-bayangan');
  const [tipMode, setTipMode] = useState<'pemula' | 'berpengalaman'>('pemula');
  const [showTable, setShowTable] = useState<boolean>(false);

  const safeCheckpoints = checkpoints.length > 0 ? checkpoints : [];
  const activeIndex = Math.max(
    0,
    safeCheckpoints.findIndex((point) => point.id === selectedId),
  );
  const activePoint = safeCheckpoints[activeIndex] ?? safeCheckpoints[0];

  if (!activePoint) return null;

  const firstPoint = safeCheckpoints[0];
  const lastPoint = safeCheckpoints[safeCheckpoints.length - 1];
  const totalDistance = lastPoint.distanceKm;
  const totalGain = Math.max(0, lastPoint.elevation - firstPoint.elevation);

  // SVG elevation chart dimensions
  const width = 940;
  const height = 295;
  const padX = 58;
  const padTop = 62;
  const padBottom = 46;
  const minElev = Math.max(500, Math.floor((firstPoint.elevation - 120) / 100) * 100);
  const maxElev = Math.ceil((lastPoint.elevation + 180) / 100) * 100;
  const maxDist = Math.max(1, totalDistance);

  const mapX = (distKm: number) => padX + (distKm / maxDist) * (width - padX * 2);
  const mapY = (elevM: number) =>
    height -
    padBottom -
    ((elevM - minElev) / (maxElev - minElev)) * (height - padTop - padBottom);

  const pointsCoords = safeCheckpoints.map((cp, index) => {
    const x = mapX(cp.distanceKm);
    const y = mapY(cp.elevation);
    const prevElev = index > 0 ? safeCheckpoints[index - 1].elevation : cp.elevation;
    const gainFromPrev = cp.elevation - prevElev;
    return { ...cp, x, y, gainFromPrev };
  });

  // Use continuous 101-point GPX curve when route matches GPX ascent (~14.5km); otherwise connect checkpoints
  const useGpxCurve = Math.abs(totalDistance - 14.54) < 0.8 && GPX_ELEVATION_CURVE.length > 10;
  const curveCoords = useGpxCurve
    ? GPX_ELEVATION_CURVE.map((pt) => ({ x: mapX(pt.d), y: mapY(pt.e) }))
    : pointsCoords.map((pt) => ({ x: pt.x, y: pt.y }));

  const linePath = curveCoords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${curveCoords[curveCoords.length - 1].x.toFixed(1)} ${
    height - padBottom
  } L ${curveCoords[0].x.toFixed(1)} ${height - padBottom} Z`;

  const prevPoint = activeIndex > 0 ? safeCheckpoints[activeIndex - 1] : null;
  const segmentGain = prevPoint ? activePoint.elevation - prevPoint.elevation : 0;

  return (
    <section id="jalur-kucur" className="py-16 sm:py-24 bg-[#F6F4EF] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B85D3B]">
              Eksplorasi Jalur Kucur (Data GPX Resmi)
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#16302B] mt-2">
              Profil Elevasi &amp; Peta Pos Resmi Basecamp Kucur ke Puncak
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <a
              href="/gpx/gunung-buthak-via-kucur.gpx"
              download="gunung-buthak-via-kucur.gpx"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-[#F6F4EF] text-xs sm:text-sm font-semibold shadow-xs transition-colors shrink-0"
            >
              <Download className="w-4 h-4 text-amber-300" />
              Unduh GPX Jalur Kucur (.gpx)
            </a>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#234F43] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#B85D3B]" />
              Jarak Track GPX
            </span>
            <p className="font-mono text-xl font-bold text-[#16302B] mt-1">
              {totalDistance.toFixed(2)} km
            </p>
            <p className="text-[11px] text-[#1E2421]/65 mt-0.5">
              Lintasan naik (PP ±28,9 km)
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#234F43] flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#D48C2A]" />
              Elevation Gain
            </span>
            <p className="font-mono text-xl font-bold text-[#16302B] mt-1">+{totalGain} m</p>
            <p className="text-[11px] text-[#1E2421]/65 mt-0.5">
              Dari {firstPoint.elevation} mdpl ke {lastPoint.elevation} mdpl
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#234F43] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#234F43]" />
              Estimasi Tempuh Normal
            </span>
            <p className="font-mono text-xl font-bold text-[#16302B] mt-1">
              {lastPoint.cumulativeTime}
            </p>
            <p className="text-[11px] text-[#1E2421]/65 mt-0.5">
              3 sumber mata air (km 4,26 · 5,83 · 6,86)
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#234F43] flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-emerald-700" />
              Jam Berangkat Resmi
            </span>
            <p className="font-mono text-xs sm:text-sm font-bold text-[#16302B] mt-1.5">
              Camp: {telemetry.campingWindow}
            </p>
            <p className="font-mono text-[11px] text-[#B85D3B] mt-0.5">
              Tektok: {telemetry.tektokWindow}
            </p>
          </div>
        </div>

        {/* Interactive Elevation Chart + Quick Pills */}
        <div className="bg-white rounded-3xl border border-[#16302B]/10 shadow-sm p-4 sm:p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#16302B]">
              <Mountain className="w-4 h-4 text-[#234F43]" />
              Kurva Elevasi GPS Jalur Kucur ({firstPoint.elevation} mdpl → {lastPoint.elevation} mdpl)
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1 text-[#1E2421]/75">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Landai
              </span>
              <span className="inline-flex items-center gap-1 text-[#1E2421]/75">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D48C2A]" /> Sedang
              </span>
              <span className="inline-flex items-center gap-1 text-[#1E2421]/75">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-600" /> Menantang
              </span>
              <span className="inline-flex items-center gap-1 text-[#1E2421]/75">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-600" /> Ekstra Waspada
              </span>
              <button
                type="button"
                onClick={() => setShowTable((prev) => !prev)}
                className="ml-1 px-2.5 py-1 rounded-lg bg-[#EAE5DA] hover:bg-[#ded6c6] text-[#16302B] font-semibold transition-colors cursor-pointer"
              >
                {showTable ? 'Tutup Tabel Pos' : 'Lihat Tabel Semua Pos'}
              </button>
            </div>
          </div>

          {/* Responsive SVG Chart */}
          <div className="w-full overflow-x-auto pb-2">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto select-none"
              role="img"
              aria-label="Grafik profil elevasi GPX jalur pendakian Gunung Buthak via Kucur"
            >
              <defs>
                <linearGradient id="buthakAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#234F43" stopOpacity="0.34" />
                  <stop offset="65%" stopColor="#D48C2A" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#234F43" stopOpacity="0.03" />
                </linearGradient>
              </defs>

              {/* Zone background bands */}
              <rect
                x={padX}
                y={12}
                width={(width - padX * 2) * 0.3}
                height={height - 12 - padBottom}
                fill="#234F43"
                fillOpacity="0.03"
              />
              <rect
                x={padX + (width - padX * 2) * 0.78}
                y={12}
                width={(width - padX * 2) * 0.22}
                height={height - 12 - padBottom}
                fill="#D48C2A"
                fillOpacity="0.06"
              />
              <text
                x={padX + 8}
                y={26}
                className="fill-[#234F43]/60 text-[10px] font-semibold uppercase tracking-wider"
              >
                Basecamp &amp; Hutan Pinus
              </text>
              <text
                x={padX + (width - padX * 2) * 0.4}
                y={26}
                className="fill-[#16302B]/55 text-[10px] font-semibold uppercase tracking-wider"
              >
                Sumber Air, Sokro &amp; Pohon Barusan
              </text>
              <text
                x={width - padX - 8}
                y={26}
                textAnchor="end"
                className="fill-[#B85D3B]/80 text-[10px] font-semibold uppercase tracking-wider"
              >
                Pos 5 Savana &amp; Puncak
              </text>

              {/* Elevation horizontal guide lines */}
              {[800, 1200, 1600, 2000, 2400, 2868].map((elev) => {
                if (elev < minElev || elev > maxElev) return null;
                const y = mapY(elev);
                return (
                  <g key={elev}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={width - padX}
                      y2={y}
                      stroke="#16302B"
                      strokeOpacity={elev === 2868 ? 0.2 : 0.09}
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padX - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-[#1E2421]/55 text-[10px] font-mono"
                    >
                      {elev}m
                    </text>
                  </g>
                );
              })}

              {/* Real GPX Area & Curve */}
              <path d={areaPath} fill="url(#buthakAreaGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#16302B"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Active vertical drop line */}
              {pointsCoords[activeIndex] && (
                <line
                  x1={pointsCoords[activeIndex].x}
                  y1={pointsCoords[activeIndex].y}
                  x2={pointsCoords[activeIndex].x}
                  y2={height - padBottom}
                  stroke="#D48C2A"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              )}

              {/* Interactive Checkpoint Nodes */}
              {pointsCoords.map((pt, idx) => {
                const isSelected = pt.id === activePoint.id;
                const dotColor = DIFFICULTY_DOT_COLOR[pt.difficulty];
                const labelOffsetY = idx % 2 === 0 ? -15 : -27;
                return (
                  <g
                    key={pt.id}
                    onClick={() => setSelectedId(pt.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 16 : 11}
                      fill={isSelected ? '#D48C2A' : dotColor}
                      fillOpacity={isSelected ? 0.24 : 0.14}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 7.5 : 5.5}
                      fill={isSelected ? '#D48C2A' : '#F6F4EF'}
                      stroke={dotColor}
                      strokeWidth={isSelected ? 3 : 2.2}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + labelOffsetY}
                      textAnchor="middle"
                      className={`text-[10px] font-mono font-bold ${
                        isSelected ? 'fill-[#B85D3B]' : 'fill-[#16302B]'
                      }`}
                    >
                      {pt.code} · {pt.elevation}m
                    </text>
                    <text
                      x={pt.x}
                      y={height - 22}
                      textAnchor="middle"
                      className={`text-[10px] font-mono ${
                        isSelected ? 'fill-[#16302B] font-bold' : 'fill-[#1E2421]/65'
                      }`}
                    >
                      {pt.distanceKm.toFixed(1)}km
                    </text>
                    <text
                      x={pt.x}
                      y={height - 9}
                      textAnchor="middle"
                      className="text-[9px] font-mono fill-[#234F43]/75"
                    >
                      {pt.cumulativeTime}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Checkpoint Selector Pills */}
          <div className="mt-3 flex flex-wrap gap-2">
            {safeCheckpoints.map((cp) => {
              const active = cp.id === activePoint.id;
              return (
                <button
                  key={cp.id}
                  type="button"
                  onClick={() => setSelectedId(cp.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-all border cursor-pointer ${
                    active
                      ? 'bg-[#16302B] text-[#F6F4EF] border-[#16302B] shadow-xs'
                      : 'bg-[#F6F4EF] text-[#1E2421]/80 border-[#16302B]/10 hover:bg-[#EAE5DA]'
                  }`}
                >
                  <span className="font-mono opacity-75 mr-1.5">{cp.code}</span>
                  {cp.name.replace(/Pintu Rimba — |Pos Bayangan 4 — |Pos 5 Buthak Kucur — /, '')}
                  <span className="font-mono text-xs opacity-70 ml-1.5">{cp.elevation}m</span>
                </button>
              );
            })}
          </div>

          {/* Optional All-Checkpoints Table */}
          {showTable && (
            <div className="mt-5 rounded-2xl border border-[#16302B]/15 overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#16302B] text-[#F6F4EF]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Kode</th>
                    <th className="px-4 py-3 font-semibold">Pos / Landmark GPX</th>
                    <th className="px-4 py-3 font-semibold">Elevasi</th>
                    <th className="px-4 py-3 font-semibold">Jarak Kumulatif</th>
                    <th className="px-4 py-3 font-semibold">Waktu Segmen</th>
                    <th className="px-4 py-3 font-semibold">Total Waktu</th>
                    <th className="px-4 py-3 font-semibold">Karakter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#16302B]/10 bg-[#F6F4EF]/40">
                  {pointsCoords.map((cp) => (
                    <tr
                      key={cp.id}
                      onClick={() => setSelectedId(cp.id)}
                      className={`cursor-pointer hover:bg-[#EAE5DA]/60 ${
                        cp.id === activePoint.id ? 'bg-[#EAE5DA]/80 font-medium' : ''
                      }`}
                    >
                      <td className="px-4 py-2.5 font-mono font-bold text-[#16302B]">{cp.code}</td>
                      <td className="px-4 py-2.5 text-[#16302B]">{cp.name}</td>
                      <td className="px-4 py-2.5 font-mono">
                        {cp.elevation} mdpl{' '}
                        {cp.gainFromPrev > 0 && (
                          <span className="text-[11px] text-emerald-800">(+{cp.gainFromPrev}m)</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 font-mono">{cp.distanceKm.toFixed(2)} km</td>
                      <td className="px-4 py-2.5 font-mono">
                        {cp.durationMinutes > 0 ? `+${cp.durationMinutes} mnt` : '-'}
                      </td>
                      <td className="px-4 py-2.5 font-mono font-semibold">{cp.cumulativeTime}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            DIFFICULTY_STYLES[cp.difficulty]
                          }`}
                        >
                          {cp.difficulty}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Active Checkpoint Spotlight */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 relative rounded-3xl overflow-hidden bg-[#16302B] min-h-[300px] sm:min-h-[380px] shadow-md">
            <img
              src={activePoint.image}
              alt={`${activePoint.name} — ${activePoint.landscape}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E1F1C] via-[#0E1F1C]/25 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-full bg-[#D48C2A] text-[#0E1F1C] font-mono text-xs font-bold">
                  {activePoint.elevation} MDPL
                </span>
                {segmentGain > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-300/35 text-emerald-100 font-mono text-xs font-semibold">
                    +{segmentGain}m dari pos sebelumnya
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-medium">
                  {activePoint.landscape}
                </span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold">{activePoint.name}</h3>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-3xl border border-[#16302B]/10 p-6 sm:p-8 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                    DIFFICULTY_STYLES[activePoint.difficulty]
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                  Tingkat Trek: {activePoint.difficulty}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#1E2421]/70">
                  <MapPin className="w-3.5 h-3.5 text-[#B85D3B]" />
                  Jarak {activePoint.distanceKm.toFixed(2)} km dari Basecamp
                </span>
              </div>

              <p className="text-[#1E2421]/85 leading-relaxed mb-6">{activePoint.description}</p>

              {/* Quick Info Grid */}
              <div className="grid sm:grid-cols-2 gap-3 mb-6">
                <div className="rounded-2xl bg-[#F6F4EF] p-3.5 border border-[#16302B]/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#234F43] mb-1">
                    <Clock className="w-3.5 h-3.5" />
                    Waktu Tempuh Kumulatif
                  </div>
                  <p className="font-mono text-base font-semibold text-[#16302B]">
                    {activePoint.cumulativeTime}
                    {activePoint.durationMinutes > 0 && (
                      <span className="text-xs font-sans font-normal text-[#1E2421]/65 ml-1.5">
                        (+{activePoint.durationMinutes} mnt segmen ini)
                      </span>
                    )}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F6F4EF] p-3.5 border border-[#16302B]/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#234F43] mb-1">
                    <Droplets className="w-3.5 h-3.5" />
                    Sumber Air
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#16302B]">
                    {activePoint.waterSource}
                  </p>
                </div>
              </div>
            </div>

            {/* Beginner vs Experienced Tip Box */}
            <div className="rounded-2xl bg-[#16302B] text-[#F6F4EF] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Rekomendasi Petugas Basecamp
                </span>
                <div className="inline-flex rounded-lg bg-white/10 p-0.5">
                  <button
                    type="button"
                    onClick={() => setTipMode('pemula')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      tipMode === 'pemula'
                        ? 'bg-[#D48C2A] text-[#0E1F1C]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    Pemula
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipMode('berpengalaman')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      tipMode === 'berpengalaman'
                        ? 'bg-[#D48C2A] text-[#0E1F1C]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Award className="w-3 h-3" />
                    Berpengalaman
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#EAE5DA] leading-relaxed">
                {tipMode === 'pemula' ? activePoint.beginnerTip : activePoint.experiencedTip}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

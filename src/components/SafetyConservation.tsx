import { useState } from 'react';
import { CheckSquare, Square, Sparkles, Award, ShieldAlert, HeartHandshake } from 'lucide-react';
import { CONSERVATION_PILLARS, GEAR_CHECKLIST, type BasecampTelemetry } from '../data/buthakData';

interface SafetyConservationProps {
  telemetry: BasecampTelemetry;
  checkedGear: Record<string, boolean>;
  onToggleGear: (id: string) => void;
}

export function SafetyConservation({
  telemetry,
  checkedGear,
  onToggleGear,
}: SafetyConservationProps) {
  const [hikerProfile, setHikerProfile] = useState<'pemula' | 'berpengalaman'>('pemula');
  const [pledgeSigned, setPledgeSigned] = useState(false);

  const relevantGear = GEAR_CHECKLIST.filter((item) =>
    hikerProfile === 'pemula' ? item.mandatoryForBeginner : item.mandatoryForExpert || true,
  );

  const completedCount = relevantGear.filter((item) => checkedGear[item.id]).length;
  const progressPct = Math.round((completedCount / relevantGear.length) * 100);

  return (
    <section
      id="panduan-konservasi"
      className="py-16 sm:py-24 bg-[#16302B] text-[#F6F4EF] no-print"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Beginner vs Experienced Readiness & Interactive Checklist */}
          <div className="lg:col-span-7 bg-[#0E1F1C] rounded-3xl border border-white/10 p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                  Pemula Hingga Berpengalaman
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
                  Checklist Kesiapan &amp; Perlengkapan
                </h2>
              </div>

              <div className="inline-flex rounded-xl bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setHikerProfile('pemula')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    hikerProfile === 'pemula'
                      ? 'bg-[#D48C2A] text-[#0E1F1C]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Pendaki Pemula
                </button>
                <button
                  type="button"
                  onClick={() => setHikerProfile('berpengalaman')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    hikerProfile === 'berpengalaman'
                      ? 'bg-[#D48C2A] text-[#0E1F1C]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  Berpengalaman
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 mb-6 text-xs sm:text-sm text-[#EAE5DA]/90 leading-relaxed">
              {hikerProfile === 'pemula' ? (
                <p>
                  <strong className="text-amber-300">Panduan Pemula:</strong> Jalur Kucur memiliki
                  tanjakan konsisten (±9–11 jam ke puncak). Pastikan latihan kardio ringan, unduh
                  file GPX di Wi-Fi pendopo, siapkan surat keterangan sehat, serta gunakan tracking
                  pole selepas Pos 2 menuju Pohon Barusan.
                </p>
              ) : (
                <p>
                  <strong className="text-amber-300">Panduan Berpengalaman:</strong> Untuk tektok,
                  keberangkatan resmi pukul <strong className="font-mono">{telemetry.tektokWindow}</strong>{' '}
                  ({telemetry.tektokCutOff}). Tetap bawa perlengkapan darurat lengkap dan ikuti
                  penanda resmi di koridor hutan rapat.
                </p>
              )}
            </div>

            <div className="mb-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#EAE5DA]/80">Kelengkapan Perlengkapan Anda</span>
                <span className="font-mono font-bold text-amber-300">
                  {completedCount}/{relevantGear.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {relevantGear.map((item) => {
                const isChecked = !!checkedGear[item.id];
                const isMandatory =
                  hikerProfile === 'pemula'
                    ? item.mandatoryForBeginner
                    : item.mandatoryForExpert;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleGear(item.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-950/50 border-emerald-400/40'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-white/40 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium ${
                            isChecked ? 'line-through text-white/60' : 'text-white'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            isMandatory
                              ? 'bg-amber-400/20 text-amber-200'
                              : 'bg-white/10 text-white/70'
                          }`}
                        >
                          {isMandatory ? 'Wajib' : 'Disarankan'}
                        </span>
                      </div>
                      <p className="text-xs text-[#EAE5DA]/65 mt-1">{item.note}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
                Komitmen Kami
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white mt-2 mb-3">
                Tertib, Aman, dan Bertanggung Jawab
              </h2>
              <p className="text-sm sm:text-base text-[#EAE5DA]/80 leading-relaxed">
                Kami berkomitmen memberikan pelayanan terbaik bagi setiap pendaki, menjaga
                kelestarian alam Gunung Buthak, serta mendukung kegiatan pendakian yang tertib,
                aman, dan bertanggung jawab dari basecamp hingga kembali pulang.
              </p>
            </div>

            <div className="space-y-3.5">
              {CONSERVATION_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="rounded-2xl bg-white/5 border border-white/10 p-4 sm:p-5 flex gap-4"
                >
                  <span className="font-mono text-lg font-bold text-[#D48C2A] shrink-0">
                    {pillar.number}
                  </span>
                  <div>
                    <h3 className="font-sans font-semibold text-base text-white">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#EAE5DA]/75 mt-1 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-[#234F43] border border-white/15 p-5">
              <div className="flex items-start gap-3 mb-4">
                <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#EAE5DA] leading-relaxed">
                  <strong>Jam Pelayanan &amp; Start Resmi:</strong> Camping berangkat pukul{' '}
                  <span className="font-mono text-amber-200">{telemetry.campingWindow}</span> •
                  Tektok berangkat pukul{' '}
                  <span className="font-mono text-amber-200">{telemetry.tektokWindow}</span> (
                  {telemetry.tektokCutOff}).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPledgeSigned((prev) => !prev)}
                className={`w-full py-3 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  pledgeSigned
                    ? 'bg-emerald-400 text-[#0E1F1C]'
                    : 'bg-[#D48C2A] hover:bg-[#b87318] text-[#0E1F1C]'
                }`}
              >
                <HeartHandshake className="w-4 h-4" />
                {pledgeSigned
                  ? 'Komitmen Pendaki Bertanggung Jawab Tercatat'
                  : 'Saya Siap Mendaki Tertib & Menjaga Alam Buthak'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

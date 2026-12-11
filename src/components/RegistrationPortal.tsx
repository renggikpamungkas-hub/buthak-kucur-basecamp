import { useState, type FormEvent } from 'react';
import {
  ClipboardCheck,
  Search,
  UserPlus,
  Trash2,
  Printer,
  CheckCircle2,
  AlertCircle,
  Leaf,
  QrCode,
  Calendar,
} from 'lucide-react';
import {
  formatRupiah,
  type BasecampTelemetry,
  type LogisticsItem,
  type SimaksiRegistration,
} from '../data/buthakData';
import { Code39BarcodeSvg, QrCodeSvg } from './SimaksiPassBarcodes';

interface RegistrationPortalProps {
  telemetry: BasecampTelemetry;
  logisticsCatalog: LogisticsItem[];
  selectedLogistics: Record<string, number>;
  registrations: SimaksiRegistration[];
  onCreateRegistration: (reg: SimaksiRegistration) => void;
}

export function RegistrationPortal({
  telemetry,
  logisticsCatalog,
  selectedLogistics,
  registrations,
  onCreateRegistration,
}: RegistrationPortalProps) {
  const [activeTab, setActiveTab] = useState<'daftar' | 'cek'>('daftar');

  const [tripType, setTripType] = useState<SimaksiRegistration['tripType']>('Camping (2H1M)');
  const [experienceLevel, setExperienceLevel] =
    useState<SimaksiRegistration['experienceLevel']>('Pemula');
  const [hikeDate, setHikeDate] = useState('2026-12-19');
  const [returnDate, setReturnDate] = useState('2026-12-20');
  const [leaderName, setLeaderName] = useState('');
  const [leaderNik, setLeaderNik] = useState('');
  const [leaderPhone, setLeaderPhone] = useState('');
  const [originCity, setOriginCity] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [members, setMembers] = useState<{ name: string; age: string; domisili: string }[]>([
    { name: '', age: '', domisili: '' },
  ]);
  const [plasticBottles, setPlasticBottles] = useState(4);
  const [foodWrappers, setFoodWrappers] = useState(8);
  const [gasCanisters, setGasCanisters] = useState(1);
  const [agreedPledge, setAgreedPledge] = useState(false);
  const [formError, setFormError] = useState('');

  const [searchCode, setSearchCode] = useState('');
  const [selectedPass, setSelectedPass] = useState<SimaksiRegistration | null>(
    registrations[0] ?? null,
  );
  const [justSubmittedCode, setJustSubmittedCode] = useState<string | null>(null);

  const logisticsOrder = logisticsCatalog
    .filter((item) => (selectedLogistics[item.id] ?? 0) > 0)
    .map((item) => ({
      itemId: item.id,
      name: item.name,
      qty: selectedLogistics[item.id],
      subtotal: selectedLogistics[item.id] * item.price,
    }));

  const validExtraMembers = members.filter((m) => m.name.trim().length > 0);
  const totalHikers = 1 + validExtraMembers.length;
  const simaksiTotal = totalHikers * telemetry.simaksiFeePerPerson;
  const logisticsTotal = logisticsOrder.reduce((sum, item) => sum + item.subtotal, 0);
  const grandTotal = simaksiTotal + logisticsTotal;

  const handleAddMember = () => {
    setMembers((prev) => [...prev, { name: '', age: '', domisili: '' }]);
  };

  const handleRemoveMember = (index: number) => {
    setMembers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleMemberChange = (
    index: number,
    field: 'name' | 'age' | 'domisili',
    value: string,
  ) => {
    setMembers((prev) =>
      prev.map((member, idx) => (idx === index ? { ...member, [field]: value } : member)),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!telemetry.isOpen) {
      setFormError('Jalur pendakian sedang ditutup sementara oleh petugas basecamp.');
      return;
    }

    if (!leaderName.trim() || !leaderNik.trim() || !leaderPhone.trim() || !originCity.trim()) {
      setFormError('Mohon lengkapi nama ketua, NIK/identitas, nomor WhatsApp, dan kota asal.');
      return;
    }
    if (!emergencyContactName.trim() || !emergencyContactPhone.trim()) {
      setFormError('Kontak darurat keluarga wajib diisi demi keselamatan pendakian.');
      return;
    }
    if (!agreedPledge) {
      setFormError(
        'Anda harus menyetujui komitmen pendakian tertib, aman, dan wajib bawa turun sampah.',
      );
      return;
    }

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `BTK-KCR-2612-${randomDigits}`;
    const newRegistration: SimaksiRegistration = {
      bookingCode,
      createdAt: new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      leaderName: leaderName.trim(),
      leaderNik: leaderNik.trim(),
      leaderPhone: leaderPhone.trim(),
      originCity: originCity.trim(),
      emergencyContactName: emergencyContactName.trim(),
      emergencyContactPhone: emergencyContactPhone.trim(),
      tripType,
      experienceLevel,
      hikeDate,
      returnDate: tripType === 'Tektok (1 Hari)' ? hikeDate : returnDate,
      members: [
        { name: leaderName.trim(), age: '-', domisili: originCity.trim() },
        ...validExtraMembers.map((m) => ({
          name: m.name.trim(),
          age: m.age.trim() || '-',
          domisili: m.domisili.trim() || originCity.trim(),
        })),
      ],
      trashDeclaration: {
        plasticBottles,
        foodWrappers,
        gasCanisters,
      },
      logisticsOrder,
      totalFee: grandTotal,
      status: 'Terverifikasi Online',
    };

    onCreateRegistration(newRegistration);
    setSelectedPass(newRegistration);
    setSearchCode(bookingCode);
    setJustSubmittedCode(bookingCode);
    setActiveTab('cek');
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const query = searchCode.trim().toLowerCase();
    if (!query) return;
    const found = registrations.find(
      (reg) =>
        reg.bookingCode.toLowerCase() === query ||
        reg.leaderName.toLowerCase().includes(query),
    );
    setSelectedPass(found ?? null);
    setJustSubmittedCode(null);
  };

  return (
    <section id="registrasi-simaksi" className="py-16 sm:py-24 bg-[#F6F4EF] print:py-0 print:bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 print:px-0">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 no-print">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B85D3B]">
              Layanan Registrasi Resmi
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#16302B] mt-2">
              Registrasi Pendakian &amp; E-SIMAKSI Jalur Kucur
            </h2>
            <p className="text-sm sm:text-base text-[#1E2421]/75 mt-2">
              Daftarkan rombongan Anda sebelum tiba di basecamp. Jam start resmi: Camping{' '}
              <strong className="font-mono text-[#16302B]">{telemetry.campingWindow}</strong> •
              Tektok <strong className="font-mono text-[#16302B]">{telemetry.tektokWindow}</strong>
              .
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="inline-flex rounded-2xl bg-[#EAE5DA] p-1.5 border border-[#16302B]/10 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('daftar')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'daftar'
                  ? 'bg-[#16302B] text-[#F6F4EF] shadow-xs'
                  : 'text-[#16302B]/75 hover:text-[#16302B]'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              Daftar Pendakian Baru
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cek')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'cek'
                  ? 'bg-[#16302B] text-[#F6F4EF] shadow-xs'
                  : 'text-[#16302B]/75 hover:text-[#16302B]'
              }`}
            >
              <Search className="w-4 h-4" />
              Cek &amp; Cetak E-SIMAKSI
            </button>
          </div>
        </div>

        {activeTab === 'daftar' ? (
          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8 items-start no-print">
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 sm:p-8 shadow-xs">
                <h3 className="font-serif text-xl font-semibold text-[#16302B] mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#234F43]" />
                  1. Jadwal &amp; Profil Rombongan
                </h3>

                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                      Jenis Perjalanan
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Camping (2H1M)', 'Tektok (1 Hari)'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setTripType(type)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            tripType === type
                              ? 'bg-[#16302B] text-white border-[#16302B]'
                              : 'bg-[#F6F4EF] text-[#1E2421] border-[#16302B]/15 hover:bg-[#EAE5DA]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                      Pengalaman Rombongan
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Pemula', 'Campuran', 'Berpengalaman'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setExperienceLevel(level)}
                          className={`px-2 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            experienceLevel === level
                              ? 'bg-[#234F43] text-white border-[#234F43]'
                              : 'bg-[#F6F4EF] text-[#1E2421] border-[#16302B]/15 hover:bg-[#EAE5DA]'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="hike-date"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Tanggal Naik
                    </label>
                    <input
                      id="hike-date"
                      type="date"
                      value={hikeDate}
                      onChange={(e) => setHikeDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="return-date"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Estimasi Tanggal Turun
                    </label>
                    <input
                      id="return-date"
                      type="date"
                      value={tripType === 'Tektok (1 Hari)' ? hikeDate : returnDate}
                      disabled={tripType === 'Tektok (1 Hari)'}
                      onChange={(e) => setReturnDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 sm:p-8 shadow-xs">
                <h3 className="font-serif text-xl font-semibold text-[#16302B] mb-4">
                  2. Identitas Ketua &amp; Kontak Darurat
                </h3>
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label
                      htmlFor="leader-name"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Nama Lengkap Ketua Rombongan *
                    </label>
                    <input
                      id="leader-name"
                      type="text"
                      placeholder="Contoh: Bagas Adi Nugroho"
                      value={leaderName}
                      onChange={(e) => setLeaderName(e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="leader-nik"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      NIK / Nomor Identitas *
                    </label>
                    <input
                      id="leader-nik"
                      type="text"
                      placeholder="16 digit NIK sesuai KTP"
                      value={leaderNik}
                      onChange={(e) => setLeaderNik(e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="leader-phone"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      id="leader-phone"
                      type="tel"
                      placeholder="08xx-xxxx-xxxx"
                      value={leaderPhone}
                      onChange={(e) => setLeaderPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="origin-city"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Kota / Domisili Asal *
                    </label>
                    <input
                      id="origin-city"
                      type="text"
                      placeholder="Contoh: Malang / Surabaya"
                      value={originCity}
                      onChange={(e) => setOriginCity(e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="emergency-name"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Nama Kontak Darurat Keluarga *
                    </label>
                    <input
                      id="emergency-name"
                      type="text"
                      placeholder="Nama orang tua / wali"
                      value={emergencyContactName}
                      onChange={(e) => setEmergencyContactName(e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="emergency-phone"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Nomor Telepon Darurat *
                    </label>
                    <input
                      id="emergency-phone"
                      type="tel"
                      placeholder="Nomor yang bisa dihubungi 24 jam"
                      value={emergencyContactPhone}
                      onChange={(e) => setEmergencyContactPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                    />
                  </div>
                </div>

                <div className="pt-5 border-t border-[#16302B]/10">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <h4 className="font-semibold text-sm text-[#16302B]">
                        Daftar Anggota Tambahan (Opsional jika Solo)
                      </h4>
                      <p className="text-xs text-[#1E2421]/65">
                        Tambahkan seluruh peserta selain ketua rombongan.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddMember}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAE5DA] hover:bg-[#ded7c8] text-[#16302B] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Tambah Anggota
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {members.map((member, index) => (
                      <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder={`Nama Anggota ${index + 1}`}
                          value={member.name}
                          onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                          className="col-span-1 sm:col-span-6 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                        />
                        <input
                          type="text"
                          placeholder="Usia"
                          value={member.age}
                          onChange={(e) => handleMemberChange(index, 'age', e.target.value)}
                          className="col-span-1 sm:col-span-2 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                        />
                        <input
                          type="text"
                          placeholder="Domisili"
                          value={member.domisili}
                          onChange={(e) => handleMemberChange(index, 'domisili', e.target.value)}
                          className="col-span-1 sm:col-span-3 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(index)}
                          aria-label={`Hapus anggota ${index + 1}`}
                          className="col-span-1 sm:col-span-1 min-h-[44px] p-2 rounded-lg text-rose-700 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 sm:p-8 shadow-xs">
                <h3 className="font-serif text-xl font-semibold text-[#16302B] mb-2 flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-emerald-700" />
                  3. Deklarasi Potensi Sampah (Wajib Bawa Turun)
                </h3>
                <p className="text-xs sm:text-sm text-[#1E2421]/75 mb-5">
                  Jumlah kemasan berikut akan diaudit oleh petugas di posko basecamp saat naik dan
                  saat turun kembali.
                </p>

                <div className="grid sm:grid-cols-3 gap-4 mb-5">
                  <div className="rounded-2xl bg-[#F6F4EF] p-4 border border-[#16302B]/10">
                    <label
                      htmlFor="trash-bottles"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Botol Plastik / Minuman
                    </label>
                    <input
                      id="trash-bottles"
                      type="number"
                      min={0}
                      value={plasticBottles}
                      onChange={(e) => setPlasticBottles(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-2 font-mono text-sm font-semibold"
                    />
                  </div>
                  <div className="rounded-2xl bg-[#F6F4EF] p-4 border border-[#16302B]/10">
                    <label
                      htmlFor="trash-wrappers"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Bungkus Makanan / Sachet
                    </label>
                    <input
                      id="trash-wrappers"
                      type="number"
                      min={0}
                      value={foodWrappers}
                      onChange={(e) => setFoodWrappers(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-2 font-mono text-sm font-semibold"
                    />
                  </div>
                  <div className="rounded-2xl bg-[#F6F4EF] p-4 border border-[#16302B]/10">
                    <label
                      htmlFor="trash-gas"
                      className="block text-xs font-semibold text-[#16302B] mb-1.5"
                    >
                      Kaleng Gas Portable
                    </label>
                    <input
                      id="trash-gas"
                      type="number"
                      min={0}
                      value={gasCanisters}
                      onChange={(e) => setGasCanisters(Math.max(0, Number(e.target.value)))}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-2 font-mono text-sm font-semibold"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-900/15 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedPledge}
                    onChange={(e) => setAgreedPledge(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[#16302B] text-[#16302B] focus:ring-[#234F43]"
                  />
                  <span className="text-xs sm:text-sm text-[#16302B] leading-relaxed">
                    Saya dan seluruh anggota rombongan siap menunjukkan KTP/SIM &amp; surat sehat di
                    basecamp, mengunduh peta GPX offline, mematuhi jam start resmi, dan membawa
                    turun seluruh sampah.
                  </span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-[#16302B] text-[#F6F4EF] rounded-3xl p-6 sm:p-7 sticky top-28 shadow-md">
                <h3 className="font-serif text-2xl font-semibold mb-1">Ringkasan Registrasi</h3>
                <p className="text-xs text-[#EAE5DA]/75 mb-5">
                  Kode E-SIMAKSI diterbitkan instan dan langsung muncul di Portal Admin.
                </p>

                <div className="space-y-3 text-sm pb-4 border-b border-white/15">
                  <div className="flex justify-between">
                    <span className="text-[#EAE5DA]/80">Jumlah Pendaki</span>
                    <span className="font-mono font-semibold">{totalHikers} Orang</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#EAE5DA]/80">
                      Retribusi SIMAKSI ({formatRupiah(telemetry.simaksiFeePerPerson)})
                    </span>
                    <span className="font-mono font-semibold">{formatRupiah(simaksiTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#EAE5DA]/80">Logistik &amp; Parkir Dipilih</span>
                    <span className="font-mono font-semibold">{formatRupiah(logisticsTotal)}</span>
                  </div>
                </div>

                {logisticsOrder.length > 0 && (
                  <div className="py-3 border-b border-white/15 space-y-1.5">
                    <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                      Item Logistik Terlampir
                    </p>
                    {logisticsOrder.map((item) => (
                      <div key={item.itemId} className="flex justify-between text-xs text-[#EAE5DA]/85">
                        <span>
                          {item.qty}× {item.name}
                        </span>
                        <span className="font-mono">{formatRupiah(item.subtotal)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 pb-5 flex items-center justify-between">
                  <span className="text-sm font-medium text-[#EAE5DA]">Total Estimasi di Posko</span>
                  <span className="font-mono text-2xl font-bold text-amber-300">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>

                {formError && (
                  <div className="mb-4 p-3 rounded-xl bg-rose-500/20 border border-rose-300/40 text-xs text-rose-100 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-[#D48C2A] hover:bg-[#b87318] text-[#0E1F1C] font-bold text-sm transition-colors shadow-md cursor-pointer"
                >
                  Terbitkan E-SIMAKSI Sekarang
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 shadow-xs no-print">
              <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#1E2421]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchCode}
                    onChange={(e) => setSearchCode(e.target.value)}
                    placeholder="Masukkan Kode Booking (mis. BTK-KCR-2612-0104) atau Nama Ketua..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#234F43]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Cari E-SIMAKSI
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#1E2421]/70">
                <span>Contoh terdaftar:</span>
                {registrations.slice(0, 4).map((reg) => (
                  <button
                    key={reg.bookingCode}
                    type="button"
                    onClick={() => {
                      setSearchCode(reg.bookingCode);
                      setSelectedPass(reg);
                      setJustSubmittedCode(null);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#EAE5DA] hover:bg-[#dcd4c3] text-[#16302B] font-mono font-medium transition-colors cursor-pointer"
                  >
                    {reg.bookingCode} ({reg.leaderName.split(' ')[0]})
                  </button>
                ))}
              </div>
            </div>

            {justSubmittedCode && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-emerald-900 no-print">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <p className="text-sm font-medium">
                  Registrasi berhasil! Kode E-SIMAKSI Anda adalah{' '}
                  <strong className="font-mono">{justSubmittedCode}</strong>. Tunjukkan kartu di
                  bawah ini kepada petugas saat tiba di Basecamp Kucur.
                </p>
              </div>
            )}

            {selectedPass ? (
              <div className="bg-white rounded-3xl border-2 border-[#16302B] overflow-hidden shadow-md print-simaksi-card">
                <div className="bg-[#16302B] text-[#F6F4EF] px-6 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 print:border-b-2 print:border-[#16302B]">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-amber-300 font-semibold">
                      Surat Izin Masuk Kawasan &amp; Registrasi Resmi
                    </p>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">
                      E-SIMAKSI Gunung Buthak via Kucur
                    </h3>
                    <p className="text-xs text-[#EAE5DA]/80 mt-1">
                      Diterbitkan: {selectedPass.createdAt} • Status:{' '}
                      <span className="text-emerald-300 font-semibold">{selectedPass.status}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] uppercase tracking-wider text-[#EAE5DA]/70 block">
                        Kode Registrasi / Booking
                      </span>
                      <span className="font-mono text-lg sm:text-xl font-bold text-amber-300">
                        {selectedPass.bookingCode}
                      </span>
                    </div>
                    <QrCodeSvg
                      payload={`BUTAK-KUCUR|${selectedPass.bookingCode}|${selectedPass.leaderName}|${selectedPass.hikeDate}|${selectedPass.members.length}PAX`}
                      size={92}
                    />
                  </div>
                </div>

                <div className="p-6 sm:p-8 grid md:grid-cols-12 gap-6">
                  <div className="md:col-span-7 space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4 text-sm">
                      <div className="p-3.5 rounded-2xl bg-[#F6F4EF]">
                        <span className="text-xs text-[#1E2421]/60 block">Ketua Rombongan</span>
                        <strong className="text-[#16302B] block mt-0.5">
                          {selectedPass.leaderName}
                        </strong>
                        <span className="font-mono text-xs text-[#1E2421]/75">
                          {selectedPass.leaderPhone} • {selectedPass.originCity}
                        </span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F6F4EF]">
                        <span className="text-xs text-[#1E2421]/60 block">Jadwal &amp; Kategori</span>
                        <strong className="text-[#16302B] block mt-0.5">
                          {selectedPass.hikeDate} → {selectedPass.returnDate}
                        </strong>
                        <span className="text-xs text-[#234F43] font-medium">
                          {selectedPass.tripType} • Tingkat {selectedPass.experienceLevel}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#16302B] mb-2">
                        Daftar Rombongan ({selectedPass.members.length} Pendaki)
                      </h4>
                      <div className="rounded-2xl border border-[#16302B]/10 overflow-hidden">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-[#EAE5DA]/60 text-[#16302B]">
                            <tr>
                              <th className="px-4 py-2.5 font-semibold">No</th>
                              <th className="px-4 py-2.5 font-semibold">Nama Pendaki</th>
                              <th className="px-4 py-2.5 font-semibold">Domisili</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#16302B]/10">
                            {selectedPass.members.map((m, idx) => (
                              <tr key={idx}>
                                <td className="px-4 py-2 font-mono">{idx + 1}</td>
                                <td className="px-4 py-2 font-medium text-[#16302B]">{m.name}</td>
                                <td className="px-4 py-2 text-[#1E2421]/75">{m.domisili}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-4">
                    <div className="p-4 rounded-2xl bg-[#F6F4EF] border border-[#16302B]/10">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#234F43] mb-2 flex items-center gap-1.5">
                        <Leaf className="w-3.5 h-3.5" />
                        Audit Sampah Naik–Turun
                      </h4>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-white rounded-xl p-2.5 border border-[#16302B]/10">
                          <span className="font-mono text-lg font-bold text-[#16302B] block">
                            {selectedPass.trashDeclaration.plasticBottles}
                          </span>
                          <span className="text-[11px] text-[#1E2421]/70">Botol</span>
                        </div>
                        <div className="bg-white rounded-xl p-2.5 border border-[#16302B]/10">
                          <span className="font-mono text-lg font-bold text-[#16302B] block">
                            {selectedPass.trashDeclaration.foodWrappers}
                          </span>
                          <span className="text-[11px] text-[#1E2421]/70">Bungkus</span>
                        </div>
                        <div className="bg-white rounded-xl p-2.5 border border-[#16302B]/10">
                          <span className="font-mono text-lg font-bold text-[#16302B] block">
                            {selectedPass.trashDeclaration.gasCanisters}
                          </span>
                          <span className="text-[11px] text-[#1E2421]/70">Kaleng Gas</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#EAE5DA]/60 border border-[#16302B]/10">
                      <div className="flex justify-between text-xs text-[#1E2421]/75 mb-1">
                        <span>Kontak Darurat</span>
                        <span className="font-medium text-[#16302B]">
                          {selectedPass.emergencyContactName} ({selectedPass.emergencyContactPhone})
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2 mt-2 border-t border-[#16302B]/10">
                        <span className="text-sm font-semibold text-[#16302B]">
                          Total Retribusi &amp; Logistik
                        </span>
                        <span className="font-mono text-lg font-bold text-[#B85D3B]">
                          {formatRupiah(selectedPass.totalFee)}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F6F4EF] border border-[#16302B]/15 flex flex-col items-center text-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#16302B]">
                        Barcode &amp; Kode Verifikasi Posko Kucur
                      </span>
                      <Code39BarcodeSvg code={selectedPass.bookingCode} />
                      <span className="text-[11px] text-[#1E2421]/70">
                        Scan QR atau Barcode di atas saat check-in naik &amp; lapor turun
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-white text-sm font-semibold transition-colors no-print cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      Cetak / Simpan E-SIMAKSI
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-[#16302B]/10 p-10 text-center">
                <QrCode className="w-10 h-10 text-[#16302B]/35 mx-auto mb-3" />
                <p className="font-serif text-xl text-[#16302B]">Kode Booking Tidak Ditemukan</p>
                <p className="text-sm text-[#1E2421]/70 mt-1">
                  Periksa kembali kode E-SIMAKSI atau coba pilih salah satu contoh di atas.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

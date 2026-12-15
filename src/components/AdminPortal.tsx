import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  LogOut,
  Users,
  Mountain,
  Package,
  Home,
  Sliders,
  Plus,
  Trash2,
  RotateCcw,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Search,
  Database,
  Save,
  Activity,
} from 'lucide-react';
import {
  INITIAL_BASECAMP_TELEMETRY,
  INITIAL_LOGISTICS_CATALOG,
  INITIAL_PENDOPO_INFO,
  INITIAL_TRAIL_CHECKPOINTS,
  formatRupiah,
  type BasecampTelemetry,
  type LogisticsItem,
  type PendopoInfo,
  type SimaksiRegistration,
  type TrailCheckpoint,
} from '../data/buthakData';
import { STORAGE_KEYS } from '../data/storage';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  deleteLogisticsItemFromSupabase,
  replaceAllLogisticsInSupabase,
  saveCheckpointsToSupabase,
  savePendopoToSupabase,
  saveTelemetryToSupabase,
  updateRegistrationStatusInSupabase,
  uploadBasecampPhotoToSupabase,
  upsertLogisticsItemToSupabase,
} from '../lib/supabaseService';
import { PemantauTab } from './PemantauanTab';

interface AdminPortalProps {
  telemetry: BasecampTelemetry;
  checkpoints: TrailCheckpoint[];
  logistics: LogisticsItem[];
  pendopo: PendopoInfo;
  registrations: SimaksiRegistration[];
  onUpdateTelemetry: (next: BasecampTelemetry) => void;
  onUpdateCheckpoints: (next: TrailCheckpoint[]) => void;
  onUpdateLogistics: (next: LogisticsItem[]) => void;
  onUpdatePendopo: (next: PendopoInfo) => void;
  onUpdateRegistrations: (next: SimaksiRegistration[]) => void;
  onBackToPublic: () => void;
}

type AdminTab = 'simaksi' | 'operasional' | 'elevasi' | 'logistik' | 'pendopo' | 'pemantauan';

const STATUS_BADGE: Record<SimaksiRegistration['status'], string> = {
  'Terverifikasi Online': 'bg-sky-100 text-sky-900 border-sky-200',
  'Menunggu Check-in Basecamp': 'bg-amber-100 text-amber-900 border-amber-200',
  'Sedang Mendaki': 'bg-emerald-100 text-emerald-900 border-emerald-200',
  'Selesai & Lulus Audit Sampah': 'bg-teal-100 text-teal-900 border-teal-200',
  Dibatalkan: 'bg-rose-100 text-rose-900 border-rose-200',
};

function compressImageFile(file: File, maxWidth = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function AdminPortal({
  telemetry,
  checkpoints,
  logistics,
  pendopo,
  registrations,
  onUpdateTelemetry,
  onUpdateCheckpoints,
  onUpdateLogistics,
  onUpdatePendopo,
  onUpdateRegistrations,
  onBackToPublic,
}: AdminPortalProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    try {
      return localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
    } catch {
      return false;
    }
  });
  const [authChecking, setAuthChecking] = useState<boolean>(isSupabaseConfigured);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [username, setUsername] = useState(isSupabaseConfigured ? '' : 'admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('simaksi');
  const [regSearch, setRegSearch] = useState('');
  const [saveToast, setSaveToast] = useState('');
  const [syncError, setSyncError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] =
    useState<LogisticsItem['category']>('Logistik Dasar');
  const [newItemPrice, setNewItemPrice] = useState(15000);
  const [newItemUnit, setNewItemUnit] = useState('pcs');
  const [newItemStockNote, setNewItemStockNote] = useState('Tersedia di posko basecamp');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newAmenity, setNewAmenity] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const user = data.session?.user ?? null;
      setIsAuthenticated(Boolean(user));
      setAdminEmail(user?.email ?? '');
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setIsAuthenticated(Boolean(user));
      setAdminEmail(user?.email ?? '');
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const notify = (msg: string) => {
    setSaveToast(msg);
    setSyncError('');
    window.setTimeout(() => setSaveToast(''), 3000);
  };

  const runCloudSave = async (fn: () => Promise<void>, successMessage: string) => {
    setSyncError('');
    if (!isSupabaseConfigured) {
      notify(successMessage);
      return;
    }
    setIsSaving(true);
    try {
      await fn();
      notify(`${successMessage} (Tersimpan ke Supabase)`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan ke Supabase.';
      setSyncError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (isSupabaseConfigured && supabase) {
      if (!username.trim() || !password) {
        setAuthError('Masukkan email dan password petugas yang terdaftar di Supabase Auth.');
        return;
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: username.trim(),
        password,
      });
      if (error || !data.user) {
        setAuthError(error?.message || 'Login Supabase gagal. Periksa email dan password.');
        return;
      }
      setIsAuthenticated(true);
      setAdminEmail(data.user.email ?? username.trim());
      return;
    }

    const validUser =
      username.trim().toLowerCase() === 'admin' || username.trim().toLowerCase() === 'ranger';
    const validPass = password === 'kucur2868';
    if (!validUser || !validPass) {
      setAuthError('ID Petugas atau PIN tidak sesuai. Gunakan akun demo: admin / kucur2868');
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
    } catch {
      // ignore
    }
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      try {
        localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      } catch {
        // ignore
      }
    }
    setIsAuthenticated(false);
    setPassword('');
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0E1F1C] text-[#F6F4EF] flex items-center justify-center">
        <p className="text-sm font-mono text-amber-200">Memeriksa sesi Supabase Admin...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0E1F1C] text-[#F6F4EF] flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-[#16302B] rounded-3xl border border-white/15 p-7 sm:p-8 shadow-2xl">
          <button
            type="button"
            onClick={onBackToPublic}
            className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Portal Pendaki
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-[#D48C2A] text-[#0E1F1C] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold text-white">
                Portal Admin Basecamp
              </h1>
              <p className="text-xs text-[#EAE5DA]/75">
                {isSupabaseConfigured
                  ? 'Login Petugas via Supabase Auth'
                  : 'Mode Lokal • Pengelola & Ranger Posko'}
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
            <div>
              <label htmlFor="admin-user" className="block text-xs font-semibold text-[#EAE5DA] mb-1.5">
                {isSupabaseConfigured ? 'Email Petugas Supabase' : 'ID Petugas'}
              </label>
              <input
                id="admin-user"
                type={isSupabaseConfigured ? 'email' : 'text'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={isSupabaseConfigured ? 'admin@buthakkucur.id' : 'admin atau ranger'}
                className="w-full rounded-xl border border-white/20 bg-[#0E1F1C] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#D48C2A]"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#EAE5DA] mb-1.5">
                {isSupabaseConfigured ? 'Password' : 'PIN / Kata Sandi Posko'}
              </label>
              <input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi petugas"
                className="w-full rounded-xl border border-white/20 bg-[#0E1F1C] px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#D48C2A]"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-300/35 text-xs text-rose-100 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#D48C2A] hover:bg-[#b87318] text-[#0E1F1C] font-bold text-sm transition-colors cursor-pointer"
            >
              Masuk Dashboard Admin
            </button>
          </form>

          {isSupabaseConfigured ? (
            <div className="mt-5 p-3.5 rounded-2xl bg-[#0E1F1C]/80 border border-emerald-400/25 text-xs text-[#EAE5DA]/85">
              <strong className="text-emerald-300 block mb-1">Supabase Auth Terhubung</strong>
              Gunakan akun user yang sudah Anda buat di Supabase Dashboard → Authentication → Users.
            </div>
          ) : (
            <div className="mt-5 p-3.5 rounded-2xl bg-[#0E1F1C]/80 border border-white/10 text-xs text-[#EAE5DA]/80">
              <strong className="text-amber-300 block mb-1">Akses Demo Mode Lokal:</strong>
              ID Petugas: <code className="font-mono text-white">admin</code> • PIN:{' '}
              <code className="font-mono text-white">kucur2868</code>
              <span className="block mt-1.5 text-[11px] text-[#EAE5DA]/65">
                Isi <code className="font-mono">.env.local</code> &amp; jalankan{' '}
                <code className="font-mono">supabase/schema.sql</code> untuk mengaktifkan Supabase
                Auth &amp; Cloud Database.
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  const activeHikersCount = registrations
    .filter((r) => r.status === 'Sedang Mendaki')
    .reduce((sum, r) => sum + r.members.length, 0);
  const waitingCount = registrations.filter(
    (r) => r.status === 'Terverifikasi Online' || r.status === 'Menunggu Check-in Basecamp',
  ).length;
  const completedCount = registrations.filter(
    (r) => r.status === 'Selesai & Lulus Audit Sampah',
  ).length;

  const filteredRegistrations = registrations.filter((reg) => {
    const q = regSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      reg.bookingCode.toLowerCase().includes(q) ||
      reg.leaderName.toLowerCase().includes(q) ||
      reg.originCity.toLowerCase().includes(q)
    );
  });

  const handleStatusChange = (bookingCode: string, status: SimaksiRegistration['status']) => {
    onUpdateRegistrations(
      registrations.map((reg) => (reg.bookingCode === bookingCode ? { ...reg, status } : reg)),
    );
    void runCloudSave(
      () => updateRegistrationStatusInSupabase(bookingCode, status),
      `Status ${bookingCode} diperbarui ke "${status}"`,
    );
  };

  const handleCheckpointField = (
    id: string,
    field: keyof TrailCheckpoint,
    value: string | number,
  ) => {
    onUpdateCheckpoints(
      checkpoints.map((cp) => (cp.id === id ? { ...cp, [field]: value } : cp)),
    );
  };

  const handleLogisticsField = (
    id: string,
    field: keyof LogisticsItem,
    value: string | number,
  ) => {
    const updated = logistics.map((item) =>
      item.id === id ? { ...item, [field]: value } : item,
    );
    onUpdateLogistics(updated);
    const target = updated.find((item) => item.id === id);
    if (target && isSupabaseConfigured) {
      void upsertLogisticsItemToSupabase(target).catch((err) =>
        setSyncError(err instanceof Error ? err.message : 'Gagal update item logistik.'),
      );
    }
  };

  const handleAddLogisticsItem = (e: FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;
    const newItem: LogisticsItem = {
      id: `custom-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
      price: Math.max(0, Number(newItemPrice)),
      unit: newItemUnit.trim() || 'pcs',
      stockStatus: 'Tersedia',
      stockNote: newItemStockNote.trim() || 'Tersedia di posko',
      description: newItemDesc.trim() || 'Perlengkapan/logistik resmi Basecamp Kucur.',
    };
    onUpdateLogistics([newItem, ...logistics]);
    setNewItemName('');
    setNewItemDesc('');
    void runCloudSave(
      () => upsertLogisticsItemToSupabase(newItem),
      `Item "${newItem.name}" ditambahkan ke katalog publik`,
    );
  };

  const handlePhotoUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    targetField: 'customPhotoUrl' | 'parkingPhotoUrl' | 'warungPhotoUrl',
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      let finalUrl = '';
      if (isSupabaseConfigured) {
        const slot =
          targetField === 'customPhotoUrl'
            ? 'pendopo'
            : targetField === 'parkingPhotoUrl'
              ? 'parking'
              : 'warung';
        finalUrl = await uploadBasecampPhotoToSupabase(file, slot);
      } else {
        finalUrl = await compressImageFile(file);
      }
      const nextPendopo = { ...pendopo, [targetField]: finalUrl };
      onUpdatePendopo(nextPendopo);
      await runCloudSave(
        () => savePendopoToSupabase(nextPendopo),
        'Foto asli basecamp berhasil diperbarui',
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1E2421]">
      {/* Admin Header */}
      <header className="bg-[#0E1F1C] text-[#F6F4EF] border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#D48C2A] text-[#0E1F1C] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif font-semibold text-base sm:text-lg text-white block leading-tight">
                Admin Basecamp Kucur
              </span>
              <span className="text-[11px] font-mono block text-amber-300">
                {isSupabaseConfigured
                  ? `Supabase Cloud Aktif • ${adminEmail || 'Petugas'}`
                  : 'Mode Lokal (Isi .env.local untuk Supabase)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono ${
                isSupabaseConfigured
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
              }`}
            >
              <Database className="w-3 h-3" />
              {isSupabaseConfigured ? 'Cloud Sync' : 'LocalStorage'}
            </span>
            <button
              type="button"
              onClick={onBackToPublic}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Lihat Web Pendaki
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-xs font-semibold text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {saveToast && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center gap-2.5 text-sm font-medium text-emerald-900 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{saveToast}</span>
          </div>
        )}

        {syncError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-center gap-2.5 text-sm font-medium text-rose-900 shadow-xs">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
            <span>{syncError}</span>
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-xs text-[#1E2421]/65">Status Jalur Kucur</span>
            <p
              className={`font-semibold text-sm mt-1 ${
                telemetry.isOpen ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {telemetry.status}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-xs text-[#1E2421]/65">Sedang di Jalur</span>
            <p className="font-mono text-2xl font-bold text-[#16302B] mt-0.5">
              {activeHikersCount} Pendaki
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-xs text-[#1E2421]/65">Menunggu Check-in</span>
            <p className="font-mono text-2xl font-bold text-[#B85D3B] mt-0.5">
              {waitingCount} Rombongan
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4">
            <span className="text-xs text-[#1E2421]/65">Selesai &amp; Lulus Audit</span>
            <p className="font-mono text-2xl font-bold text-[#234F43] mt-0.5">
              {completedCount} Rombongan
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-[#EAE5DA] p-1.5 rounded-2xl border border-[#16302B]/10">
          {(
            [
              { id: 'simaksi', label: 'SIMAKSI & Audit Sampah', icon: Users },
              { id: 'operasional', label: 'Status Jalur & Kuota', icon: Sliders },
              { id: 'elevasi', label: 'Profil Elevasi & Pos', icon: Mountain },
              { id: 'logistik', label: 'List Logistik & Harga', icon: Package },
              { id: 'pendopo', label: 'Pendopo & Foto Asli', icon: Home },
              { id: 'pemantauan', label: 'Pemantauan Real-time', icon: Activity },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#16302B] text-[#F6F4EF] shadow-xs'
                    : 'text-[#16302B]/80 hover:bg-white/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: SIMAKSI & AUDIT SAMPAH */}
        {activeTab === 'simaksi' && (
          <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#16302B]">
                  Daftar Pendaftar SIMAKSI &amp; Verifikasi Lapangan
                </h2>
                <p className="text-xs text-[#1E2421]/70 mt-0.5">
                  Perbarui status pendaki saat check-in berangkat, check-out turun, dan audit sampah.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#1E2421]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={regSearch}
                  onChange={(e) => setRegSearch(e.target.value)}
                  placeholder="Cari kode / ketua / kota..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredRegistrations.map((reg) => (
                <div
                  key={reg.bookingCode}
                  className="rounded-2xl border border-[#16302B]/15 p-4 bg-[#F6F4EF]/45 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#16302B]">
                        {reg.bookingCode}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          STATUS_BADGE[reg.status]
                        }`}
                      >
                        {reg.status}
                      </span>
                      <span className="text-xs text-[#1E2421]/70">
                        {reg.tripType} • {reg.hikeDate}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#16302B]">
                      {reg.leaderName} ({reg.members.length} pendaki) —{' '}
                      <span className="font-normal text-[#1E2421]/75">
                        {reg.originCity} • WA: {reg.leaderPhone}
                      </span>
                    </p>
                    <p className="text-xs text-[#234F43]">
                      Deklarasi Sampah: {reg.trashDeclaration.plasticBottles} botol,{' '}
                      {reg.trashDeclaration.foodWrappers} bungkus,{' '}
                      {reg.trashDeclaration.gasCanisters} kaleng gas • Total:{' '}
                      <strong className="font-mono">{formatRupiah(reg.totalFee)}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="text-xs font-semibold text-[#16302B]">
                      Status:
                      <select
                        value={reg.status}
                        onChange={(e) =>
                          handleStatusChange(
                            reg.bookingCode,
                            e.target.value as SimaksiRegistration['status'],
                          )
                        }
                        className="ml-2 rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#16302B]"
                      >
                        <option value="Terverifikasi Online">Terverifikasi Online</option>
                        <option value="Menunggu Check-in Basecamp">Menunggu Check-in Basecamp</option>
                        <option value="Sedang Mendaki">Sedang Mendaki</option>
                        <option value="Selesai & Lulus Audit Sampah">
                          Selesai &amp; Lulus Audit Sampah
                        </option>
                        <option value="Dibatalkan">Dibatalkan</option>
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: STATUS JALUR & KUOTA */}
        {activeTab === 'operasional' && (
          <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#16302B]">
                  Status Jalur, Kuota &amp; Telemetri Cuaca
                </h2>
                <p className="text-xs text-[#1E2421]/70">
                  Klik Simpan Operasional untuk menyinkronkan ke Supabase Database.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateTelemetry(INITIAL_BASECAMP_TELEMETRY);
                    void runCloudSave(
                      () => saveTelemetryToSupabase(INITIAL_BASECAMP_TELEMETRY),
                      'Pengaturan operasional dikembalikan ke default',
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EAE5DA] text-xs font-semibold text-[#16302B] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Default
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() =>
                    void runCloudSave(
                      () => saveTelemetryToSupabase(telemetry),
                      'Pengaturan operasional berhasil disimpan',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Operasional
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Status Akses Pendakian
                </label>
                <select
                  value={telemetry.isOpen ? 'open' : 'closed'}
                  onChange={(e) => {
                    const isOpen = e.target.value === 'open';
                    onUpdateTelemetry({
                      ...telemetry,
                      isOpen,
                      status: isOpen
                        ? 'BUKA — KONDISI KONDUSIF'
                        : 'TUTUP SEMENTARA — CUACA / PEMELIHARAAN',
                    });
                  }}
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-semibold"
                >
                  <option value="open">BUKA (Pendakian Diizinkan)</option>
                  <option value="closed">TUTUP SEMENTARA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Teks Status Banner
                </label>
                <input
                  type="text"
                  value={telemetry.status}
                  onChange={(e) => onUpdateTelemetry({ ...telemetry, status: e.target.value })}
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Kuota Harian Maksimal
                </label>
                <input
                  type="number"
                  min={10}
                  value={telemetry.dailyQuotaTotal}
                  onChange={(e) =>
                    onUpdateTelemetry({
                      ...telemetry,
                      dailyQuotaTotal: Math.max(1, Number(e.target.value)),
                    })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Suhu Basecamp (°C)
                </label>
                <input
                  type="number"
                  value={telemetry.basecampTempC}
                  onChange={(e) =>
                    onUpdateTelemetry({ ...telemetry, basecampTempC: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Suhu Puncak (°C)
                </label>
                <input
                  type="number"
                  value={telemetry.summitTempC}
                  onChange={(e) =>
                    onUpdateTelemetry({ ...telemetry, summitTempC: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Retribusi SIMAKSI / Orang (Rp)
                </label>
                <input
                  type="number"
                  step={1000}
                  value={telemetry.simaksiFeePerPerson}
                  onChange={(e) =>
                    onUpdateTelemetry({
                      ...telemetry,
                      simaksiFeePerPerson: Math.max(0, Number(e.target.value)),
                    })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Jam Berangkat Camping
                </label>
                <input
                  type="text"
                  value={telemetry.campingWindow}
                  onChange={(e) =>
                    onUpdateTelemetry({ ...telemetry, campingWindow: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Jam Berangkat Tektok
                </label>
                <input
                  type="text"
                  value={telemetry.tektokWindow}
                  onChange={(e) =>
                    onUpdateTelemetry({ ...telemetry, tektokWindow: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1.5">
                  Hotline Ranger Basecamp
                </label>
                <input
                  type="text"
                  value={telemetry.rangerHotline}
                  onChange={(e) =>
                    onUpdateTelemetry({ ...telemetry, rangerHotline: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2.5 text-sm font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EDITOR PROFIL ELEVASI & POS JALUR */}
        {activeTab === 'elevasi' && (
          <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#16302B]">
                  Editor Profil Elevasi &amp; Pos Jalur Kucur
                </h2>
                <p className="text-xs text-[#1E2421]/70">
                  Sesuaikan angka ketinggian (mdpl), jarak kumulatif (km), estimasi waktu, lalu klik
                  Simpan Perubahan Jalur.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCheckpoints(INITIAL_TRAIL_CHECKPOINTS);
                    void runCloudSave(
                      () => saveCheckpointsToSupabase(INITIAL_TRAIL_CHECKPOINTS),
                      'Data pos & elevasi dikembalikan ke standar Jalur Kucur',
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EAE5DA] text-xs font-semibold text-[#16302B] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Default
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() =>
                    void runCloudSave(
                      () => saveCheckpointsToSupabase(checkpoints),
                      'Profil elevasi & pos jalur disimpan',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Perubahan Jalur
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {checkpoints.map((cp) => (
                <div
                  key={cp.id}
                  className="rounded-2xl border border-[#16302B]/15 p-4 bg-[#F6F4EF]/50 grid md:grid-cols-12 gap-3"
                >
                  <div className="md:col-span-1 flex items-center">
                    <span className="px-2.5 py-1 rounded-lg bg-[#16302B] text-amber-300 font-mono text-xs font-bold">
                      {cp.code}
                    </span>
                  </div>
                  <div className="md:col-span-3">
                    <label className="text-[11px] font-semibold text-[#16302B] block mb-1">
                      Nama Pos / Landmark
                    </label>
                    <input
                      type="text"
                      value={cp.name}
                      onChange={(e) => handleCheckpointField(cp.id, 'name', e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs font-medium"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[11px] font-semibold text-[#16302B] block mb-1">
                      Elevasi (mdpl)
                    </label>
                    <input
                      type="number"
                      value={cp.elevation}
                      onChange={(e) =>
                        handleCheckpointField(cp.id, 'elevation', Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[11px] font-semibold text-[#16302B] block mb-1">
                      Jarak (km)
                    </label>
                    <input
                      type="number"
                      step={0.1}
                      value={cp.distanceKm}
                      onChange={(e) =>
                        handleCheckpointField(cp.id, 'distanceKm', Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[11px] font-semibold text-[#16302B] block mb-1">
                      Waktu Kumulatif
                    </label>
                    <input
                      type="text"
                      value={cp.cumulativeTime}
                      onChange={(e) =>
                        handleCheckpointField(cp.id, 'cumulativeTime', e.target.value)
                      }
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[11px] font-semibold text-[#16302B] block mb-1">
                      Tingkat Trek
                    </label>
                    <select
                      value={cp.difficulty}
                      onChange={(e) =>
                        handleCheckpointField(
                          cp.id,
                          'difficulty',
                          e.target.value as TrailCheckpoint['difficulty'],
                        )
                      }
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="Landai">Landai</option>
                      <option value="Sedang">Sedang</option>
                      <option value="Menantang">Menantang</option>
                      <option value="Ekstra Waspada">Ekstra Waspada</option>
                    </select>
                  </div>
                  <div className="md:col-span-6">
                    <label className="text-[11px] font-semibold text-[#16302B] block mb-1">
                      Sumber Air
                    </label>
                    <input
                      type="text"
                      value={cp.waterSource}
                      onChange={(e) => handleCheckpointField(cp.id, 'waterSource', e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className="md:col-span-6">
                    <label className="text-[11px] font-semibold text-[#16302B] block mb-1">
                      Deskripsi Singkat
                    </label>
                    <input
                      type="text"
                      value={cp.description}
                      onChange={(e) => handleCheckpointField(cp.id, 'description', e.target.value)}
                      className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: KELOLA LIST LOGISTIK & STOK */}
        {activeTab === 'logistik' && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddLogisticsItem}
              className="bg-white rounded-3xl border border-[#16302B]/10 p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl font-semibold text-[#16302B]">
                  Tambah Item Baru ke List Logistik / Sewa Alat
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateLogistics(INITIAL_LOGISTICS_CATALOG);
                    void runCloudSave(
                      () => replaceAllLogisticsInSupabase(INITIAL_LOGISTICS_CATALOG),
                      'Katalog logistik dikembalikan ke daftar bawaan',
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAE5DA] text-xs font-semibold text-[#16302B] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Katalog Default
                </button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Nama item (mis. Pisang Goreng Hangat)"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
                <select
                  value={newItemCategory}
                  onChange={(e) =>
                    setNewItemCategory(e.target.value as LogisticsItem['category'])
                  }
                  className="rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                >
                  <option value="Logistik Dasar">Logistik Dasar</option>
                  <option value="Sewa Alat">Sewa Alat</option>
                  <option value="Parkir & Layanan">Parkir &amp; Layanan</option>
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Harga"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(Number(e.target.value))}
                    className="w-1/2 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Satuan"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    className="w-1/2 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-white text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Tambah Item
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Catatan stok (mis. Siap di warung basecamp)"
                  value={newItemStockNote}
                  onChange={(e) => setNewItemStockNote(e.target.value)}
                  className="rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Deskripsi singkat manfaat item..."
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  className="rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-xs"
                />
              </div>
            </form>

            <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 space-y-3 shadow-xs">
              <h3 className="font-serif text-xl font-semibold text-[#16302B] mb-2">
                Kelola Harga &amp; Stok ({logistics.length} Item)
              </h3>
              {logistics.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#16302B]/15 p-3.5 bg-[#F6F4EF]/45 grid md:grid-cols-12 gap-3 items-center"
                >
                  <div className="md:col-span-4">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => handleLogisticsField(item.id, 'name', e.target.value)}
                      className="w-full rounded-lg border border-[#16302B]/20 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <span className="text-[11px] text-[#234F43] mt-0.5 block">{item.category}</span>
                  </div>
                  <div className="md:col-span-2">
                    <input
                      type="number"
                      step={1000}
                      value={item.price}
                      onChange={(e) =>
                        handleLogisticsField(item.id, 'price', Math.max(0, Number(e.target.value)))
                      }
                      className="w-full rounded-lg border border-[#16302B]/20 bg-white px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <select
                      value={item.stockStatus}
                      onChange={(e) =>
                        handleLogisticsField(
                          item.id,
                          'stockStatus',
                          e.target.value as LogisticsItem['stockStatus'],
                        )
                      }
                      className="w-full rounded-lg border border-[#16302B]/20 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <option value="Tersedia">Tersedia</option>
                      <option value="Terbatas">Terbatas</option>
                      <option value="Habis">Habis</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      value={item.stockNote}
                      onChange={(e) => handleLogisticsField(item.id, 'stockNote', e.target.value)}
                      className="w-full rounded-lg border border-[#16302B]/20 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateLogistics(logistics.filter((l) => l.id !== item.id));
                        void runCloudSave(
                          () => deleteLogisticsItemFromSupabase(item.id),
                          `Item "${item.name}" dihapus`,
                        );
                      }}
                      aria-label={`Hapus ${item.name}`}
                      className="p-2 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: PENDOPO & UPLOAD FOTO ASLI BASECAMP */}
        {activeTab === 'pendopo' && (
          <div className="bg-white rounded-3xl border border-[#16302B]/10 p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#16302B]">
                  Informasi Area Istirahat, Pendopo &amp; Foto Asli Basecamp
                </h2>
                <p className="text-xs text-[#1E2421]/70">
                  {isSupabaseConfigured
                    ? 'Foto yang diunggah akan langsung tersimpan di Supabase Storage bucket basecamp-photos.'
                    : 'Unggah foto asli pendopo, area parkir, atau warung basecamp Kucur serta perbarui detail fasilitas.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdatePendopo(INITIAL_PENDOPO_INFO);
                    void runCloudSave(
                      () => savePendopoToSupabase(INITIAL_PENDOPO_INFO),
                      'Info & foto pendopo dikembalikan ke default',
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EAE5DA] text-xs font-semibold text-[#16302B] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Default
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() =>
                    void runCloudSave(
                      () => savePendopoToSupabase(pendopo),
                      'Info pendopo & area istirahat berhasil disimpan',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Info Pendopo
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[#16302B]/15 p-4 bg-[#F6F4EF]/50 space-y-3">
                <h3 className="font-semibold text-sm text-[#16302B]">1. Foto Utama Pendopo Asli</h3>
                <img
                  src={pendopo.customPhotoUrl || '/images/basecamp-pendopo.jpg'}
                  alt="Preview Pendopo"
                  className="w-full h-36 object-cover rounded-xl border border-[#16302B]/10"
                />
                <label className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-[#16302B] hover:bg-[#234F43] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Pilih Foto Pendopo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoUpload(e, 'customPhotoUrl')}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  placeholder="Keterangan foto..."
                  value={pendopo.customPhotoCaption}
                  onChange={(e) =>
                    onUpdatePendopo({ ...pendopo, customPhotoCaption: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-white px-3 py-1.5 text-xs"
                />
              </div>

              <div className="rounded-2xl border border-[#16302B]/15 p-4 bg-[#F6F4EF]/50 space-y-3">
                <h3 className="font-semibold text-sm text-[#16302B]">2. Foto Area Parkir (Opsional)</h3>
                {pendopo.parkingPhotoUrl ? (
                  <img
                    src={pendopo.parkingPhotoUrl}
                    alt="Preview Area Parkir"
                    className="w-full h-36 object-cover rounded-xl border border-[#16302B]/10"
                  />
                ) : (
                  <div className="w-full h-36 rounded-xl border border-dashed border-[#16302B]/25 flex items-center justify-center text-xs text-[#1E2421]/55">
                    Belum ada foto parkir
                  </div>
                )}
                <label className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-[#234F43] hover:bg-[#16302B] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Unggah Foto Parkir
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoUpload(e, 'parkingPhotoUrl')}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="rounded-2xl border border-[#16302B]/15 p-4 bg-[#F6F4EF]/50 space-y-3">
                <h3 className="font-semibold text-sm text-[#16302B]">3. Foto Warung / Istirahat</h3>
                {pendopo.warungPhotoUrl ? (
                  <img
                    src={pendopo.warungPhotoUrl}
                    alt="Preview Warung Basecamp"
                    className="w-full h-36 object-cover rounded-xl border border-[#16302B]/10"
                  />
                ) : (
                  <div className="w-full h-36 rounded-xl border border-dashed border-[#16302B]/25 flex items-center justify-center text-xs text-[#1E2421]/55">
                    Belum ada foto warung
                  </div>
                )}
                <label className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-[#234F43] hover:bg-[#16302B] text-white text-xs font-semibold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Unggah Foto Warung
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoUpload(e, 'warungPhotoUrl')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1">
                  Judul Bagian Pendopo
                </label>
                <input
                  type="text"
                  value={pendopo.title}
                  onChange={(e) => onUpdatePendopo({ ...pendopo, title: e.target.value })}
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1">
                  Kapasitas Pendopo
                </label>
                <input
                  type="text"
                  value={pendopo.capacityText}
                  onChange={(e) => onUpdatePendopo({ ...pendopo, capacityText: e.target.value })}
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1">
                  Lokasi &amp; Akses Basecamp
                </label>
                <textarea
                  rows={2}
                  value={pendopo.locationNote}
                  onChange={(e) => onUpdatePendopo({ ...pendopo, locationNote: e.target.value })}
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1">
                  Kebijakan Transit &amp; Menginap di Pendopo
                </label>
                <textarea
                  rows={2}
                  value={pendopo.stayPolicy}
                  onChange={(e) => onUpdatePendopo({ ...pendopo, stayPolicy: e.target.value })}
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1">
                  Tarif Parkir Motor / Malam (Rp)
                </label>
                <input
                  type="number"
                  step={1000}
                  value={pendopo.parkingMotorPrice}
                  onChange={(e) =>
                    onUpdatePendopo({ ...pendopo, parkingMotorPrice: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#16302B] mb-1">
                  Tarif Parkir Mobil / Malam (Rp)
                </label>
                <input
                  type="number"
                  step={1000}
                  value={pendopo.parkingCarPrice}
                  onChange={(e) =>
                    onUpdatePendopo({ ...pendopo, parkingCarPrice: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#16302B]/10 space-y-3">
              <h3 className="text-sm font-semibold text-[#16302B]">
                Daftar Fasilitas Pendopo &amp; Area Istirahat
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tambah fasilitas pendopo baru..."
                  value={newAmenity}
                  onChange={(e) => setNewAmenity(e.target.value)}
                  className="flex-1 rounded-xl border border-[#16302B]/20 bg-[#F6F4EF]/60 px-3 py-2 text-xs sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newAmenity.trim()) return;
                    onUpdatePendopo({
                      ...pendopo,
                      amenities: [...pendopo.amenities, newAmenity.trim()],
                    });
                    setNewAmenity('');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#16302B] text-white text-xs font-semibold cursor-pointer"
                >
                  Tambah
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {pendopo.amenities.map((amenity, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#F6F4EF] px-3 py-2 text-xs"
                  >
                    <span>{amenity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePendopo({
                          ...pendopo,
                          amenities: pendopo.amenities.filter((_, i) => i !== idx),
                        })
                      }
                      aria-label="Hapus fasilitas"
                      className="text-rose-700 hover:text-rose-900 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: PEMANTAUAN REAL-TIME */}
        {activeTab === 'pemantauan' && (
          <PemantauTab
            registrations={registrations}
            onUpdateRegistrations={onUpdateRegistrations}
          />
        )}

      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { TrailDashboard } from './components/TrailDashboard';
import { TrailExplorer } from './components/TrailExplorer';
import { FacilitiesLogistics } from './components/FacilitiesLogistics';
import { RegistrationPortal } from './components/RegistrationPortal';
import { AdminPortal } from './components/AdminPortal';
import { WeatherWidget } from './components/WeatherWidget';
import {
  type BasecampTelemetry,
  type LogisticsItem,
  type PendopoInfo,
  type SimaksiRegistration,
  type TrailCheckpoint,
} from './data/buthakData';
import { STORAGE_KEYS, getInitialState, saveStoredJson } from './data/storage';
import { isSupabaseConfigured } from './lib/supabase';
import { createRegistrationInSupabase, fetchAllBasecampData } from './lib/supabaseService';
import { fetchLiveButhakWeather, type LiveButhakWeather } from './lib/weatherService';

function isAdminPath(): boolean {
  return (
    window.location.pathname.startsWith('/admin') || window.location.hash.startsWith('#/admin')
  );
}

export function App() {
  const [routeIsAdmin, setRouteIsAdmin] = useState<boolean>(() => isAdminPath());
  const [selectedLogistics, setSelectedLogistics] = useState<Record<string, number>>({});
  const [activePanel, setActivePanel] = useState<'trail' | 'weather' | 'logistics' | 'registration' | null>(null);

  const initial = getInitialState();
  const [telemetry, setTelemetry] = useState<BasecampTelemetry>(() => initial.telemetry);
  const [checkpoints, setCheckpoints] = useState<TrailCheckpoint[]>(() => initial.checkpoints);
  const [logisticsCatalog, setLogisticsCatalog] = useState<LogisticsItem[]>(() => initial.logistics);
  const [pendopo, setPendopo] = useState<PendopoInfo>(() => initial.pendopo);
  const [registrations, setRegistrations] = useState<SimaksiRegistration[]>(
    () => initial.registrations,
  );
  const [cloudBanner, setCloudBanner] = useState<string>('');
  const [liveWeather, setLiveWeather] = useState<LiveButhakWeather | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<string>('');

  const handleRefreshWeather = () => {
    setWeatherLoading(true);
    setWeatherError('');
    void fetchLiveButhakWeather(telemetry.elevationStart, telemetry.elevationSummit)
      .then((data) => {
        setLiveWeather(data);
      })
      .catch((err) => {
        setWeatherError(err instanceof Error ? err.message : 'Koneksi prakiraan terputus');
      })
      .finally(() => {
        setWeatherLoading(false);
      });
  };

  useEffect(() => {
    let active = true;
    void fetchLiveButhakWeather(telemetry.elevationStart, telemetry.elevationSummit)
      .then((data) => {
        if (!active) return;
        setLiveWeather(data);
        setWeatherError('');
      })
      .catch((err) => {
        if (!active) return;
        setWeatherError(err instanceof Error ? err.message : 'Koneksi prakiraan terputus');
      })
      .finally(() => {
        if (active) setWeatherLoading(false);
      });
    return () => {
      active = false;
    };
  }, [telemetry.elevationStart, telemetry.elevationSummit]);

  useEffect(() => {
    const syncRoute = () => setRouteIsAdmin(isAdminPath());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Load live data from Supabase when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    void fetchAllBasecampData()
      .then((remote) => {
        if (!active) return;
        if (remote.telemetry) setTelemetry(remote.telemetry);
        if (remote.pendopo) setPendopo(remote.pendopo);
        if (remote.checkpoints) setCheckpoints(remote.checkpoints);
        if (remote.logistics) setLogisticsCatalog(remote.logistics);
        if (remote.registrations) setRegistrations(remote.registrations);
        setCloudBanner('');
      })
      .catch((err) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : 'Gagal memuat data Supabase.';
        setCloudBanner(`Koneksi Supabase: ${msg} (menggunakan cache lokal sementara)`);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.TELEMETRY, telemetry);
  }, [telemetry]);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.CHECKPOINTS, checkpoints);
  }, [checkpoints]);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.LOGISTICS, logisticsCatalog);
  }, [logisticsCatalog]);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.PENDOPO, pendopo);
  }, [pendopo]);

  useEffect(() => {
    saveStoredJson(STORAGE_KEYS.REGISTRATIONS, registrations);
  }, [registrations]);


  const navigateTo = (path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRouteIsAdmin(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateLogisticsQty = (itemId: string, delta: number) => {
    setSelectedLogistics((prev) => {
      const next = Math.max(0, (prev[itemId] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const handleClearLogistics = () => {
    setSelectedLogistics({});
  };

  const handleCreateRegistration = (newReg: SimaksiRegistration) => {
    setRegistrations((prev) => [newReg, ...prev]);
    setSelectedLogistics({});
    if (isSupabaseConfigured) {
      void createRegistrationInSupabase(newReg).catch((err) => {
        const msg = err instanceof Error ? err.message : 'Gagal menyimpan pendaftaran ke Supabase.';
        setCloudBanner(msg);
      });
    }
  };

  const extraRegisteredHikers = Math.max(
    0,
    registrations.reduce((sum, r) => sum + r.members.length, 0) - 5,
  );
  const currentQuotaUsed = Math.min(
    telemetry.dailyQuotaTotal,
    telemetry.dailyQuotaUsed + extraRegisteredHikers,
  );

  if (routeIsAdmin) {
    return (
      <AdminPortal
        telemetry={telemetry}
        checkpoints={checkpoints}
        logistics={logisticsCatalog}
        pendopo={pendopo}
        registrations={registrations}
        onUpdateTelemetry={setTelemetry}
        onUpdateCheckpoints={setCheckpoints}
        onUpdateLogistics={setLogisticsCatalog}
        onUpdatePendopo={setPendopo}
        onUpdateRegistrations={setRegistrations}
        onBackToPublic={() => navigateTo('/')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#1E2421]">
      {cloudBanner && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-950 text-xs text-center py-2 px-4 no-print">
          {cloudBanner}
        </div>
      )}
      <main className="flex-1">
        <TrailDashboard
          telemetry={telemetry}
          checkpoints={checkpoints}
          registrations={registrations}
          weather={liveWeather}
          quotaUsed={currentQuotaUsed}
          onOpenAdmin={() => navigateTo('/admin')}
          onOpenPanel={setActivePanel}
        />
        {activePanel && (
          <div className="dashboard-panel-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActivePanel(null); }}>
            <section className="dashboard-panel" role="dialog" aria-modal="true" aria-label="Detail pendakian">
              <button className="dashboard-panel-close" type="button" onClick={() => setActivePanel(null)} aria-label="Tutup panel">×</button>
              {activePanel === 'weather' && <WeatherWidget telemetry={telemetry} weather={liveWeather} loading={weatherLoading} error={weatherError} onRefresh={handleRefreshWeather} />}
              {activePanel === 'trail' && <TrailExplorer checkpoints={checkpoints} telemetry={telemetry} />}
              {activePanel === 'logistics' && <FacilitiesLogistics pendopo={pendopo} logisticsCatalog={logisticsCatalog} selectedLogistics={selectedLogistics} onUpdateQty={handleUpdateLogisticsQty} onClearLogistics={handleClearLogistics} onOpenAdmin={() => navigateTo('/admin')} />}
              {activePanel === 'registration' && <RegistrationPortal telemetry={telemetry} logisticsCatalog={logisticsCatalog} selectedLogistics={selectedLogistics} registrations={registrations} onCreateRegistration={(registration) => { handleCreateRegistration(registration); setActivePanel(null); }} />}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

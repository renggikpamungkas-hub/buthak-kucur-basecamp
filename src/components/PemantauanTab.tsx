import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import type { SimaksiRegistration } from '@/data/buthakData';
import * as L from 'leaflet';

interface PemantauanTabProps {
  registrations: SimaksiRegistration[];
  onUpdateRegistrations?: (next: SimaksiRegistration[]) => void;
}

const STATUS_STYLES: Record<string, string> = {
  'Terverifikasi Online': 'bg-sky-100 text-sky-900 border-sky-200',
  'Menunggu Check-in Basecamp': 'bg-amber-100 text-amber-900 border-amber-200',
  'Sedang Mendaki': 'bg-emerald-100 text-emerald-900 border-emerald-200',
  'Selesai & Lulus Audit Sampah': 'bg-teal-100 text-teal-900 border-teal-200',
  Dibatalkan: 'bg-rose-100 text-rose-900 border-rose-200',
};

export function PemantauTab({ registrations, onUpdateRegistrations: _onUpdateRegistrations }: PemantauanTabProps) {

  const [activeHikers, setActiveHikers] = useState<any[]>([]);
  const [tracks, setTracks] = useState<Record<string, any[]>>({});
  const [sosAlerts, setSosAlerts] = useState<any[]>([]);
  const [_loading, _setLoading] = useState(true);
  const [_error, _setError] = useState<string | null>(null);
  const [selectedHiker, setSelectedHiker] = useState<any | null>(null);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => { const active = registrations.filter(r => r.status === 'Sedang Mendaki'); setActiveHikers(active); }, [registrations]);

  const fetchData = async () => {
    if (!supabase) return;
    try {
      _setError(null);
      const bookingCodes = activeHikers.map(h => h.bookingCode);
      if (bookingCodes.length === 0) { setTracks({}); setSosAlerts([]); _setLoading(false); return; }
      const [tracksRes, sosRes] = await Promise.all([
        supabase.from('gps_tracks').select('*').in('registration_id', bookingCodes).order('recorded_at', { ascending: false }),
        supabase.from('sos_alerts').select('*').in('registration_id', bookingCodes).order('created_at', { ascending: false }),
      ]);
      if (tracksRes.error) throw tracksRes.error;
      if (sosRes.error) throw sosRes.error;
      const tracksByReg: Record<string, any[]> = {};
      (tracksRes.data || []).forEach(t => { if (!tracksByReg[t.registration_id]) tracksByReg[t.registration_id] = []; tracksByReg[t.registration_id].push(t); });
      setTracks(tracksByReg);
      setSosAlerts(sosRes.data || []);
    } catch (e) { _setError(e instanceof Error ? e.message : 'Gagal memuat data'); }
    finally { _setLoading(false); }
  };

  useEffect(() => { fetchData(); const i = setInterval(fetchData, 30000); return () => clearInterval(i); }, [activeHikers]);

  const _handleAcknowledgeSOS = async (alert: any) => { await supabase?.from('sos_alerts').update({acknowledged_by:'Ranger',acknowledged_at:new Date().toISOString()}).eq('id',alert.id); fetchData(); };

  useEffect(() => {
    if (!mapRef.current) return;
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png' });
    const map = L.map(mapRef.current!, { center: [-7.96598, 112.54676], zoom: 13, zoomControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap contributors', maxZoom: 18 }).addTo(map);
    L.marker([-7.96598, 112.54676]).bindPopup('Basecamp Kucur').addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    setMapInstance(map);
    return () => {
      markersLayerRef.current?.clearLayers();
      markersLayerRef.current = null;
      map.remove();
    };
  }, []);

  useEffect(() => {
    if (mapInstance) updateMarkers(mapInstance);
  }, [mapInstance, activeHikers, tracks, sosAlerts, selectedHiker]);

  const updateMarkers = (map: any) => {
    if (!map || !markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();
    activeHikers.forEach(hiker => {
      const hikerTracks = tracks[hiker.bookingCode];
      if (!hikerTracks?.length) return;
      const latest = hikerTracks[0];
      const isSelected = selectedHiker?.bookingCode === hiker.bookingCode;
      const hasSOS = sosAlerts.some((s: any) => s.registration_id === hiker.bookingCode && !s.acknowledged_at);

      L.marker([latest.lat, latest.lng], { icon: L.divIcon({ className: 'hiker-marker', html: '<div style="width:' + (isSelected?28:22) + 'px;height:' + (isSelected?28:22) + 'px;border-radius:50%;background:' + (sosAlerts.some((s:any)=>s.registration_id===hiker.bookingCode&&!s.acknowledged_at)?'#e11d48':'#D48C2A') + ';border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-weight:bold;font-size:11px;animation:' + (hasSOS?'pulse 1s infinite':'none') + '">' + hiker.members.length + 'P</div><style>@keyframes pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.2);}}</style>', iconSize: [isSelected?34:28, isSelected?34:28], iconAnchor: [isSelected?17:14, isSelected?17:14] }) }).bindPopup('<div style="min-width:200px;padding:4px;"><strong>' + hiker.leaderName + '</strong><br><small>' + hiker.bookingCode + '</small><br><span style="color:#10b981;">● ' + hiker.members.length + 'P</span><br><small>' + new Date(tracks[hiker.bookingCode]?.[0]?.recorded_at).toLocaleString('id-ID') + '</small><br><small>Akurasi: ' + (tracks[hiker.bookingCode]?.[0]?.accuracy?.toFixed(1)??'-') + 'm</small>' + (sosAlerts.some((s:any)=>s.registration_id===hiker.bookingCode&&!s.acknowledged_at)?'<br><span style="color:#e11d48;font-weight:bold;">🚨 SOS AKTIF</span>':'') + '</div>').on('click',()=>setSelectedHiker(hiker)).addTo(markersLayerRef.current!);

      if (tracks[hiker.bookingCode]?.length > 1) {
        const coords = tracks[hiker.bookingCode].slice().reverse().map((t:any)=>[t.lat,t.lng] as [number,number]);
        const hasSOS = sosAlerts.some((s:any)=>s.registration_id===hiker.bookingCode&&!s.acknowledged_at);
        L.polyline(coords,{color:hasSOS?'#e11d48':'#D48C2A',weight:3,opacity:0.7,dashArray:'8,4'}).addTo(markersLayerRef.current!);
      }
    });
  };

  const _centerOnHiker = (hiker: any) => { const hikerTracks = tracks[hiker.bookingCode]; if (hikerTracks?.[0] && mapInstance) { mapInstance.setView([hikerTracks[0].lat, hikerTracks[0].lng], 15); setSelectedHiker(hiker); } };

  const _sosCount = sosAlerts.filter((s: any) => !s.acknowledged_at).length;

  if (_loading) return <div className="flex items-center justify-center h-96"><div className="text-center"><div className="w-8 h-8 border-4 border-[#D48C2A] border-t-transparent rounded-full animate-spin mx-auto mb-2"/><p className="text-sm text-[#1E2421]/70">Memuat data pemantauan...</p></div></div>;
  if (_error) return <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center"><p className="text-rose-700">{_error}</p><button onClick={fetchData} className="mt-4 text-sm text-[#D48C2A] hover:underline">Coba lagi</button></div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 text-[#234F43]">👥</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#234F43]">Sedang Mendaki</span>
          </div>
          <p className="font-mono text-3xl font-bold text-[#16302B] mt-1">{_sosCount}</p>
          <p className="text-[11px] text-[#1E2421]/65 mt-0.5">SOS belum ditangani</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 text-[#D48C2A]">📍</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#234F43]">Total Pendaki</span>
          </div>
          <p className="font-mono text-3xl font-bold text-[#16302B] mt-1">{activeHikers.reduce((sum, h) => sum + h.members.length, 0)}</p>
          <p className="text-[11px] text-[#1E2421]/65 mt-0.5">Orang di jalur</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5">⚠️</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#234F43]">SOS Darurat</span>
          </div>
          <p className="font-mono text-3xl font-bold text-[#16302B] mt-1">{activeHikers.length}</p>
          <p className="text-[11px] text-[#1E2421]/65 mt-0.5">Rombongan aktif</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#16302B]/10 p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5">🕐</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#234F43]">Update Terakhir</span>
          </div>
          <p className="font-mono text-2xl font-bold text-[#16302B] mt-1">
            {new Date().toLocaleTimeString('id-ID')}
          </p>
          <p className="text-[11px] text-[#1E2421]/65 mt-0.5">Auto-refresh 30s</p>
        </div>
      </div>

      {_sosCount > 0 && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 animate-pulse">
          <div className="flex items-center gap-3">
            <span className="w-6 h-6 text-rose-600 shrink-0">🚨</span>
            <div className="flex-1">
              <p className="font-semibold text-rose-800">{_sosCount} SOS DARURAT AKTIF</p>
              <p className="text-sm text-rose-700 mt-0.5">
                {sosAlerts.filter((s: any) => !s.acknowledged_at).map(s => (
                  `${activeHikers.find(h => h.bookingCode === s.registration_id)?.leaderName ?? s.registration_id}`
                )).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-[#16302B]/10 overflow-hidden shadow-sm">
              <div className="bg-[#16302B] text-[#F6F4EF] px-5 py-3 flex items-center justify-between">
                <h3 className="font-semibold">Peta Real-time Jalur Kucur</h3>
                <button
                  onClick={fetchData}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
                >
                  🔄 Refresh
                </button>
              </div>
              <div ref={mapRef} className="w-full h-[500px] lg:h-[600px]" style={{zIndex: 1}} />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {_sosCount > 0 && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4">
                <h4 className="font-semibold text-rose-800 flex items-center gap-2 mb-3">
                  ⚠️ SOS Darurat Butuh Tindakan
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {sosAlerts.filter((s: any) => !s.acknowledged_at).map((alert: any) => {
                    return (
                      <div key={alert.id} className="bg-white border border-rose-200 rounded-xl p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-rose-800">{activeHikers.find(h => h.bookingCode === alert.registration_id)?.leaderName ?? 'Unknown'}</p>
                            <p className="text-xs text-rose-600">{alert.registration_id}</p>
                            <p className="text-xs text-rose-500 mt-1">{alert.message ?? 'Darurat: Pendaki butuh bantuan!'}</p>
                            <p className="text-[11px] text-rose-400 mt-1">
                              {new Date(alert.created_at).toLocaleString('id-ID')}
                            </p>
                          </div>
                          <button
                            onClick={() => _handleAcknowledgeSOS(alert)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors shrink-0"
                          >
                            Tangani
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-[#16302B]/10 overflow-hidden">
              <div className="bg-[#16302B] text-[#F6F4EF] px-5 py-3">
                <h4 className="font-semibold">Daftar Pendaki Aktif</h4>
              </div>
              <div className="divide-y divide-[#16302B]/10 max-h-[500px] overflow-y-auto">
                {activeHikers.length === 0 ? (
                  <div className="p-8 text-center text-[#1E2421]/60">
                    <p className="text-4xl mb-3">👥</p>
                    <p>Tidak ada pendaki sedang mendaki</p>
                  </div>
                ) : (
                  activeHikers.map(hiker => {
                    const hikerTracks = tracks[hiker.bookingCode];
                    const latest = hikerTracks?.[0];
                    const hasSOS = sosAlerts.some((s: any) => s.registration_id === hiker.bookingCode && !s.acknowledged_at);
                    const isSelected = selectedHiker?.bookingCode === hiker.bookingCode;

                    return (
                      <button
                        key={hiker.bookingCode}
                        onClick={() => { setSelectedHiker(hiker); _centerOnHiker(hiker); }}
                        className={`w-full p-4 text-left hover:bg-[#F6F4EF] transition-colors ${isSelected ? 'bg-[#F6F4EF] border-l-4 border-[#D48C2A]' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${STATUS_STYLES[hiker.status] || 'bg-gray-100 text-gray-900'}`}>
                                {hiker.status}
                              </span>
                              {hasSOS && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-700 animate-pulse">
                                  🚨 SOS
                                </span>
                              )}
                            </div>
                            <p className="font-semibold text-[#16302B] truncate">{hiker.leaderName}</p>
                            <p className="text-xs text-[#1E2421]/60 font-mono">{hiker.bookingCode}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-[#1E2421]/70">
                              <span className="flex items-center gap-1">👥 {hiker.members.length}P</span>
                              {latest && (
                                <>
                                  <span className="flex items-center gap-1">📍 {latest.accuracy?.toFixed(0)}m</span>
                                  <span className="flex items-center gap-1">🕐 {new Date(latest.recorded_at).toLocaleTimeString('id-ID')}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <span
                            onClick={(e) => { e.stopPropagation(); _centerOnHiker(hiker); }}
                            className="p-2 rounded-lg bg-[#EAE5DA] hover:bg-[#D48C2A] hover:text-white text-[#16302A] transition-colors shrink-0 cursor-pointer"
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); _centerOnHiker(hiker); } }}
                          >
                            🔗
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}

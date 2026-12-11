import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import { QRScanner } from '@/components/QRScanner';
import { SOSButton } from '@/components/SOSButton';
import { useLocationTracking } from '@/hooks/useLocationTracking';
import { supabase } from '@/lib/supabase';
import { syncNow } from '@/services/syncEngine';

type Registration = {
  booking_code: string;
  leader_name: string;
  members?: unknown[];
  members_json?: string;
  hike_date?: string;
};

function normalizeBookingCode(value: string) {
  if (!value.startsWith('BUTAK-KUCUR|')) return value;
  return value.split('|')[1]?.trim() ?? value;
}

export default function HomeScreen() {
  const [registration, setRegistration] = useState<Registration | null>(null);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
  const { isTracking, location, startTracking, stopTracking } = useLocationTracking(registration?.booking_code ?? null);

  useEffect(() => () => { void stopTracking(); }, [stopTracking]);

  const handleScanComplete = async (rawValue: string) => {
    setShowScanner(false);
    setLoading(true);
    try {
      const bookingCode = normalizeBookingCode(rawValue);
      if (!supabase) throw new Error('Konfigurasi server belum tersedia');
      const { data, error } = await supabase.from('registrations').select('*').eq('booking_code', bookingCode).single();
      if (error || !data) throw new Error('Kode booking tidak valid atau belum terdaftar');
      setRegistration(data as Registration);
      await syncNow();
    } catch (error) {
      Alert.alert('Tidak dapat memuat booking', error instanceof Error ? error.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    try {
      await startTracking();
      await syncNow();
      setLastSyncAt(Date.now());
    } catch (error) {
      Alert.alert('Tracking gagal dimulai', error instanceof Error ? error.message : 'Periksa izin lokasi perangkat');
    }
  };

  if (showScanner) return <QRScanner onScan={handleScanComplete} />;

  const memberCount = registration?.members?.length ?? (() => {
    try { return JSON.parse(registration?.members_json ?? '[]').length; } catch { return 0; }
  })();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Buthak Tracker</Text>
        <Text style={styles.subtitle}>Gunung Buthak via Kucur</Text>
      </View>
      {loading && <ActivityIndicator size="large" color="#D48C2A" style={styles.loading} />}
      {!registration ? (
        <View style={styles.centerContent}>
          <Text style={styles.info}>Scan QR E-SIMAKSI untuk menghubungkan perjalanan Anda.</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={() => setShowScanner(true)} disabled={loading}>
            <Text style={styles.primaryButtonText}>Scan QR E-SIMAKSI</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>ROMBONGAN TERDAFTAR</Text>
            <Text style={styles.leader}>{registration.leader_name}</Text>
            <Text style={styles.detail}>{registration.booking_code} · {memberCount} pendaki</Text>
            {registration.hike_date && <Text style={styles.detail}>Tanggal: {registration.hike_date}</Text>}
          </View>
          <View style={styles.statusCard}>
            <View style={[styles.statusDot, isTracking ? styles.online : styles.offline]} />
            <View style={styles.statusTextWrap}>
              <Text style={styles.statusTitle}>{isTracking ? 'Tracking aktif' : 'Tracking belum aktif'}</Text>
              <Text style={styles.detail}>{location ? `${location.coords.latitude.toFixed(5)}, ${location.coords.longitude.toFixed(5)}` : 'Lokasi GPS belum tersedia'}</Text>
              {lastSyncAt && <Text style={styles.detail}>Sinkronisasi: {new Date(lastSyncAt).toLocaleTimeString('id-ID')}</Text>}
            </View>
          </View>
          {!isTracking ? (
            <TouchableOpacity style={styles.primaryButton} onPress={handleStart}>
              <Text style={styles.primaryButtonText}>Mulai Tracking GPS</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.secondaryButton} onPress={() => void stopTracking()}>
              <Text style={styles.secondaryButtonText}>Hentikan Tracking</Text>
            </TouchableOpacity>
          )}
          <View style={styles.sosWrap}><SOSButton registrationId={registration.booking_code} /></View>
          <Text style={styles.sosNote}>Tahan tombol SOS selama 3 detik untuk menyimpan dan mengirim lokasi darurat.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F4EF', padding: 20 },
  header: { alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#16302B' },
  subtitle: { fontSize: 14, color: '#234F43', marginTop: 4 },
  loading: { marginVertical: 20 },
  centerContent: { flex: 1, justifyContent: 'center' },
  content: { flex: 1 },
  info: { textAlign: 'center', color: '#234F43', fontSize: 16, lineHeight: 24, marginBottom: 20 },
  card: { backgroundColor: 'white', borderRadius: 16, padding: 18, marginBottom: 14 },
  cardLabel: { color: '#D48C2A', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  leader: { color: '#16302B', fontSize: 21, fontWeight: '700', marginTop: 6 },
  detail: { color: '#52645E', fontSize: 13, marginTop: 4 },
  statusCard: { backgroundColor: 'white', borderRadius: 16, padding: 18, flexDirection: 'row', marginBottom: 14 },
  statusDot: { width: 14, height: 14, borderRadius: 7, marginTop: 4, marginRight: 12 },
  online: { backgroundColor: '#16a34a' },
  offline: { backgroundColor: '#9ca3af' },
  statusTextWrap: { flex: 1 },
  statusTitle: { color: '#16302B', fontSize: 16, fontWeight: '700' },
  primaryButton: { backgroundColor: '#16302B', borderRadius: 12, paddingVertical: 17, alignItems: 'center', marginBottom: 12 },
  primaryButtonText: { color: '#F6F4EF', fontSize: 17, fontWeight: '700' },
  secondaryButton: { borderColor: '#16302B', borderWidth: 1, borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginBottom: 14 },
  secondaryButtonText: { color: '#16302B', fontSize: 16, fontWeight: '700' },
  sosWrap: { alignItems: 'center', marginTop: 12 },
  sosNote: { color: '#7f1d1d', fontSize: 12, textAlign: 'center', marginTop: 12, lineHeight: 18 },
});

import { useState, useCallback } from 'react';
import { TouchableOpacity, Text, Alert, Vibration, StyleSheet } from 'react-native';
import * as Location from 'expo-location';
import { database } from '@/database';
import SOSAlert from '@/model/SOSAlert';
import SyncQueue from '@/model/SyncQueue';
import { syncNow } from '@/services/syncEngine';

interface SOSButtonProps {
  registrationId: string;
}

export function SOSButton({ registrationId }: SOSButtonProps) {
  const [armed, setArmed] = useState(false);
  const [countdown, setCountdown] = useState(3);

  const triggerSOS = useCallback(async () => {
    let loc;
    try {
      loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    } catch {
      Alert.alert('Gagal', 'Tidak dapat mengambil lokasi GPS');
      return;
    }

    try {
      await database.write(async () => {
        const alert = await database.get<SOSAlert>('sos_alerts').create((a) => {
          a.registrationId = registrationId;
          a.lat = loc!.coords.latitude;
          a.lng = loc!.coords.longitude;
          a.message = 'DARURAT: Pendaki butuh bantuan segera!';
          a.createdAt = Date.now();
          a.synced = false;
        });
        await database.get<SyncQueue>('sync_queue').create((q) => {
          q.tableName = 'sos_alerts';
          q.recordId = alert.id;
          q.operation = 'insert';
          q.payloadJson = JSON.stringify({
            registrationId: alert.registrationId,
            lat: alert.lat,
            lng: alert.lng,
            message: alert.message,
            createdAt: alert.createdAt,
          });
          q.createdAt = Date.now();
        });
      });

      await syncNow();

      Alert.alert(
        'SOS Terkirim',
        'Lokasi darurat Anda telah dikirim ke posko. Tetap tenang, tim SAR akan menuju lokasi terakhir Anda.'
      );
      Vibration.vibrate([0, 500, 200, 500]);
    } catch (e) {
      console.error('SOS error:', e);
      Alert.alert('Error', 'Gagal mengirim SOS, coba lagi');
    }
  }, [registrationId]);

  const handlePressIn = useCallback(() => {
    setArmed(true);
    let c = 3;
    const timer = setInterval(() => {
      c--;
      setCountdown(c);
      if (c <= 0) {
        clearInterval(timer);
        triggerSOS();
        setArmed(false);
        setCountdown(3);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [triggerSOS]);

  const handlePressOut = useCallback(() => {
    setArmed(false);
    setCountdown(3);
  }, []);

  return (
    <TouchableOpacity
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.button, armed && styles.buttonArmed]}
      accessibilityLabel="Tahan 3 detik untuk mengaktifkan SOS"
    >
      <Text style={styles.text}>
        {armed ? `SOS ${countdown}` : 'SOS'}
      </Text>
      <Text style={styles.hint}>Tahan 3 detik</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#991b1b',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#7f1d1d',
  },
  buttonArmed: {
    backgroundColor: '#e11d48',
    borderColor: '#fecaca',
  },
  text: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  hint: { color: '#fecaca', fontSize: 12, marginTop: 4 },
});
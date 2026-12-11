import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { BarCodeScanner } from 'expo-barcode-scanner';

interface QRScannerProps {
  onScan: (bookingCode: string) => void;
}

export function QRScanner({ onScan }: QRScannerProps) {
  const [hasPermission, setHasPermission] = useState<null | boolean>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned || !data) return;
    const bookingCode = data.trim();
    if (bookingCode.startsWith('BTK-KCR-') || bookingCode.startsWith('BUTAK-KUCUR|')) {
      setScanned(true);
      onScan(bookingCode);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#D48C2A" />
        <Text style={styles.text}>Meminta izin kamera...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Izin kamera ditolak. Aktifkan di pengaturan.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BarCodeScanner
        onBarCodeScanned={handleBarCodeScanned}
        barCodeTypes={['qr', 'code-128', 'code-39'] as const}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.overlay}>
        <View style={styles.frame} />
        <Text style={styles.hint}>Arahkan ke QR Code E-SIMAKSI</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  frame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#D48C2A',
    borderRadius: 12,
  },
  hint: { color: 'white', marginTop: 16, fontSize: 16, textAlign: 'center' },
  text: { color: 'white', marginTop: 16, fontSize: 16, textAlign: 'center' },
});
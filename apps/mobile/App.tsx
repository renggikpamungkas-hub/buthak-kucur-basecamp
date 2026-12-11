import 'expo-router/entry';
import { registerBackgroundSync } from '@/services/syncEngine';

registerBackgroundSync();

export default function App() {
  return null;
}
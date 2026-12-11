import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor="#0E1F1C" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F6F4EF' },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="tracking" />
        <Stack.Screen name="scan" />
      </Stack>
    </>
  );
}
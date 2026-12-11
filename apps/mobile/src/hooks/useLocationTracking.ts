import { useEffect, useRef, useState, useCallback } from 'react';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import * as Battery from 'expo-battery';
import { database } from '@/database';
import GPSTrack from '@/model/GPSTrack';
import SyncQueue from '@/model/SyncQueue';

const LOCATION_TASK = 'background-location-task';
const TRACKING_INTERVAL_MS = 30_000;
const DISTANCE_INTERVAL_M = 10;

let currentRegistrationId: string | null = null;

export function setCurrentRegistrationId(id: string | null) {
  currentRegistrationId = id;
}

export function getCurrentRegistrationId() {
  return currentRegistrationId;
}

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error('Location task error:', error);
    return;
  }
  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] };
    const latest = locations[0];
    await saveTrackToLocalDB(latest);
  }
});

async function saveTrackToLocalDB(loc: Location.LocationObject) {
  const registrationId = getCurrentRegistrationId();
  if (!registrationId) return;

  try {
    await database.write(async () => {
      const track = await database.get<GPSTrack>('gps_tracks').create((t) => {
        t.registrationId = registrationId;
        t.lat = loc.coords.latitude;
        t.lng = loc.coords.longitude;
        t.alt = loc.coords.altitude ?? 0;
        t.accuracy = loc.coords.accuracy ?? 0;
        t.speed = loc.coords.speed ?? 0;
        t.heading = loc.coords.heading ?? 0;
        t.recordedAt = loc.timestamp;
        t.synced = false;
      });
      await database.get<SyncQueue>('sync_queue').create((q) => {
        q.tableName = 'gps_tracks';
        q.recordId = track.id;
        q.operation = 'insert';
        q.payloadJson = JSON.stringify({
          registrationId: track.registrationId,
          lat: track.lat,
          lng: track.lng,
          alt: track.alt,
          accuracy: track.accuracy,
          speed: track.speed,
          heading: track.heading,
          recordedAt: track.recordedAt,
        });
        q.createdAt = Date.now();
      });
    });
  } catch (e) {
    console.error('Failed to save track:', e);
  }
}

export function useLocationTracking(registrationId: string | null) {
  const [isTracking, setIsTracking] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const watchIdRef = useRef<Location.LocationSubscription | null>(null);
  const lastSaveRef = useRef<number>(0);

  const startTracking = useCallback(async () => {
    if (!registrationId) return;
    
    setCurrentRegistrationId(registrationId);

    const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();
    if (fgStatus !== 'granted') {
      alert('Izin lokasi foreground ditolak');
      return;
    }
    const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
    if (bgStatus !== 'granted') {
      alert('Izin lokasi background ditolak - tracking tidak akan jalan di latar belakang');
    }

    watchIdRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 5,
      },
      (loc) => {
        setLocation(loc);
        const now = Date.now();
        if (now - lastSaveRef.current >= 10_000) {
          saveTrackToLocalDB(loc);
          lastSaveRef.current = now;
        }
      }
    );

    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: TRACKING_INTERVAL_MS,
      distanceInterval: DISTANCE_INTERVAL_M,
      foregroundService: {
        notificationTitle: 'Buthak Tracker',
        notificationBody: 'Mencatat jejak pendakian...',
        notificationColor: '#D48C2A',
      },
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
    });

    setIsTracking(true);
  }, [registrationId]);

  const stopTracking = useCallback(async () => {
    if (watchIdRef.current) {
      watchIdRef.current.remove();
      watchIdRef.current = null;
    }
    try {
      await Location.stopLocationUpdatesAsync(LOCATION_TASK);
    } catch (e) {
      console.error('Stop tracking error:', e);
    }
    setCurrentRegistrationId(null);
    setIsTracking(false);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    const checkBattery = async () => {
      if (!isTracking) return;
      const level = await Battery.getBatteryLevelAsync();
      if (level < 0.2) {
        try {
          await Location.stopLocationUpdatesAsync(LOCATION_TASK);
          await Location.startLocationUpdatesAsync(LOCATION_TASK, {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 60_000,
            distanceInterval: 20,
            foregroundService: {
              notificationTitle: 'Buthak Tracker (Hemat Baterai)',
              notificationBody: 'Tracking interval diperpanjang untuk hemat baterai.',
            },
          });
        } catch (e) {
          console.error('Battery optimization error:', e);
        }
      }
    };
    interval = setInterval(checkBattery, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [isTracking]);

  return { isTracking, location, startTracking, stopTracking };
}
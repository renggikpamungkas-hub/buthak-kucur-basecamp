import { supabase } from '@/lib/supabase';
import { database } from '@/database';
import GPSTrack from '@/model/GPSTrack';
import SyncQueue from '@/model/SyncQueue';
import Registration from '@/model/Registration';
import SOSAlert from '@/model/SOSAlert';
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import NetInfo from '@react-native-community/netinfo';

const SYNC_TASK = 'background-sync-task';
const MAX_RETRY = 5;
const BATCH_SIZE = 50;

TaskManager.defineTask(SYNC_TASK, async () => {
  const net = await NetInfo.fetch();
  if (!net.isConnected) return BackgroundFetch.BackgroundFetchResult.NoData;
  
  await flushSyncQueue();
  return BackgroundFetch.BackgroundFetchResult.NewData;
});

export async function registerBackgroundSync() {
  await BackgroundFetch.registerTaskAsync(SYNC_TASK, {
    minimumInterval: 15 * 60,
    stopOnTerminate: false,
    startOnBoot: true,
  });
}

export async function flushSyncQueue() {
  const net = await NetInfo.fetch();
  if (!net.isConnected) return;

  const queue = await database.get<SyncQueue>('sync_queue')
    .query(
      // @ts-ignore - WatermelonDB query typing
      (q) => q.where('retry_count', q.lte(MAX_RETRY)),
      // @ts-ignore
      (q) => q.sortBy('created_at', 'asc'),
      // @ts-ignore
      (q) => q.take(BATCH_SIZE)
    )
    .fetch();

  if (queue.length === 0) return;

  for (const item of queue) {
    try {
      await processSyncItem(item);
      await database.write(async () => {
        await item.destroyPermanently();
      });
    } catch (error) {
      await database.write(async () => {
        item.retryCount = (item.retryCount ?? 0) + 1;
      });
      console.error(`Sync failed for ${item.tableName}:`, error);
    }
  }
}

async function processSyncItem(item: SyncQueue) {
  if (!supabase) return;
  
  const payload = JSON.parse(item.payloadJson);
  const { tableName, operation, recordId } = item;

  switch (tableName) {
    case 'gps_tracks':
      if (operation === 'insert') {
        const { error } = await supabase.from('gps_tracks').insert({
          registration_id: payload.registrationId,
          lat: payload.lat,
          lng: payload.lng,
          alt: payload.alt,
          accuracy: payload.accuracy,
          speed: payload.speed,
          heading: payload.heading,
          recorded_at: new Date(payload.recordedAt).toISOString(),
        });
        if (error) throw error;
        const local = await database.get<GPSTrack>('gps_tracks').find(recordId);
        await database.write(async () => { local.synced = true; });
      }
      break;
    case 'sos_alerts':
      if (operation === 'insert') {
        const { error } = await supabase.from('sos_alerts').insert({
          registration_id: payload.registrationId,
          lat: payload.lat,
          lng: payload.lng,
          message: payload.message,
          created_at: new Date(payload.createdAt).toISOString(),
        });
        if (error) throw error;
        const local = await database.get<SOSAlert>('sos_alerts').find(recordId);
        await database.write(async () => { local.synced = true; });
      }
      break;
    case 'registrations':
      if (operation === 'update') {
        const { error } = await supabase.from('registrations').update(payload).eq('booking_code', recordId);
        if (error) throw error;
        const local = await database.get<Registration>('registrations').find(recordId);
        await database.write(async () => { local.dirty = false; local.syncedAt = Date.now(); });
      }
      break;
  }
}

export async function syncNow() {
  await flushSyncQueue();
  await pullRemoteRegistrations();
}

async function pullRemoteRegistrations() {
  // Implementation depends on auth flow
  // For now, just return
  return;
}
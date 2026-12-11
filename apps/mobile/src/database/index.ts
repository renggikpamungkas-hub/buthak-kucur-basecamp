import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from '../model/schema';
import Registration from '../model/Registration';
import GPSTrack from '../model/GPSTrack';
import SOSAlert from '../model/SOSAlert';
import SyncQueue from '../model/SyncQueue';

const adapter = new SQLiteAdapter({
  schema,
  jsi: true,
  onSetUpError: (error) => console.error('DB setup error:', error),
});

export const database = new Database({
  adapter,
  modelClasses: [Registration, GPSTrack, SOSAlert, SyncQueue],
});
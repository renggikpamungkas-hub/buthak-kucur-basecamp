import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'registrations',
      columns: [
        { name: 'booking_code', type: 'string', isIndexed: true },
        { name: 'leader_name', type: 'string' },
        { name: 'leader_phone', type: 'string' },
        { name: 'leader_nik', type: 'string', isOptional: true },
        { name: 'members_json', type: 'string' },
        { name: 'trip_type', type: 'string' },
        { name: 'hike_date', type: 'string' },
        { name: 'status', type: 'string' },
        { name: 'synced_at', type: 'number', isOptional: true },
        { name: 'dirty', type: 'boolean', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'gps_tracks',
      columns: [
        { name: 'registration_id', type: 'string', isIndexed: true },
        { name: 'lat', type: 'number' },
        { name: 'lng', type: 'number' },
        { name: 'alt', type: 'number', isOptional: true },
        { name: 'accuracy', type: 'number', isOptional: true },
        { name: 'speed', type: 'number', isOptional: true },
        { name: 'heading', type: 'number', isOptional: true },
        { name: 'recorded_at', type: 'number' },
        { name: 'synced', type: 'boolean', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'sos_alerts',
      columns: [
        { name: 'registration_id', type: 'string', isIndexed: true },
        { name: 'lat', type: 'number' },
        { name: 'lng', type: 'number' },
        { name: 'message', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'synced', type: 'boolean', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'sync_queue',
      columns: [
        { name: 'table_name', type: 'string' },
        { name: 'record_id', type: 'string' },
        { name: 'operation', type: 'string' },
        { name: 'payload_json', type: 'string' },
        { name: 'retry_count', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' },
      ],
    }),
  ],
});
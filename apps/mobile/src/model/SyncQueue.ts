import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class SyncQueue extends Model {
  static table = 'sync_queue';

  @text('table_name') tableName!: string;
  @text('record_id') recordId!: string;
  @text('operation') operation!: 'insert' | 'update' | 'delete';
  @text('payload_json') payloadJson!: string;
  @field('retry_count') retryCount?: number;
  @field('created_at') createdAt!: number;
}
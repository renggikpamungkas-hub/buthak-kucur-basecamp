import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class SOSAlert extends Model {
  static table = 'sos_alerts';

  @text('registration_id') registrationId!: string;
  @field('lat') lat!: number;
  @field('lng') lng!: number;
  @text('message') message?: string;
  @field('created_at') createdAt!: number;
  @field('synced') synced?: boolean;
}
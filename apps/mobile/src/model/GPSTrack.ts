import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class GPSTrack extends Model {
  static table = 'gps_tracks';

  @text('registration_id') registrationId!: string;
  @field('lat') lat!: number;
  @field('lng') lng!: number;
  @field('alt') alt?: number;
  @field('accuracy') accuracy?: number;
  @field('speed') speed?: number;
  @field('heading') heading?: number;
  @field('recorded_at') recordedAt!: number;
  @field('synced') synced?: boolean;
}
import { Model } from '@nozbe/watermelondb';
import { field, text } from '@nozbe/watermelondb/decorators';

export default class Registration extends Model {
  static table = 'registrations';
  static associations = {
    gps_tracks: { type: 'has_many' as const, foreignKey: 'registration_id' },
    sos_alerts: { type: 'has_many' as const, foreignKey: 'registration_id' },
  };

  @text('booking_code') bookingCode!: string;
  @text('leader_name') leaderName!: string;
  @text('leader_phone') leaderPhone!: string;
  @text('leader_nik') leaderNik!: string;
  @text('members_json') membersJson!: string;
  @text('trip_type') tripType!: string;
  @text('hike_date') hikeDate!: string;
  @text('status') status!: string;
  @field('synced_at') syncedAt?: number;
  @field('dirty') dirty?: boolean;

  get members() {
    try {
      return JSON.parse(this.membersJson);
    } catch {
      return [];
    }
  }
}
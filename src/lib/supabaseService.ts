import type {
  BasecampTelemetry,
  LogisticsItem,
  PendopoInfo,
  SimaksiRegistration,
  TrailCheckpoint,
} from '../data/buthakData';
import { supabase } from './supabase';

// --- Row mappers (Postgres snake_case <-> App camelCase) ---

function mapTelemetryFromRow(row: Record<string, unknown>): BasecampTelemetry {
  return {
    status: String(row.status),
    isOpen: Boolean(row.is_open),
    dailyQuotaTotal: Number(row.daily_quota_total),
    dailyQuotaUsed: Number(row.daily_quota_used),
    basecampTempC: Number(row.basecamp_temp_c),
    summitTempC: Number(row.summit_temp_c),
    windSpeedKmh: Number(row.wind_speed_kmh),
    weatherSummary: String(row.weather_summary),
    campingWindow: String(row.camping_window),
    tektokWindow: String(row.tektok_window),
    tektokCutOff: String(row.tektok_cut_off),
    elevationStart: Number(row.elevation_start),
    elevationSummit: Number(row.elevation_summit),
    coordinates: String(row.coordinates),
    address: String(row.address),
    rangerHotline: String(row.ranger_hotline),
    simaksiFeePerPerson: Number(row.simaksi_fee_per_person),
  };
}

function mapTelemetryToRow(t: BasecampTelemetry) {
  return {
    id: 1,
    status: t.status,
    is_open: t.isOpen,
    daily_quota_total: t.dailyQuotaTotal,
    daily_quota_used: t.dailyQuotaUsed,
    basecamp_temp_c: t.basecampTempC,
    summit_temp_c: t.summitTempC,
    wind_speed_kmh: t.windSpeedKmh,
    weather_summary: t.weatherSummary,
    camping_window: t.campingWindow,
    tektok_window: t.tektokWindow,
    tektok_cut_off: t.tektokCutOff,
    elevation_start: t.elevationStart,
    elevation_summit: t.elevationSummit,
    coordinates: t.coordinates,
    address: t.address,
    ranger_hotline: t.rangerHotline,
    simaksi_fee_per_person: t.simaksiFeePerPerson,
    updated_at: new Date().toISOString(),
  };
}

function mapPendopoFromRow(row: Record<string, unknown>): PendopoInfo {
  return {
    title: String(row.title),
    subtitle: String(row.subtitle),
    locationNote: String(row.location_note),
    capacityText: String(row.capacity_text),
    stayPolicy: String(row.stay_policy),
    amenities: Array.isArray(row.amenities) ? (row.amenities as string[]) : [],
    parkingMotorPrice: Number(row.parking_motor_price),
    parkingCarPrice: Number(row.parking_car_price),
    customPhotoUrl: String(row.custom_photo_url ?? ''),
    customPhotoCaption: String(row.custom_photo_caption ?? ''),
    parkingPhotoUrl: String(row.parking_photo_url ?? ''),
    warungPhotoUrl: String(row.warung_photo_url ?? ''),
  };
}

function mapPendopoToRow(p: PendopoInfo) {
  return {
    id: 1,
    title: p.title,
    subtitle: p.subtitle,
    location_note: p.locationNote,
    capacity_text: p.capacityText,
    stay_policy: p.stayPolicy,
    amenities: p.amenities,
    parking_motor_price: p.parkingMotorPrice,
    parking_car_price: p.parkingCarPrice,
    custom_photo_url: p.customPhotoUrl,
    custom_photo_caption: p.customPhotoCaption,
    parking_photo_url: p.parkingPhotoUrl,
    warung_photo_url: p.warungPhotoUrl,
    updated_at: new Date().toISOString(),
  };
}

function mapCheckpointFromRow(row: Record<string, unknown>): TrailCheckpoint {
  return {
    id: String(row.id),
    code: String(row.code),
    name: String(row.name),
    elevation: Number(row.elevation),
    distanceKm: Number(row.distance_km),
    durationMinutes: Number(row.duration_minutes),
    cumulativeTime: String(row.cumulative_time),
    difficulty: row.difficulty as TrailCheckpoint['difficulty'],
    waterSource: String(row.water_source),
    landscape: String(row.landscape),
    image: String(row.image),
    description: String(row.description),
    beginnerTip: String(row.beginner_tip),
    experiencedTip: String(row.experienced_tip),
  };
}

function mapCheckpointToRow(cp: TrailCheckpoint, index: number) {
  return {
    id: cp.id,
    sort_order: index + 1,
    code: cp.code,
    name: cp.name,
    elevation: cp.elevation,
    distance_km: cp.distanceKm,
    duration_minutes: cp.durationMinutes,
    cumulative_time: cp.cumulativeTime,
    difficulty: cp.difficulty,
    water_source: cp.waterSource,
    landscape: cp.landscape,
    image: cp.image,
    description: cp.description,
    beginner_tip: cp.beginnerTip,
    experienced_tip: cp.experiencedTip,
    updated_at: new Date().toISOString(),
  };
}

function mapLogisticsFromRow(row: Record<string, unknown>): LogisticsItem {
  return {
    id: String(row.id),
    name: String(row.name),
    category: row.category as LogisticsItem['category'],
    price: Number(row.price),
    unit: String(row.unit),
    stockStatus: row.stock_status as LogisticsItem['stockStatus'],
    stockNote: String(row.stock_note),
    description: String(row.description),
  };
}

function mapLogisticsToRow(item: LogisticsItem) {
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    price: item.price,
    unit: item.unit,
    stock_status: item.stockStatus,
    stock_note: item.stockNote,
    description: item.description,
    updated_at: new Date().toISOString(),
  };
}

function mapRegistrationFromRow(row: Record<string, unknown>): SimaksiRegistration {
  return {
    bookingCode: String(row.booking_code),
    createdAt: String(row.created_at_label),
    leaderName: String(row.leader_name),
    leaderNik: String(row.leader_nik),
    leaderPhone: String(row.leader_phone),
    originCity: String(row.origin_city),
    emergencyContactName: String(row.emergency_contact_name),
    emergencyContactPhone: String(row.emergency_contact_phone),
    tripType: row.trip_type as SimaksiRegistration['tripType'],
    experienceLevel: row.experience_level as SimaksiRegistration['experienceLevel'],
    hikeDate: String(row.hike_date),
    returnDate: String(row.return_date),
    members: Array.isArray(row.members)
      ? (row.members as SimaksiRegistration['members'])
      : [],
    trashDeclaration:
      (row.trash_declaration as SimaksiRegistration['trashDeclaration']) ?? {
        plasticBottles: 0,
        foodWrappers: 0,
        gasCanisters: 0,
      },
    trashVerifiedDown: row.trash_verified_down
      ? (row.trash_verified_down as SimaksiRegistration['trashVerifiedDown'])
      : undefined,
    logisticsOrder: Array.isArray(row.logistics_order)
      ? (row.logistics_order as SimaksiRegistration['logisticsOrder'])
      : [],
    totalFee: Number(row.total_fee),
    status: row.status as SimaksiRegistration['status'],
  };
}

function mapRegistrationToRow(reg: SimaksiRegistration) {
  return {
    booking_code: reg.bookingCode,
    created_at_label: reg.createdAt,
    leader_name: reg.leaderName,
    leader_nik: reg.leaderNik,
    leader_phone: reg.leaderPhone,
    origin_city: reg.originCity,
    emergency_contact_name: reg.emergencyContactName,
    emergency_contact_phone: reg.emergencyContactPhone,
    trip_type: reg.tripType,
    experience_level: reg.experienceLevel,
    hike_date: reg.hikeDate,
    return_date: reg.returnDate,
    members: reg.members,
    trash_declaration: reg.trashDeclaration,
    trash_verified_down: reg.trashVerifiedDown ?? null,
    logistics_order: reg.logisticsOrder,
    total_fee: reg.totalFee,
    status: reg.status,
  };
}

// --- Public & Admin API Functions ---

export async function fetchAllBasecampData(): Promise<{
  telemetry: BasecampTelemetry | null;
  pendopo: PendopoInfo | null;
  checkpoints: TrailCheckpoint[] | null;
  logistics: LogisticsItem[] | null;
  registrations: SimaksiRegistration[] | null;
}> {
  if (!supabase) {
    return {
      telemetry: null,
      pendopo: null,
      checkpoints: null,
      logistics: null,
      registrations: null,
    };
  }

  const [telRes, pendRes, cpRes, logRes, regRes] = await Promise.all([
    supabase.from('basecamp_telemetry').select('*').eq('id', 1).maybeSingle(),
    supabase.from('pendopo_info').select('*').eq('id', 1).maybeSingle(),
    supabase.from('trail_checkpoints').select('*').order('sort_order', { ascending: true }),
    supabase.from('logistics_items').select('*').order('created_at', { ascending: false }),
    supabase.from('registrations').select('*').order('created_at', { ascending: false }),
  ]);

  if (telRes.error) throw telRes.error;
  if (pendRes.error) throw pendRes.error;
  if (cpRes.error) throw cpRes.error;
  if (logRes.error) throw logRes.error;
  if (regRes.error) throw regRes.error;

  return {
    telemetry: telRes.data ? mapTelemetryFromRow(telRes.data) : null,
    pendopo: pendRes.data ? mapPendopoFromRow(pendRes.data) : null,
    checkpoints: cpRes.data && cpRes.data.length > 0 ? cpRes.data.map(mapCheckpointFromRow) : null,
    logistics: logRes.data && logRes.data.length > 0 ? logRes.data.map(mapLogisticsFromRow) : null,
    registrations: regRes.data && regRes.data.length > 0 ? regRes.data.map(mapRegistrationFromRow) : null,
  };
}

export async function saveTelemetryToSupabase(telemetry: BasecampTelemetry): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('basecamp_telemetry').upsert(mapTelemetryToRow(telemetry));
  if (error) throw error;
}

export async function savePendopoToSupabase(pendopo: PendopoInfo): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('pendopo_info').upsert(mapPendopoToRow(pendopo));
  if (error) throw error;
}

export async function saveCheckpointsToSupabase(checkpoints: TrailCheckpoint[]): Promise<void> {
  if (!supabase) return;
  const rows = checkpoints.map((cp, index) => mapCheckpointToRow(cp, index));
  const { error } = await supabase.from('trail_checkpoints').upsert(rows);
  if (error) throw error;
}

export async function upsertLogisticsItemToSupabase(item: LogisticsItem): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('logistics_items').upsert(mapLogisticsToRow(item));
  if (error) throw error;
}

export async function deleteLogisticsItemFromSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('logistics_items').delete().eq('id', id);
  if (error) throw error;
}

export async function replaceAllLogisticsInSupabase(items: LogisticsItem[]): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('logistics_items')
    .upsert(items.map(mapLogisticsToRow));
  if (error) throw error;
}

export async function createRegistrationInSupabase(reg: SimaksiRegistration): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('registrations').insert(mapRegistrationToRow(reg));
  if (error) throw error;
}

export async function updateRegistrationStatusInSupabase(
  bookingCode: string,
  status: SimaksiRegistration['status'],
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('registrations')
    .update({ status })
    .eq('booking_code', bookingCode);
  if (error) throw error;
}

export async function uploadBasecampPhotoToSupabase(
  file: File,
  slot: 'pendopo' | 'parking' | 'warung',
): Promise<string> {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${slot}-${Date.now()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from('basecamp-photos')
    .upload(filePath, file, { upsert: true, contentType: file.type || 'image/jpeg' });
  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('basecamp-photos').getPublicUrl(filePath);
  return data.publicUrl;
}

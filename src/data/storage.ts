import {
  INITIAL_BASECAMP_TELEMETRY,
  INITIAL_LOGISTICS_CATALOG,
  INITIAL_PENDOPO_INFO,
  INITIAL_REGISTRATIONS,
  INITIAL_TRAIL_CHECKPOINTS,
  type BasecampTelemetry,
  type LogisticsItem,
  type PendopoInfo,
  type SimaksiRegistration,
  type TrailCheckpoint,
} from './buthakData';

export const STORAGE_KEYS = {
  REGISTRATIONS: 'buthak_kucur_registrations_v2',
  GEAR: 'buthak_kucur_gear_v2',
  TELEMETRY: 'buthak_kucur_telemetry_v3',
  CHECKPOINTS: 'buthak_kucur_checkpoints_v3',
  LOGISTICS: 'buthak_kucur_logistics_v2',
  PENDOPO: 'buthak_kucur_pendopo_v2',
  ADMIN_AUTH: 'buthak_kucur_admin_auth_v1',
} as const;

export function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (Array.isArray(fallback) && (!Array.isArray(parsed) || parsed.length === 0)) {
      return fallback;
    }
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota exceeded
  }
}

export function getInitialState() {
  return {
    telemetry: loadStoredJson<BasecampTelemetry>(
      STORAGE_KEYS.TELEMETRY,
      INITIAL_BASECAMP_TELEMETRY,
    ),
    checkpoints: loadStoredJson<TrailCheckpoint[]>(
      STORAGE_KEYS.CHECKPOINTS,
      INITIAL_TRAIL_CHECKPOINTS,
    ),
    logistics: loadStoredJson<LogisticsItem[]>(
      STORAGE_KEYS.LOGISTICS,
      INITIAL_LOGISTICS_CATALOG,
    ),
    pendopo: loadStoredJson<PendopoInfo>(STORAGE_KEYS.PENDOPO, INITIAL_PENDOPO_INFO),
    registrations: loadStoredJson<SimaksiRegistration[]>(
      STORAGE_KEYS.REGISTRATIONS,
      INITIAL_REGISTRATIONS,
    ),
  };
}

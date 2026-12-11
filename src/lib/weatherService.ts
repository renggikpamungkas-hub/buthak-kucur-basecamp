export type WeatherIconKey =
  | 'sun'
  | 'moon'
  | 'cloud-sun'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'storm';

export interface WeatherConditionMeta {
  label: string;
  icon: WeatherIconKey;
  advisoryLevel: 'Aman' | 'Waspada' | 'Siaga Cuaca';
  advisoryText: string;
}

export interface HourlyForecastPoint {
  timeIso: string;
  timeLabel: string;
  tempGridC: number;
  tempBasecampC: number;
  tempSummitC: number;
  rainProbPct: number;
  windKmh: number;
  weatherCode: number;
  label: string;
  icon: WeatherIconKey;
}

export interface DailyForecastPoint {
  dateIso: string;
  dayLabel: string;
  weatherCode: number;
  label: string;
  icon: WeatherIconKey;
  tempMinBasecampC: number;
  tempMaxBasecampC: number;
  tempMinSummitC: number;
  tempMaxSummitC: number;
  rainProbMaxPct: number;
  windMaxKmh: number;
}

export interface LiveButhakWeather {
  fetchedAtLabel: string;
  observationTimeIso: string;
  gridElevationM: number;
  isDay: boolean;
  currentGridTempC: number;
  currentBasecampTempC: number;
  currentSummitTempC: number;
  apparentTempC: number;
  humidityPct: number;
  windKmh: number;
  precipitationMm: number;
  currentRainProbPct: number;
  weatherCode: number;
  condition: WeatherConditionMeta;
  hourlyNext: HourlyForecastPoint[];
  dailyForecast: DailyForecastPoint[];
}

// Koordinat resmi kawasan Basecamp Kucur - Gunung Buthak (dari GPX Jalur Kucur)
const BUTHAK_KUCUR_LAT = -7.965975;
const BUTHAK_KUCUR_LON = 112.54676;
const BASECAMP_ELEVATION_M = 774;
const SUMMIT_ELEVATION_M = 2868;
const LAPSE_RATE_C_PER_100M = 0.65;

export function adjustTempForElevation(
  tempAtGridC: number,
  gridElevationM: number,
  targetElevationM: number,
): number {
  const diffMeters = gridElevationM - targetElevationM;
  return Math.round(tempAtGridC + (diffMeters / 100) * LAPSE_RATE_C_PER_100M);
}

export function interpretWmoCode(code: number, isDay = true): WeatherConditionMeta {
  if (code === 0) {
    return {
      label: isDay ? 'Cerah' : 'Cerah Malam',
      icon: isDay ? 'sun' : 'moon',
      advisoryLevel: 'Aman',
      advisoryText:
        'Cuaca cerah mendukung jarak pandang panorama sabana & puncak. Tetap bawa jaket hangat untuk angin malam.',
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: code === 1 ? 'Cerah Berawan' : 'Berawan Sebagian',
      icon: isDay ? 'cloud-sun' : 'cloud',
      advisoryLevel: 'Aman',
      advisoryText:
        'Kondisi jalur relatif bersahabat. Siapkan windbreaker dan tetap pantau pergerakan kabut di Pos 3–Savana.',
    };
  }
  if (code === 3) {
    return {
      label: 'Berawan Tebal',
      icon: 'cloud',
      advisoryLevel: 'Waspada',
      advisoryText:
        'Awan tebal berpotensi menurunkan jarak pandang di area Pohon Barusan ke Savana. Pastikan peta GPX offline aktif.',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: 'Berkabut',
      icon: 'fog',
      advisoryLevel: 'Waspada',
      advisoryText:
        'Kabut tebal di hutan lumut & sabana. Jaga jarak rapat antar anggota rombongan dan ikuti pita penanda jalur.',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      label: 'Gerimis / Hujan Ringan',
      icon: 'drizzle',
      advisoryLevel: 'Waspada',
      advisoryText:
        'Jalur tanah & akar Pos 2 berisiko licin. Gunakan jas hujan, drybag pakaian, dan tracking pole.',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      label: code === 65 || code === 82 ? 'Hujan Lebat' : 'Hujan',
      icon: 'rain',
      advisoryLevel: 'Siaga Cuaca',
      advisoryText:
        'Curah hujan berisiko membuat tanjakan akar licin dan memicu hipotermia. Koordinasikan jam start dengan petugas posko.',
    };
  }
  if (code >= 95) {
    return {
      label: 'Hujan Disertai Petir',
      icon: 'storm',
      advisoryLevel: 'Siaga Cuaca',
      advisoryText:
        'Hindari punggungan terbuka & area Savana saat badai petir. Tunda keberangkatan dan patuhi arahan ranger basecamp.',
    };
  }
  return {
    label: 'Berawan',
    icon: 'cloud',
    advisoryLevel: 'Waspada',
    advisoryText: 'Pantau pembaruan cuaca di posko basecamp sebelum berangkat.',
  };
}

function formatDayName(dateIso: string, index: number): string {
  if (index === 0) return 'Hari Ini';
  if (index === 1) return 'Besok';
  const date = new Date(`${dateIso}T00:00:00+07:00`);
  return date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
}

interface OpenMeteoResponse {
  elevation: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
    wind_speed_10m: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
  };
}

export async function fetchLiveButhakWeather(
  basecampElevM = BASECAMP_ELEVATION_M,
  summitElevM = SUMMIT_ELEVATION_M,
): Promise<LiveButhakWeather> {
  const params = new URLSearchParams({
    latitude: String(BUTHAK_KUCUR_LAT),
    longitude: String(BUTHAK_KUCUR_LON),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day',
    hourly: 'temperature_2m,precipitation_probability,weather_code,wind_speed_10m',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',
    timezone: 'Asia/Jakarta',
    forecast_days: '3',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Open-Meteo HTTP ${response.status}`);
  }

  const data = (await response.json()) as OpenMeteoResponse;
  const gridElev = Number(data.elevation ?? 2117);
  const isDay = data.current.is_day === 1;
  const currentGridTemp = data.current.temperature_2m;

  // Find current hour index in hourly array to grab live rain probability
  const currentHourPrefix = data.current.time.slice(0, 13);
  const startIdx = Math.max(
    0,
    data.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix)),
  );

  const currentRainProb = data.hourly.precipitation_probability[startIdx] ?? 0;

  // Take 6 slots spaced by 3 hours (next ~18 hours)
  const hourlyNext: HourlyForecastPoint[] = [];
  for (let step = 0; step < 6; step++) {
    const idx = startIdx + step * 3;
    if (idx >= data.hourly.time.length) break;
    const tIso = data.hourly.time[idx];
    const hourNum = Number(tIso.slice(11, 13));
    const slotIsDay = hourNum >= 6 && hourNum < 18;
    const wCode = data.hourly.weather_code[idx];
    const meta = interpretWmoCode(wCode, slotIsDay);
    const gridT = data.hourly.temperature_2m[idx];
    hourlyNext.push({
      timeIso: tIso,
      timeLabel: `${tIso.slice(11, 16)} WIB`,
      tempGridC: Math.round(gridT),
      tempBasecampC: adjustTempForElevation(gridT, gridElev, basecampElevM),
      tempSummitC: adjustTempForElevation(gridT, gridElev, summitElevM),
      rainProbPct: data.hourly.precipitation_probability[idx] ?? 0,
      windKmh: Math.round(data.hourly.wind_speed_10m[idx] ?? 0),
      weatherCode: wCode,
      label: meta.label,
      icon: meta.icon,
    });
  }

  const dailyForecast: DailyForecastPoint[] = data.daily.time.map((dateIso, i) => {
    const wCode = data.daily.weather_code[i];
    const meta = interpretWmoCode(wCode, true);
    const tMin = data.daily.temperature_2m_min[i];
    const tMax = data.daily.temperature_2m_max[i];
    return {
      dateIso,
      dayLabel: formatDayName(dateIso, i),
      weatherCode: wCode,
      label: meta.label,
      icon: meta.icon,
      tempMinBasecampC: adjustTempForElevation(tMin, gridElev, basecampElevM),
      tempMaxBasecampC: adjustTempForElevation(tMax, gridElev, basecampElevM),
      tempMinSummitC: adjustTempForElevation(tMin, gridElev, summitElevM),
      tempMaxSummitC: adjustTempForElevation(tMax, gridElev, summitElevM),
      rainProbMaxPct: data.daily.precipitation_probability_max[i] ?? 0,
      windMaxKmh: Math.round(data.daily.wind_speed_10m_max[i] ?? 0),
    };
  });

  const condition = interpretWmoCode(data.current.weather_code, isDay);
  // Upgrade advisory if wind is strong (>25 km/h) or rain probability very high (>=75%)
  let adjustedLevel = condition.advisoryLevel;
  if (
    (data.current.wind_speed_10m >= 25 || currentRainProb >= 75) &&
    adjustedLevel === 'Aman'
  ) {
    adjustedLevel = 'Waspada';
  }

  const fetchedAtLabel = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return {
    fetchedAtLabel: `${fetchedAtLabel} WIB`,
    observationTimeIso: data.current.time,
    gridElevationM: Math.round(gridElev),
    isDay,
    currentGridTempC: Math.round(currentGridTemp),
    currentBasecampTempC: adjustTempForElevation(currentGridTemp, gridElev, basecampElevM),
    currentSummitTempC: adjustTempForElevation(currentGridTemp, gridElev, summitElevM),
    apparentTempC: Math.round(data.current.apparent_temperature),
    humidityPct: Math.round(data.current.relative_humidity_2m),
    windKmh: Math.round(data.current.wind_speed_10m),
    precipitationMm: Number(data.current.precipitation ?? 0),
    currentRainProbPct: Math.round(currentRainProb),
    weatherCode: data.current.weather_code,
    condition: { ...condition, advisoryLevel: adjustedLevel },
    hourlyNext,
    dailyForecast,
  };
}

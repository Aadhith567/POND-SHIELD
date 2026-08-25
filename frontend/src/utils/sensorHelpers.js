// Client-side helpers for judging a single sensor value's status (good/warn/bad)
// and trend direction between two readings. Mirrors the ranges used in the
// backend prototype scoring model but simplified to a 3-tier badge.

export const SENSOR_META = {
  ph: { label: 'pH', unit: '', good: [6.5, 8.5], warn: [6.0, 9.0] },
  turbidity: { label: 'Turbidity', unit: 'NTU', good: [0, 25], warn: [0, 50], lowerBetter: true },
  temperature: { label: 'Temperature', unit: '°C', good: [22, 30], warn: [18, 34] },
  dissolvedOxygen: { label: 'Dissolved Oxygen', unit: 'mg/L', good: [5.5, 12], warn: [3.5, 12] },
  ecTds: { label: 'EC/TDS', unit: 'µS/cm', good: [0, 900], warn: [0, 1500], lowerBetter: true },
  waterLevel: { label: 'Water Level', unit: 'm', good: [1.5, 6], warn: [0.8, 6] },
};

export function sensorStatus(key, value) {
  const meta = SENSOR_META[key];
  if (!meta || value === undefined || value === null) return 'good';
  const [gMin, gMax] = meta.good;
  const [wMin, wMax] = meta.warn;
  if (value >= gMin && value <= gMax) return 'good';
  if (value >= wMin && value <= wMax) return 'warn';
  return 'bad';
}

export function trendBetween(prev, curr, key) {
  if (prev === undefined || prev === null) return 'flat';
  const meta = SENSOR_META[key];
  const diff = curr - prev;
  if (Math.abs(diff) < Math.abs(prev) * 0.01) return 'flat';
  const rising = diff > 0;
  if (meta?.lowerBetter) return rising ? 'up' : 'down';
  return rising ? 'up' : 'down';
}

export function formatValue(key, value) {
  if (value === undefined || value === null) return '--';
  if (key === 'ph') return value.toFixed(1);
  if (key === 'waterLevel') return value.toFixed(2);
  return Math.round(value * 10) / 10;
}

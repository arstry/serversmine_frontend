/** Readable numbers for the UI, in Brazilian Portuguese. */

const UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];

export function bytes(value: number | null | undefined): string {
  if (value == null) {
    return '—';
  }
  let size = value;
  let unit = 0;
  while (size >= 1024 && unit < UNITS.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${decimal(size, unit === 0 ? 0 : 1)} ${UNITS[unit]}`;
}

export function percent(value: number | null | undefined): string {
  return value == null ? '—' : `${decimal(value, 1)}%`;
}

export function count(value: number | null | undefined): string {
  return value == null ? '—' : value.toLocaleString('pt-BR');
}

/** Seconds as "3h 05min", "12min" or "menos de 1min". */
export function duration(seconds: number | null | undefined): string {
  if (seconds == null) {
    return '—';
  }
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${count(hours)}h ${String(minutes).padStart(2, '0')}min`;
  }
  return minutes > 0 ? `${minutes}min` : 'menos de 1min';
}

/** Centimeters as meters or kilometers. */
export function distance(cm: number | null | undefined): string {
  if (cm == null) {
    return '—';
  }
  const meters = cm / 100;
  return meters >= 1000 ? `${decimal(meters / 1000, 1)} km` : `${decimal(meters, 0)} m`;
}

export function dateTime(iso: string | null | undefined): string {
  return iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
}

/** "minecraft:walk_one_cm" → "walk one cm". */
export function statName(key: string): string {
  return key.replace(/^[a-z0-9_.-]+:/, '').replaceAll('_', ' ');
}

function decimal(value: number, digits: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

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

/**
 * ISO-8601 instants and the server's own dates ("2026-12-06 13:00:00 -0300",
 * as in banned-players.json) as "06/12/2026, 13:00"; anything else as is.
 */
export function dateTime(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }
  const server = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2})(\d{2})$/.exec(value);
  const date = new Date(server ? `${server[1]}T${server[2]}${server[3]}:${server[4]}` : value);
  return isNaN(date.getTime())
    ? value
    : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

/** "minecraft:walk_one_cm" → "walk one cm". */
export function statName(key: string): string {
  return key.replace(/^[a-z0-9_.-]+:/, '').replaceAll('_', ' ');
}

function decimal(value: number, digits: number): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** A moment's time of day, e.g. "18:42:07". */
export function clock(at: number): string {
  return new Date(at).toLocaleTimeString('pt-BR');
}

/** Time since a start, as a stopwatch: "1:07". */
export function elapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** A short span: "45 s", "3 min", "3 min 20 s". */
export function span(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) {
    return `${seconds} s`;
  }
  const rest = seconds % 60;
  return `${Math.floor(seconds / 60)} min${rest ? ` ${rest} s` : ''}`;
}

/** File sizes as people read them in file managers: "820 B", "1,4 MB". */
export function fileSize(size: number): string {
  if (size < 1024) {
    return `${size} B`;
  }
  return size < 1024 * 1024
    ? `${decimal(size / 1024, 1)} KB`
    : `${decimal(size / 1024 / 1024, 1)} MB`;
}

/** "1 arquivo", "3 arquivos". */
export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Console lines without terminal colors, including the ones whose escape byte was lost. */
export function stripAnsi(line: string): string {
  return line.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/\[(?:\d{1,3};)*\d{1,3}m/g, '');
}

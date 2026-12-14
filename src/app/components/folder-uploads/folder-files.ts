/**
 * Files picked with a folder picker, turned into what the backend takes: each
 * file with its path inside one folder of the data volume.
 */
export interface FolderItem {
  path: string;
  file: File;
}

/** Junk the systems leave in folders; never worth sending. */
const JUNK = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

/** At most this many files or bytes per request (each file is two parts). */
export const BATCH_FILES = 100;
export const BATCH_BYTES = 64 * 1024 * 1024;

type Picked = Pick<File, 'name' | 'size' | 'webkitRelativePath'>;

function names(file: Picked): string[] {
  return (file.webkitRelativePath || file.name).split('/').filter(Boolean);
}

/** One folder picked for one destination: what is inside it goes there. */
export function insideFolder<T extends Picked>(files: T[]): { path: string; file: T }[] {
  return files
    .filter((file) => !JUNK.has(file.name))
    .map((file) => ({ path: names(file).slice(1).join('/'), file }))
    .filter((item) => item.path);
}

/**
 * A server pack's root picked: its known folders (config/, mods/…) each go to
 * the folder of the same name; loose files and other folders are left out.
 */
export function packFolders<T extends Picked>(
  files: T[],
  folders: readonly string[],
): { groups: Map<string, { path: string; file: T }[]>; ignored: string[] } {
  const groups = new Map<string, { path: string; file: T }[]>();
  const ignored = new Set<string>();
  for (const file of files) {
    if (JUNK.has(file.name)) {
      continue;
    }
    const [, top, ...rest] = names(file);
    if (top && rest.length && folders.includes(top)) {
      groups.set(top, [...(groups.get(top) ?? []), { path: rest.join('/'), file }]);
    } else if (top) {
      ignored.add(rest.length ? `${top}/` : top);
    }
  }
  return { groups, ignored: [...ignored].sort() };
}

/** Splits the items in order, so no request grows too big. */
export function batches<T extends { file: Pick<File, 'size'> }>(
  items: T[],
  maxFiles = BATCH_FILES,
  maxBytes = BATCH_BYTES,
): T[][] {
  const out: T[][] = [];
  let current: T[] = [];
  let bytes = 0;
  for (const item of items) {
    if (current.length && (current.length >= maxFiles || bytes + item.file.size > maxBytes)) {
      out.push(current);
      current = [];
      bytes = 0;
    }
    current.push(item);
    bytes += item.file.size;
  }
  if (current.length) {
    out.push(current);
  }
  return out;
}

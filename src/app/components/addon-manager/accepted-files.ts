/**
 * Which files the server accepts as plugins or mods. The backend stores any
 * file it gets: this is the only type check.
 */
export const ACCEPT = '.jar';
export const MAX_SIZE = 512 * 1024 * 1024;

/** Why the file cannot be sent, or null when it can. */
export function rejection(file: Pick<File, 'name' | 'size'>): string | null {
  if (!file.name.toLowerCase().endsWith(ACCEPT)) {
    return 'Apenas arquivos .jar';
  }
  if (file.size > MAX_SIZE) {
    return 'Maior que 512 MB';
  }
  if (file.size === 0) {
    return 'Arquivo vazio';
  }
  return null;
}

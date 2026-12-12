import { fileSize } from '../../shared/format';

/**
 * Which files the server accepts as plugins or mods. The backend stores any
 * file it gets: this is the only type check.
 */
export const ACCEPT = '.jar';
export const MAX_SIZE = 512 * 1024 * 1024;

/**
 * Why the file cannot be sent, or null when it can. With the files already
 * picked, a name picked twice is refused too.
 */
export function rejection(
  file: Pick<File, 'name' | 'size'>,
  picked: { name: string; reason: string | null }[] = [],
): string | null {
  if (!file.name.toLowerCase().endsWith(ACCEPT)) {
    return 'não é um arquivo .jar';
  }
  if (file.size === 0) {
    return 'arquivo vazio';
  }
  if (file.size > MAX_SIZE) {
    return `maior que 512 MB (${fileSize(file.size)})`;
  }
  if (picked.some((other) => other.name === file.name && !other.reason)) {
    return 'já está na seleção';
  }
  return null;
}

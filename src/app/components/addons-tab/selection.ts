/** Which files are ticked in the table, kept as names in the folder's order. */

/** The selection with the name flipped. */
export function toggled(selected: readonly string[], name: string): string[] {
  return selected.includes(name) ? selected.filter((other) => other !== name) : [...selected, name];
}

/** Every file when some are left out, none when all are already ticked. */
export function toggledAll(files: readonly string[], selected: readonly string[]): string[] {
  return allPicked(files, selected) ? [] : [...files];
}

export function allPicked(files: readonly string[], selected: readonly string[]): boolean {
  return files.length > 0 && files.every((name) => selected.includes(name));
}

/** After the folder is read again: only the names still in it stay ticked. */
export function stillThere(selected: readonly string[], files: readonly string[]): string[] {
  return selected.filter((name) => files.includes(name));
}

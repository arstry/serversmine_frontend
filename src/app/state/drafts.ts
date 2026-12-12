import { Injectable, signal } from '@angular/core';

export type Values = Record<string, string>;

/**
 * Unsaved edits of the config and properties files, kept while the user moves
 * between tabs. Each file section has a key such as "paper:properties:world";
 * its base is the server's current values, as last read or saved.
 */
@Injectable({ providedIn: 'root' })
export class Drafts {
  private readonly bases = signal<Record<string, Values>>({});
  private readonly edits = signal<Record<string, Values>>({});
  private readonly additions = signal<Record<string, Values>>({});

  base(key: string): Values | undefined {
    return this.bases()[key];
  }

  setBase(key: string, values: Values): void {
    this.bases.update((all) => ({ ...all, [key]: values }));
  }

  /** Changes made elsewhere (the difficulty picker) to a base already read. */
  patchBase(key: string, values: Values): void {
    this.bases.update((all) => (all[key] ? { ...all, [key]: { ...all[key], ...values } } : all));
  }

  edited(key: string): Values {
    return this.edits()[key] ?? {};
  }

  added(key: string): Values {
    return this.additions()[key] ?? {};
  }

  edit(key: string, name: string, value: string): void {
    this.edits.update((all) => ({ ...all, [key]: { ...all[key], [name]: value } }));
  }

  reset(key: string, name: string): void {
    this.edits.update((all) => ({ ...all, [key]: without(all[key], name) }));
  }

  add(key: string, name: string, value: string): void {
    this.additions.update((all) => ({ ...all, [key]: { ...all[key], [name]: value } }));
  }

  removeAdded(key: string, name: string): void {
    this.additions.update((all) => ({ ...all, [key]: without(all[key], name) }));
  }

  discard(key: string): void {
    this.edits.update((all) => ({ ...all, [key]: {} }));
    this.additions.update((all) => ({ ...all, [key]: {} }));
  }

  /** What would be sent: edited values that differ from the base, and new keys. */
  changes(key: string): Values {
    const base = this.base(key) ?? {};
    const changed = Object.entries(this.edited(key)).filter(
      ([name, value]) => value !== base[name],
    );
    return { ...Object.fromEntries(changed), ...this.added(key) };
  }

  count(key: string): number {
    return Object.keys(this.changes(key)).length;
  }

  /** Whether any section whose key starts with the prefix has unsaved changes. */
  dirty(prefix: string): boolean {
    const keys = new Set([...Object.keys(this.edits()), ...Object.keys(this.additions())]);
    return [...keys].some((key) => key.startsWith(prefix) && this.count(key) > 0);
  }
}

function without(values: Values | undefined, name: string): Values {
  const { [name]: _, ...rest } = values ?? {};
  return rest;
}

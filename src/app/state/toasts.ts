import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  kind: 'ok' | 'err';
  title: string;
  text: string;
}

/** Short notices in the corner: at most four, gone after a few seconds. */
@Injectable({ providedIn: 'root' })
export class Toasts {
  private next = 0;
  readonly list = signal<Toast[]>([]);

  ok(title: string, text: string): void {
    this.show('ok', title, text);
  }

  error(title: string, text: string): void {
    this.show('err', title, text);
  }

  dismiss(id: number): void {
    this.list.update((list) => list.filter((toast) => toast.id !== id));
  }

  private show(kind: Toast['kind'], title: string, text: string): void {
    const id = ++this.next;
    this.list.update((list) => [...list, { id, kind, title, text }].slice(-4));
    setTimeout(() => this.dismiss(id), kind === 'err' ? 12000 : 6500);
  }
}

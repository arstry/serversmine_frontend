import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  title: string;
  body: string;
  confirmLabel: string;
  note?: string | null;
  /** A file swap: shown as "Atual" → "Novo". */
  from?: string;
  to?: string;
  /** Close at once and let the action report itself, instead of waiting in the dialog. */
  closeFirst?: boolean;
  run: () => unknown;
}

/** The one confirmation dialog: destructive actions ask here before running. */
@Injectable({ providedIn: 'root' })
export class Confirm {
  readonly current = signal<ConfirmRequest | null>(null);
  readonly busy = signal(false);

  ask(request: ConfirmRequest): void {
    this.current.set(request);
  }

  cancel(): void {
    if (!this.busy()) {
      this.current.set(null);
    }
  }

  async accept(): Promise<void> {
    const request = this.current();
    if (!request || this.busy()) {
      return;
    }
    if (request.closeFirst) {
      this.current.set(null);
      request.run();
      return;
    }
    this.busy.set(true);
    try {
      await request.run();
    } finally {
      this.current.set(null);
      this.busy.set(false);
    }
  }
}

import { computed, Injectable, signal } from '@angular/core';

const EXPIRED = 'panel-session-expired';

/**
 * The login of this visit. The token lives only in memory: a reload or a new
 * tab is a new visit and logs in again. Ending it reloads the page, so every
 * store starts over clean behind the login form.
 */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly current = signal<string | null>(null);
  private ending = false;

  readonly token = this.current.asReadonly();
  readonly active = computed(() => this.current() !== null);

  start(token: string): void {
    this.current.set(token);
  }

  /**
   * Logged out on purpose. Only reloads: the token goes with the page, and
   * dropping it first would draw the login form on the old page.
   */
  end(): void {
    this.ending = true;
    location.reload();
  }

  /** The backend refused the token: it restarted, which ends every login. */
  expire(): void {
    if (this.current() === null || this.ending) {
      return;
    }
    // Only a flag, for the login form to say why: never the token
    sessionStorage.setItem(EXPIRED, '1');
    this.end();
  }

  /** Whether the last visit ended because the backend dropped its login; asked once. */
  takeExpired(): boolean {
    const expired = sessionStorage.getItem(EXPIRED) !== null;
    sessionStorage.removeItem(EXPIRED);
    return expired;
  }
}

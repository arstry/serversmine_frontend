import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AuthState, Credentials } from './types';

/** The login endpoints; open without a login, but logout and ticket. */
export const OPEN_PATHS = ['/api/auth', '/api/auth/setup', '/api/auth/login'];

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/auth';

  state(): Observable<AuthState> {
    return this.http.get<AuthState>(this.base);
  }

  /** Only while no access is defined. */
  setup(credentials: Credentials): Observable<AuthState> {
    return this.http.post<AuthState>(`${this.base}/setup`, credentials);
  }

  /** The token of the new login. */
  login(credentials: Credentials): Observable<string> {
    return this.http
      .post<{ token: string }>(`${this.base}/login`, credentials)
      .pipe(map((session) => session.token));
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.base}/logout`, null);
  }

  /** Lets one plain GET (a download link) in, as ?ticket=, within seconds. */
  ticket(): Observable<string> {
    return this.http
      .post<{ ticket: string }>(`${this.base}/ticket`, null)
      .pipe(map((ticket) => ticket.ticket));
  }
}

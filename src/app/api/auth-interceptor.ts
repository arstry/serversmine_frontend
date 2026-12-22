import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Session } from '../state/session';
import { OPEN_PATHS } from './auth-api';

/**
 * Sends the login's token with every API request but the login's own, and
 * ends the visit when the backend no longer accepts it.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(Session);
  if (!request.url.startsWith('/api/') || OPEN_PATHS.includes(request.url)) {
    return next(request);
  }
  const token = session.token();
  const sent = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;
  return next(sent).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        session.expire();
      }
      return throwError(() => error);
    }),
  );
};

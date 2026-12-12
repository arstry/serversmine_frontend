import { DestroyRef, inject, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, exhaustMap, finalize, merge, Observable, Subject, switchMap, tap, timer } from 'rxjs';

export interface Poll<T> {
  /** Last value read; kept while a new read runs or fails. */
  readonly value: Signal<T | undefined>;
  readonly error: Signal<unknown>;
  readonly loading: Signal<boolean>;
  refresh(): void;
}

/**
 * Reads every period while not paused, and on refresh(). Starts over when
 * the key (e.g. the server's name) changes. Call it in an injection context.
 */
export function poll<T>(
  read: () => Observable<T>,
  periodMs: number,
  paused: Signal<boolean>,
  key: Signal<unknown>,
): Poll<T> {
  const value = signal<T | undefined>(undefined);
  const error = signal<unknown>(null);
  const loading = signal(false);
  const refresh = new Subject<void>();
  const paused$ = toObservable(paused);

  toObservable(key)
    .pipe(
      tap(() => value.set(undefined)),
      switchMap(() => paused$),
      switchMap((isPaused) => (isPaused ? refresh : merge(timer(0, periodMs), refresh))),
      exhaustMap(() => {
        loading.set(true);
        return read().pipe(
          tap((next) => {
            value.set(next);
            error.set(null);
          }),
          catchError((failure) => {
            error.set(failure);
            return EMPTY;
          }),
          finalize(() => loading.set(false)),
        );
      }),
      takeUntilDestroyed(inject(DestroyRef)),
    )
    .subscribe();

  return { value, error, loading, refresh: () => refresh.next() };
}

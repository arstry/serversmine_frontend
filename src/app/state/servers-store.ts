import { Injectable, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { errorMessage, ServersApi } from '../api/servers-api';
import { Action, ServerStatus } from '../api/types';
import { ACTIONS, statusMeta } from '../shared/status';
import { Confirm } from './confirm';
import { Toasts } from './toasts';

export interface Busy {
  action: Action;
  started: number;
}

/**
 * The servers and their state, shared by the sidebar and the server's page,
 * and the lifecycle actions, which take a while and keep a server busy.
 */
@Injectable({ providedIn: 'root' })
export class ServersStore {
  private readonly api = inject(ServersApi);
  private readonly toasts = inject(Toasts);
  private readonly confirm = inject(Confirm);

  readonly servers = signal<ServerStatus[] | null>(null);
  readonly loading = signal(false);
  readonly error = signal<unknown>(null);
  readonly readAt = signal<number | null>(null);
  readonly busy = signal<Record<string, Busy>>({});
  /** Ticks every second while an action runs, for its stopwatch. */
  readonly now = signal(Date.now());
  /** Bumped when an action on a server ends, so views re-read what it changed. */
  readonly settled = signal<Record<string, number>>({});

  constructor() {
    setInterval(() => {
      if (Object.keys(this.busy()).length) {
        this.now.set(Date.now());
      }
    }, 1000);
    this.refresh();
  }

  server(name: string): ServerStatus | undefined {
    return this.servers()?.find((server) => server.name === name);
  }

  running(name: string): boolean {
    return this.server(name)?.state === 'running';
  }

  refresh(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .list()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (servers) => {
          this.servers.set(servers);
          this.readAt.set(Date.now());
        },
        error: (error) => this.error.set(error),
      });
  }

  /** A fresher state of one server, from any endpoint that returns it. */
  merge(status: ServerStatus): void {
    this.servers.update(
      (list) => list?.map((server) => (server.name === status.name ? status : server)) ?? list,
    );
  }

  /** Stop and Rebuild ask first: both disconnect whoever is playing. */
  act(name: string, action: Action): void {
    if (this.busy()[name]) {
      return;
    }
    if (action !== 'stop' && action !== 'rebuild') {
      this.run(name, action);
      return;
    }
    const kick = this.running(name) ? ' Quem estiver jogando será desconectado.' : '';
    this.confirm.ask(
      action === 'stop'
        ? {
            title: `Parar ${name}?`,
            body: `O servidor salva o mundo e encerra.${kick}`,
            confirmLabel: 'Parar servidor',
            closeFirst: true,
            run: () => this.run(name, action),
          }
        : {
            title: `Rebuild de ${name}?`,
            body: `A imagem é reconstruída com a configuração build atual e o servidor sobe de novo.${kick}`,
            note: 'Leva de 20 s a alguns minutos. Nesse tempo o servidor não aceita outras ações.',
            confirmLabel: 'Fazer rebuild',
            closeFirst: true,
            run: () => this.run(name, action),
          },
    );
  }

  private run(name: string, action: Action): void {
    if (this.busy()[name]) {
      return;
    }
    this.now.set(Date.now());
    this.busy.update((busy) => ({ ...busy, [name]: { action, started: Date.now() } }));
    this.api
      .lifecycle(name, action)
      .pipe(
        finalize(() => {
          this.busy.update(({ [name]: _, ...rest }) => rest);
          this.settled.update((settled) => ({ ...settled, [name]: Date.now() }));
        }),
      )
      .subscribe({
        next: (status) => {
          this.merge(status);
          const detail = status.status ? ` (${status.status})` : '';
          this.toasts.ok(
            `${name}: ${statusMeta(status.state).label.toLowerCase()}`,
            `${ACTIONS[action].done}${detail}`,
          );
        },
        error: (error) =>
          this.toasts.error(`Falha ao ${ACTIONS[action].verb} ${name}`, errorMessage(error)),
      });
  }
}

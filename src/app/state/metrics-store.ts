import { Injectable, inject, signal } from '@angular/core';
import { finalize, timer } from 'rxjs';
import { ServersApi } from '../api/servers-api';
import { HostMetrics, ServerMetrics } from '../api/types';
import { ServersStore } from './servers-store';

export interface Sample {
  at: number;
  cpu: number;
  memory: number;
}

const PERIOD = 5000;
/** Five minutes of samples, one every five seconds. */
const HISTORY = 60;

/**
 * Resource usage, read every five seconds for as long as the panel is open:
 * the machine's (with its recent history) and each running server's.
 */
@Injectable({ providedIn: 'root' })
export class MetricsStore {
  private readonly api = inject(ServersApi);
  private readonly store = inject(ServersStore);
  private readonly inflight = new Set<string>();

  readonly paused = signal(false);

  readonly host = signal<HostMetrics | null>(null);
  readonly hostError = signal<unknown>(null);
  readonly hostLoading = signal(false);
  readonly hostAt = signal<number | null>(null);
  readonly history = signal<Sample[]>([]);

  readonly servers = signal<Record<string, ServerMetrics>>({});

  constructor() {
    timer(0, PERIOD).subscribe(() => this.tick());
  }

  togglePause(): void {
    this.paused.update((paused) => !paused);
    if (!this.paused()) {
      this.tick();
    }
  }

  private tick(): void {
    if (this.paused()) {
      return;
    }
    this.readHost();
    for (const server of this.store.servers() ?? []) {
      if (server.state === 'running' && !this.store.busy()[server.name]) {
        this.readServer(server.name);
      } else if (this.servers()[server.name]) {
        this.drop(server.name);
      }
    }
  }

  private readHost(): void {
    if (this.inflight.has('')) {
      return;
    }
    this.inflight.add('');
    this.hostLoading.set(true);
    this.api
      .hostMetrics()
      .pipe(
        finalize(() => {
          this.inflight.delete('');
          this.hostLoading.set(false);
        }),
      )
      .subscribe({
        next: (metrics) => {
          const at = Date.now();
          this.host.set(metrics);
          this.hostAt.set(at);
          this.hostError.set(null);
          this.history.update((list) =>
            [...list, { at, cpu: metrics.cpu.percent, memory: metrics.memory.used }].slice(
              -HISTORY,
            ),
          );
        },
        error: (error) => this.hostError.set(error),
      });
  }

  private readServer(name: string): void {
    if (this.inflight.has(name)) {
      return;
    }
    this.inflight.add(name);
    this.api
      .metrics(name)
      .pipe(finalize(() => this.inflight.delete(name)))
      .subscribe({
        next: (metrics) =>
          metrics.running
            ? this.servers.update((all) => ({ ...all, [name]: metrics }))
            : this.drop(name),
        error: () => this.drop(name),
      });
  }

  private drop(name: string): void {
    this.servers.update(({ [name]: _, ...rest }) => rest);
  }
}

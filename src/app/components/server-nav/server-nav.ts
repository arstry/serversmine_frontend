import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { TuiIcon } from '@taiga-ui/core';
import { filter, map } from 'rxjs';
import { errorMessage } from '../../api/servers-api';
import { MetricsStore } from '../../state/metrics-store';
import { ServersStore } from '../../state/servers-store';
import { bytes, clock, elapsed, percent } from '../../shared/format';
import { ACTIONS, BUSY_ICON, statusMeta } from '../../shared/status';

/** The sidebar: the brand (home: resources) and each server with its state. */
@Component({
  selector: 'app-server-nav',
  imports: [RouterLink, TuiIcon],
  templateUrl: './server-nav.html',
  styleUrl: './server-nav.css',
})
export class ServerNav {
  protected readonly store = inject(ServersStore);
  private readonly metrics = inject(MetricsStore);
  private readonly router = inject(Router);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  /** ["servers", name, tab] on a server's page. */
  private readonly path = computed(() =>
    this.url().split(/[?#]/)[0].split('/').filter(Boolean).map(decodeURIComponent),
  );
  protected readonly home = computed(() => this.path().length === 0);

  protected readonly items = computed(() => {
    const [, current, tab = 'players'] = this.path();
    return (this.store.servers() ?? []).map((server) => {
      const busy = this.store.busy()[server.name];
      const meta = statusMeta(server.state);
      const usage = this.metrics.servers()[server.name];
      return {
        name: server.name,
        link: ['/servers', server.name, tab],
        current: server.name === current,
        icon: busy ? BUSY_ICON : meta.icon,
        color: busy ? 'var(--color-accent)' : meta.color,
        spin: !!busy,
        label: busy
          ? `${ACTIONS[busy.action].busy}… ${elapsed(this.store.now() - busy.started)}`
          : meta.label,
        desc: server.status || 'Sem container',
        cpu: server.state === 'running' && usage?.cpu ? percent(usage.cpu.percent) : null,
        memory: usage?.memory ? bytes(usage.memory.used) : '',
      };
    });
  });

  protected readonly firstLoad = computed(() => this.store.loading() && !this.store.servers());
  protected readonly error = computed(() =>
    this.store.error() ? errorMessage(this.store.error()) : null,
  );
  protected readonly readAt = computed(() => {
    const at = this.store.readAt();
    return at ? `Estado lido às ${clock(at)}` : null;
  });
}

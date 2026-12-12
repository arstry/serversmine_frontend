import { Component, computed, input, output } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { errorMessage } from '../../api/servers-api';
import { OnlinePlayers } from '../../api/types';
import { clock } from '../../shared/format';
import { statusMeta } from '../../shared/status';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';

/**
 * Who is in now, out of the server's own max-players (from server.properties,
 * as the server reports it over RCON).
 */
@Component({
  selector: 'app-online-card',
  imports: [TuiIcon, ErrorBox, Loading],
  templateUrl: './online-card.html',
  styleUrl: './online-card.css',
  host: { class: 'panel' },
})
export class OnlineCard {
  /** The server's container state. */
  readonly state = input.required<string | undefined>();
  readonly online = input<OnlinePlayers | undefined>();
  readonly loading = input(false);
  readonly error = input<unknown>(null);
  readonly readAt = input<number | null>(null);
  readonly refresh = output();

  protected readonly running = computed(() => this.state() === 'running');
  protected readonly idleTitle = computed(() =>
    this.state() === 'absent'
      ? 'Sem container — servidor não está rodando'
      : `Servidor ${statusMeta(this.state()).label.toLowerCase()} — não está rodando`,
  );
  protected readonly meta = computed(() => {
    const at = this.readAt();
    return this.running() && at ? `lido às ${clock(at)} · atualiza a cada 10 s` : '';
  });
  protected readonly firstLoad = computed(() => this.running() && this.loading() && !this.online());
  protected readonly failure = computed(() =>
    this.running() && this.error() ? errorMessage(this.error()) : null,
  );
  /** Data from a running server only: a stopped one has nobody online. */
  protected readonly data = computed(() => {
    const online = this.online();
    if (!this.running() || !online?.running) {
      return null;
    }
    const hidden = Math.max(0, online.online - online.names.length);
    return { ...online, hidden };
  });
}

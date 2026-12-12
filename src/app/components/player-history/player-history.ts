import { Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TuiButton, TuiInput, TuiLoader, TuiTitle } from '@taiga-ui/core';
import { TuiBadge, TuiButtonLoading, TuiSegmented } from '@taiga-ui/kit';
import { TuiHeader } from '@taiga-ui/layout';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Player } from '../../api/types';
import { dateTime, duration } from '../../shared/format';
import { PlayerStatsPanel } from '../player-stats/player-stats';

type Order = 'name' | 'lastSeen' | 'playTime';

/** Everyone the server knows, with search, ordering and each one's statistics. */
@Component({
  selector: 'app-player-history',
  imports: [FormsModule, PlayerStatsPanel, TuiBadge, TuiButton, TuiButtonLoading, TuiHeader, TuiInput, TuiLoader, TuiSegmented, TuiTitle],
  templateUrl: './player-history.html',
})
export class PlayerHistory {
  readonly name = input.required<string>();
  /** Names of who is online now, to mark them. */
  readonly online = input<string[]>([]);

  private readonly api = inject(ServersApi);

  protected readonly orders: { value: Order; label: string }[] = [
    { value: 'name', label: 'Nome' },
    { value: 'lastSeen', label: 'Último acesso' },
    { value: 'playTime', label: 'Tempo de jogo' },
  ];
  protected readonly order = signal(0);
  protected readonly search = signal('');
  protected readonly open = signal<string | null>(null);

  protected readonly players = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.players(params),
  });

  protected readonly shown = computed(() => {
    const term = this.search().trim().toLowerCase();
    const order = this.orders[this.order()].value;
    return (this.players.value() ?? [])
      .filter((player) => !term || (player.name ?? player.uuid).toLowerCase().includes(term))
      .sort((a, b) => compare(a, b, order));
  });

  protected isOnline(player: Player): boolean {
    return !!player.name && this.online().includes(player.name);
  }

  protected toggle(player: Player): void {
    this.open.set(this.open() === player.uuid ? null : player.uuid);
  }

  protected readonly dateTime = dateTime;
  protected readonly duration = duration;
  protected readonly errorMessage = errorMessage;
}

function compare(a: Player, b: Player, order: Order): number {
  switch (order) {
    case 'lastSeen':
      return (b.lastSeen ?? '').localeCompare(a.lastSeen ?? '');
    case 'playTime':
      return (b.highlights?.playTimeSeconds ?? -1) - (a.highlights?.playTimeSeconds ?? -1);
    default:
      return (a.name ?? a.uuid).localeCompare(b.name ?? b.uuid, 'pt-BR', { sensitivity: 'base' });
  }
}

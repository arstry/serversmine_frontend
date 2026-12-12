import { Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Player } from '../../api/types';
import { count, dateTime, distance, duration } from '../../shared/format';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';
import { current } from '../../shared/resource';

const CATEGORIES: Record<string, string> = {
  custom: 'Geral',
  mined: 'Minerado',
  crafted: 'Criado',
  used: 'Usado',
  picked_up: 'Coletado',
  killed: 'Matou',
  killed_by: 'Morto por',
  broken: 'Quebrado',
  dropped: 'Largado',
};
/** Statistics the game counts in ticks (20 a second). */
const TICKS = /play_time|world_time|time_since|sneak_time/;

const short = (key: string) => key.replace(/^minecraft:/, '');

/** One player's statistics, from the world's stats file: highlights, then everything. */
@Component({
  selector: 'app-player-stats',
  imports: [TuiIcon, ErrorBox, Loading],
  templateUrl: './player-stats.html',
  styleUrl: './player-stats.css',
})
export class PlayerStats {
  readonly server = input.required<string>();
  readonly player = input.required<Player>();

  private readonly api = inject(ServersApi);
  protected readonly stats = rxResource({
    params: () => ({ server: this.server(), uuid: this.player().uuid }),
    stream: ({ params }) => this.api.playerStats(params.server, params.uuid),
  });
  protected readonly showAll = signal(false);

  protected readonly failure = computed(() =>
    this.stats.error() ? errorMessage(this.stats.error()) : null,
  );
  protected readonly highlights = computed(() => {
    const h = this.player().highlights;
    return [
      { label: 'Tempo de jogo', value: duration(h?.playTimeSeconds) },
      { label: 'Mortes', value: count(h?.deaths) },
      { label: 'Mobs mortos', value: count(h?.mobKills) },
      { label: 'Players mortos', value: count(h?.playerKills) },
      { label: 'Distância percorrida', value: distance(h?.distanceCm) },
      { label: 'Blocos minerados', value: count(h?.blocksMined) },
      { label: 'Itens criados', value: count(h?.itemsCrafted) },
    ];
  });
  protected readonly all = computed(() =>
    Object.entries(current(this.stats) ?? {}).flatMap(([category, values]) =>
      Object.entries(values).map(([key, value]) => ({
        key: `${CATEGORIES[short(category)] ?? short(category)} · ${short(key)}`,
        value: key.endsWith('_cm')
          ? distance(value)
          : TICKS.test(key)
            ? duration(value / 20)
            : count(value),
      })),
    ),
  );
  protected readonly age = computed(() => {
    const seen = this.player().lastSeen;
    return seen ? `Arquivo de estatísticas gravado em ${dateTime(seen)}` : '';
  });
}

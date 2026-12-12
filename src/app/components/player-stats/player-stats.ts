import { Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiButton, TuiLoader } from '@taiga-ui/core';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Player } from '../../api/types';
import { count, dateTime, distance, duration, statName } from '../../shared/format';
import { MetricTile } from '../metric-tile/metric-tile';

/** One player's highlighted statistics; all of them on demand. */
@Component({
  selector: 'app-player-stats',
  imports: [MetricTile, TuiButton, TuiLoader],
  templateUrl: './player-stats.html',
})
export class PlayerStatsPanel {
  readonly name = input.required<string>();
  readonly player = input.required<Player>();

  private readonly api = inject(ServersApi);

  protected readonly showAll = signal(false);
  protected readonly all = rxResource({
    params: () => (this.showAll() ? { name: this.name(), uuid: this.player().uuid } : undefined),
    stream: ({ params }) => this.api.playerStats(params.name, params.uuid),
  });

  protected readonly count = count;
  protected readonly dateTime = dateTime;
  protected readonly distance = distance;
  protected readonly duration = duration;
  protected readonly statName = statName;
  protected readonly errorMessage = errorMessage;
  protected readonly entries = Object.entries;
}

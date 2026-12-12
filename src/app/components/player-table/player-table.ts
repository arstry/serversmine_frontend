import { Component, computed, input, model } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Player } from '../../api/types';
import { dateTime, duration } from '../../shared/format';
import { PlayerStats } from '../player-stats/player-stats';

/** Everyone who joined: badges, last access, play time; a row opens the statistics. */
@Component({
  selector: 'app-player-table',
  imports: [TuiIcon, PlayerStats],
  templateUrl: './player-table.html',
  styleUrl: './player-table.css',
  host: { class: 'table-scroll' },
})
export class PlayerTable {
  readonly server = input.required<string>();
  readonly players = input.required<Player[]>();
  /** Names online now, to mark them. */
  readonly online = input.required<Set<string>>();
  /** The UUID whose statistics are open. */
  readonly open = model<string | null>(null);

  protected readonly rows = computed(() =>
    this.players().map((player) => {
      const name = player.name ?? player.uuid;
      const badges = [];
      const online = this.online().has(name);
      if (online) {
        badges.push({ cls: 'tag-accent', icon: '@tui.circle', label: 'online' });
      }
      if (player.opLevel != null) {
        badges.push({
          cls: 'tag-outline',
          icon: '@tui.crown',
          label: `operador · nível ${player.opLevel}`,
        });
      }
      if (player.whitelisted) {
        badges.push({ cls: 'tag-neutral', icon: '@tui.check', label: 'whitelist' });
      }
      if (player.ban) {
        badges.push({ cls: 'tag-neutral', icon: '@tui.ban', label: 'banido' });
      }
      return {
        player,
        name,
        online,
        badges,
        last: player.lastSeen ? dateTime(player.lastSeen) : 'sem registro',
        time: duration(player.highlights?.playTimeSeconds),
        isOpen: this.open() === player.uuid,
      };
    }),
  );

  protected toggle(uuid: string): void {
    this.open.set(this.open() === uuid ? null : uuid);
  }
}

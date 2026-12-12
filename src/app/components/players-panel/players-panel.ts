import { Component, input, signal } from '@angular/core';
import { OnlinePlayersPanel } from '../online-players/online-players';
import { PlayerHistory } from '../player-history/player-history';

/** Who is online and who has ever joined; the online names mark the history. */
@Component({
  selector: 'app-players-panel',
  imports: [OnlinePlayersPanel, PlayerHistory],
  template: `
    <section class="flex flex-col gap-8">
      <app-online-players [name]="name()" (namesChange)="online.set($event)" />
      <app-player-history [name]="name()" [online]="online()" />
    </section>
  `,
})
export class PlayersPanel {
  readonly name = input.required<string>();

  protected readonly online = signal<string[]>([]);
}

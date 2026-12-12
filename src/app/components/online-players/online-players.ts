import { Component, effect, inject, input, output, signal } from '@angular/core';
import { TuiButton, TuiTitle } from '@taiga-ui/core';
import { TuiButtonLoading, TuiChip } from '@taiga-ui/kit';
import { TuiHeader } from '@taiga-ui/layout';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { poll } from '../../shared/poll';

/** Who is in the server now, read every few seconds; tells the others their names. */
@Component({
  selector: 'app-online-players',
  imports: [TuiButton, TuiButtonLoading, TuiChip, TuiHeader, TuiTitle],
  templateUrl: './online-players.html',
})
export class OnlinePlayersPanel {
  readonly name = input.required<string>();
  readonly namesChange = output<string[]>();

  private readonly api = inject(ServersApi);

  protected readonly online = poll(() => this.api.onlinePlayers(this.name()), 10_000, signal(false), this.name);
  protected readonly errorMessage = errorMessage;

  constructor() {
    effect(() => this.namesChange.emit(this.online.value()?.names ?? []));
  }
}

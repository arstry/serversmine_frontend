import { Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiButton, TuiLoader } from '@taiga-ui/core';
import { TuiSegmented } from '@taiga-ui/kit';
import { errorMessage, ServersApi } from '../../api/servers-api';

const TAILS = [100, 500, 2000];

/** The last lines of the server's log, refreshed on demand. */
@Component({
  selector: 'app-log-viewer',
  imports: [TuiButton, TuiLoader, TuiSegmented],
  templateUrl: './log-viewer.html',
})
export class LogViewer {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);

  protected readonly tails = TAILS;
  protected readonly tailIndex = signal(0);
  protected readonly logs = rxResource({
    params: () => ({ name: this.name(), tail: TAILS[this.tailIndex()] }),
    stream: ({ params }) => this.api.logs(params.name, params.tail),
  });
  protected readonly errorMessage = errorMessage;
}

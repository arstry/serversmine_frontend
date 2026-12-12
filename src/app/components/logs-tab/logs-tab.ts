import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { tap } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { ServersStore } from '../../state/servers-store';
import { clock, plural, stripAnsi } from '../../shared/format';
import { EmptyState } from '../feedback/empty-state';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';
import { current } from '../../shared/resource';

const MAX_TAIL = 5000;

/** The server's console: its last lines, read again on demand and after each action. */
@Component({
  selector: 'app-logs-tab',
  imports: [TuiIcon, EmptyState, ErrorBox, Loading],
  templateUrl: './logs-tab.html',
  styleUrl: './logs-tab.css',
})
export class LogsTab {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly store = inject(ServersStore);
  private readonly console = viewChild<ElementRef<HTMLElement>>('console');

  protected readonly tailInput = signal('200');
  protected readonly tailError = signal<string | null>(null);
  private readonly tail = signal(200);
  private readonly readAt = signal<number | null>(null);

  protected readonly logs = rxResource({
    params: () => ({ name: this.name(), tail: this.tail() }),
    stream: ({ params }) =>
      this.api.logs(params.name, params.tail).pipe(tap(() => this.readAt.set(Date.now()))),
  });

  protected readonly failure = computed(() =>
    this.logs.error() ? errorMessage(this.logs.error()) : null,
  );
  protected readonly text = computed(() => (current(this.logs) ?? []).map(stripAnsi).join('\n'));
  protected readonly meta = computed(() => {
    const lines = current(this.logs);
    const at = this.readAt();
    return lines && at ? `${plural(lines.length, 'linha', 'linhas')} · lidas às ${clock(at)}` : '';
  });
  protected readonly emptyText = computed(() =>
    this.store.server(this.name())?.state === 'absent'
      ? 'O container ainda não existe, então não há console para ler. Use Iniciar ou Rebuild para criá-lo.'
      : 'O backend não devolveu nenhuma linha.',
  );

  constructor() {
    // An action on this server changes what the console says
    let last: number | undefined;
    effect(() => {
      const settled = this.store.settled()[this.name()];
      if (settled !== undefined && settled !== last && last !== undefined) {
        this.logs.reload();
      }
      last = settled ?? 0;
    });
    // Newest lines at the bottom, in view
    effect(() => {
      this.text();
      const element = this.console()?.nativeElement;
      if (element) {
        setTimeout(() => (element.scrollTop = element.scrollHeight));
      }
    });
  }

  protected reload(): void {
    const value = Number.parseInt(this.tailInput(), 10);
    if (!(value >= 1 && value <= MAX_TAIL)) {
      this.tailError.set(`Escolha um número de 1 a ${MAX_TAIL}.`);
      return;
    }
    this.tailError.set(null);
    if (value === this.tail()) {
      this.logs.reload();
    } else {
      this.tail.set(value);
    }
  }
}

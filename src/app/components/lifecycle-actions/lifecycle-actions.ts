import { Component, inject, input, output, signal } from '@angular/core';
import { TuiButton, TuiNotificationService } from '@taiga-ui/core';
import { TuiButtonLoading } from '@taiga-ui/kit';
import { finalize } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Action, ServerStatus } from '../../api/types';

/** Start, stop, restart and rebuild buttons for one server. */
@Component({
  selector: 'app-lifecycle-actions',
  imports: [TuiButton, TuiButtonLoading],
  templateUrl: './lifecycle-actions.html',
})
export class LifecycleActions {
  readonly name = input.required<string>();
  readonly running = input(false);
  readonly statusChange = output<ServerStatus>();

  private readonly api = inject(ServersApi);
  private readonly notifications = inject(TuiNotificationService);

  protected readonly busy = signal<Action | null>(null);

  protected run(action: Action): void {
    this.busy.set(action);
    this.api
      .lifecycle(this.name(), action)
      .pipe(finalize(() => this.busy.set(null)))
      .subscribe({
        next: (status) => this.statusChange.emit(status),
        error: (error) =>
          this.notifications
            .open(errorMessage(error), { label: 'Falha ao executar', appearance: 'negative' })
            .subscribe(),
      });
  }
}

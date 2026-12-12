import { Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiLoader, TuiNotificationService } from '@taiga-ui/core';
import { finalize } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { ServerConfig } from '../../api/types';
import { KeyValueEditor } from '../key-value-editor/key-value-editor';

/** The server's config.json: "build" and "env", each edited on its own. */
@Component({
  selector: 'app-config-editor',
  imports: [KeyValueEditor, TuiLoader],
  templateUrl: './config-editor.html',
})
export class ConfigEditor {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly notifications = inject(TuiNotificationService);

  protected readonly config = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.config(params),
  });
  protected readonly saving = signal<keyof ServerConfig | null>(null);

  protected save(section: keyof ServerConfig, changes: Record<string, string>): void {
    this.saving.set(section);
    this.api
      .updateConfig(this.name(), { [section]: changes })
      .pipe(finalize(() => this.saving.set(null)))
      .subscribe({
        next: (config) => {
          this.config.set(config);
          this.notifications
            .open(section === 'build' ? 'Aplica no próximo rebuild.' : 'Aplica no próximo start.', {
              label: 'Configuração salva',
              appearance: 'positive',
            })
            .subscribe();
        },
        error: (error) =>
          this.notifications
            .open(errorMessage(error), { label: 'Falha ao salvar', appearance: 'negative' })
            .subscribe(),
      });
  }
}

import { Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiLoader, TuiNotificationService } from '@taiga-ui/core';
import { TuiSegmented } from '@taiga-ui/kit';
import { finalize } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { PropertiesFile } from '../../api/types';
import { KeyValueEditor } from '../key-value-editor/key-value-editor';

const FILES: { value: PropertiesFile; label: string; hint: string }[] = [
  { value: 'server', label: 'Servidor', hint: 'server.properties: rede, acesso e desempenho' },
  { value: 'world', label: 'Mundo', hint: 'world.properties: geração e regras, sobre o server.properties' },
];

/** server.properties and world.properties of the server's data volume. */
@Component({
  selector: 'app-properties-editor',
  imports: [KeyValueEditor, TuiLoader, TuiSegmented],
  templateUrl: './properties-editor.html',
})
export class PropertiesEditor {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly notifications = inject(TuiNotificationService);

  protected readonly files = FILES;
  protected readonly fileIndex = signal(0);
  protected readonly properties = rxResource({
    params: () => ({ name: this.name(), file: FILES[this.fileIndex()].value }),
    stream: ({ params }) => this.api.properties(params.name, params.file),
  });
  protected readonly saving = signal(false);

  protected hasKeys(values: Record<string, string>): boolean {
    return Object.keys(values).length > 0;
  }

  protected save(changes: Record<string, string>): void {
    this.saving.set(true);
    this.api
      .updateProperties(this.name(), FILES[this.fileIndex()].value, changes)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (values) => {
          this.properties.set(values);
          this.notifications
            .open('Aplica no próximo start.', { label: 'Propriedades salvas', appearance: 'positive' })
            .subscribe();
        },
        error: (error) =>
          this.notifications
            .open(errorMessage(error), { label: 'Falha ao salvar', appearance: 'negative' })
            .subscribe(),
      });
  }
}

import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { finalize, lastValueFrom } from 'rxjs';
import { AuthApi } from '../../api/auth-api';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Confirm } from '../../state/confirm';
import { ServersStore } from '../../state/servers-store';
import { Toasts } from '../../state/toasts';
import { bytes, dateTime } from '../../shared/format';
import { current } from '../../shared/resource';
import { EmptyState } from '../feedback/empty-state';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';

/**
 * Versions of the server's world, in its own backup volume: make one, download
 * any, or put one in place of the current world (with the server stopped).
 */
@Component({
  selector: 'app-world-backups',
  imports: [TuiIcon, EmptyState, ErrorBox, Loading],
  templateUrl: './world-backups.html',
  styleUrl: './world-backups.css',
  host: { class: 'panel' },
})
export class WorldBackups {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly auth = inject(AuthApi);
  private readonly store = inject(ServersStore);
  private readonly toasts = inject(Toasts);
  private readonly confirm = inject(Confirm);

  protected readonly backups = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.backups(params),
  });
  protected readonly creating = signal(false);
  protected readonly restoring = signal<string | null>(null);
  protected readonly downloading = signal<string | null>(null);
  /** Made in this visit, marked "novo". */
  private readonly fresh = linkedSignal<string, string[]>({
    source: this.name,
    computation: () => [],
  });

  protected readonly volume = computed(() => `minecraft-${this.name()}-backup`);
  protected readonly running = computed(() => this.store.running(this.name()));
  /** A lifecycle action, a backup or a restore: one thing at a time. */
  protected readonly busy = computed(
    () => this.creating() || this.restoring() !== null || !!this.store.busy()[this.name()],
  );
  protected readonly failure = computed(() =>
    this.backups.error() ? errorMessage(this.backups.error()) : null,
  );
  protected readonly rows = computed(() =>
    (current(this.backups) ?? []).map((backup) => ({
      name: backup.name,
      size: bytes(backup.size),
      created: dateTime(backup.created),
      fresh: this.fresh().includes(backup.name),
    })),
  );
  protected readonly note = computed(() =>
    this.running()
      ? 'Servidor rodando: o salvamento pausa durante a cópia e volta em seguida. Para restaurar, pare o servidor.'
      : 'Servidor parado: a cópia é do mundo como foi salvo por último.',
  );

  protected create(): void {
    if (this.busy()) {
      return;
    }
    const name = this.name();
    this.creating.set(true);
    this.api
      .createBackup(name)
      .pipe(finalize(() => this.creating.set(false)))
      .subscribe({
        next: (backup) => {
          this.fresh.update((names) => [...names, backup.name]);
          this.backups.reload();
          this.toasts.ok(
            'Backup feito',
            `${backup.name} (${bytes(backup.size)}) guardado em ${this.volume()}.`,
          );
        },
        error: (error) => this.toasts.error('Falha ao fazer o backup', errorMessage(error)),
      });
  }

  /** The browser saves it from a plain link, let in once by a fresh ticket. */
  protected download(file: string): void {
    const name = this.name();
    this.downloading.set(file);
    this.auth
      .ticket()
      .pipe(finalize(() => this.downloading.set(null)))
      .subscribe({
        next: (ticket) => {
          const link = document.createElement('a');
          link.href = this.api.backupUrl(name, file, ticket);
          link.download = `${name}-${file}`;
          link.click();
        },
        error: (error) => this.toasts.error('Falha ao baixar o backup', errorMessage(error)),
      });
  }

  protected askRestore(file: string): void {
    const name = this.name();
    this.confirm.ask({
      title: `Restaurar ${file}?`,
      body: `O mundo atual de ${name} é apagado e trocado por esta versão. Faça um backup antes se quiser guardar o mundo atual.`,
      note: 'Vale no próximo início do servidor.',
      confirmLabel: 'Restaurar',
      run: async () => {
        this.restoring.set(file);
        try {
          await lastValueFrom(this.api.restoreBackup(name, file));
          this.toasts.ok(
            'Mundo restaurado',
            `${file} está no lugar do mundo de ${name}. Vale no próximo início.`,
          );
        } catch (error) {
          this.toasts.error('Falha ao restaurar', errorMessage(error));
        } finally {
          this.restoring.set(null);
        }
      },
    });
  }
}

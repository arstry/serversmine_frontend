import { Component, inject, input, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  TuiButton,
  TuiDialogService,
  TuiLoader,
  TuiNotificationService,
  TuiTitle,
} from '@taiga-ui/core';
import {
  TUI_CONFIRM,
  TUI_FILE_TEXTS,
  TUI_INPUT_FILE_TEXTS,
  TuiButtonLoading,
  TuiConfirmData,
  TuiFiles,
} from '@taiga-ui/kit';
import { TUI_PORTUGUESE_LANGUAGE_KIT } from '@taiga-ui/i18n/languages/portuguese';
import { TuiHeader } from '@taiga-ui/layout';
import { concatMap, filter, finalize, from, Observable, switchMap, toArray } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Addon } from '../../api/types';
import { ACCEPT, MAX_SIZE, rejection } from './accepted-files';

/**
 * A server's plugins (Paper) or mods (Fabric): send new jars, replace or
 * delete the current ones. They load on the server's next start.
 */
@Component({
  selector: 'app-addon-manager',
  imports: [ReactiveFormsModule, RouterLink, TuiButton, TuiButtonLoading, TuiFiles, TuiHeader, TuiLoader, TuiTitle],
  templateUrl: './addon-manager.html',
  // Taiga's file picker and file texts in the UI's language
  providers: [
    { provide: TUI_INPUT_FILE_TEXTS, useValue: signal(TUI_PORTUGUESE_LANGUAGE_KIT.inputFileTexts) },
    { provide: TUI_FILE_TEXTS, useValue: signal(TUI_PORTUGUESE_LANGUAGE_KIT.fileTexts) },
  ],
})
export class AddonManager {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly dialogs = inject(TuiDialogService);
  private readonly notifications = inject(TuiNotificationService);

  protected readonly accept = ACCEPT;
  protected readonly maxSize = MAX_SIZE;
  protected readonly rejection = rejection;
  protected readonly errorMessage = errorMessage;

  protected readonly addons = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.addons(params),
  });
  protected readonly picked = new FormControl<File[]>([], { nonNullable: true });
  protected readonly pickedFiles = toSignal(this.picked.valueChanges, { initialValue: [] });
  protected readonly busy = signal<string | null>(null);
  /** File the next pick replaces. */
  private replacing: Addon | null = null;

  protected title(folder: string | undefined): string {
    return folder === 'mods' ? 'Mods' : 'Plugins';
  }

  protected accepted(): File[] {
    return this.pickedFiles().filter((file) => !rejection(file));
  }

  protected drop(file: File): void {
    this.picked.setValue(this.picked.value.filter((picked) => picked !== file));
  }

  protected send(): void {
    const files = this.accepted();
    this.busy.set('upload');
    from(files)
      .pipe(
        concatMap((file) => this.api.addAddon(this.name(), file)),
        toArray(),
        finalize(() => this.busy.set(null)),
      )
      .subscribe({
        next: (added) => {
          this.picked.setValue(this.picked.value.filter((file) => !files.includes(file)));
          this.done(`${added.length} arquivo(s) enviado(s)`);
        },
        error: (error) => this.failed('Falha ao enviar', error),
      });
  }

  protected pickReplacement(addon: Addon, picker: HTMLInputElement): void {
    this.replacing = addon;
    picker.click();
  }

  protected replace(picker: HTMLInputElement): void {
    const current = this.replacing;
    const file = picker.files?.[0];
    picker.value = '';
    if (!current || !file) {
      return;
    }
    const reason = rejection(file);
    if (reason) {
      this.notifications.open(reason, { label: file.name, appearance: 'negative' }).subscribe();
      return;
    }
    this.confirm('Substituir arquivo?', `${current.name} será trocado por ${file.name}.`, 'Substituir')
      .pipe(
        switchMap(() => {
          this.busy.set(current.name);
          return this.api
            .replaceAddon(this.name(), current.name, file)
            .pipe(finalize(() => this.busy.set(null)));
        }),
      )
      .subscribe({
        next: () => this.done(`${current.name} substituído`),
        error: (error) => this.failed('Falha ao substituir', error),
      });
  }

  protected remove(addon: Addon): void {
    this.confirm('Excluir arquivo?', `${addon.name} será apagado do servidor.`, 'Excluir')
      .pipe(
        switchMap(() => {
          this.busy.set(addon.name);
          return this.api.deleteAddon(this.name(), addon.name).pipe(finalize(() => this.busy.set(null)));
        }),
      )
      .subscribe({
        next: (list) => {
          this.addons.set(list);
          this.done(`${addon.name} excluído`);
        },
        error: (error) => this.failed('Falha ao excluir', error),
      });
  }

  /** Emits once, only when the user says yes. */
  private confirm(label: string, content: string, yes: string): Observable<boolean> {
    return this.dialogs
      .open<boolean>(TUI_CONFIRM, {
        label,
        size: 's',
        data: { content, yes, no: 'Cancelar' } satisfies TuiConfirmData,
      })
      .pipe(filter(Boolean));
  }

  private done(label: string): void {
    this.addons.reload();
    this.notifications
      .open('Vale a partir do próximo início do servidor.', { label, appearance: 'positive' })
      .subscribe();
  }

  private failed(label: string, error: unknown): void {
    this.addons.reload();
    this.notifications.open(errorMessage(error), { label, appearance: 'negative' }).subscribe();
  }
}

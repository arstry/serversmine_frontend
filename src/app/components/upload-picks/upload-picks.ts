import { Component, computed, input, output } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { fileSize, plural } from '../../shared/format';

export interface Pick {
  id: number;
  file: File;
  name: string;
  size: number;
  /** Why it will not be sent, from the interface's own check. */
  reason: string | null;
  status: 'pending' | 'uploading' | 'conflict' | 'error';
  progress: number;
  message: string | null;
}

/** Picks are sent when valid and not yet sent, or when they failed before. */
export function sendable(pick: Pick): boolean {
  return !pick.reason && (pick.status === 'pending' || pick.status === 'error');
}

const ICONS = {
  rejected: '@tui.ban',
  pending: '@tui.file-up',
  uploading: '@tui.loader-circle',
  conflict: '@tui.triangle-alert',
  error: '@tui.circle-alert',
};

/** The files picked: refused ones crossed out, the rest sent one by one. */
@Component({
  selector: 'app-upload-picks',
  imports: [TuiIcon],
  templateUrl: './upload-picks.html',
  styleUrl: './upload-picks.css',
  host: { class: 'panel' },
})
export class UploadPicks {
  readonly picks = input.required<Pick[]>();
  readonly uploading = input(false);
  readonly send = output();
  readonly clear = output();
  readonly remove = output<number>();
  readonly replace = output<Pick>();

  private readonly valid = computed(() => this.picks().filter(sendable).length);

  protected readonly summary = computed(() => {
    const picks = this.picks();
    const rejected = picks.filter((pick) => pick.reason).length;
    const conflicts = picks.filter((pick) => pick.status === 'conflict').length;
    return [
      this.valid() && plural(this.valid(), 'válido', 'válidos'),
      rejected && plural(rejected, 'recusado', 'recusados'),
      conflicts && `${conflicts} em conflito`,
    ]
      .filter(Boolean)
      .join(' · ');
  });
  protected readonly sendLabel = computed(() =>
    this.uploading()
      ? 'Enviando…'
      : this.valid()
        ? `Enviar ${plural(this.valid(), 'arquivo', 'arquivos')}`
        : 'Nenhum arquivo válido',
  );
  protected readonly sendDisabled = computed(() => !this.valid() || this.uploading());

  protected readonly rows = computed(() =>
    this.picks().map((pick) => {
      const state = pick.reason ? 'rejected' : pick.status;
      const note = pick.reason
        ? `Recusado: ${pick.reason}. Não será enviado.`
        : (pick.message ??
          (state === 'uploading'
            ? `Enviando… ${pick.progress}%`
            : this.uploading()
              ? 'Na fila'
              : 'Pronto para enviar'));
      return { pick, state, icon: ICONS[state], note, size: fileSize(pick.size) };
    }),
  );
}

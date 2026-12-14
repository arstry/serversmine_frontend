import { HttpEventType } from '@angular/common/http';
import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { lastValueFrom, tap } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Confirm } from '../../state/confirm';
import { ServersStore } from '../../state/servers-store';
import { Toasts } from '../../state/toasts';
import { fileSize, plural } from '../../shared/format';
import { current } from '../../shared/resource';
import { ErrorBox } from '../feedback/error-box';
import { batches, FolderItem, insideFolder, packFolders } from './folder-files';

/** What is going up now: which folder, and how far. */
interface Sending {
  folder: string;
  sent: number;
  total: number;
}

/**
 * Whole folders of the data volume (config/, kubejs/…), sent from a folder on
 * this computer: one folder at a time, or a server pack's root at once. Files
 * are merged like a copy: same names are replaced, the rest stays.
 */
@Component({
  selector: 'app-folder-uploads',
  imports: [TuiIcon, ErrorBox],
  templateUrl: './folder-uploads.html',
  styleUrl: './folder-uploads.css',
  host: { class: 'panel' },
})
export class FolderUploads {
  readonly name = input.required<string>();
  /** The plugins or mods folder: a server pack sends that one too. */
  readonly addonsFolder = input.required<string>();
  /** Files changed in the plugins or mods folder. */
  readonly addonsChanged = output();

  private readonly api = inject(ServersApi);
  private readonly store = inject(ServersStore);
  private readonly toasts = inject(Toasts);
  private readonly confirm = inject(Confirm);
  private readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('picker');
  /** Where the next pick goes: a folder, or null for a whole server pack. */
  private target: string | null = null;

  protected readonly folders = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.folders(params),
  });
  protected readonly sending = linkedSignal<string, Sending | null>({
    source: this.name,
    computation: () => null,
  });
  protected readonly running = computed(() => this.store.running(this.name()));
  protected readonly busy = computed(
    () => this.sending() !== null || !!this.store.busy()[this.name()],
  );
  protected readonly failure = computed(() =>
    this.folders.error() ? errorMessage(this.folders.error()) : null,
  );
  protected readonly rows = computed(() =>
    (current(this.folders) ?? []).map((folder) => ({
      name: folder.name,
      detail: folder.files
        ? `${plural(folder.files, 'arquivo', 'arquivos')} · ${fileSize(folder.size)}`
        : 'vazia',
    })),
  );
  /** Everything a server pack may fill. */
  protected readonly packTargets = computed(() => {
    const names = (current(this.folders) ?? []).map((folder) => folder.name);
    return names.includes(this.addonsFolder()) ? names : [this.addonsFolder(), ...names];
  });
  protected readonly progress = computed(() => {
    const now = this.sending();
    return now ? Math.round((now.sent / Math.max(now.total, 1)) * 100) : 0;
  });

  protected pick(target: string | null): void {
    if (this.busy() || this.running()) {
      return;
    }
    this.target = target;
    this.picker().nativeElement.click();
  }

  protected picked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) {
      return;
    }
    const target = this.target;
    if (target) {
      this.askOne(target, insideFolder(files));
    } else {
      this.askPack(files);
    }
  }

  private askOne(folder: string, items: FolderItem[]): void {
    if (!items.length) {
      this.toasts.error('Pasta vazia', 'Nada para enviar.');
      return;
    }
    this.confirm.ask({
      title: `Enviar ${plural(items.length, 'arquivo', 'arquivos')} para ${folder}/?`,
      body:
        'O conteúdo da pasta escolhida entra em ' +
        folder +
        '/: arquivos com o mesmo nome são substituídos, os outros continuam lá.',
      confirmLabel: 'Enviar',
      closeFirst: true,
      run: () => this.send(new Map([[folder, items]])),
    });
  }

  private askPack(files: File[]): void {
    const { groups, ignored } = packFolders(files, this.packTargets());
    if (!groups.size) {
      this.toasts.error(
        'Nenhuma pasta reconhecida',
        `Escolha a pasta raiz do server pack, a que contém ${this.packTargets().join('/, ')}/.`,
      );
      return;
    }
    const parts = [...groups].map(([folder, items]) => `${folder}/ (${items.length})`);
    this.confirm.ask({
      title: 'Enviar o server pack?',
      body: `Vão ${parts.join(', ')}. Arquivos com o mesmo nome são substituídos, os outros continuam lá.`,
      note: ignored.length ? `Ficam de fora: ${ignored.join(', ')}.` : null,
      confirmLabel: 'Enviar',
      closeFirst: true,
      run: () => this.send(groups),
    });
  }

  /** Folder by folder, in batches; stops at the first failure. */
  private async send(groups: Map<string, FolderItem[]>): Promise<void> {
    const name = this.name();
    let done = 0;
    let addons = false;
    try {
      for (const [folder, items] of groups) {
        const total = items.reduce((sum, item) => sum + item.file.size, 0);
        let sent = 0;
        this.sending.set({ folder, sent, total });
        for (const batch of batches(items)) {
          const size = batch.reduce((sum, item) => sum + item.file.size, 0);
          await lastValueFrom(
            this.api.sendFolder(name, folder, batch).pipe(
              tap((event) => {
                if (event.type === HttpEventType.UploadProgress && event.total) {
                  const part = Math.min(event.loaded / event.total, 1) * size;
                  this.sending.set({ folder, sent: sent + part, total });
                }
              }),
            ),
          );
          sent += size;
          done += batch.length;
          addons ||= folder === this.addonsFolder();
        }
      }
      this.toasts.ok(
        plural(done, 'arquivo enviado', 'arquivos enviados'),
        'Vale no próximo início do servidor.',
      );
    } catch (error) {
      this.toasts.error(
        `Envio interrompido em ${this.sending()?.folder ?? ''}/`,
        `${plural(done, 'arquivo chegou', 'arquivos chegaram')} antes do erro: ${errorMessage(error)}`,
      );
    } finally {
      this.sending.set(null);
      this.folders.reload();
      if (addons) {
        this.addonsChanged.emit();
      }
    }
  }
}

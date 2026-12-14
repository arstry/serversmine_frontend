import { HttpErrorResponse, HttpEvent, HttpEventType } from '@angular/common/http';
import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { lastValueFrom, Observable, tap } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Addon } from '../../api/types';
import { Confirm } from '../../state/confirm';
import { Toasts } from '../../state/toasts';
import { plural } from '../../shared/format';
import { AddonTable } from '../addon-table/addon-table';
import { DropZone } from '../drop-zone/drop-zone';
import { EmptyState } from '../feedback/empty-state';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';
import { FolderUploads } from '../folder-uploads/folder-uploads';
import { addonsTitle } from '../server-tabs/server-tabs';
import { Pick, sendable, UploadPicks } from '../upload-picks/upload-picks';
import { ACCEPT, rejection } from './accepted-files';
import { allPicked, stillThere, toggledAll } from './selection';
import { current } from '../../shared/resource';

/**
 * The server's plugins (Paper) or mods (Fabric, Forge): send new jars, replace
 * or delete the ones there, one by one or ticked together; under them, whole
 * folders (configs, scripts). The type check happens here, before anything is
 * sent.
 */
@Component({
  selector: 'app-addons-tab',
  imports: [
    TuiIcon,
    AddonTable,
    DropZone,
    EmptyState,
    ErrorBox,
    FolderUploads,
    Loading,
    UploadPicks,
  ],
  templateUrl: './addons-tab.html',
  styleUrl: './addons-tab.css',
  host: { class: 'section' },
})
export class AddonsTab {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly toasts = inject(Toasts);
  private readonly confirm = inject(Confirm);
  private readonly replacer = viewChild.required<ElementRef<HTMLInputElement>>('replacer');
  private ids = 0;
  private replacing: string | null = null;

  protected readonly accept = ACCEPT;
  protected readonly addons = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.addons(params),
  });
  protected readonly picks = linkedSignal<string, Pick[]>({
    source: this.name,
    computation: () => [],
  });
  protected readonly fresh = linkedSignal<string, string[]>({
    source: this.name,
    computation: () => [],
  });
  protected readonly uploading = signal(false);
  protected readonly deleting = signal(false);

  protected readonly folder = computed(() => current(this.addons)?.folder ?? '');
  protected readonly title = computed(() => addonsTitle(current(this.addons)?.folder));
  protected readonly files = computed(() =>
    [...(current(this.addons)?.files ?? [])].sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }),
    ),
  );
  /** Ticked names; a reload keeps only the ones still in the folder. */
  protected readonly selected = linkedSignal<string[], string[]>({
    source: computed(() => this.files().map((file) => file.name)),
    computation: (names, previous) => stillThere(previous?.value ?? [], names),
  });
  protected readonly busy = computed(() => this.uploading() || this.deleting());
  protected readonly allSelected = computed(() =>
    allPicked(
      this.files().map((file) => file.name),
      this.selected(),
    ),
  );
  protected readonly folderLabel = computed(() =>
    this.folder()
      ? `${this.folder()}/ · ${plural(this.files().length, 'arquivo', 'arquivos')}`
      : '',
  );
  protected readonly failure = computed(() =>
    this.addons.error() ? errorMessage(this.addons.error()) : null,
  );

  protected add(files: File[]): void {
    this.picks.update((list) => {
      const next = [...list];
      for (const file of files) {
        next.push({
          id: ++this.ids,
          file,
          name: file.name,
          size: file.size,
          reason: rejection(file, next),
          status: 'pending',
          progress: 0,
          message: null,
        });
      }
      return next;
    });
  }

  protected removePick(id: number): void {
    this.picks.update((list) => list.filter((pick) => pick.id !== id));
  }

  protected clear(): void {
    this.picks.set([]);
  }

  /** One at a time, so the progress and the failures read per file. */
  protected async send(): Promise<void> {
    if (this.uploading()) {
      return;
    }
    const name = this.name();
    const queue = this.picks().filter(sendable);
    if (!queue.length) {
      return;
    }
    this.uploading.set(true);
    let sent = 0;
    let conflicts = 0;
    let failed = 0;
    for (const pick of queue) {
      this.update(pick.id, { status: 'uploading', progress: 0, message: null });
      try {
        await this.upload(this.api.addAddon(name, pick.file), pick.id);
        this.markFresh(pick.name);
        this.removePick(pick.id);
        sent++;
      } catch (error) {
        if (error instanceof HttpErrorResponse && error.status === 409) {
          conflicts++;
          this.update(pick.id, {
            status: 'conflict',
            message:
              'Já existe um arquivo com esse nome. Para trocar a versão, use “Substituir existente”.',
          });
        } else {
          failed++;
          this.update(pick.id, { status: 'error', message: `Falhou: ${errorMessage(error)}` });
        }
      }
    }
    this.uploading.set(false);
    this.addons.reload();
    if (sent) {
      this.toasts.ok(
        plural(sent, 'arquivo enviado', 'arquivos enviados'),
        'Vale no próximo início do servidor.',
      );
    }
    if (conflicts) {
      this.toasts.error(
        plural(conflicts, 'arquivo já existe', 'arquivos já existem'),
        'O backend recusou por conflito de nome. Use “Substituir” para trocar a versão existente.',
      );
    }
    if (failed) {
      this.toasts.error(
        plural(failed, 'envio falhou', 'envios falharam'),
        'Veja o motivo em cada arquivo da seleção.',
      );
    }
  }

  /** A pick whose name is taken: it replaces the file of the same name. */
  protected replacePick(pick: Pick): void {
    this.askReplace(pick.name, pick.file, pick.id);
  }

  protected chooseReplacement(current: string): void {
    this.replacing = current;
    this.replacer().nativeElement.click();
  }

  protected replacementChosen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const current = this.replacing;
    if (!file || !current) {
      return;
    }
    const why = rejection(file);
    if (why) {
      this.toasts.error(`${file.name} recusado`, `Motivo: ${why}. Nada foi substituído.`);
      return;
    }
    this.askReplace(current, file, null);
  }

  protected toggleAll(): void {
    this.selected.set(
      toggledAll(
        this.files().map((file) => file.name),
        this.selected(),
      ),
    );
  }

  /** One request per file, so one failure does not stop the others. */
  protected askDeleteSelected(): void {
    const name = this.name();
    const files = this.selected();
    if (!files.length || this.busy()) {
      return;
    }
    const count = plural(files.length, 'arquivo', 'arquivos');
    this.confirm.ask({
      title: `Excluir ${count}?`,
      body: `${files.length === 1 ? 'O arquivo selecionado será removido' : `Os ${count} selecionados serão removidos`} de ${this.folder()}/. A mudança vale no próximo início do servidor.`,
      confirmLabel: `Excluir ${count}`,
      closeFirst: true,
      run: async () => {
        this.deleting.set(true);
        const failed: string[] = [];
        for (const file of files) {
          try {
            await lastValueFrom(this.api.deleteAddon(name, file));
          } catch {
            failed.push(file);
          }
        }
        this.deleting.set(false);
        this.addons.reload();
        const removed = files.length - failed.length;
        if (removed) {
          this.toasts.ok(
            plural(removed, 'arquivo excluído', 'arquivos excluídos'),
            'Vale no próximo início do servidor.',
          );
        }
        if (failed.length) {
          this.toasts.error(
            plural(failed.length, 'exclusão falhou', 'exclusões falharam'),
            `Continuam na pasta: ${failed.join(', ')}.`,
          );
        }
      },
    });
  }

  protected askDelete(file: string): void {
    const name = this.name();
    this.confirm.ask({
      title: `Excluir ${file}?`,
      body: `O arquivo será removido de ${this.folder()}/. A mudança vale no próximo início do servidor.`,
      confirmLabel: 'Excluir',
      run: async () => {
        try {
          await lastValueFrom(this.api.deleteAddon(name, file));
          this.addons.reload();
          this.toasts.ok(
            'Arquivo excluído',
            `${file} removido. Vale no próximo início do servidor.`,
          );
        } catch (error) {
          this.toasts.error('Falha ao excluir', errorMessage(error));
        }
      },
    });
  }

  private askReplace(current: string, file: File, pickId: number | null): void {
    const name = this.name();
    this.confirm.ask({
      title: 'Substituir arquivo?',
      body: `O arquivo em ${this.folder()}/ será trocado pelo novo. Vale no próximo início do servidor.`,
      from: current,
      to: file.name,
      note:
        current !== file.name
          ? `Os nomes são diferentes: ${current} deixa de existir e ${file.name} entra com o próprio nome.`
          : null,
      confirmLabel: 'Substituir',
      run: async () => {
        try {
          await this.upload(this.api.replaceAddon(name, current, file), pickId);
          this.markFresh(file.name);
          if (pickId !== null) {
            this.removePick(pickId);
          }
          this.addons.reload();
          this.toasts.ok(
            'Arquivo substituído',
            `${current} → ${file.name}. Vale no próximo início do servidor.`,
          );
        } catch (error) {
          this.toasts.error('Falha ao substituir', errorMessage(error));
        }
      },
    });
  }

  private upload(request: Observable<HttpEvent<Addon>>, pickId: number | null): Promise<unknown> {
    return lastValueFrom(
      request.pipe(
        tap((event) => {
          if (pickId !== null && event.type === HttpEventType.UploadProgress && event.total) {
            this.update(pickId, { progress: Math.round((event.loaded / event.total) * 100) });
          }
        }),
      ),
    );
  }

  private update(id: number, patch: Partial<Pick>): void {
    this.picks.update((list) =>
      list.map((pick) => (pick.id === id ? { ...pick, ...patch } : pick)),
    );
  }

  private markFresh(file: string): void {
    this.fresh.update((names) => [...names, file]);
  }
}

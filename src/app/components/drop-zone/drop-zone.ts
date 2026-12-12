import { Component, output, signal } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';

/** Where jars come in: dragged onto it or chosen from the file picker, several at once. */
@Component({
  selector: 'app-drop-zone',
  imports: [TuiIcon],
  template: `
    <tui-icon icon="@tui.upload" />
    <div class="stack text">
      <span class="title">Arraste arquivos .jar para cá</span>
      <span class="note"
        >Vários de uma vez · até 512 MB cada · arquivos vazios ou que não são .jar são
        recusados</span
      >
    </div>
    <button class="btn btn-secondary" type="button" (click)="picker.click()">
      <tui-icon icon="@tui.folder-open" />Escolher arquivos
    </button>
    <input #picker type="file" multiple hidden (change)="chosen($event)" />
  `,
  host: {
    '[class.over]': 'over()',
    '(dragover)': '$event.preventDefault(); over.set(true)',
    '(dragleave)': 'over.set(false)',
    '(drop)': 'dropped($event)',
  },
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      padding: 18px;
      border-radius: var(--radius-md);
      border: 1px dashed var(--color-neutral-700);
    }
    :host.over {
      border-color: var(--color-accent);
      background: var(--color-accent-900);
    }
    :host > tui-icon {
      font-size: 24px;
      color: var(--color-accent);
    }
    .text {
      flex: 1 1 220px;
    }
    .title {
      font-size: 14px;
    }
  `,
})
export class DropZone {
  readonly files = output<File[]>();
  protected readonly over = signal(false);

  protected chosen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.length) {
      this.files.emit(files);
    }
  }

  protected dropped(event: DragEvent): void {
    event.preventDefault();
    this.over.set(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    if (files.length) {
      this.files.emit(files);
    }
  }
}

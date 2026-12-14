import { Component, computed, input, model, output } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Addon } from '../../api/types';
import { dateTime, fileSize } from '../../shared/format';
import { allPicked, toggled, toggledAll } from '../addons-tab/selection';

/** The jars in the server's folder, each with Replace and Delete, and a tick to act on many. */
@Component({
  selector: 'app-addon-table',
  imports: [TuiIcon],
  template: `
    <table class="table">
      <thead>
        <tr>
          <th class="pick">
            <input
              type="checkbox"
              title="Selecionar tudo"
              aria-label="Selecionar tudo"
              [checked]="all()"
              [indeterminate]="some()"
              [disabled]="disabled()"
              (change)="selected.set(toggledAll(names(), selected()))"
            />
          </th>
          <th>Arquivo</th>
          <th class="size">Tamanho</th>
          <th class="date">Modificado</th>
          <th class="date"><span class="sr-only">Ações</span></th>
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.name) {
          <tr [class.picked]="row.picked">
            <td class="pick">
              <input
                type="checkbox"
                [attr.aria-label]="'Selecionar ' + row.name"
                [checked]="row.picked"
                [disabled]="disabled()"
                (change)="selected.set(toggled(selected(), row.name))"
              />
            </td>
            <td>
              <div class="file">
                <tui-icon icon="@tui.file-archive" />
                <span [title]="row.name">{{ row.name }}</span>
                @if (row.fresh) {
                  <span class="tag tag-accent">novo</span>
                }
              </div>
            </td>
            <td class="soft">{{ row.size }}</td>
            <td class="soft">{{ row.modified }}</td>
            <td>
              <div class="actions">
                <button
                  class="btn btn-ghost row-action"
                  type="button"
                  [disabled]="disabled()"
                  (click)="replace.emit(row.name)"
                >
                  <tui-icon icon="@tui.arrow-left-right" />Substituir
                </button>
                <button
                  class="btn btn-ghost btn-icon delete"
                  type="button"
                  [title]="'Excluir ' + row.name"
                  [attr.aria-label]="'Excluir ' + row.name"
                  [disabled]="disabled()"
                  (click)="delete.emit(row.name)"
                >
                  <tui-icon icon="@tui.trash-2" />
                </button>
              </div>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
  host: { class: 'table-scroll' },
  styles: `
    table {
      min-width: 560px;
    }
    .pick {
      width: 36px;
    }
    .pick input {
      display: block;
      width: 16px;
      height: 16px;
      margin: 0;
      accent-color: var(--color-accent);
      cursor: pointer;
    }
    .pick input:disabled {
      cursor: default;
    }
    tr.picked td {
      background: color-mix(in srgb, var(--color-accent) 8%, transparent);
    }
    .size {
      width: 96px;
    }
    .date {
      width: 150px;
    }
    .file {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      font-size: 13px;
    }
    .file span:not(.tag) {
      overflow-wrap: anywhere;
    }
    .file tui-icon {
      flex: none;
      color: var(--color-neutral-500);
    }
    .file .tag {
      padding: 1px 6px;
      font-size: 10px;
    }
    .soft {
      font-size: 13px;
      color: var(--color-neutral-300);
      white-space: nowrap;
    }
    .actions {
      display: flex;
      gap: 2px;
      justify-content: flex-end;
    }
    .delete {
      width: 32px;
      height: 32px;
      color: var(--color-neutral-300);
    }
  `,
})
export class AddonTable {
  readonly files = input.required<Addon[]>();
  /** Names sent in this visit, marked "novo". */
  readonly fresh = input.required<string[]>();
  readonly disabled = input(false);
  /** Names ticked, kept by the tab so it can act on them. */
  readonly selected = model<string[]>([]);
  readonly replace = output<string>();
  readonly delete = output<string>();

  protected readonly toggled = toggled;
  protected readonly toggledAll = toggledAll;
  protected readonly names = computed(() => this.files().map((file) => file.name));
  protected readonly all = computed(() => allPicked(this.names(), this.selected()));
  protected readonly some = computed(() => !this.all() && this.selected().length > 0);

  protected readonly rows = computed(() =>
    this.files().map((file) => ({
      name: file.name,
      size: fileSize(file.size),
      modified: dateTime(file.modified),
      fresh: this.fresh().includes(file.name),
      picked: this.selected().includes(file.name),
    })),
  );
}

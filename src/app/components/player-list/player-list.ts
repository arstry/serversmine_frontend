import { Component, input } from '@angular/core';
import { EmptyState } from '../feedback/empty-state';

export interface ListCell {
  text: string;
  mono?: boolean;
  muted?: boolean;
}

/** A simple list from the server's files: operators, whitelist or bans. */
@Component({
  selector: 'app-player-list',
  imports: [EmptyState],
  template: `
    @if (rows().length) {
      <div class="table-scroll">
        <table class="table">
          <thead>
            <tr>
              @for (column of columns(); track column) {
                <th>{{ column }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track $index) {
              <tr>
                @for (cell of row; track $index) {
                  <td [class.mono]="cell.mono" [class.muted]="cell.muted">{{ cell.text }}</td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <app-empty-state icon="@tui.list" [title]="empty()" />
    }
  `,
  styles: `
    table {
      min-width: 560px;
    }
    td {
      font-size: 13px;
      overflow-wrap: anywhere;
    }
  `,
})
export class PlayerList {
  readonly columns = input.required<string[]>();
  readonly rows = input.required<ListCell[][]>();
  readonly empty = input.required<string>();
}

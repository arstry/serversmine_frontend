import { Component, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';

/** Nothing to show yet, and why. */
@Component({
  selector: 'app-empty-state',
  imports: [TuiIcon],
  template: `
    <tui-icon [icon]="icon()" />
    <div class="stack">
      <span class="title">{{ title() }}</span>
      @if (text()) {
        <span class="text">{{ text() }}</span>
      }
    </div>
  `,
  host: { class: 'well' },
  styles: `
    .title {
      font-size: 14px;
    }
    .text {
      font-size: 13px;
      color: var(--color-neutral-400);
      text-wrap: pretty;
    }
  `,
})
export class EmptyState {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly text = input('');
}

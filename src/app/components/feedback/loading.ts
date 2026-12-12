import { Component, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';

/** A spinner with what is being read. */
@Component({
  selector: 'app-loading',
  imports: [TuiIcon],
  template: `<tui-icon icon="@tui.loader-circle" class="spin" />{{ text() }}`,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 0;
      font-size: 13px;
      color: var(--color-neutral-400);
    }
  `,
})
export class Loading {
  readonly text = input.required<string>();
}

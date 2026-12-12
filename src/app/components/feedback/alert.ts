import { Component, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';

/** A failure that matters now, in the accent's warning tone. */
@Component({
  selector: 'app-alert',
  imports: [TuiIcon],
  template: `
    <tui-icon icon="@tui.circle-alert" />
    <div class="stack">
      <span class="what">{{ title() }}</span>
      <span class="mono why">{{ detail() }}</span>
    </div>
  `,
  host: { role: 'alert' },
  styles: `
    :host {
      display: flex;
      gap: 10px;
      align-items: flex-start;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      background: var(--color-accent-900);
      box-shadow: 0 0 0 1px var(--color-accent-700);
    }
    tui-icon {
      margin-top: 2px;
      color: var(--color-accent-200);
    }
    .what {
      font-size: 13px;
    }
    .why {
      font-size: 12px;
      color: var(--color-accent-200);
      overflow-wrap: anywhere;
    }
  `,
})
export class Alert {
  readonly title = input.required<string>();
  readonly detail = input.required<string>();
}

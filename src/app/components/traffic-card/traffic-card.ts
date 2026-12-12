import { Component, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';

export interface TrafficRow {
  icon: string;
  label: string;
  value: string;
}

/** Two running totals, such as received and sent. */
@Component({
  selector: 'app-traffic-card',
  imports: [TuiIcon],
  template: `
    <span class="eyebrow">{{ label() }}</span>
    <div class="rows">
      @for (row of rows(); track row.label) {
        <tui-icon [icon]="row.icon" /><span class="name">{{ row.label }}</span
        ><span class="value num">{{ row.value }}</span>
      }
    </div>
    <span class="hint">{{ hint() }}</span>
  `,
  host: { class: 'panel' },
  styles: `
    :host {
      gap: 6px;
    }
    .rows {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 4px 8px;
      align-items: center;
      font-size: 13px;
    }
    tui-icon {
      color: var(--color-accent);
    }
    .name {
      color: var(--color-neutral-300);
    }
    .value {
      font-size: 16px;
    }
  `,
})
export class TrafficCard {
  readonly label = input.required<string>();
  readonly rows = input.required<TrafficRow[]>();
  readonly hint = input.required<string>();
}

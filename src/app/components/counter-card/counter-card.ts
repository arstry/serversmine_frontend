import { Component, input } from '@angular/core';

/** One number with what it counts. */
@Component({
  selector: 'app-counter-card',
  template: `
    <span class="eyebrow">{{ label() }}</span>
    <span class="value num">{{ value() }}</span>
    <span class="hint">{{ hint() }}</span>
  `,
  host: { class: 'panel' },
  styles: `
    :host {
      gap: 6px;
    }
    .value {
      font-size: 24px;
      font-weight: 500;
    }
  `,
})
export class CounterCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input.required<string>();
}

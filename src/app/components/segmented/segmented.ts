import { Component, input, output } from '@angular/core';

export interface SegmentedOption<T> {
  value: T;
  label: string;
  /** Shown after the label, e.g. how many items the option lists. */
  count?: number | string;
  /** Unsaved changes behind this option. */
  dirty?: boolean;
}

let names = 0;

/** One choice out of a few, as Nocturne's segmented radio group. */
@Component({
  selector: 'app-segmented',
  template: `
    <div class="seg" role="radiogroup" [attr.aria-label]="label()">
      @for (option of options(); track option.value) {
        <label
          class="seg-opt"
          [class.mono]="mono()"
          [style.opacity]="dimmed() && option.value !== value() ? 0.6 : 1"
        >
          <input
            type="radio"
            [name]="name"
            [checked]="option.value === value()"
            [disabled]="disabled()"
            (change)="picked.emit(option.value)"
          />{{ option.label }}
          @if (option.count !== undefined) {
            <span class="count num">{{ option.count }}</span>
          }
          @if (option.dirty) {
            <span class="dot" title="Alterações não salvas"></span>
          }
        </label>
      }
    </div>
  `,
  styles: `
    .seg {
      flex-wrap: wrap;
    }
    :host(.small) .seg-opt {
      padding: 6px 10px;
      font-size: 12px;
      color: var(--color-text);
    }
    .count {
      font-size: 11px;
      color: var(--color-neutral-400);
    }
  `,
})
export class Segmented<T> {
  readonly options = input.required<SegmentedOption<T>[]>();
  readonly value = input<T | undefined>();
  readonly label = input.required<string>();
  readonly disabled = input(false);
  /** While a choice is being saved: the others fade. */
  readonly dimmed = input(false);
  readonly mono = input(false);
  readonly picked = output<T>();

  protected readonly name = `seg-${++names}`;
}

import { Component, input, output } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';

/** Something could not be read: what, the backend's reason, and a way to try again. */
@Component({
  selector: 'app-error-box',
  imports: [TuiIcon],
  template: `
    <span class="what"><tui-icon icon="@tui.circle-alert" />{{ title() }}</span>
    <span class="mono why">{{ detail() }}</span>
    @if (retryable()) {
      <div>
        <button class="btn btn-secondary" type="button" (click)="retry.emit()">
          <tui-icon icon="@tui.rotate-cw" />Tentar de novo
        </button>
      </div>
    }
  `,
  host: { '[class.panel]': '!inline()', '[class.inline]': 'inline()' },
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    :host.inline {
      gap: 2px;
      font-size: 13px;
    }
    .what {
      display: flex;
      gap: 8px;
      align-items: center;
      font-size: 14px;
    }
    :host.inline .what {
      font-size: 13px;
    }
    .what tui-icon {
      color: var(--color-accent-200);
    }
    .why {
      font-size: 12px;
      color: var(--color-neutral-300);
      overflow-wrap: anywhere;
    }
    :host.inline .why {
      color: var(--color-accent-200);
    }
  `,
})
export class ErrorBox {
  readonly title = input.required<string>();
  readonly detail = input.required<string>();
  readonly retryable = input(false);
  /** Inside a card, without a surface of its own. */
  readonly inline = input(false);
  readonly retry = output();
}

import { Component, input } from '@angular/core';
import { TuiTitle } from '@taiga-ui/core';
import { TuiCardLarge } from '@taiga-ui/layout';

/** One number with its label and a hint; extra content (a bar, details) goes below. */
@Component({
  selector: 'app-metric-tile',
  imports: [TuiCardLarge, TuiTitle],
  template: `
    <div tuiCardLarge appearance="floating" class="flex h-full flex-col gap-2">
      <span tuiTitle>
        <span tuiSubtitle>{{ label() }}</span>
        {{ value() }}
        @if (hint()) {
          <span tuiSubtitle>{{ hint() }}</span>
        }
      </span>
      <ng-content />
    </div>
  `,
})
export class MetricTile {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input('');
}

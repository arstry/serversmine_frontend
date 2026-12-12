import { Component, computed, input } from '@angular/core';
import { HostMetrics } from '../../api/types';
import { percent } from '../../shared/format';
import { Sparkline } from '../sparkline/sparkline';

/** CPU: share of the whole machine, the cores that share means, and its history. */
@Component({
  selector: 'app-cpu-card',
  imports: [Sparkline],
  template: `
    <div class="head">
      <span class="eyebrow">CPU</span><span class="hint">{{ peak() }}</span>
    </div>
    <div class="value">
      <span class="big">{{ value() }}</span
      ><span class="muted">do total</span>
    </div>
    <span class="detail">≈ {{ coresInUse() }} de {{ cpu().cores }} núcleos em uso</span>
    <app-sparkline [values]="history()" [max]="scale()" />
    <span class="hint">{{ historyLabel() }}</span>
  `,
  host: { class: 'panel metric-card' },
})
export class CpuCard {
  readonly cpu = input.required<HostMetrics['cpu']>();
  /** Recent percentages, oldest first. */
  readonly history = input.required<number[]>();
  readonly historyLabel = input.required<string>();

  protected readonly value = computed(() => percent(this.cpu().percent));
  protected readonly coresInUse = computed(() =>
    ((this.cpu().percent / 100) * this.cpu().cores).toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
  );
  /** Headroom above the peak, and at least 5%, so a quiet machine is not a flat line at the top. */
  protected readonly scale = computed(() => Math.max(5, ...this.history()) * 1.2);
  protected readonly peak = computed(() =>
    this.history().length > 1 ? `pico ${percent(Math.max(...this.history()))}` : '',
  );
}

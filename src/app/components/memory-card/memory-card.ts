import { Component, computed, input, signal } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { HostMetrics } from '../../api/types';
import { bytes, percent } from '../../shared/format';
import { Sparkline } from '../sparkline/sparkline';

/** Memory: used of total, its history, and what it is made of. */
@Component({
  selector: 'app-memory-card',
  imports: [Sparkline, TuiIcon],
  template: `
    <div class="head">
      <span class="eyebrow">Memória</span><span class="hint">{{ peak() }}</span>
    </div>
    <div class="value">
      <span class="big">{{ used() }}</span
      ><span class="muted">de {{ limit() }}</span>
    </div>
    <div class="usage">
      <div class="bar"><div [style.width]="share() + '%'"></div></div>
      <span class="detail">{{ sharePercent() }} da RAM total</span>
    </div>
    <app-sparkline [values]="history()" [max]="scale()" />
    <div class="foot">
      <span class="hint">{{ historyLabel() }}</span>
      <button
        class="btn btn-ghost compact"
        type="button"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        {{ open() ? 'Ocultar composição' : 'Ver composição' }}
        <tui-icon [icon]="open() ? '@tui.chevron-up' : '@tui.chevron-down'" />
      </button>
    </div>
    @if (open()) {
      <div class="parts">
        <div class="stacked">
          <div class="anon" [style.width]="parts().anon"></div>
          <div class="file" [style.width]="parts().file"></div>
        </div>
        <div class="legend">
          <span><i class="anon"></i>Processo (anon)</span><span class="num">{{ anon() }}</span>
          <span><i class="file"></i>Cache de arquivos (file)</span
          ><span class="num">{{ file() }}</span>
        </div>
      </div>
    }
  `,
  host: { class: 'panel metric-card' },
  styles: `
    .usage {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .bar {
      height: 6px;
      border-radius: 3px;
      background: var(--color-neutral-800);
      overflow: hidden;
    }
    .bar > div {
      height: 100%;
      border-radius: 3px;
      background: var(--color-accent);
      transition: width 0.4s;
    }
    .foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .parts {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 4px;
    }
    .stacked {
      display: flex;
      gap: 2px;
      height: 6px;
      border-radius: 3px;
      overflow: hidden;
    }
    .anon {
      background: var(--color-accent);
    }
    .file {
      background: var(--color-neutral-600);
    }
    .legend {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 4px 12px;
      font-size: 12px;
    }
    .legend > span:nth-child(odd) {
      display: flex;
      align-items: center;
      gap: 7px;
      color: var(--color-neutral-300);
    }
    .legend i {
      width: 8px;
      height: 8px;
      border-radius: 2px;
    }
  `,
})
export class MemoryCard {
  readonly memory = input.required<HostMetrics['memory']>();
  /** Recent bytes used, oldest first. */
  readonly history = input.required<number[]>();
  readonly historyLabel = input.required<string>();

  protected readonly open = signal(false);
  protected readonly used = computed(() => bytes(this.memory().used));
  protected readonly limit = computed(() => bytes(this.memory().limit));
  protected readonly share = computed(() => (this.memory().used / this.memory().limit) * 100);
  protected readonly sharePercent = computed(() => percent(this.share()));
  protected readonly anon = computed(() => bytes(this.memory().anon));
  protected readonly file = computed(() => bytes(this.memory().file));
  protected readonly parts = computed(() => {
    const { anon, file } = this.memory();
    const total = anon + file || 1;
    return {
      anon: `${((anon / total) * 100).toFixed(1)}%`,
      file: `${((file / total) * 100).toFixed(1)}%`,
    };
  });
  protected readonly scale = computed(() => Math.max(...this.history(), this.memory().used) * 1.15);
  protected readonly peak = computed(() =>
    this.history().length > 1 ? `pico ${bytes(Math.max(...this.history()))}` : '',
  );
}

import { Component, computed, input } from '@angular/core';

const WIDTH = 300;
const HEIGHT = 56;
/** Room for a full history, so the line grows from the right as samples come in. */
const SLOTS = 60;

/** The recent history of one value, as a line over a filled area. */
@Component({
  selector: 'app-sparkline',
  template: `
    <svg viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true">
      <polygon [attr.points]="shape().area" />
      <polyline [attr.points]="shape().line" />
    </svg>
  `,
  styles: `
    svg {
      display: block;
      width: 100%;
      height: 56px;
    }
    polygon {
      fill: var(--color-accent-900);
    }
    polyline {
      fill: none;
      stroke: var(--color-accent);
      stroke-width: 1.5;
      vector-effect: non-scaling-stroke;
    }
  `,
})
export class Sparkline {
  readonly values = input.required<number[]>();
  /** The value drawn at the top. */
  readonly max = input.required<number>();

  protected readonly shape = computed(() => {
    const values = this.values();
    if (values.length < 2) {
      return { line: '', area: '' };
    }
    const step = WIDTH / (SLOTS - 1);
    const last = values.length - 1;
    const points = values.map((value, i) => {
      const x = WIDTH - (last - i) * step;
      const y = HEIGHT - 2 - Math.min(1, value / this.max()) * (HEIGHT - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const start = (WIDTH - last * step).toFixed(1);
    return {
      line: points.join(' '),
      area: `${start},${HEIGHT} ${points.join(' ')} ${WIDTH},${HEIGHT}`,
    };
  });
}

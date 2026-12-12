import { Component, computed, inject, input } from '@angular/core';
import { ServersApi } from '../../api/servers-api';
import { bytes, percent } from '../../shared/format';
import { poll } from '../../shared/poll';

/** CPU and memory in one line, read every few seconds while the server runs. */
@Component({
  selector: 'app-resource-summary',
  template: `
    @if (running()) {
      <span class="text-sm opacity-70">
        @if (metrics.value()?.cpu; as cpu) {
          CPU {{ percent(cpu.percent) }} · Memória {{ bytes(metrics.value()?.memory?.used) }}
        } @else {
          Lendo recursos…
        }
      </span>
    }
  `,
})
export class ResourceSummary {
  readonly name = input.required<string>();
  readonly running = input.required<boolean>();

  private readonly api = inject(ServersApi);

  protected readonly metrics = poll(
    () => this.api.metrics(this.name()),
    5000,
    computed(() => !this.running()),
    this.name,
  );

  protected readonly bytes = bytes;
  protected readonly percent = percent;
}

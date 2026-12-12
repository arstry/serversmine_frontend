import { Component, inject, input, signal } from '@angular/core';
import { TuiButton } from '@taiga-ui/core';
import { TuiButtonLoading, TuiProgress } from '@taiga-ui/kit';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { bytes, count, percent } from '../../shared/format';
import { poll } from '../../shared/poll';
import { MetricTile } from '../metric-tile/metric-tile';

/** The server's CPU, memory, threads, network and disk, read every few seconds. */
@Component({
  selector: 'app-resource-usage',
  imports: [MetricTile, TuiButton, TuiButtonLoading, TuiProgress],
  templateUrl: './resource-usage.html',
})
export class ResourceUsage {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);

  protected readonly period = 5;
  protected readonly paused = signal(false);
  protected readonly details = signal(false);
  protected readonly metrics = poll(() => this.api.metrics(this.name()), this.period * 1000, this.paused, this.name);

  protected readonly bytes = bytes;
  protected readonly count = count;
  protected readonly percent = percent;
  protected readonly errorMessage = errorMessage;
}

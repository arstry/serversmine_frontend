import { Component, computed, inject } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { errorMessage } from '../../api/servers-api';
import { MetricsStore } from '../../state/metrics-store';
import { bytes, clock, count, span } from '../../shared/format';
import { Alert } from '../feedback/alert';
import { Loading } from '../feedback/loading';
import { CounterCard } from '../counter-card/counter-card';
import { CpuCard } from '../cpu-card/cpu-card';
import { MemoryCard } from '../memory-card/memory-card';
import { TrafficCard, TrafficRow } from '../traffic-card/traffic-card';

/** Home: the whole machine's usage, whether the servers run or not. */
@Component({
  selector: 'app-resources-page',
  imports: [TuiIcon, Alert, Loading, CpuCard, MemoryCard, CounterCard, TrafficCard],
  templateUrl: './resources-page.html',
  styleUrl: './resources-page.css',
})
export class ResourcesPage {
  protected readonly metrics = inject(MetricsStore);

  protected readonly status = computed(() => {
    const at = this.metrics.hostAt();
    if (this.metrics.paused()) {
      return `Atualização pausada${at ? ` · última leitura às ${clock(at)}` : ''}`;
    }
    if (this.metrics.hostLoading() && this.metrics.host()) {
      return 'Lendo… mostrando a última leitura';
    }
    return `Atualiza a cada 5 s${at ? ` · lido às ${clock(at)}` : ''}`;
  });
  protected readonly error = computed(() =>
    this.metrics.hostError() ? errorMessage(this.metrics.hostError()) : null,
  );
  protected readonly firstLoad = computed(() => !this.metrics.host() && !this.metrics.hostError());

  protected readonly cpuHistory = computed(() =>
    this.metrics.history().map((sample) => sample.cpu),
  );
  protected readonly memoryHistory = computed(() =>
    this.metrics.history().map((sample) => sample.memory),
  );
  protected readonly historyLabel = computed(() => {
    const history = this.metrics.history();
    return history.length > 1
      ? `Últimos ${span(history[history.length - 1].at - history[0].at)} desde que o painel abriu`
      : 'Coletando histórico…';
  });

  protected readonly threads = computed(() => count(this.metrics.host()?.threads));
  protected readonly network = computed<TrafficRow[]>(() => [
    {
      icon: '@tui.arrow-down',
      label: 'Recebidos',
      value: bytes(this.metrics.host()?.network.received),
    },
    { icon: '@tui.arrow-up', label: 'Enviados', value: bytes(this.metrics.host()?.network.sent) },
  ]);
  protected readonly disk = computed<TrafficRow[]>(() => [
    { icon: '@tui.download', label: 'Lidos', value: bytes(this.metrics.host()?.disk.read) },
    { icon: '@tui.upload', label: 'Escritos', value: bytes(this.metrics.host()?.disk.written) },
  ]);
}

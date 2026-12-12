import { Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TuiButton, TuiTitle } from '@taiga-ui/core';
import { TuiTabs } from '@taiga-ui/kit';
import { TuiHeader } from '@taiga-ui/layout';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { ConfigEditor } from '../config-editor/config-editor';
import { DifficultyPicker } from '../difficulty-picker/difficulty-picker';
import { LifecycleActions } from '../lifecycle-actions/lifecycle-actions';
import { LogViewer } from '../log-viewer/log-viewer';
import { PlayersPanel } from '../players-panel/players-panel';
import { PropertiesEditor } from '../properties-editor/properties-editor';
import { ResourceUsage } from '../resource-usage/resource-usage';
import { StatusBadge } from '../status-badge/status-badge';

/** One server's page; its name comes from the route (/servers/:name). */
@Component({
  selector: 'app-server-detail',
  imports: [
    RouterLink,
    TuiButton,
    TuiTitle,
    TuiTabs,
    TuiHeader,
    ConfigEditor,
    DifficultyPicker,
    LifecycleActions,
    LogViewer,
    PlayersPanel,
    PropertiesEditor,
    ResourceUsage,
    StatusBadge,
  ],
  templateUrl: './server-detail.html',
})
export class ServerDetail {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);

  protected readonly tab = signal(0);
  protected readonly status = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.status(params),
  });
  protected readonly errorMessage = errorMessage;
}

import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TuiButton, TuiLoader, TuiTitle } from '@taiga-ui/core';
import { TuiCardLarge, TuiHeader } from '@taiga-ui/layout';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { ServerStatus } from '../../api/types';
import { LifecycleActions } from '../lifecycle-actions/lifecycle-actions';
import { ResourceSummary } from '../resource-summary/resource-summary';
import { StatusBadge } from '../status-badge/status-badge';

/** Home page: one card per server with its state and lifecycle buttons. */
@Component({
  selector: 'app-server-list',
  imports: [RouterLink, TuiButton, TuiLoader, TuiTitle, TuiCardLarge, TuiHeader, LifecycleActions, ResourceSummary, StatusBadge],
  templateUrl: './server-list.html',
})
export class ServerList {
  private readonly api = inject(ServersApi);

  protected readonly servers = rxResource({ stream: () => this.api.list() });
  protected readonly errorMessage = errorMessage;

  protected replace(status: ServerStatus): void {
    this.servers.update((servers) =>
      servers?.map((server) => (server.name === status.name ? status : server)),
    );
  }
}

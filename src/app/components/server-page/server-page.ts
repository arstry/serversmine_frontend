import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TuiIcon } from '@taiga-ui/core';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { ServersStore } from '../../state/servers-store';
import { AddonsTab } from '../addons-tab/addons-tab';
import { ConfigTab } from '../config-tab/config-tab';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';
import { LogsTab } from '../logs-tab/logs-tab';
import { PlayersTab } from '../players-tab/players-tab';
import { PropertiesTab } from '../properties-tab/properties-tab';
import { ServerHeader } from '../server-header/server-header';
import { ServerTabs, Tab, TABS } from '../server-tabs/server-tabs';
import { current } from '../../shared/resource';

/** One server: its header, its tabs and the current tab (from the route). */
@Component({
  selector: 'app-server-page',
  imports: [
    RouterLink,
    TuiIcon,
    ErrorBox,
    Loading,
    ServerHeader,
    ServerTabs,
    PlayersTab,
    LogsTab,
    ConfigTab,
    PropertiesTab,
    AddonsTab,
  ],
  templateUrl: './server-page.html',
  styleUrl: './server-page.css',
})
export class ServerPage {
  readonly name = input.required<string>();
  readonly tab = input<string>();

  private readonly api = inject(ServersApi);
  private readonly store = inject(ServersStore);

  protected readonly current = computed<Tab>(() =>
    TABS.includes(this.tab() as Tab) ? (this.tab() as Tab) : 'players',
  );
  protected readonly detail = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.status(params),
  });
  protected readonly notFound = computed(
    () =>
      this.detail.error() instanceof HttpErrorResponse &&
      (this.detail.error() as HttpErrorResponse).status === 404,
  );
  protected readonly notFoundDetail = computed(() =>
    this.notFound() ? errorMessage(this.detail.error()) : '',
  );
  protected readonly others = computed(() =>
    (this.store.servers() ?? []).map((server) => server.name),
  );
  protected readonly known = computed(() => !!this.store.server(this.name()));
  protected readonly loading = computed(
    () =>
      !this.notFound() &&
      !this.known() &&
      !this.detail.error() &&
      (this.detail.isLoading() || this.store.loading()),
  );
  protected readonly failure = computed(() =>
    this.detail.error() && !this.notFound() ? errorMessage(this.detail.error()) : null,
  );

  constructor() {
    effect(() => {
      const status = current(this.detail);
      if (status) {
        this.store.merge(status);
      }
    });
  }
}

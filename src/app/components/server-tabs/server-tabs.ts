import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TuiIcon } from '@taiga-ui/core';
import { ServersApi } from '../../api/servers-api';
import { Drafts } from '../../state/drafts';
import { current } from '../../shared/resource';

export const TABS = ['players', 'logs', 'config', 'properties', 'addons'] as const;
export type Tab = (typeof TABS)[number];

/** "plugins" → "Plugins": the addons tab is named after the server's folder. */
export function addonsTitle(folder: string | undefined): string {
  if (folder === 'plugins') {
    return 'Plugins';
  }
  if (folder === 'mods') {
    return 'Mods';
  }
  return folder ? folder[0].toUpperCase() + folder.slice(1) : 'Complementos';
}

/** The server's functions, one tab each; a dot marks unsaved edits. */
@Component({
  selector: 'app-server-tabs',
  imports: [RouterLink, TuiIcon],
  template: `
    @for (tab of tabs(); track tab.key) {
      <a
        [routerLink]="['/servers', name(), tab.key]"
        [class.current]="tab.key === current()"
        [attr.aria-current]="tab.key === current() ? 'page' : null"
      >
        <tui-icon [icon]="tab.icon" />{{ tab.label }}
        @if (tab.dirty) {
          <span class="dot" title="Alterações não salvas"></span>
        }
      </a>
    }
  `,
  host: { role: 'navigation', 'aria-label': 'Funções do servidor' },
  styles: `
    :host {
      display: flex;
      gap: 2px;
      overflow-x: auto;
      background: linear-gradient(
          to right,
          transparent,
          var(--color-divider) 48px,
          var(--color-divider) calc(100% - 48px),
          transparent
        )
        no-repeat bottom / 100% 1px;
    }
    a {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 12px 10px;
      font-size: 14px;
      white-space: nowrap;
      text-decoration: none;
      color: var(--color-neutral-400);
      border-bottom: 2px solid transparent;
    }
    a:hover,
    a.current {
      color: var(--color-text);
    }
    a.current {
      border-bottom-color: var(--color-accent);
    }
  `,
})
export class ServerTabs {
  readonly name = input.required<string>();
  readonly current = input.required<Tab>();

  private readonly api = inject(ServersApi);
  private readonly drafts = inject(Drafts);
  private readonly addons = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.addons(params),
  });

  protected readonly tabs = computed(() => {
    const name = this.name();
    return [
      { key: 'players', label: 'Players', icon: '@tui.users', dirty: false },
      { key: 'logs', label: 'Logs', icon: '@tui.square-terminal', dirty: false },
      {
        key: 'config',
        label: 'Configuração',
        icon: '@tui.sliders-horizontal',
        dirty: this.drafts.dirty(`${name}:config:`),
      },
      {
        key: 'properties',
        label: 'Propriedades',
        icon: '@tui.list',
        dirty: this.drafts.dirty(`${name}:properties:`),
      },
      {
        key: 'addons',
        label: addonsTitle(current(this.addons)?.folder),
        icon: '@tui.puzzle',
        dirty: false,
      },
    ];
  });
}

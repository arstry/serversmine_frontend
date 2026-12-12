import { Component, computed, inject, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { ServersStore } from '../../state/servers-store';
import { ACTIONS, BUSY_ICON, statusMeta } from '../../shared/status';
import { DifficultyPicker } from '../difficulty-picker/difficulty-picker';
import { LifecycleActions } from '../lifecycle-actions/lifecycle-actions';

/** The server's name and state, its lifecycle and its difficulty. */
@Component({
  selector: 'app-server-header',
  imports: [TuiIcon, LifecycleActions, DifficultyPicker],
  template: `
    <div class="title-line">
      <h1>{{ name() }}</h1>
      <span class="state"
        ><tui-icon
          [icon]="state().icon"
          [class.spin]="state().spin"
          [style.color]="state().color"
        />{{ state().label }}</span
      >
      <span class="mono desc">{{ state().desc }}</span>
    </div>
    <div class="controls">
      <app-lifecycle-actions [name]="name()" />
      <app-difficulty-picker [name]="name()" />
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    h1 {
      font-size: 34px;
      margin: 0;
    }
    .state {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 14px;
    }
    .state tui-icon {
      font-size: 17px;
    }
    .desc {
      font-size: 13px;
      color: var(--color-neutral-400);
    }
    .controls {
      display: flex;
      flex-wrap: wrap;
      gap: 18px 40px;
      align-items: flex-start;
    }
  `,
})
export class ServerHeader {
  readonly name = input.required<string>();
  private readonly store = inject(ServersStore);

  protected readonly state = computed(() => {
    const server = this.store.server(this.name());
    const busy = this.store.busy()[this.name()];
    const meta = statusMeta(server?.state);
    return {
      icon: busy ? BUSY_ICON : meta.icon,
      color: busy ? 'var(--color-accent)' : meta.color,
      spin: !!busy,
      label: busy ? `Ocupado — ${ACTIONS[busy.action].busy.toLowerCase()}` : meta.label,
      desc: server?.status || 'Sem container',
    };
  });
}

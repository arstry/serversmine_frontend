import { Component, computed, inject, input } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Action } from '../../api/types';
import { ServersStore } from '../../state/servers-store';
import { elapsed } from '../../shared/format';
import { ACTIONS, BUSY_ICON } from '../../shared/status';

/** Start or Stop/Restart, and Rebuild; one action at a time per server. */
@Component({
  selector: 'app-lifecycle-actions',
  imports: [TuiIcon],
  template: `
    <span class="eyebrow">Ciclo de vida</span>
    <div class="buttons">
      @for (button of buttons(); track button.action) {
        <button
          type="button"
          class="btn"
          [class.btn-primary]="button.action === 'start'"
          [class.btn-secondary]="button.action !== 'start'"
          [disabled]="!!busy()"
          [title]="button.title"
          (click)="store.act(name(), button.action)"
        >
          <tui-icon [icon]="button.icon" [class.spin]="button.running" />{{ button.label }}
        </button>
      }
    </div>
    <span class="line-note" [class.busy]="!!busy()">
      <tui-icon [icon]="note().icon" />{{ note().text }}
    </span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .buttons .btn {
      min-height: 36px;
    }
    .line-note {
      max-width: 520px;
    }
  `,
})
export class LifecycleActions {
  readonly name = input.required<string>();
  protected readonly store = inject(ServersStore);

  protected readonly busy = computed(() => this.store.busy()[this.name()]);
  private readonly running = computed(() => this.store.server(this.name())?.state === 'running');

  protected readonly buttons = computed(() => {
    const busy = this.busy();
    const actions: Action[] = this.running()
      ? ['stop', 'restart', 'rebuild']
      : ['start', 'rebuild'];
    return actions.map((action) => {
      const meta = ACTIONS[action];
      const running = busy?.action === action;
      return {
        action,
        title: meta.title,
        running,
        icon: running ? BUSY_ICON : meta.icon,
        label: running ? `${meta.busy}… ${elapsed(this.store.now() - busy.started)}` : meta.label,
      };
    });
  });

  protected readonly note = computed(() => {
    const busy = this.busy();
    if (busy) {
      return {
        icon: '@tui.hourglass',
        text:
          busy.action === 'rebuild'
            ? 'Reconstruindo a imagem — pode levar alguns minutos. Nenhuma outra ação é aceita até terminar.'
            : 'Aguardando o Docker. Nenhuma outra ação é aceita até terminar.',
      };
    }
    return this.running()
      ? {
          icon: '@tui.users',
          text: 'Parar e Rebuild desconectam quem estiver jogando. Reiniciar não aplica mudanças de env.',
        }
      : {
          icon: '@tui.info',
          text: 'Iniciar aplica mudanças de env, recriando o container se preciso.',
        };
  });
}

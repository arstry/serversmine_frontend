import { Component, computed, input } from '@angular/core';
import { TuiBadge } from '@taiga-ui/kit';

const LABELS: Record<string, string> = {
  running: 'Rodando',
  exited: 'Parado',
  created: 'Criado',
  restarting: 'Reiniciando',
  paused: 'Pausado',
  dead: 'Com falha',
  absent: 'Não criado',
};

/** A container state as a colored badge. */
@Component({
  selector: 'app-status-badge',
  imports: [TuiBadge],
  template: `<span tuiBadge [appearance]="appearance()">{{ label() }}</span>`,
})
export class StatusBadge {
  readonly state = input.required<string>();

  protected readonly label = computed(() => LABELS[this.state()] ?? this.state());
  protected readonly appearance = computed(() => {
    switch (this.state()) {
      case 'running':
        return 'positive';
      case 'exited':
      case 'dead':
        return 'negative';
      case 'absent':
        return 'neutral';
      default:
        return 'warning';
    }
  });
}

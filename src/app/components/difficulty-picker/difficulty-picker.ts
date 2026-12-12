import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { finalize } from 'rxjs';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Difficulty } from '../../api/types';
import { Drafts } from '../../state/drafts';
import { ServersStore } from '../../state/servers-store';
import { Toasts } from '../../state/toasts';
import { Segmented, SegmentedOption } from '../segmented/segmented';
import { current } from '../../shared/resource';

const LEVELS: SegmentedOption<Difficulty>[] = [
  { value: 'peaceful', label: 'Pacífico' },
  { value: 'easy', label: 'Fácil' },
  { value: 'normal', label: 'Normal' },
  { value: 'hard', label: 'Difícil' },
];

/**
 * The server's difficulty, as world.properties holds it. Shares that file's
 * values with the Propriedades tab, so a save in either shows in both.
 */
@Component({
  selector: 'app-difficulty-picker',
  imports: [Segmented, TuiIcon],
  template: `
    <span class="eyebrow">Dificuldade</span>
    <app-segmented
      label="Dificuldade"
      [options]="levels"
      [value]="current()"
      [disabled]="disabled()"
      [dimmed]="saving() !== null"
      (picked)="choose($event)"
    />
    <span class="line-note" [class.done]="!!applied()">
      <tui-icon [icon]="note().icon" [class.spin]="saving() !== null" />{{ note().text }}
    </span>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }
    .line-note {
      max-width: 360px;
    }
  `,
})
export class DifficultyPicker {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly store = inject(ServersStore);
  private readonly drafts = inject(Drafts);
  private readonly toasts = inject(Toasts);

  protected readonly levels = LEVELS;
  private readonly key = computed(() => `${this.name()}:properties:world`);
  private readonly world = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.properties(params, 'world'),
  });

  protected readonly saving = signal<Difficulty | null>(null);
  /** How the last change was applied: now (running) or on the next start. */
  protected readonly applied = signal<'now' | 'next' | null>(null);

  protected readonly current = computed(
    () => this.saving() ?? (this.drafts.base(this.key())?.['difficulty'] as Difficulty | undefined),
  );
  protected readonly disabled = computed(
    () =>
      this.saving() !== null || !!this.store.busy()[this.name()] || !this.drafts.base(this.key()),
  );

  protected readonly note = computed(() => {
    if (this.saving() !== null) {
      return { icon: '@tui.loader-circle', text: 'Salvando…' };
    }
    if (this.applied() === 'now') {
      return { icon: '@tui.circle-check', text: 'Aplicada agora, em todas as dimensões.' };
    }
    if (this.applied() === 'next') {
      return { icon: '@tui.circle-check', text: 'Salva — vale no próximo início.' };
    }
    return {
      icon: '@tui.info',
      text: this.store.running(this.name())
        ? 'Servidor rodando: a troca vale na hora.'
        : 'Servidor parado: a troca vale no próximo início.',
    };
  });

  constructor() {
    effect(() => {
      const values = current(this.world);
      if (values) {
        this.drafts.setBase(this.key(), values);
      }
    });
    // A lifecycle action or another server makes the last note stale
    effect(() => {
      this.name();
      this.store.settled()[this.name()];
      this.applied.set(null);
    });
  }

  protected choose(level: Difficulty): void {
    if (this.saving() !== null) {
      return;
    }
    const name = this.name();
    const label = LEVELS.find((option) => option.value === level)?.label;
    this.saving.set(level);
    this.api
      .difficulty(name, level)
      .pipe(finalize(() => this.saving.set(null)))
      .subscribe({
        next: (result) => {
          this.drafts.patchBase(`${name}:properties:world`, { difficulty: result.difficulty });
          this.applied.set(result.appliedNow ? 'now' : 'next');
          this.toasts.ok(
            `Dificuldade: ${label}`,
            result.appliedNow
              ? 'Aplicada agora, em todas as dimensões.'
              : 'Servidor parado: salva em world.properties e aplicada no próximo início.',
          );
        },
        error: (error) =>
          this.toasts.error(
            'Não foi possível alterar a dificuldade',
            `${errorMessage(error)} — o valor anterior foi mantido.`,
          ),
      });
  }
}

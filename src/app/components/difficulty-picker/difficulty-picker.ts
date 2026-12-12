import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiNotificationService } from '@taiga-ui/core';
import { TuiSegmented } from '@taiga-ui/kit';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Difficulty } from '../../api/types';

const LEVELS: { value: Difficulty; label: string }[] = [
  { value: 'peaceful', label: 'Pacífico' },
  { value: 'easy', label: 'Fácil' },
  { value: 'normal', label: 'Normal' },
  { value: 'hard', label: 'Difícil' },
];

/** The server's difficulty, read from and saved to world.properties by the backend. */
@Component({
  selector: 'app-difficulty-picker',
  imports: [TuiSegmented],
  templateUrl: './difficulty-picker.html',
})
export class DifficultyPicker {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly notifications = inject(TuiNotificationService);

  protected readonly levels = LEVELS;
  protected readonly world = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.properties(params, 'world'),
  });
  protected readonly index = linkedSignal(() =>
    Math.max(0, LEVELS.findIndex((level) => level.value === this.world.value()?.['difficulty'])),
  );
  protected readonly ready = computed(() => this.world.hasValue());

  protected choose(index: number): void {
    const level = LEVELS[index];
    this.index.set(index);
    this.api.difficulty(this.name(), level.value).subscribe({
      next: (result) =>
        this.notifications
          .open(
            result.appliedNow
              ? 'Aplicada agora e salva para os próximos starts.'
              : 'Salva: vale a partir do próximo start.',
            { label: `Dificuldade: ${level.label}`, appearance: 'positive' },
          )
          .subscribe(),
      error: (error) => {
        this.world.reload();
        this.notifications
          .open(errorMessage(error), { label: 'Falha ao mudar a dificuldade', appearance: 'negative' })
          .subscribe();
      },
    });
  }
}

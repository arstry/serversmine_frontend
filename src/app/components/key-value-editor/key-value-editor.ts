import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TuiButton, TuiInput, TuiTitle } from '@taiga-ui/core';
import { TuiButtonLoading } from '@taiga-ui/kit';
import { TuiForm, TuiHeader } from '@taiga-ui/layout';

/** A text field per key; saving emits only the keys that changed. */
@Component({
  selector: 'app-key-value-editor',
  imports: [FormsModule, TuiButton, TuiButtonLoading, TuiInput, TuiTitle, TuiForm, TuiHeader],
  templateUrl: './key-value-editor.html',
})
export class KeyValueEditor {
  readonly heading = input.required<string>();
  readonly hint = input('');
  readonly values = input.required<Record<string, string>>();
  readonly saving = input(false);
  readonly save = output<Record<string, string>>();

  protected readonly draft = linkedSignal(() => ({ ...this.values() }));
  protected readonly keys = computed(() => Object.keys(this.values()));
  protected readonly changes = computed(() => {
    const values = this.values();
    return Object.fromEntries(
      Object.entries(this.draft()).filter(([key, value]) => values[key] !== value),
    );
  });
  protected readonly dirty = computed(() => Object.keys(this.changes()).length > 0);

  protected set(key: string, value: string): void {
    this.draft.update((draft) => ({ ...draft, [key]: value }));
  }

  protected reset(): void {
    this.draft.set({ ...this.values() });
  }

  protected submit(): void {
    this.save.emit(this.changes());
  }
}

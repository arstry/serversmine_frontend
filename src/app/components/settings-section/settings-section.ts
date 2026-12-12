import {
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { finalize, Observable } from 'rxjs';
import { errorMessage } from '../../api/servers-api';
import { Drafts, Values } from '../../state/drafts';
import { Toasts } from '../../state/toasts';
import { plural } from '../../shared/format';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';

/**
 * One file section (config.json's build or env, a .properties file): its keys
 * as editable rows, saved together. Edits live in Drafts, so they survive
 * moving between tabs.
 */
@Component({
  selector: 'app-settings-section',
  imports: [TuiIcon, ErrorBox, Loading],
  templateUrl: './settings-section.html',
  styleUrl: './settings-section.css',
})
export class SettingsSection {
  /** Where its edits are kept, e.g. "paper:config:env". */
  readonly draftKey = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  /** When a saved change applies, e.g. "Vale a partir do próximo Rebuild". */
  readonly when = input.required<string>();
  /** The server's values, once read. */
  readonly values = input<Values | undefined>();
  readonly loading = input(false);
  readonly loadError = input<unknown>(null);
  readonly canAdd = input(false);
  readonly canFilter = input(false);
  /** Sends the changes and returns the section's values as saved. */
  readonly save = input.required<(changes: Values) => Observable<Values>>();
  readonly retry = output();

  private readonly drafts = inject(Drafts);
  private readonly toasts = inject(Toasts);

  protected readonly saving = signal(false);
  protected readonly saveError = linkedSignal<string, string | null>({
    source: this.draftKey,
    computation: () => null,
  });
  protected readonly filter = linkedSignal<string, string>({
    source: this.draftKey,
    computation: () => '',
  });
  protected readonly newKey = linkedSignal<string, string>({
    source: this.draftKey,
    computation: () => '',
  });
  protected readonly newValue = linkedSignal<string, string>({
    source: this.draftKey,
    computation: () => '',
  });

  private readonly base = computed(() => this.drafts.base(this.draftKey()));
  protected readonly failure = computed(() =>
    this.loadError() ? errorMessage(this.loadError()) : null,
  );

  private readonly allRows = computed(() => {
    const key = this.draftKey();
    const base = this.base();
    if (!base) {
      return [];
    }
    const edited = this.drafts.edited(key);
    const existing = Object.keys(base).map((name) => {
      const value = name in edited ? edited[name] : base[name];
      return {
        name,
        value,
        isNew: false,
        changed: value !== base[name],
        resetTitle: `Desfazer (era: ${base[name] === '' ? 'vazio' : base[name]})`,
      };
    });
    const added = Object.entries(this.drafts.added(key)).map(([name, value]) => ({
      name,
      value,
      isNew: true,
      changed: true,
      resetTitle: 'Remover chave nova',
    }));
    return [...existing, ...added];
  });
  protected readonly rows = computed(() => {
    const query = this.filter().trim().toLowerCase();
    return this.canFilter() && query
      ? this.allRows().filter(
          (row) =>
            row.name.toLowerCase().includes(query) || row.value.toLowerCase().includes(query),
        )
      : this.allRows();
  });
  protected readonly ready = computed(() => !!this.base());
  protected readonly fullSubtitle = computed(
    () => `${this.subtitle()} · ${this.allRows().length} chaves`,
  );
  protected readonly pending = computed(() => this.drafts.count(this.draftKey()));
  protected readonly noMatch = computed(
    () => this.ready() && !this.rows().length && !!this.filter().trim(),
  );

  protected readonly addError = computed(() => {
    const name = this.newKey().trim();
    if (!name) {
      return null;
    }
    if (name in (this.base() ?? {}) || name in this.drafts.added(this.draftKey())) {
      return `A chave “${name}” já existe — edite o valor na lista.`;
    }
    return /[\s=:]/.test(name) ? 'A chave não pode ter espaços, “=” ou “:”.' : null;
  });

  constructor() {
    effect(() => {
      const values = this.values();
      if (values) {
        this.drafts.setBase(this.draftKey(), values);
      }
    });
  }

  protected change(row: { name: string; isNew: boolean }, value: string): void {
    this.saveError.set(null);
    if (row.isNew) {
      this.drafts.add(this.draftKey(), row.name, value);
    } else {
      this.drafts.edit(this.draftKey(), row.name, value);
    }
  }

  protected undo(row: { name: string; isNew: boolean }): void {
    if (row.isNew) {
      this.drafts.removeAdded(this.draftKey(), row.name);
    } else {
      this.drafts.reset(this.draftKey(), row.name);
    }
  }

  protected discard(): void {
    this.drafts.discard(this.draftKey());
    this.saveError.set(null);
  }

  protected addKey(): void {
    const name = this.newKey().trim();
    if (!name || this.addError()) {
      return;
    }
    this.drafts.add(this.draftKey(), name, this.newValue());
    this.newKey.set('');
    this.newValue.set('');
  }

  protected submit(): void {
    const key = this.draftKey();
    const changes = this.drafts.changes(key);
    const n = Object.keys(changes).length;
    if (!n || this.saving()) {
      return;
    }
    this.saving.set(true);
    this.saveError.set(null);
    this.save()(changes)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (saved) => {
          this.drafts.setBase(key, saved);
          this.drafts.discard(key);
          this.toasts.ok(
            `${this.title()} salvo`,
            `${plural(n, 'chave alterada', 'chaves alteradas')}. ${this.when()}.`,
          );
        },
        error: (error) => {
          this.saveError.set(errorMessage(error));
          this.toasts.error(`Falha ao salvar ${this.title()}`, errorMessage(error));
        },
      });
  }
}

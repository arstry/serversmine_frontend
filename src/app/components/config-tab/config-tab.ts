import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { map, Observable } from 'rxjs';
import { ServersApi } from '../../api/servers-api';
import { ServerConfig } from '../../api/types';
import { Values } from '../../state/drafts';
import { current } from '../../shared/resource';
import { SettingsSection } from '../settings-section/settings-section';

/** config.json: build (applies on Rebuild) and env (on Start), each saved on its own. */
@Component({
  selector: 'app-config-tab',
  imports: [SettingsSection],
  template: `
    <span class="intro">
      config.json — só dá para editar chaves existentes. Cada seção é salva separadamente e passa a
      valer em momentos diferentes.
    </span>
    @for (section of sections; track section.id) {
      <app-settings-section
        [draftKey]="name() + ':config:' + section.id"
        [title]="section.id"
        [subtitle]="section.subtitle"
        [when]="section.when"
        [values]="values()?.[section.id]"
        [loading]="config.isLoading()"
        [loadError]="config.error()"
        [save]="savers[section.id]"
        (retry)="config.reload()"
      />
    }
  `,
  host: { class: 'section' },
  styles: `
    .intro {
      font-size: 13px;
      color: var(--color-neutral-400);
      max-width: 680px;
      text-wrap: pretty;
    }
  `,
})
export class ConfigTab {
  readonly name = input.required<string>();
  private readonly api = inject(ServersApi);

  protected readonly sections = [
    { id: 'build', subtitle: 'Construção da imagem', when: 'Vale a partir do próximo Rebuild' },
    { id: 'env', subtitle: 'Execução do container', when: 'Vale a partir do próximo Iniciar' },
  ] as const;
  protected readonly config = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.config(params),
  });
  protected readonly values = computed(() => current(this.config));

  /** Each section sends only its own changes and keeps only its own part of the answer. */
  protected readonly savers: Record<keyof ServerConfig, (changes: Values) => Observable<Values>> = {
    build: (changes) => this.saveSection('build', changes),
    env: (changes) => this.saveSection('env', changes),
  };

  private saveSection(section: keyof ServerConfig, changes: Values): Observable<Values> {
    return this.api
      .updateConfig(this.name(), { [section]: changes })
      .pipe(map((config) => config[section]));
  }
}

import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ServersApi } from '../../api/servers-api';
import { PropertiesFile } from '../../api/types';
import { Drafts, Values } from '../../state/drafts';
import { Segmented, SegmentedOption } from '../segmented/segmented';
import { current } from '../../shared/resource';
import { SettingsSection } from '../settings-section/settings-section';

const FILES: { file: PropertiesFile; subtitle: string }[] = [
  { file: 'server', subtitle: 'Rede, jogadores, MOTD' },
  { file: 'world', subtitle: 'Mundo, modo de jogo, dificuldade' },
];

/** server.properties and world.properties, one at a time; new keys may be added. */
@Component({
  selector: 'app-properties-tab',
  imports: [Segmented, SettingsSection],
  template: `
    <div class="toolbar">
      <app-segmented
        label="Arquivo"
        [mono]="true"
        [options]="files()"
        [value]="file()"
        (picked)="file.set($event)"
      />
      <span class="note">Chaves alteradas ou novas valem no próximo início do servidor.</span>
    </div>
    <app-settings-section
      [draftKey]="key()"
      [title]="file() + '.properties'"
      [subtitle]="subtitle()"
      when="Vale no próximo início do servidor"
      [values]="values()"
      [loading]="properties.isLoading()"
      [loadError]="properties.error()"
      [canAdd]="true"
      [canFilter]="true"
      [save]="save"
      (retry)="properties.reload()"
    />
  `,
  host: { class: 'section' },
})
export class PropertiesTab {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly drafts = inject(Drafts);

  protected readonly file = linkedSignal<string, PropertiesFile>({
    source: this.name,
    computation: () => 'server',
  });
  protected readonly key = computed(() => `${this.name()}:properties:${this.file()}`);
  protected readonly subtitle = computed(() => FILES.find((f) => f.file === this.file())!.subtitle);
  protected readonly files = computed<SegmentedOption<PropertiesFile>[]>(() =>
    FILES.map(({ file }) => ({
      value: file,
      label: `${file}.properties`,
      dirty: this.drafts.count(`${this.name()}:properties:${file}`) > 0,
    })),
  );
  protected readonly properties = rxResource({
    params: () => ({ name: this.name(), file: this.file() }),
    stream: ({ params }) => this.api.properties(params.name, params.file),
  });
  protected readonly values = computed(() => current(this.properties));

  protected readonly save = (changes: Values) =>
    this.api.updateProperties(this.name(), this.file(), changes);
}

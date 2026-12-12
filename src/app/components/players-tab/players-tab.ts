import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { errorMessage, ServersApi } from '../../api/servers-api';
import { Player } from '../../api/types';
import { ServersStore } from '../../state/servers-store';
import { dateTime } from '../../shared/format';
import { poll } from '../../shared/poll';
import { EmptyState } from '../feedback/empty-state';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';
import { OnlineCard } from '../online-card/online-card';
import { ListCell, PlayerList } from '../player-list/player-list';
import { PlayerTable } from '../player-table/player-table';
import { Segmented, SegmentedOption } from '../segmented/segmented';
import { WorldBackups } from '../world-backups/world-backups';
import { current } from '../../shared/resource';

type View = 'history' | 'ops' | 'whitelist' | 'bans';
type Sort = 'name' | 'last' | 'time';

const SORTS: SegmentedOption<Sort>[] = [
  { value: 'name', label: 'Nome' },
  { value: 'last', label: 'Último acesso' },
  { value: 'time', label: 'Tempo de jogo' },
];

const nameOf = (player: Player) => player.name ?? player.uuid;
const seen = (player: Player) => (player.lastSeen ? Date.parse(player.lastSeen) : -1);

/** Who is online now (while running), the world's backups, and everyone the server's files know. */
@Component({
  selector: 'app-players-tab',
  imports: [
    TuiIcon,
    EmptyState,
    ErrorBox,
    Loading,
    OnlineCard,
    PlayerList,
    PlayerTable,
    Segmented,
    WorldBackups,
  ],
  templateUrl: './players-tab.html',
  styleUrl: './players-tab.css',
})
export class PlayersTab {
  readonly name = input.required<string>();

  private readonly api = inject(ServersApi);
  private readonly store = inject(ServersStore);

  protected readonly state = computed(() => this.store.server(this.name())?.state);
  private readonly running = computed(() => this.state() === 'running');

  /** Every ten seconds while the server runs; RCON answers with its own max-players. */
  protected readonly online = poll(
    () => this.api.onlinePlayers(this.name()),
    10000,
    computed(() => !this.running()),
    this.name,
  );
  protected readonly players = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.api.players(params),
  });
  protected readonly failure = computed(() =>
    this.players.error() ? errorMessage(this.players.error()) : null,
  );

  // Each server starts from the history, unfiltered and closed
  protected readonly view = linkedSignal<string, View>({
    source: this.name,
    computation: () => 'history',
  });
  protected readonly query = linkedSignal<string, string>({
    source: this.name,
    computation: () => '',
  });
  protected readonly sort = linkedSignal<string, Sort>({
    source: this.name,
    computation: () => 'name',
  });
  protected readonly open = linkedSignal<string, string | null>({
    source: this.name,
    computation: () => null,
  });
  protected readonly sorts = SORTS;

  private readonly list = computed(() => current(this.players) ?? []);
  private readonly ops = computed(() => this.list().filter((player) => player.opLevel != null));
  private readonly whitelist = computed(() => this.list().filter((player) => player.whitelisted));
  private readonly bans = computed(() => this.list().filter((player) => player.ban));

  protected readonly views = computed<SegmentedOption<View>[]>(() => {
    const has = this.players.hasValue();
    return [
      { value: 'history', label: 'Histórico', count: has ? this.list().length : undefined },
      { value: 'ops', label: 'Operadores', count: has ? this.ops().length : undefined },
      { value: 'whitelist', label: 'Whitelist', count: has ? this.whitelist().length : undefined },
      { value: 'bans', label: 'Banidos', count: has ? this.bans().length : undefined },
    ];
  });

  /** The server writes player files when it saves, so they lag behind the game. */
  protected readonly age = computed(() => {
    const newest = Math.max(...this.list().map(seen), -1);
    return newest > 0
      ? `Dados gravados pelo servidor em ${dateTime(new Date(newest).toISOString())} — podem estar atrasados em relação ao jogo`
      : '';
  });

  protected readonly onlineNames = computed(
    () => new Set(this.running() && this.online.value()?.running ? this.online.value()!.names : []),
  );

  protected readonly shown = computed(() => {
    const query = this.query().trim().toLowerCase();
    const found = this.list().filter(
      (player) => !query || nameOf(player).toLowerCase().includes(query),
    );
    const order: Record<Sort, (a: Player, b: Player) => number> = {
      name: (a, b) => nameOf(a).localeCompare(nameOf(b), 'pt-BR', { sensitivity: 'base' }),
      last: (a, b) => seen(b) - seen(a),
      time: (a, b) => (b.highlights?.playTimeSeconds ?? -1) - (a.highlights?.playTimeSeconds ?? -1),
    };
    return [...found].sort(order[this.sort()]);
  });

  protected readonly table = computed(() => {
    const cell = (text: string, mono = false, muted = false): ListCell => ({ text, mono, muted });
    switch (this.view()) {
      case 'ops':
        return {
          columns: ['Player', 'UUID', 'Nível'],
          rows: this.ops().map((p) => [
            cell(nameOf(p)),
            cell(p.uuid, true, true),
            cell(`nível ${p.opLevel}`),
          ]),
          empty: 'Nenhum operador.',
        };
      case 'whitelist':
        return {
          columns: ['Player', 'UUID'],
          rows: this.whitelist().map((p) => [cell(nameOf(p)), cell(p.uuid, true, true)]),
          empty: 'A whitelist está vazia.',
        };
      default:
        return {
          columns: ['Player', 'Motivo', 'Data', 'Banido por', 'Validade'],
          rows: this.bans().map((p) => [
            cell(nameOf(p)),
            cell(p.ban!.reason || '—'),
            cell(dateTime(p.ban!.created), false, true),
            cell(p.ban!.source || '—', false, true),
            cell(
              p.ban!.expires === 'forever'
                ? 'Permanente'
                : p.ban!.expires
                  ? `Até ${dateTime(p.ban!.expires)}`
                  : '—',
            ),
          ]),
          empty: 'Ninguém está banido.',
        };
    }
  });
}

import { Action } from '../api/types';

/** How a container state reads in the panel. */
export interface StatusMeta {
  label: string;
  icon: string;
  color: string;
}

const STATUS: Record<string, StatusMeta> = {
  running: { label: 'Rodando', icon: '@tui.circle-play-filled', color: 'var(--color-accent)' },
  exited: { label: 'Parado', icon: '@tui.circle-stop-filled', color: 'var(--color-neutral-500)' },
  absent: { label: 'Sem container', icon: '@tui.circle-dashed', color: 'var(--color-neutral-500)' },
  restarting: { label: 'Reiniciando', icon: '@tui.refresh-cw', color: 'var(--color-accent-300)' },
  created: { label: 'Criado', icon: '@tui.circle', color: 'var(--color-neutral-400)' },
  paused: { label: 'Pausado', icon: '@tui.circle-pause-filled', color: 'var(--color-neutral-300)' },
};

export function statusMeta(state: string | undefined): StatusMeta {
  return (
    (state && STATUS[state]) || {
      label: state ?? '',
      icon: '@tui.circle-help',
      color: 'var(--color-neutral-400)',
    }
  );
}

export const BUSY_ICON = '@tui.loader-circle';

export interface ActionMeta {
  label: string;
  /** While it runs: "Iniciando". */
  busy: string;
  /** In "Falha ao <verb> paper". */
  verb: string;
  icon: string;
  title: string;
  /** What the toast says when it worked. */
  done: string;
}

export const ACTIONS: Record<Action, ActionMeta> = {
  start: {
    label: 'Iniciar',
    busy: 'Iniciando',
    verb: 'iniciar',
    icon: '@tui.play',
    title: 'Sobe o servidor. Se o env mudou, recria o container com os valores novos.',
    done: 'Servidor no ar. Se o env mudou, o container foi recriado.',
  },
  stop: {
    label: 'Parar',
    busy: 'Parando',
    verb: 'parar',
    icon: '@tui.square',
    title: 'Salva o mundo e encerra. Desconecta quem estiver jogando.',
    done: 'Mundo salvo e servidor encerrado.',
  },
  restart: {
    label: 'Reiniciar',
    busy: 'Reiniciando',
    verb: 'reiniciar',
    icon: '@tui.rotate-cw',
    title: 'Reinicia o mesmo container, sem aplicar mudanças de env.',
    done: 'Mesmo container reiniciado — mudanças de env não foram aplicadas.',
  },
  rebuild: {
    label: 'Rebuild',
    busy: 'Reconstruindo',
    verb: 'fazer rebuild de',
    icon: '@tui.hammer',
    title: 'Reconstrói a imagem com o build atual e sobe o servidor. Desconecta jogadores.',
    done: 'Imagem reconstruída com o build atual e servidor no ar.',
  },
};

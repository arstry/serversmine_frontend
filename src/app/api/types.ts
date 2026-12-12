/** Shapes of the backend's answers, as it sends them. */

export interface ServerStatus {
  name: string;
  /** Docker's container state (running, exited...) or "absent". */
  state: string;
  /** Docker's readable status, e.g. "Up 5 minutes". */
  status: string;
}

export interface ServerConfig {
  build: Record<string, string>;
  env: Record<string, string>;
}

export interface DifficultyResult {
  difficulty: Difficulty;
  /** False when the server was stopped: the value applies on its next start. */
  appliedNow: boolean;
}

export type Action = 'start' | 'stop' | 'restart' | 'rebuild';
export type PropertiesFile = 'server' | 'world';
export type Difficulty = 'peaceful' | 'easy' | 'normal' | 'hard';

/** A plugin (Paper) or mod (Fabric) file in the server's data volume. */
export interface Addon {
  name: string;
  size: number;
  /** ISO-8601 instant. */
  modified: string;
}

export interface AddonList {
  /** "plugins" or "mods": where the server loads them from. */
  folder: string;
  files: Addon[];
}

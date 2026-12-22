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

/** A plugin (Paper) or mod (Fabric, Forge) file in the server's data volume. */
export interface Addon {
  name: string;
  size: number;
  /** ISO-8601 instant. */
  modified: string;
}

/** A folder of the data volume the panel may send whole (configs, scripts). */
export interface Folder {
  name: string;
  /** Regular files in it, at any depth. */
  files: number;
  /** Their total size in bytes. */
  size: number;
}

export interface AddonList {
  /** "plugins" or "mods": where the server loads them from. */
  folder: string;
  files: Addon[];
}

/** A server's resource usage; all but running is null when it is not running. */
export interface ServerMetrics {
  running: boolean;
  /** percent: share of the whole machine; cores: cores the server can use. */
  cpu: { percent: number; cores: number } | null;
  /** Bytes. used excludes the cache the kernel may drop; limit is the machine's when unset. */
  memory: { used: number; limit: number; anon: number; file: number } | null;
  /** Processes and threads, counted together. */
  threads: number | null;
  /** Bytes since the container started. */
  network: { received: number; sent: number } | null;
  disk: { read: number; written: number } | null;
}

export interface OnlinePlayers {
  /** False when the server is not running. */
  running: boolean;
  online: number;
  max: number;
  names: string[];
}

export interface PlayerHighlights {
  playTimeSeconds: number;
  deaths: number;
  mobKills: number;
  playerKills: number;
  distanceCm: number;
  blocksMined: number;
  itemsCrafted: number;
}

export interface PlayerBan {
  reason: string | null;
  source: string | null;
  created: string | null;
  /** A date, or "forever". */
  expires: string | null;
}

export interface Player {
  uuid: string;
  name: string | null;
  /** ISO-8601 instant, or null when the server never saved the player. */
  lastSeen: string | null;
  highlights: PlayerHighlights | null;
  opLevel: number | null;
  whitelisted: boolean;
  ban: PlayerBan | null;
}

/** Category (minecraft:custom...) → statistic → count. */
export type PlayerStats = Record<string, Record<string, number>>;

/** The whole machine's resource usage, whether the servers run or not. */
export interface HostMetrics {
  /** percent: share of all cores; cores: cores the machine has. */
  cpu: { percent: number; cores: number };
  /** Bytes. used is total minus available; limit is the machine's memory. */
  memory: { used: number; limit: number; anon: number; file: number };
  /** Processes and threads, counted together. */
  threads: number;
  /** Bytes since the machine booted. */
  network: { received: number; sent: number };
  disk: { read: number; written: number };
}

/** One version of a server's world, a zip in its backup volume. */
export interface Backup {
  /** world-<date>_<time>.zip, in UTC: names sort by age. */
  name: string;
  size: number;
  /** ISO-8601 instant. */
  created: string;
}

/** What the login form sends: to define the access, or to log in. */
export interface Credentials {
  username: string;
  password: string;
}

/** Whether the panel's single access exists yet. */
export interface AuthState {
  defined: boolean;
}

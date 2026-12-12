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

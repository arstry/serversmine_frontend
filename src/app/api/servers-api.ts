import { HttpClient, HttpErrorResponse, HttpEvent } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Action,
  Addon,
  AddonList,
  Backup,
  Difficulty,
  DifficultyResult,
  Folder,
  HostMetrics,
  OnlinePlayers,
  Player,
  PlayerStats,
  PropertiesFile,
  ServerConfig,
  ServerMetrics,
  ServerStatus,
} from './types';

/** One method per backend endpoint; no logic of its own. */
@Injectable({ providedIn: 'root' })
export class ServersApi {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/servers';

  list(): Observable<ServerStatus[]> {
    return this.http.get<ServerStatus[]>(this.base);
  }

  status(name: string): Observable<ServerStatus> {
    return this.http.get<ServerStatus>(`${this.base}/${name}`);
  }

  lifecycle(name: string, action: Action): Observable<ServerStatus> {
    return this.http.post<ServerStatus>(`${this.base}/${name}/${action}`, null);
  }

  logs(name: string, tail: number): Observable<string[]> {
    return this.http.get<string[]>(`${this.base}/${name}/logs`, { params: { tail } });
  }

  config(name: string): Observable<ServerConfig> {
    return this.http.get<ServerConfig>(`${this.base}/${name}/config`);
  }

  updateConfig(name: string, changes: Partial<ServerConfig>): Observable<ServerConfig> {
    return this.http.patch<ServerConfig>(`${this.base}/${name}/config`, changes);
  }

  properties(name: string, file: PropertiesFile): Observable<Record<string, string>> {
    return this.http.get<Record<string, string>>(`${this.base}/${name}/properties/${file}`);
  }

  updateProperties(
    name: string,
    file: PropertiesFile,
    values: Record<string, string>,
  ): Observable<Record<string, string>> {
    return this.http.patch<Record<string, string>>(
      `${this.base}/${name}/properties/${file}`,
      values,
    );
  }

  difficulty(name: string, difficulty: Difficulty): Observable<DifficultyResult> {
    return this.http.put<DifficultyResult>(`${this.base}/${name}/difficulty`, { difficulty });
  }

  metrics(name: string): Observable<ServerMetrics> {
    return this.http.get<ServerMetrics>(`${this.base}/${name}/metrics`);
  }

  players(name: string): Observable<Player[]> {
    return this.http.get<Player[]>(`${this.base}/${name}/players`);
  }

  onlinePlayers(name: string): Observable<OnlinePlayers> {
    return this.http.get<OnlinePlayers>(`${this.base}/${name}/players/online`);
  }

  playerStats(name: string, uuid: string): Observable<PlayerStats> {
    return this.http.get<PlayerStats>(`${this.base}/${name}/players/${uuid}/stats`);
  }

  addons(name: string): Observable<AddonList> {
    return this.http.get<AddonList>(`${this.base}/${name}/addons`);
  }

  /** Upload events, so the page can show the progress. */
  addAddon(name: string, file: File): Observable<HttpEvent<Addon>> {
    return this.http.post<Addon>(`${this.base}/${name}/addons`, upload(file), PROGRESS);
  }

  replaceAddon(name: string, current: string, file: File): Observable<HttpEvent<Addon>> {
    return this.http.put<Addon>(
      `${this.base}/${name}/addons/${encodeURIComponent(current)}`,
      upload(file),
      PROGRESS,
    );
  }

  folders(name: string): Observable<Folder[]> {
    return this.http.get<Folder[]>(`${this.base}/${name}/folders`);
  }

  /** Merges the files into the folder; each goes with its path inside it. */
  sendFolder(
    name: string,
    folder: string,
    items: { path: string; file: File }[],
  ): Observable<HttpEvent<Folder>> {
    const form = new FormData();
    for (const item of items) {
      form.append('file', item.file, item.file.name);
      form.append('path', item.path);
    }
    return this.http.post<Folder>(
      `${this.base}/${name}/folders/${encodeURIComponent(folder)}`,
      form,
      PROGRESS,
    );
  }

  deleteAddon(name: string, file: string): Observable<AddonList> {
    return this.http.delete<AddonList>(`${this.base}/${name}/addons/${encodeURIComponent(file)}`);
  }

  backups(name: string): Observable<Backup[]> {
    return this.http.get<Backup[]>(`${this.base}/${name}/backups`);
  }

  createBackup(name: string): Observable<Backup> {
    return this.http.post<Backup>(`${this.base}/${name}/backups`, null);
  }

  restoreBackup(name: string, file: string): Observable<Backup> {
    return this.http.post<Backup>(
      `${this.base}/${name}/backups/${encodeURIComponent(file)}/restore`,
      null,
    );
  }

  /**
   * Where the browser downloads a backup from: a plain link, so large files
   * stream to disk. A link carries no token, so it goes with a ticket.
   */
  backupUrl(name: string, file: string, ticket: string): string {
    return `${this.base}/${name}/backups/${encodeURIComponent(file)}?ticket=${encodeURIComponent(ticket)}`;
  }

  hostMetrics(): Observable<HostMetrics> {
    return this.http.get<HostMetrics>('/api/host/metrics');
  }
}

const PROGRESS = { observe: 'events', reportProgress: true } as const;

function upload(file: File): FormData {
  const form = new FormData();
  form.append('file', file, file.name);
  return form;
}

/** The reason the backend gave (problem detail), or the HTTP error itself. */
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    return error.error?.detail ?? error.message;
  }
  return String(error);
}

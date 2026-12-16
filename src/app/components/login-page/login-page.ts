import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { TuiIcon } from '@taiga-ui/core';
import { finalize, interval, map, Observable, switchMap } from 'rxjs';
import { AuthApi } from '../../api/auth-api';
import { errorMessage } from '../../api/servers-api';
import { Credentials } from '../../api/types';
import { Session } from '../../state/session';
import { elapsed, plural } from '../../shared/format';
import { current } from '../../shared/resource';
import { Alert } from '../feedback/alert';
import { ErrorBox } from '../feedback/error-box';
import { Loading } from '../feedback/loading';

const USERNAME = /^[A-Za-z0-9._-]{1,32}$/;
const MIN_PASSWORD = 8;
const MAX_PASSWORD_BYTES = 72;

/**
 * In front of the whole panel. With no access defined yet it defines one
 * (user and password, once); after that it logs in, which every visit does.
 */
@Component({
  selector: 'app-login-page',
  imports: [TuiIcon, Alert, ErrorBox, Loading],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  private readonly api = inject(AuthApi);
  private readonly session = inject(Session);

  protected readonly state = rxResource({ stream: () => this.api.state() });
  protected readonly setup = computed(() => current(this.state)?.defined === false);
  protected readonly stateError = computed(() =>
    this.state.error() ? errorMessage(this.state.error()) : null,
  );
  protected readonly expired = this.session.takeExpired();

  protected readonly username = signal('');
  protected readonly password = signal('');
  protected readonly confirm = signal('');
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);

  private readonly lockedUntil = signal<number | null>(null);
  private readonly now = toSignal(interval(1000).pipe(map(() => Date.now())), {
    initialValue: Date.now(),
  });
  /** "4:59" while too many wrong logins keep the login locked. */
  protected readonly locked = computed(() => {
    const until = this.lockedUntil();
    return until !== null && until > this.now() ? elapsed(until - this.now() + 999) : null;
  });

  /** The same rules the backend applies, said before sending. */
  protected readonly problem = computed(() => {
    if (!this.setup()) {
      return null;
    }
    if (this.username() && !USERNAME.test(this.username())) {
      return 'O usuário aceita de 1 a 32 letras, números, pontos, hífens ou sublinhados.';
    }
    if (this.password() && this.password().length < MIN_PASSWORD) {
      return `A senha precisa de pelo menos ${MIN_PASSWORD} caracteres.`;
    }
    if (new TextEncoder().encode(this.password()).length > MAX_PASSWORD_BYTES) {
      return `A senha aceita no máximo ${MAX_PASSWORD_BYTES} bytes.`;
    }
    if (this.confirm() && this.confirm() !== this.password()) {
      return 'As senhas não conferem.';
    }
    return null;
  });
  protected readonly ready = computed(
    () =>
      !!this.username() &&
      !!this.password() &&
      (!this.setup() || this.confirm() === this.password()) &&
      !this.problem() &&
      !this.locked() &&
      !this.sending(),
  );

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.ready()) {
      return;
    }
    const credentials: Credentials = { username: this.username(), password: this.password() };
    const login: Observable<string> = this.setup()
      ? this.api.setup(credentials).pipe(switchMap(() => this.api.login(credentials)))
      : this.api.login(credentials);
    this.sending.set(true);
    this.error.set(null);
    login.pipe(finalize(() => this.sending.set(false))).subscribe({
      next: (token) => this.session.start(token),
      error: (error) => this.failed(error),
    });
  }

  private failed(error: unknown): void {
    if (!(error instanceof HttpErrorResponse)) {
      this.error.set(errorMessage(error));
      return;
    }
    switch (error.status) {
      case 401: {
        const left = Number(error.error?.attemptsLeft);
        this.password.set('');
        this.error.set(
          Number.isFinite(left)
            ? `Usuário ou senha incorretos. ${plural(left, 'tentativa', 'tentativas')} antes do bloqueio.`
            : 'Usuário ou senha incorretos.',
        );
        break;
      }
      case 429:
        this.password.set('');
        this.lockedUntil.set(Date.now() + Number(error.error?.retryAfter ?? 60) * 1000);
        break;
      case 409:
        // The access was defined meanwhile (another tab), or emptied on disk
        this.error.set(
          this.setup()
            ? 'O acesso já foi definido. Entre com o usuário e a senha dele.'
            : 'Ainda não há acesso definido. Defina um para entrar.',
        );
        this.confirm.set('');
        this.state.reload();
        break;
      default:
        this.error.set(errorMessage(error));
    }
  }
}

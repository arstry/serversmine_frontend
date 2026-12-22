import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TuiRoot } from '@taiga-ui/core';
import { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';
import { LoginPage } from './components/login-page/login-page';
import { ServerNav } from './components/server-nav/server-nav';
import { ToastStack } from './components/toast-stack/toast-stack';
import { Session } from './state/session';

/** The shell: the servers on the side, the current page beside them; the login before both. */
@Component({
  imports: [RouterOutlet, TuiRoot, ServerNav, ConfirmDialog, ToastStack, LoginPage],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly session = inject(Session);
}

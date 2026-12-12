import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TuiRoot } from '@taiga-ui/core';
import { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';
import { ServerNav } from './components/server-nav/server-nav';
import { ToastStack } from './components/toast-stack/toast-stack';

/** The shell: the servers on the side, the current page beside them. */
@Component({
  imports: [RouterOutlet, TuiRoot, ServerNav, ConfirmDialog, ToastStack],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}

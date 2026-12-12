import { Component, inject } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Confirm } from '../../state/confirm';

/** Asks before a destructive action; Escape and the backdrop cancel. */
@Component({
  selector: 'app-confirm-dialog',
  imports: [TuiIcon],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
  host: { '(document:keydown.escape)': 'confirm.cancel()' },
})
export class ConfirmDialog {
  protected readonly confirm = inject(Confirm);
}

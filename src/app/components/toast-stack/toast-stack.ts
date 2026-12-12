import { Component, inject } from '@angular/core';
import { TuiIcon } from '@taiga-ui/core';
import { Toasts } from '../../state/toasts';

/** The corner notices: what an action did, or why it failed. */
@Component({
  selector: 'app-toast-stack',
  imports: [TuiIcon],
  template: `
    @for (toast of toasts.list(); track toast.id) {
      <div class="toast" role="status" [class.err]="toast.kind === 'err'">
        <tui-icon [icon]="toast.kind === 'err' ? '@tui.circle-alert' : '@tui.circle-check'" />
        <div class="stack">
          <span class="title">{{ toast.title }}</span>
          <span class="text">{{ toast.text }}</span>
        </div>
        <button
          class="btn btn-ghost btn-icon close"
          type="button"
          aria-label="Fechar aviso"
          (click)="toasts.dismiss(toast.id)"
        >
          <tui-icon icon="@tui.x" />
        </button>
      </div>
    }
  `,
  host: { 'aria-live': 'polite' },
  styles: `
    :host {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 60;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: min(400px, calc(100vw - 32px));
    }
    .toast {
      display: grid;
      grid-template-columns: 20px minmax(0, 1fr) 28px;
      gap: 10px;
      align-items: start;
      padding: 12px 10px 12px 14px;
      border-radius: var(--radius-md);
      background: var(--color-surface);
      box-shadow: var(--shadow-md);
    }
    .toast.err {
      background: var(--color-accent-900);
    }
    .toast > tui-icon {
      margin-top: 1px;
      font-size: 18px;
      color: var(--color-accent);
    }
    .toast.err > tui-icon {
      color: var(--color-accent-200);
    }
    .title {
      font-size: 14px;
      font-weight: 500;
      overflow-wrap: anywhere;
    }
    .text {
      font-size: 13px;
      color: var(--color-neutral-300);
      overflow-wrap: anywhere;
      text-wrap: pretty;
    }
    .close {
      width: 28px;
      height: 28px;
      color: var(--color-neutral-400);
    }
    .close tui-icon {
      font-size: 14px;
    }
  `,
})
export class ToastStack {
  protected readonly toasts = inject(Toasts);
}

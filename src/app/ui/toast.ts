import { LiveAnnouncer } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';
import { UiIconButton } from './button';
import { UiIcon } from './icon';

export interface Toast {
  id: number;
  kind: 'success' | 'error';
  title: string;
  text: string;
}

/** Success toasts hide after 5 s (paused while hovered or focused); error toasts stay until dismissed. */
export const TOAST_TIMEOUT_MS = 5000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly announcer = inject(LiveAnnouncer);
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  /** Announced politely (CDK LiveAnnouncer). Past tense, names the object: "Ada Byrne was deleted". */
  success(title: string, text = ''): void {
    const toast = this.add('success', title, text);
    void this.announcer.announce(text ? `${title}. ${text}` : title, 'polite');
    this.startTimer(toast.id);
  }

  /** Rendered with `role="alert"`, so it is announced assertively; it stays until dismissed. */
  error(title: string, text = ''): void {
    this.add('error', title, text);
  }

  dismiss(id: number): void {
    this.pause(id);
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  pause(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
  }

  resume(id: number): void {
    if (this._toasts().some((t) => t.id === id && t.kind === 'success')) {
      this.startTimer(id);
    }
  }

  private add(kind: Toast['kind'], title: string, text: string): Toast {
    const toast: Toast = { id: this.nextId++, kind, title, text };
    this._toasts.update((list) => [...list, toast]);
    return toast;
  }

  private startTimer(id: number): void {
    this.pause(id);
    this.timers.set(
      id,
      setTimeout(() => this.dismiss(id), TOAST_TIMEOUT_MS),
    );
  }
}

/** Put one `<ui-toast-host />` in the shell. Top right, under the top bar. */
@Component({
  selector: 'ui-toast-host',
  imports: [UiIcon, UiIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toasts">
      @for (t of toasts.toasts(); track t.id) {
        <div
          class="toast"
          [class.toast-error]="t.kind === 'error'"
          [attr.role]="t.kind === 'error' ? 'alert' : null"
          (mouseenter)="toasts.pause(t.id)"
          (mouseleave)="toasts.resume(t.id)"
          (focusin)="toasts.pause(t.id)"
          (focusout)="toasts.resume(t.id)"
        >
          <svg [uiIcon]="t.kind === 'error' ? 'alert' : 'check-circle'"></svg>
          <div>
            <strong>{{ t.title }}</strong>
            @if (t.text) {
              <span>{{ t.text }}</span>
            }
          </div>
          <button
            type="button"
            uiIconButton="Dismiss notification"
            icon="x"
            (click)="toasts.dismiss(t.id)"
          ></button>
        </div>
      }
    </div>
  `,
})
export class UiToastHost {
  protected readonly toasts = inject(ToastService);
}

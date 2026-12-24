import { Dialog, DialogRef, DIALOG_DATA } from '@angular/cdk/dialog';
import { ComponentType } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  Injectable,
  ElementRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { UiButton, UiIconButton } from './button';

/** Id of the dialog's title element: the container's `aria-labelledby` points at it. */
export const DIALOG_TITLE_ID = new InjectionToken<string>('DIALOG_TITLE_ID');

export interface OpenDialogOptions<D> {
  data?: D;
  /** 640 px instead of 512 px (pick lists, forms). */
  wide?: boolean;
}

/**
 * The frame of every dialog: title (H2), ✕ "Close", body, then your actions in `<ng-container actions>`.
 * Use it inside a component that `UiDialog.open` shows. Focus starts on the `data-autofocus` element, else the
 * first field; Esc closes; focus returns to the opener (CDK Dialog).
 */
@Component({
  selector: 'ui-dialog-frame',
  imports: [UiIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dialog-head">
      <h2 [id]="titleId">{{ heading() }}</h2>
      <button type="button" uiIconButton="Close" icon="x" (click)="ref?.close()"></button>
    </div>
    <div class="dialog-body"><ng-content /></div>
    <div class="dialog-actions"><ng-content select="[actions]" /></div>
  `,
})
export class UiDialogFrame {
  protected readonly titleId = inject(DIALOG_TITLE_ID, { optional: true }) ?? 'ui-dialog-title';
  protected readonly ref = inject(DialogRef, { optional: true });
  readonly heading = input.required<string>();

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Initial focus: the element marked data-autofocus (Cancel in destructive dialogs), else the first field,
    // else ✕. CDK's own selector option would leave focus outside the dialog when nothing matches.
    afterNextRender(() => {
      const target =
        host.querySelector<HTMLElement>('[data-autofocus]') ??
        host.querySelector<HTMLElement>('.dialog-body :is(input, select, textarea)') ??
        host.querySelector<HTMLElement>('.dialog-head button');
      target?.focus();
    });
  }
}

export interface ConfirmOptions {
  title: string;
  /** Paragraphs before the list (or alone). */
  message?: string;
  /** Optional list of consequences, introduced by `message`. */
  items?: readonly string[];
  /** Closing sentence, for example "This can't be undone." */
  note?: string;
  confirmLabel: string;
  /** Red confirm button (Delete). Remove and other soft actions use the primary style. */
  destructive?: boolean;
}

@Component({
  selector: 'ui-confirm-dialog',
  imports: [UiDialogFrame, UiButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-dialog-frame [heading]="options.title">
      @if (options.message) {
        <p>{{ options.message }}</p>
      }
      @if (options.items?.length) {
        <ul>
          @for (item of options.items; track item) {
            <li>{{ item }}</li>
          }
        </ul>
      }
      @if (options.note) {
        <p>{{ options.note }}</p>
      }
      <ng-container actions>
        <button
          type="button"
          uiButton
          variant="secondary"
          data-autofocus
          (click)="ref.close(false)"
        >
          Cancel
        </button>
        <button
          type="button"
          uiButton
          [variant]="options.destructive ? 'danger' : 'primary'"
          (click)="ref.close(true)"
        >
          {{ options.confirmLabel }}
        </button>
      </ng-container>
    </ui-dialog-frame>
  `,
})
export class UiConfirmDialog {
  protected readonly options = inject<ConfirmOptions>(DIALOG_DATA);
  protected readonly ref = inject<DialogRef<boolean>>(DialogRef);
}

let nextDialogId = 0;

/** Opens dialogs with the kit's look and behaviour (CDK Dialog: modal, focus trap, Esc, focus restore). */
@Injectable({ providedIn: 'root' })
export class UiDialog {
  private readonly dialog = inject(Dialog);

  open<R = unknown, D = unknown>(
    component: ComponentType<unknown>,
    options: OpenDialogOptions<D> = {},
  ): DialogRef<R> {
    const titleId = `ui-dialog-title-${nextDialogId++}`;
    return this.dialog.open<R, D>(component, {
      data: options.data,
      ariaModal: true,
      ariaLabelledBy: titleId,
      hasBackdrop: true,
      backdropClass: 'dialog-backdrop',
      panelClass: options.wide ? ['dialog', 'dialog-wide'] : 'dialog',
      autoFocus: 'dialog', // UiDialogFrame moves focus to the right element
      restoreFocus: true,
      providers: [{ provide: DIALOG_TITLE_ID, useValue: titleId }],
    });
  }

  /** Resolves `true` when the user confirms; Cancel, ✕, Esc and a backdrop click give `false`. */
  async confirm(options: ConfirmOptions): Promise<boolean> {
    const ref = this.open<boolean, ConfirmOptions>(UiConfirmDialog, { data: options });
    return (await firstValue(ref)) === true;
  }
}

function firstValue<R>(ref: DialogRef<R>): Promise<R | undefined> {
  return new Promise((resolve) => ref.closed.subscribe((result) => resolve(result)));
}

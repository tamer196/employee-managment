import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { IconName, UiIcon } from './icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-text';

/**
 * `<button uiButton variant="primary" [busy]="saving()">Create employee</button>`. While busy the button is
 * disabled and `aria-busy`; the caller swaps the label for the verb-ing form ("Saving…"). Do not also bind
 * `[disabled]` on the same button: use `busy` or a plain disabled attribute.
 */
@Component({
  selector: 'button[uiButton], a[uiButton]',
  template: `<span class="spinner" aria-hidden="true"></span><ng-content />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.aria-busy]': 'busy() ? "true" : null',
    '[attr.disabled]': 'busy() && isButton ? "" : null',
    '[attr.aria-disabled]': 'busy() && !isButton ? "true" : null',
  },
})
export class UiButton {
  readonly variant = input<ButtonVariant>('secondary');
  readonly busy = input(false);
  readonly block = input(false);

  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';
  protected readonly classes = computed(
    () => `btn btn-${this.variant()}${this.block() ? ' btn-block' : ''}`,
  );
}

/** `<button [uiIconButton]="'Edit Ada Byrne'" icon="edit">`: the label always names the object. */
@Component({
  selector: 'button[uiIconButton], a[uiIconButton]',
  imports: [UiIcon],
  template: `<svg [uiIcon]="icon()"></svg>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'danger() ? "icon-btn icon-btn-danger" : "icon-btn"',
    '[attr.aria-label]': 'label()',
  },
})
export class UiIconButton {
  readonly label = input.required<string>({ alias: 'uiIconButton' });
  readonly icon = input.required<IconName>();
  readonly danger = input(false);
}

import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { UiIcon } from './icon';

let nextFieldId = 0;

/**
 * Label, hint and error around one control (text field, select, textarea). The control carries `uiControl`
 * and gets its id, `aria-describedby` and `aria-invalid` from here.
 *
 *   <ui-field label="Work email" hint="…" [error]="emailError()">
 *     <input uiControl type="email" autocomplete="email" />
 *   </ui-field>
 */
@Component({
  selector: 'ui-field',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'field' },
  template: `
    <label class="label" [attr.for]="controlId()">
      {{ label() }}
      @if (optional()) {
        <span class="opt">Optional</span>
      }
    </label>
    @if (hint()) {
      <span class="hint" [id]="hintId">{{ hint() }}</span>
    }
    <ng-content />
    @if (error()) {
      <span class="field-error" [id]="errorId">
        <svg uiIcon="alert"></svg>
        <span>{{ error() }}</span>
      </span>
    }
  `,
})
export class UiField {
  readonly label = input.required<string>();
  readonly hint = input('');
  readonly optional = input(false);
  /** The message under the field; `null`/empty = valid. */
  readonly error = input<string | null>(null);
  /** Set it when something else must link to the control (the error summary uses the id). */
  readonly id = input<string>();

  private readonly uid = `ui-field-${nextFieldId++}`;
  readonly controlId = computed(() => this.id() || this.uid);
  readonly hintId = `${this.uid}-hint`;
  readonly errorId = `${this.uid}-error`;
}

@Directive({
  selector: 'input[uiControl], select[uiControl], textarea[uiControl]',
  host: {
    '[class]': 'kind',
    '[id]': 'field?.controlId()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'field?.error() ? "true" : null',
  },
})
export class UiControl {
  protected readonly field = inject(UiField, { optional: true });
  protected readonly kind =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName.toLowerCase();

  protected describedBy(): string | null {
    const ids = [
      this.field?.hint() ? this.field.hintId : '',
      this.field?.error() ? this.field.errorId : '',
    ];
    return ids.filter(Boolean).join(' ') || null;
  }
}

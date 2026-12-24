import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  computed,
  ElementRef,
  HostAttributeToken,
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
    <label class="label" [attr.for]="resolvedId()">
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
  /** Set it when something else must link to the control (the error summary uses the id). Not `id`: that would also land on this host. */
  readonly controlId = input<string | undefined>(undefined);

  private readonly uid = `ui-field-${nextFieldId++}`;
  readonly resolvedId = computed(() => this.controlId() || this.uid);
  readonly hintId = `${this.uid}-hint`;
  readonly errorId = `${this.uid}-error`;
}

@Directive({
  selector: 'input[uiControl], select[uiControl], textarea[uiControl]',
  host: {
    '[class]': 'kind',
    '[attr.id]': 'id()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'field?.error() ? "true" : null',
  },
})
export class UiControl {
  protected readonly field = inject(UiField, { optional: true });
  protected readonly kind =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName.toLowerCase();

  /** The field's id for the control; outside a field the control keeps its own id. */
  private readonly ownId = inject(new HostAttributeToken('id'), { optional: true });
  protected id(): string | null {
    return this.field ? this.field.resolvedId() : this.ownId;
  }

  protected describedBy(): string | null {
    const ids = [
      this.field?.hint() ? this.field.hintId : '',
      this.field?.error() ? this.field.errorId : '',
    ];
    return ids.filter(Boolean).join(' ') || null;
  }
}

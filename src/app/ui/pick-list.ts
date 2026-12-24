import { Listbox, Option } from '@angular/aria/listbox';
import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { UiAvatar } from './avatar';
import { UiIcon } from './icon';

export interface PickOption {
  value: string | number;
  label: string;
  /** Second line, for example "Product designer · Design". */
  sub?: string;
}

/**
 * A multi-select list (the "Add members" dialog). Behaviour comes from `@angular/aria` listbox: arrows move,
 * Space toggles, `aria-multiselectable`. Filtering is the caller's job: pass the options that match the search.
 *   <ui-pick-list label="Employees" [options]="matches()" [(selected)]="chosen" />
 */
@Component({
  selector: 'ui-pick-list',
  imports: [Listbox, Option, UiAvatar, UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul
      class="pick-list"
      ngListbox
      [multi]="true"
      focusMode="activedescendant"
      selectionMode="explicit"
      [attr.aria-label]="label()"
      [(value)]="selected"
    >
      @for (o of options(); track o.value) {
        <li ngOption [value]="o.value" [label]="o.label">
          <span class="box"><svg uiIcon="check" small></svg></span>
          <ui-avatar [name]="o.label" />
          <span>
            {{ o.label }}
            @if (o.sub) {
              <span class="cell-sub">{{ o.sub }}</span>
            }
          </span>
        </li>
      }
    </ul>
  `,
})
export class UiPickList {
  readonly label = input.required<string>();
  readonly options = input.required<readonly PickOption[]>();
  readonly selected = model<(string | number)[]>([]);
}

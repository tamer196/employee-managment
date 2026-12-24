import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

/** Ids in `public/icons.svg` (the project's own icons, ADR-019: no icon font or icon pack). */
export type IconName =
  | 'menu'
  | 'x'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'sort'
  | 'sort-asc'
  | 'sort-desc'
  | 'sun'
  | 'moon'
  | 'search'
  | 'plus'
  | 'minus'
  | 'edit'
  | 'trash'
  | 'check'
  | 'check-circle'
  | 'alert'
  | 'info'
  | 'warning'
  | 'dashboard'
  | 'users'
  | 'user'
  | 'user-plus'
  | 'briefcase'
  | 'link'
  | 'unlink'
  | 'clock'
  | 'building'
  | 'refresh'
  | 'filter-off'
  | 'inbox'
  | 'external'
  | 'arrow-left';

/** `<svg uiIcon="edit"></svg>`: draws a symbol of the sprite. Decorative; name the control instead. */
@Component({
  selector: 'svg[uiIcon]',
  template: `<svg:use [attr.href]="href()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'icon',
    '[class.icon-sm]': 'small()',
    'aria-hidden': 'true',
    focusable: 'false',
  },
})
export class UiIcon {
  readonly uiIcon = input.required<IconName>();
  readonly small = input(false, { transform: booleanAttribute });

  /** Relative to `<base href>`, so it works under `/` and `/employee-managment/`. The name is a typed union. */
  protected readonly href = computed(() => `icons.svg#i-${this.uiIcon()}`);
}

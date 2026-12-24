import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Crumb } from '../core/breadcrumb.service';
import { UiIcon } from './icon';

/**
 * `nav aria-label="Breadcrumb"`: the full trail from 640 px, a single "‹ Parent" link below. The last crumb is
 * the current page (text, `aria-current`). A trail of one page (the dashboard) shows nothing.
 */
@Component({
  selector: 'ui-breadcrumb',
  imports: [RouterLink, UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (crumbs().length > 1) {
      <nav class="breadcrumb" aria-label="Breadcrumb">
        @if (parent(); as p) {
          <a class="breadcrumb-back" [routerLink]="p.url">
            <svg uiIcon="chevron-left" small></svg>{{ p.label }}
          </a>
        }
        <ol>
          @for (c of crumbs(); track c.url; let last = $last) {
            <li>
              @if (last) {
                <span aria-current="page">{{ c.label }}</span>
              } @else {
                <a [routerLink]="c.url">{{ c.label }}</a>
              }
            </li>
          }
        </ol>
      </nav>
    }
  `,
})
export class UiBreadcrumb {
  readonly crumbs = input.required<readonly Crumb[]>();
  protected readonly parent = computed(() => this.crumbs().at(-2) ?? null);
}

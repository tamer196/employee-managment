import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The page's one `h1`, an optional sub-line and the actions on the right (project `<div actions>`; at most
 * one primary button per page). Put chips or other extras next to the title with `<ng-container title-extra>`.
 */
@Component({
  selector: 'ui-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'page-header' },
  template: `
    <div>
      <div class="title-row">
        <h1>{{ heading() }}</h1>
        <ng-content select="[title-extra]" />
      </div>
      @if (subtitle()) {
        <p class="page-sub">{{ subtitle() }}</p>
      }
    </div>
    <div class="page-actions"><ng-content select="[actions]" /></div>
  `,
})
export class UiPageHeader {
  readonly heading = input.required<string>();
  readonly subtitle = input('');
}

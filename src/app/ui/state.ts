import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconName, UiIcon } from './icon';

/**
 * Empty, no results, error and not found: icon tile, H2, then your `<p>` and one action.
 *   <ui-state icon="inbox" heading="No projects yet"><p>…</p><a uiButton …>Create project</a></ui-state>
 */
@Component({
  selector: 'ui-state',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="state" [class.state-error]="tone() === 'error'">
      <span class="state-icon"><svg [uiIcon]="icon()"></svg></span>
      <h2>{{ heading() }}</h2>
      <ng-content />
    </div>
  `,
})
export class UiState {
  readonly icon = input.required<IconName>();
  readonly heading = input.required<string>();
  readonly tone = input<'default' | 'error'>('default');
}

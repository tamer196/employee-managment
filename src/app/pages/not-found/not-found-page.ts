import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiButton, UiPageHeader, UiState } from '../../ui';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink, UiButton, UiPageHeader, UiState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-page-header heading="Page not found" />
    <section class="panel" aria-label="Page not found">
      <ui-state icon="search" heading="This page doesn't exist">
        <p>Check the address, or go back to the dashboard.</p>
        <a uiButton variant="secondary" routerLink="/">Back to dashboard</a>
      </ui-state>
    </section>
  `,
})
export class NotFoundPage {}

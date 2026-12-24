import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UiPageHeader, UiState } from '../../ui';

/** Shell placeholder: PORT-26 builds the dashboard (KPIs, head count, project status). */
@Component({
  selector: 'app-dashboard-page',
  imports: [UiPageHeader, UiState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-page-header heading="Dashboard" subtitle="An overview of people and projects." />
    <section class="panel" aria-label="Overview">
      <ui-state icon="inbox" heading="No records yet">
        <p>
          Add employees and projects, and this page shows head count, project status and recent
          changes.
        </p>
      </ui-state>
    </section>
  `,
})
export class DashboardPage {}

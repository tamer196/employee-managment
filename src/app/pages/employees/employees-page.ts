import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UiPageHeader, UiState } from '../../ui';

/** Shell placeholder: PORT-26 builds the list, filters, details and form. */
@Component({
  selector: 'app-employees-page',
  imports: [UiPageHeader, UiState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-page-header heading="Employees" />
    <section class="panel" aria-label="Employee list">
      <ui-state icon="users" heading="No employees yet">
        <p>Employees you add appear here.</p>
      </ui-state>
    </section>
  `,
})
export class EmployeesPage {}

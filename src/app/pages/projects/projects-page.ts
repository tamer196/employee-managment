import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UiPageHeader, UiState } from '../../ui';

/** Shell placeholder: PORT-26 builds the list, details with members and the form. */
@Component({
  selector: 'app-projects-page',
  imports: [UiPageHeader, UiState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-page-header heading="Projects" />
    <section class="panel" aria-label="Project list">
      <ui-state icon="briefcase" heading="No projects yet">
        <p>Projects you add appear here.</p>
      </ui-state>
    </section>
  `,
})
export class ProjectsPage {}

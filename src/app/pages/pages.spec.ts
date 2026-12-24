import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardPage } from './dashboard/dashboard-page';
import { EmployeesPage } from './employees/employees-page';
import { NotFoundPage } from './not-found/not-found-page';
import { ProjectsPage } from './projects/projects-page';

describe('placeholder pages (PORT-26 fills them)', () => {
  it.each([
    [DashboardPage, 'Dashboard', 'An overview of people and projects.', 'No records yet'],
    [EmployeesPage, 'Employees', null, 'No employees yet'],
    [ProjectsPage, 'Projects', null, 'No projects yet'],
    [NotFoundPage, 'Page not found', null, "This page doesn't exist"],
  ] as const)('%s has one h1 and a state with the spec wording', async (page, h1, sub, state) => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(page);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('h1')).toHaveLength(1);
    expect(el.querySelector('h1')?.textContent).toBe(h1);
    expect(el.querySelector('.page-sub')?.textContent ?? null).toBe(sub);
    expect(el.querySelector('.state h2')?.textContent).toBe(state);
  });
});

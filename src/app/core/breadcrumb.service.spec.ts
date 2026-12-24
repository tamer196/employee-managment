import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BreadcrumbService } from './breadcrumb.service';

@Component({ template: '' })
class Page {}

describe('BreadcrumbService', () => {
  let router: Router;
  let service: BreadcrumbService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', component: Page, data: { breadcrumb: 'Dashboard' } },
          {
            path: 'employees',
            data: { breadcrumb: 'Employees' },
            children: [
              { path: '', pathMatch: 'full', component: Page },
              { path: ':id', component: Page, data: { breadcrumb: 'Employee' } },
            ],
          },
          { path: 'plain', component: Page },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    service = TestBed.inject(BreadcrumbService);
  });

  it('shows just the dashboard on the dashboard', async () => {
    await router.navigateByUrl('/');
    expect(service.crumbs()).toEqual([{ label: 'Dashboard', url: '/' }]);
  });

  it('adds the dashboard in front of a section', async () => {
    await router.navigateByUrl('/employees');
    expect(service.crumbs()).toEqual([
      { label: 'Dashboard', url: '/' },
      { label: 'Employees', url: '/employees' },
    ]);
  });

  it('accumulates the url of nested routes and lets a page rename the last crumb', async () => {
    await router.navigateByUrl('/employees/42');
    expect(service.crumbs().map((c) => c.url)).toEqual(['/', '/employees', '/employees/42']);
    service.setCurrentLabel('Ada Byrne');
    expect(service.crumbs().at(-1)).toEqual({ label: 'Ada Byrne', url: '/employees/42' });
  });

  it('has no trail for a route without a breadcrumb, and renaming does nothing', async () => {
    await router.navigateByUrl('/plain');
    expect(service.crumbs()).toEqual([]);
    expect(() => service.setCurrentLabel('x')).not.toThrow();
    expect(service.crumbs()).toEqual([]);
  });
});

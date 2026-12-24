import { Routes } from '@angular/router';

/**
 * Every page is a lazy route, so each one is its own bundle. `data.breadcrumb` feeds the trail (the dashboard
 * crumb is added by BreadcrumbService), `title` the browser tab ("Employees · Employee Management").
 * More screens (details, forms) are added as children of `employees` and `projects` by PORT-26.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Dashboard',
    data: { breadcrumb: 'Dashboard' },
    loadComponent: () => import('./pages/dashboard/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'employees',
    data: { breadcrumb: 'Employees' },
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Employees',
        loadComponent: () =>
          import('./pages/employees/employees-page').then((m) => m.EmployeesPage),
      },
    ],
  },
  {
    path: 'projects',
    data: { breadcrumb: 'Projects' },
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Projects',
        loadComponent: () => import('./pages/projects/projects-page').then((m) => m.ProjectsPage),
      },
    ],
  },
  {
    path: '**',
    title: 'Page not found',
    data: { breadcrumb: 'Page not found' },
    loadComponent: () => import('./pages/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];

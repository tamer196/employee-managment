import { Injectable, inject, signal } from '@angular/core';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

export interface Crumb {
  label: string;
  /** Absolute URL; the last crumb is the current page and is shown as text. */
  url: string;
}

/**
 * Builds the trail from `data: { breadcrumb: 'Label' }` on the route tree. The first crumb is always the
 * dashboard. A page whose last label depends on data (an employee's name) calls `setCurrentLabel`.
 */
@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private readonly router = inject(Router);
  private readonly _crumbs = signal<Crumb[]>([]);
  readonly crumbs = this._crumbs.asReadonly();

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this._crumbs.set(this.build(this.router.routerState.snapshot.root)));
  }

  /** Replaces the label of the current (last) crumb, for example with the loaded record's name. */
  setCurrentLabel(label: string): void {
    this._crumbs.update((list) =>
      list.length ? [...list.slice(0, -1), { ...list[list.length - 1], label }] : list,
    );
  }

  private build(root: ActivatedRouteSnapshot): Crumb[] {
    const crumbs: Crumb[] = [];
    let url = '';
    for (let r: ActivatedRouteSnapshot | null = root; r; r = r.firstChild) {
      const segment = r.url.map((s) => s.path).join('/');
      if (segment) {
        url += `/${segment}`;
      }
      const label = r.data['breadcrumb'];
      // An empty-path child inherits its parent's data: the same page must not appear twice.
      if (typeof label === 'string' && label && crumbs.at(-1)?.url !== (url || '/')) {
        crumbs.push({ label, url: url || '/' });
      }
    }
    if (crumbs.length && crumbs[0].url !== '/') {
      crumbs.unshift({ label: 'Dashboard', url: '/' });
    }
    return crumbs;
  }
}

import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { BreadcrumbService } from './core/breadcrumb.service';
import { NavService } from './core/nav.service';
import { ThemeService } from './core/theme.service';
import { IconName, UiBreadcrumb, UiIcon, UiToastHost } from './ui';

interface NavItem {
  label: string;
  path: string;
  icon: IconName;
  exact: boolean;
}

/**
 * The admin shell (UX Spec — App Kit §3): skip link, sticky top bar, side navigation (rail from 1024 px,
 * modal drawer below), breadcrumb, the page, and the toast region.
 */
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    CdkTrapFocus,
    UiIcon,
    UiBreadcrumb,
    UiToastHost,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closeDrawer()' },
})
export class App {
  protected readonly nav = inject(NavService);
  protected readonly theme = inject(ThemeService);
  protected readonly crumbs = inject(BreadcrumbService).crumbs;
  private readonly injector = inject(Injector);

  private readonly header = viewChild.required<ElementRef<HTMLElement>>('header');
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly sidenav = viewChild.required<ElementRef<HTMLElement>>('sidenav');

  protected readonly items: readonly NavItem[] = [
    { label: 'Dashboard', path: '/', icon: 'dashboard', exact: true },
    { label: 'Employees', path: '/employees', icon: 'users', exact: false },
    { label: 'Projects', path: '/projects', icon: 'briefcase', exact: false },
  ];

  constructor() {
    // After each navigation the drawer closes and focus moves to <main>, so keyboard and screen-reader users
    // start at the new page. The first load keeps the browser's default focus.
    inject(Router)
      .events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        skip(1),
      )
      .subscribe(() => {
        this.nav.closeDrawer();
        this.focus(this.main().nativeElement);
      });
  }

  /**
   * Header and main are `inert` while the drawer is open, and the template only lifts that on the next render.
   * Focus has to move now, so lift it on the target's page part first (the binding then writes the same value).
   */
  private focus(target: HTMLElement): void {
    this.header().nativeElement.inert = false;
    this.main().nativeElement.inert = false;
    target.focus();
  }

  protected skipToMain(event: Event): void {
    event.preventDefault(); // "#main" would resolve against <base href>
    this.main().nativeElement.focus();
  }

  protected toggleNav(): void {
    this.nav.toggle();
    if (this.nav.drawerOpen()) {
      afterNextRender(
        () => this.sidenav().nativeElement.querySelector<HTMLElement>('a, button')?.focus(),
        {
          injector: this.injector,
        },
      );
    }
  }

  /** Esc, the scrim and ✕ close the drawer and return focus to the menu button. */
  protected closeDrawer(): void {
    if (!this.nav.drawerOpen()) {
      return;
    }
    this.nav.closeDrawer();
    this.focus(this.menuButton().nativeElement);
  }
}

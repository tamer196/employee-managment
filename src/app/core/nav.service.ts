import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { NAV_KEY, readAllowed, writeValue } from './storage';

export type NavMode = 'full' | 'rail';
const MODES: readonly NavMode[] = ['full', 'rail'];

/** Width from which the side navigation is persistent (the `lg` breakpoint, 64rem = 1024 px). */
export const WIDE_QUERY = '(min-width: 64rem)';

/**
 * State of the side navigation. From 1024 px it is persistent and toggles between full and rail
 * (remembered in `employee-managment:nav`). Below that it is a modal drawer that is never remembered.
 */
@Injectable({ providedIn: 'root' })
export class NavService {
  private readonly win = inject(DOCUMENT).defaultView;

  readonly mode = signal<NavMode>(readAllowed(this.win?.localStorage, NAV_KEY, MODES) ?? 'full');
  readonly wide = signal(false);
  readonly drawerOpen = signal(false);

  /** `aria-expanded` of the menu button: full navigation (wide) or open drawer (narrow). */
  readonly expanded = computed(() => (this.wide() ? this.mode() === 'full' : this.drawerOpen()));
  readonly buttonLabel = computed(() => {
    if (!this.wide()) {
      return 'Open navigation';
    }
    return this.mode() === 'rail' ? 'Expand navigation' : 'Collapse navigation';
  });

  constructor() {
    const query = this.win?.matchMedia?.(WIDE_QUERY);
    if (query) {
      this.wide.set(query.matches);
      const onChange = (e: MediaQueryListEvent): void => this.setWide(e.matches);
      query.addEventListener('change', onChange);
      inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
    }
  }

  /** The menu button: rail toggle on wide screens, drawer opener on narrow ones. */
  toggle(): void {
    if (this.wide()) {
      const next: NavMode = this.mode() === 'rail' ? 'full' : 'rail';
      this.mode.set(next);
      writeValue(this.win?.localStorage, NAV_KEY, next);
    } else {
      this.drawerOpen.set(true);
    }
  }

  closeDrawer(): void {
    this.drawerOpen.set(false);
  }

  private setWide(wide: boolean): void {
    this.wide.set(wide);
    if (wide) {
      this.drawerOpen.set(false); // the drawer does not exist on wide screens
    }
  }
}

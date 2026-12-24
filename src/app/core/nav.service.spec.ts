import { TestBed } from '@angular/core/testing';
import { NavService } from './nav.service';
import { NAV_KEY } from './storage';

/** A controllable `matchMedia('(min-width: 64rem)')`. */
function stubViewport(wide: boolean) {
  const listeners = new Set<(e: { matches: boolean }) => void>();
  const query = {
    matches: wide,
    addEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: (e: { matches: boolean }) => void) => listeners.delete(fn),
  };
  vi.stubGlobal('matchMedia', vi.fn().mockReturnValue(query));
  return {
    resize(matches: boolean) {
      query.matches = matches;
      listeners.forEach((fn) => fn({ matches }));
    },
    listeners,
  };
}

describe('NavService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('wide: the button toggles full and rail, labels follow, and the choice is stored', () => {
    stubViewport(true);
    const nav = TestBed.inject(NavService);
    expect(nav.mode()).toBe('full');
    expect(nav.expanded()).toBe(true);
    expect(nav.buttonLabel()).toBe('Collapse navigation');

    nav.toggle();
    expect(nav.mode()).toBe('rail');
    expect(nav.expanded()).toBe(false);
    expect(nav.buttonLabel()).toBe('Expand navigation');
    expect(localStorage.getItem(NAV_KEY)).toBe('rail');
    expect(nav.drawerOpen()).toBe(false);
  });

  it('restores a stored rail and ignores junk', () => {
    stubViewport(true);
    localStorage.setItem(NAV_KEY, 'rail');
    expect(TestBed.inject(NavService).mode()).toBe('rail');
  });

  it('ignores a stored value outside the allow-list', () => {
    stubViewport(true);
    localStorage.setItem(NAV_KEY, 'wide');
    expect(TestBed.inject(NavService).mode()).toBe('full');
  });

  it('narrow: the button opens the drawer and never stores it', () => {
    stubViewport(false);
    const nav = TestBed.inject(NavService);
    expect(nav.buttonLabel()).toBe('Open navigation');
    expect(nav.expanded()).toBe(false);

    nav.toggle();
    expect(nav.drawerOpen()).toBe(true);
    expect(nav.expanded()).toBe(true);
    expect(localStorage.getItem(NAV_KEY)).toBeNull();

    nav.closeDrawer();
    expect(nav.drawerOpen()).toBe(false);
  });

  it('closes the drawer when the viewport becomes wide, and stops listening on destroy', () => {
    const viewport = stubViewport(false);
    const nav = TestBed.inject(NavService);
    nav.toggle();
    viewport.resize(true);
    expect(nav.wide()).toBe(true);
    expect(nav.drawerOpen()).toBe(false);

    expect(viewport.listeners.size).toBe(1);
    TestBed.resetTestingModule();
    expect(viewport.listeners.size).toBe(0);
  });
});

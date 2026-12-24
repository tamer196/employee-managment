import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { NAV_KEY, THEME_KEY } from './core/storage';

function stubViewport(wide: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('min-width') ? wide : false, // the OS prefers light
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

describe('App shell', () => {
  let el: HTMLElement;
  let fixture: ComponentFixture<App>;
  let router: Router;

  async function create(wide: boolean, url = '/'): Promise<void> {
    stubViewport(wide);
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(App);
    document.body.appendChild(fixture.nativeElement);
    el = fixture.nativeElement as HTMLElement;
    await router.navigateByUrl(url);
    await fixture.whenStable();
  }
  const q = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel)!;

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it('has the landmarks of the spec: skip link first, header, labelled nav, one main', async () => {
    await create(true);
    expect(el.querySelector('a, button')?.textContent).toBe('Skip to main content');
    expect(q('header.topbar')).not.toBeNull();
    expect(q('nav#sidenav').getAttribute('aria-label')).toBe('Main');
    expect(el.querySelectorAll('main')).toHaveLength(1);
    expect(q('main').getAttribute('tabindex')).toBe('-1');
    expect(q('.brand').textContent).toContain('Employee Management');
    expect(el.querySelectorAll('h1')).toHaveLength(1);
  });

  it('the skip link moves focus to main and does not navigate', async () => {
    await create(true);
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    q('.skip-link').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(q('main'));
  });

  it('lists Dashboard, Employees and Projects and marks the current one', async () => {
    await create(true, '/employees');
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.nav-link'));
    expect(links.map((l) => l.textContent?.trim())).toEqual(['Dashboard', 'Employees', 'Projects']);
    expect(links.map((l) => l.getAttribute('aria-current'))).toEqual([null, 'page', null]);
    expect(q('h1').textContent).toBe('Employees');
  });

  it('shows the breadcrumb below the dashboard, with the current page as text', async () => {
    await create(true, '/projects');
    expect(el.querySelectorAll('.breadcrumb li').length).toBe(2);
    expect(q('.breadcrumb [aria-current="page"]').textContent).toBe('Projects');
    await router.navigateByUrl('/');
    await fixture.whenStable();
    expect(el.querySelector('.breadcrumb')).toBeNull();
  });

  it('an unknown address shows the not-found page inside the shell', async () => {
    await create(true, '/nope/at/all');
    expect(q('h1').textContent).toBe('Page not found');
    expect(q('.state h2').textContent).toBe("This page doesn't exist");
    expect(q('.state a').getAttribute('href')).toBe('/');
  });

  it('moves focus to main after navigating, but not on the first load', async () => {
    await create(true);
    expect(document.activeElement).not.toBe(q('main'));
    q<HTMLAnchorElement>('a[href="/projects"]').click();
    await fixture.whenStable();
    await vi.waitFor(() => expect(document.activeElement).toBe(q('main')));
  });

  it('toggles the theme through the pressed button and remembers it', async () => {
    await create(true);
    const button = q<HTMLButtonElement>('.theme-toggle');
    expect(button.getAttribute('aria-label')).toBe('Dark theme');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  });

  it('wide: the menu button collapses to a rail and back, with label, state and storage', async () => {
    await create(true);
    const button = q<HTMLButtonElement>('#nav-toggle');
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Collapse navigation');
    expect(q('.app').hasAttribute('data-nav')).toBe(false);

    button.click();
    await fixture.whenStable();
    expect(q('.app').getAttribute('data-nav')).toBe('rail');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Expand navigation');
    expect(localStorage.getItem(NAV_KEY)).toBe('rail');
    expect(q('nav#sidenav').getAttribute('role')).toBeNull();

    button.click();
    await fixture.whenStable();
    expect(q('.app').hasAttribute('data-nav')).toBe(false);
    expect(localStorage.getItem(NAV_KEY)).toBe('full');
  });

  it('narrow: the drawer is modal, makes the page inert, closes on Esc and returns focus to the button', async () => {
    await create(false);
    const button = q<HTMLButtonElement>('#nav-toggle');
    expect(button.getAttribute('aria-label')).toBe('Open navigation');
    expect(q('nav#sidenav').getAttribute('role')).toBeNull();

    button.focus();
    button.click();
    await fixture.whenStable();
    const nav = q('nav#sidenav');
    expect(q('.app').getAttribute('data-drawer')).toBe('open');
    expect(nav.getAttribute('role')).toBe('dialog');
    expect(nav.getAttribute('aria-modal')).toBe('true');
    expect(nav.getAttribute('aria-label')).toBe('Main navigation');
    expect(q('header').hasAttribute('inert')).toBe(true);
    expect(q('main').hasAttribute('inert')).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    await vi.waitFor(() => expect(nav.contains(document.activeElement)).toBe(true));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(q('.app').hasAttribute('data-drawer')).toBe(false);
    expect(q('header').hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(button);
    expect(localStorage.getItem(NAV_KEY)).toBeNull();
  });

  it('narrow: the scrim and the close button close the drawer; following a link does too', async () => {
    await create(false);
    q('#nav-toggle').click();
    await fixture.whenStable();
    q('.scrim').click();
    await fixture.whenStable();
    expect(q('.app').hasAttribute('data-drawer')).toBe(false);

    q('#nav-toggle').click();
    await fixture.whenStable();
    q('button[aria-label="Close navigation"]').click();
    await fixture.whenStable();
    expect(q('.app').hasAttribute('data-drawer')).toBe(false);

    q('#nav-toggle').click();
    await fixture.whenStable();
    q<HTMLAnchorElement>('a[href="/employees"]').click();
    await fixture.whenStable();
    await vi.waitFor(() => expect(q('.app').hasAttribute('data-drawer')).toBe(false));
    expect(q('h1').textContent).toBe('Employees');
  });

  it('closing a drawer that is not open does nothing', async () => {
    await create(false);
    const before = document.activeElement;
    q('.scrim').click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(before);
  });
});

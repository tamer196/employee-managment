import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Crumb } from '../core/breadcrumb.service';
import { UiBreadcrumb } from './breadcrumb';

@Component({
  imports: [UiBreadcrumb],
  template: `<ui-breadcrumb [crumbs]="crumbs()" />`,
})
class Host {
  crumbs = signal<Crumb[]>([
    { label: 'Dashboard', url: '/' },
    { label: 'Employees', url: '/employees' },
    { label: 'Ada Byrne', url: '/employees/1' },
  ]);
}

describe('UiBreadcrumb', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  it('is a labelled nav; the last crumb is the current page as text', async () => {
    const { el } = await setup();
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Breadcrumb');
    const items = Array.from(el.querySelectorAll('ol li'));
    expect(items.map((i) => i.textContent?.trim())).toEqual([
      'Dashboard',
      'Employees',
      'Ada Byrne',
    ]);
    expect(items[2].querySelector('a')).toBeNull();
    expect(items[2].querySelector('[aria-current="page"]')?.textContent).toBe('Ada Byrne');
    expect(items[1].querySelector('a')?.getAttribute('href')).toBe('/employees');
  });

  it('has a back link to the parent for narrow screens', async () => {
    const { el } = await setup();
    const back = el.querySelector('.breadcrumb-back')!;
    expect(back.textContent?.trim()).toBe('Employees');
    expect(back.getAttribute('href')).toBe('/employees');
  });

  it('shows nothing for a trail of one page', async () => {
    const { host, fixture, el } = await setup();
    host.crumbs.set([{ label: 'Dashboard', url: '/' }]);
    await fixture.whenStable();
    expect(el.querySelector('nav')).toBeNull();
  });
});

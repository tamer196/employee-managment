import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiPaginator, pageWindow } from './paginator';

describe('pageWindow', () => {
  it('lists every page when there are few', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('keeps first, last, current and neighbours, with a gap marker', () => {
    expect(pageWindow(1, 7)).toEqual([1, 2, 3, null, 7]);
    expect(pageWindow(4, 10)).toEqual([1, 2, 3, 4, 5, null, 10]);
    expect(pageWindow(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(pageWindow(10, 10)).toEqual([1, null, 8, 9, 10]);
  });

  it('never replaces a single missing page with a gap marker', () => {
    expect(pageWindow(4, 6)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

@Component({
  imports: [UiPaginator],
  template: `<ui-paginator [total]="total()" [(page)]="page" [(pageSize)]="pageSize" />`,
})
class Host {
  total = signal(134);
  page = signal(1);
  pageSize = signal(20);
}

describe('UiPaginator', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      el,
      summary: () => el.querySelector('p')?.textContent?.trim(),
      link: (label: string) => el.querySelector<HTMLAnchorElement>(`a[aria-label="${label}"]`)!,
    };
  }

  it('says what is shown', async () => {
    const { summary, host, fixture } = await setup();
    expect(summary()).toBe('Showing 1–20 of 134');
    host.page.set(7);
    await fixture.whenStable();
    expect(summary()).toBe('Showing 121–134 of 134');
    host.total.set(0);
    await fixture.whenStable();
    expect(summary()).toBe('Showing 0 of 0');
  });

  it('marks the current page and disables the ends', async () => {
    const { link, el } = await setup();
    expect(link('Page 1').getAttribute('aria-current')).toBe('page');
    expect(link('Page 2').hasAttribute('aria-current')).toBe(false);
    expect(link('Previous page').getAttribute('aria-disabled')).toBe('true');
    expect(link('Next page').hasAttribute('aria-disabled')).toBe(false);
    expect(el.querySelector('.page-of')?.textContent).toBe('Page 1 of 7');
  });

  it('page links change the page without navigating; disabled ends do nothing', async () => {
    const { fixture, host, link } = await setup();
    const click = (a: HTMLElement) => {
      const e = new MouseEvent('click', { bubbles: true, cancelable: true });
      a.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(click(link('Page 3'))).toBe(true);
    await fixture.whenStable();
    expect(host.page()).toBe(3);

    click(link('Next page'));
    await fixture.whenStable();
    expect(host.page()).toBe(4);

    host.page.set(1);
    await fixture.whenStable();
    click(link('Previous page'));
    expect(host.page()).toBe(1);

    host.page.set(7);
    await fixture.whenStable();
    click(link('Next page'));
    expect(host.page()).toBe(7);
  });

  it('moves back into range when the total shrinks', async () => {
    const { fixture, host, summary } = await setup();
    host.page.set(7);
    await fixture.whenStable();
    host.total.set(40);
    await fixture.whenStable();
    expect(host.page()).toBe(2);
    expect(summary()).toBe('Showing 21–40 of 40');
    host.total.set(0);
    await fixture.whenStable();
    expect(host.page()).toBe(1);
  });

  it('a new page size goes back to page 1', async () => {
    const { fixture, host, el } = await setup();
    host.page.set(4);
    await fixture.whenStable();
    const select = el.querySelector('select')!;
    expect(select.value).toBe('20');
    select.value = '50';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(host.pageSize()).toBe(50);
    expect(host.page()).toBe(1);
    expect(el.querySelector('label')?.getAttribute('for')).toBe(select.id);
  });
});

import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PickOption, UiPickList } from './pick-list';

@Component({
  imports: [UiPickList],
  template: `<ui-pick-list label="Employees" [options]="options()" [(selected)]="chosen" />`,
})
class Host {
  options = signal<PickOption[]>([
    { value: 1, label: 'Amira Saleh', sub: 'Product designer · Design' },
    { value: 2, label: 'Diego Alvarez', sub: 'Accountant · Finance' },
    { value: 3, label: 'Elena Petrova' },
  ]);
  chosen = signal<(string | number)[]>([]);
}

describe('UiPickList', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      host: fixture.componentInstance,
      el,
      options: () => Array.from(el.querySelectorAll<HTMLElement>('[role="option"]')),
    };
  }

  it('is a labelled multi-select listbox of avatar rows', async () => {
    const { el, options } = await setup();
    const listbox = el.querySelector('[role="listbox"]')!;
    expect(listbox.getAttribute('aria-label')).toBe('Employees');
    expect(listbox.getAttribute('aria-multiselectable')).toBe('true');
    expect(options()).toHaveLength(3);
    expect(options()[0].textContent).toContain('Amira Saleh');
    expect(options()[0].textContent).toContain('Product designer · Design');
    expect(options()[0].querySelector('.avatar')?.textContent).toBe('AS');
    expect(options()[2].querySelector('.cell-sub')).toBeNull();
    expect(options().every((o) => o.getAttribute('aria-selected') === 'false')).toBe(true);
  });

  it('clicking toggles options and reports the selection to the parent', async () => {
    const { fixture, host, options } = await setup();
    options()[0].click();
    options()[2].click();
    await fixture.whenStable();
    expect(host.chosen().sort()).toEqual([1, 3]);
    expect(options()[0].getAttribute('aria-selected')).toBe('true');
    expect(options()[1].getAttribute('aria-selected')).toBe('false');

    options()[0].click();
    await fixture.whenStable();
    expect(host.chosen()).toEqual([3]);
  });

  it('follows the options the parent filters', async () => {
    const { fixture, host, options } = await setup();
    host.options.update((o) => o.filter((x) => x.label.startsWith('D')));
    await fixture.whenStable();
    expect(options().map((o) => o.querySelector('.avatar')?.textContent)).toEqual(['DA']);
  });
});

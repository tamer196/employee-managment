import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Sort, UiSortHeader, fromSortParam, nextSort, toSortParam } from './sort';

describe('sort helpers', () => {
  it('maps to the API parameter and back', () => {
    expect(toSortParam({ column: 'name', direction: 'asc' })).toBe('name');
    expect(toSortParam({ column: 'name', direction: 'desc' })).toBe('-name');
    const fallback: Sort = { column: 'name', direction: 'asc' };
    expect(fromSortParam('-department', fallback)).toEqual({
      column: 'department',
      direction: 'desc',
    });
    expect(fromSortParam('position', fallback)).toEqual({ column: 'position', direction: 'asc' });
    expect(fromSortParam(null, fallback)).toBe(fallback);
  });

  it('asc → desc on the same column, a new column starts ascending', () => {
    expect(nextSort(null, 'name')).toEqual({ column: 'name', direction: 'asc' });
    expect(nextSort({ column: 'name', direction: 'asc' }, 'name')).toEqual({
      column: 'name',
      direction: 'desc',
    });
    expect(nextSort({ column: 'name', direction: 'desc' }, 'name')).toEqual({
      column: 'name',
      direction: 'asc',
    });
    expect(nextSort({ column: 'name', direction: 'desc' }, 'position')).toEqual({
      column: 'position',
      direction: 'asc',
    });
  });
});

@Component({
  imports: [UiSortHeader],
  template: `
    <table>
      <thead>
        <tr>
          <th scope="col" uiSortHeader="name" [sort]="sort()" (sortChange)="sort.set($event)">
            Name
          </th>
          <th scope="col" uiSortHeader="position" [sort]="sort()" (sortChange)="sort.set($event)">
            Position
          </th>
        </tr>
      </thead>
    </table>
  `,
})
class Host {
  sort = signal<Sort | null>({ column: 'name', direction: 'asc' });
}

describe('UiSortHeader', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const ths = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('th'));
    return { fixture, host: fixture.componentInstance, ths };
  }
  const symbol = (th: HTMLElement) => th.querySelector('use')?.getAttribute('href');

  it('puts aria-sort on the sorted column only, with a matching icon', async () => {
    const { ths } = await setup();
    expect(ths[0].getAttribute('aria-sort')).toBe('ascending');
    expect(symbol(ths[0])).toBe('icons.svg#i-sort-asc');
    expect(ths[1].hasAttribute('aria-sort')).toBe(false);
    expect(symbol(ths[1])).toBe('icons.svg#i-sort');
  });

  it('the button in the header cell changes the sort', async () => {
    const { fixture, host, ths } = await setup();
    ths[0].querySelector('button')!.click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ column: 'name', direction: 'desc' });
    expect(ths[0].getAttribute('aria-sort')).toBe('descending');
    expect(symbol(ths[0])).toBe('icons.svg#i-sort-desc');

    ths[1].querySelector('button')!.click();
    await fixture.whenStable();
    expect(host.sort()).toEqual({ column: 'position', direction: 'asc' });
    expect(ths[0].hasAttribute('aria-sort')).toBe(false);
  });
});

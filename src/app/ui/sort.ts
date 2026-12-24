import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { UiIcon } from './icon';

export type SortDirection = 'asc' | 'desc';
export interface Sort {
  column: string;
  direction: SortDirection;
}

/** The API's `sort` parameter: `name` ascending, `-name` descending (ADR-018). */
export function toSortParam(sort: Sort): string {
  return sort.direction === 'desc' ? `-${sort.column}` : sort.column;
}

export function fromSortParam(param: string | null | undefined, fallback: Sort): Sort {
  if (!param) {
    return fallback;
  }
  return param.startsWith('-')
    ? { column: param.slice(1), direction: 'desc' }
    : { column: param, direction: 'asc' };
}

/** A first click sorts ascending, the next one descending, on the same column; a new column starts ascending. */
export function nextSort(current: Sort | null, column: string): Sort {
  return current?.column === column && current.direction === 'asc'
    ? { column, direction: 'desc' }
    : { column, direction: 'asc' };
}

/**
 * A sortable column header. The `<th>` carries `aria-sort`; the sort `<button>` sits in the cell.
 *   <th scope="col" uiSortHeader="name" [sort]="sort()" (sortChange)="sort.set($event)">Name</th>
 */
@Component({
  selector: 'th[uiSortHeader]',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.aria-sort]': 'ariaSort()' },
  template: `
    <button class="sort-btn" type="button" (click)="sortChange.emit(next())">
      <ng-content />
      <svg [uiIcon]="icon()"></svg>
    </button>
  `,
})
export class UiSortHeader {
  readonly column = input.required<string>({ alias: 'uiSortHeader' });
  readonly sort = input<Sort | null>(null);
  readonly sortChange = output<Sort>();

  private readonly active = computed(() => this.sort()?.column === this.column());
  protected readonly ariaSort = computed(() =>
    this.active() ? (this.sort()?.direction === 'desc' ? 'descending' : 'ascending') : null,
  );
  protected readonly icon = computed(() =>
    !this.active() ? 'sort' : this.sort()?.direction === 'desc' ? 'sort-desc' : 'sort-asc',
  );
  protected readonly next = computed(() => nextSort(this.sort(), this.column()));
}

import { ChangeDetectionStrategy, Component, computed, effect, input, model } from '@angular/core';
import { UiIcon } from './icon';

/** Page numbers to show: first, last, the current page and its neighbours, with `null` for each gap. */
export function pageWindow(page: number, pageCount: number): (number | null)[] {
  const wanted = new Set([1, pageCount, page - 1, page, page + 1]);
  if (page <= 3) {
    [2, 3].forEach((n) => wanted.add(n));
  }
  if (page >= pageCount - 2) {
    [pageCount - 1, pageCount - 2].forEach((n) => wanted.add(n));
  }
  const pages = [...wanted].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
  const result: (number | null)[] = [];
  pages.forEach((n, i) => {
    if (i > 0 && n - pages[i - 1] > 1) {
      result.push(n - pages[i - 1] === 2 ? n - 1 : null);
    }
    result.push(n);
  });
  return result;
}

/**
 * "Showing 1–20 of 134", rows per page and page links. Two-way bound: `[(page)]` and `[(pageSize)]`.
 * Below 768 px the numbers collapse to "Page 1 of 7" (CSS).
 */
@Component({
  selector: 'ui-paginator',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'paginator' },
  template: `
    <p class="num" aria-live="polite">{{ summary() }}</p>
    <div class="paginator-size">
      <label [attr.for]="sizeId">Rows per page</label>
      <select class="select" [id]="sizeId" (change)="onSize($event)">
        @for (option of pageSizeOptions(); track option) {
          <option [value]="option" [selected]="option === pageSize()">{{ option }}</option>
        }
      </select>
    </div>
    <nav aria-label="Pagination">
      <ul class="pages">
        <li>
          <a
            class="page-btn"
            href="#"
            aria-label="Previous page"
            [attr.aria-disabled]="page() <= 1 ? 'true' : null"
            (click)="go($event, page() - 1)"
          >
            <svg uiIcon="chevron-left"></svg>
          </a>
        </li>
        @for (n of window(); track $index) {
          @if (n === null) {
            <li class="page-num" aria-hidden="true"><span class="page-btn">…</span></li>
          } @else {
            <li class="page-num">
              <a
                class="page-btn"
                href="#"
                [attr.aria-label]="'Page ' + n"
                [attr.aria-current]="n === page() ? 'page' : null"
                (click)="go($event, n)"
                >{{ n }}</a
              >
            </li>
          }
        }
        <li class="page-of num">Page {{ page() }} of {{ pageCount() }}</li>
        <li>
          <a
            class="page-btn"
            href="#"
            aria-label="Next page"
            [attr.aria-disabled]="page() >= pageCount() ? 'true' : null"
            (click)="go($event, page() + 1)"
          >
            <svg uiIcon="chevron-right"></svg>
          </a>
        </li>
      </ul>
    </nav>
  `,
})
export class UiPaginator {
  private static nextId = 0;

  readonly total = input.required<number>();
  readonly page = model(1);
  readonly pageSize = model(20);
  readonly pageSizeOptions = input<readonly number[]>([10, 20, 50, 100]);

  protected readonly sizeId = `ui-paginator-size-${UiPaginator.nextId++}`;
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));
  protected readonly window = computed(() => pageWindow(this.page(), this.pageCount()));
  protected readonly summary = computed(() => {
    const total = this.total();
    if (total === 0) {
      return 'Showing 0 of 0';
    }
    const from = (this.page() - 1) * this.pageSize() + 1;
    const to = Math.min(total, this.page() * this.pageSize());
    return `Showing ${from}–${to} of ${total}`;
  });

  constructor() {
    // When the data shrinks (a filter, a delete on the last page) the page moves back into range.
    effect(() => {
      if (this.page() > this.pageCount()) {
        this.page.set(this.pageCount());
      }
    });
  }

  protected go(event: Event, target: number): void {
    event.preventDefault(); // href="#" would resolve against <base href>
    if (target >= 1 && target <= this.pageCount() && target !== this.page()) {
      this.page.set(target);
    }
  }

  protected onSize(event: Event): void {
    this.pageSize.set(Number((event.target as HTMLSelectElement).value));
    this.page.set(1);
  }
}

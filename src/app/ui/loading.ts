import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';

/** Skeletons appear only after this delay, so a fast response never flashes them (App Kit, Skeleton). */
export const SKELETON_DELAY_MS = 300;

/**
 * A busy region: the status text is announced at once, the skeleton markup you project shows after 300 ms.
 *   <ui-loading label="Loading employees…"><ui-skeleton width="9rem" />…</ui-loading>
 */
@Component({
  selector: 'ui-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-busy': 'true' },
  template: `
    <span class="visually-hidden" role="status">{{ label() }}</span>
    @if (visible()) {
      <div aria-hidden="true"><ng-content /></div>
    }
  `,
})
export class UiLoading {
  readonly label = input.required<string>();
  protected readonly visible = signal(false);

  constructor() {
    const timer = setTimeout(() => this.visible.set(true), SKELETON_DELAY_MS);
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
}

/** A shimmering bar (or circle) of a skeleton. */
@Component({
  selector: 'ui-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'skeleton',
    '[class.skeleton-circle]': 'circle()',
    '[style.width]': 'width()',
  },
  template: '',
})
export class UiSkeleton {
  readonly width = input<string | null>(null);
  readonly circle = input(false);
}

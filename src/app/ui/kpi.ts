import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** A KPI tile: label, value, note. The value is printed, never shown by a graphic alone. */
@Component({
  selector: 'ui-kpi',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'panel kpi' },
  template: `
    <div class="kpi-label">{{ label() }}</div>
    <div class="kpi-value num">{{ value() }}</div>
    @if (note()) {
      <div class="kpi-note">{{ note() }}</div>
    }
  `,
})
export class UiKpi {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly note = input('');
}

export interface Bar {
  label: string;
  value: number;
  /** Optional link target for the label. */
  link?: string | unknown[];
}

/** A bar list (head count by department): label, bar scaled to the largest value, printed value. */
@Component({
  selector: 'ui-bar-list',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="bar-list">
      @for (row of rows(); track row.label) {
        <li class="bar-row">
          <span class="bar-label">
            @if (row.link) {
              <a [routerLink]="row.link">{{ row.label }}</a>
            } @else {
              {{ row.label }}
            }
          </span>
          <span class="bar-track" aria-hidden="true">
            <span class="bar-fill" [style.width.%]="row.percent"></span>
          </span>
          <span class="bar-value">{{ row.value }}</span>
        </li>
      }
    </ul>
  `,
})
export class UiBarList {
  readonly bars = input.required<readonly Bar[]>();
  protected readonly rows = computed(() => {
    const max = Math.max(1, ...this.bars().map((b) => b.value));
    return this.bars().map((b) => ({ ...b, percent: Math.round((b.value / max) * 100) }));
  });
}

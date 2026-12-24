import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconName, UiIcon } from './icon';

export type ChipTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'accent';

const DEFAULT_ICON: Partial<Record<ChipTone, IconName>> = {
  success: 'check',
  info: 'clock',
  warning: 'warning',
  danger: 'alert',
};

/** Status as text plus an icon shaped by its meaning: the colour is never the only signal. */
@Component({
  selector: 'ui-status-chip',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: `
    @if (shownIcon(); as name) {
      <svg [uiIcon]="name"></svg>
    }
    {{ label() }}
  `,
})
export class UiStatusChip {
  readonly label = input.required<string>();
  readonly tone = input<ChipTone>('neutral');
  /** Overrides the icon of the tone; `null` draws none. */
  readonly icon = input<IconName | null | undefined>(undefined);

  protected readonly classes = computed(
    () => `chip${this.tone() === 'neutral' ? '' : ` chip-${this.tone()}`}`,
  );
  protected readonly shownIcon = computed(() => {
    const own = this.icon();
    return own === undefined ? (DEFAULT_ICON[this.tone()] ?? null) : own;
  });
}

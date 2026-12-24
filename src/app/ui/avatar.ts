import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** "Ada Byrne" → "AB"; one word → its first letter; nothing → "?". */
export function initialsOf(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) {
    return '?';
  }
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

@Component({
  selector: 'ui-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'avatar', 'aria-hidden': 'true' },
  template: `{{ initials() }}`,
})
export class UiAvatar {
  readonly name = input.required<string>();
  protected readonly initials = computed(() => initialsOf(this.name()));
}

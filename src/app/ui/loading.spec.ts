import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SKELETON_DELAY_MS, UiLoading, UiSkeleton } from './loading';

@Component({
  imports: [UiLoading, UiSkeleton],
  template: `<ui-loading label="Loading employees…"><ui-skeleton width="9rem" /></ui-loading>`,
})
class Host {}

describe('UiLoading', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('announces at once and shows the skeleton only after 300 ms', async () => {
    const fixture = TestBed.createComponent(Host);
    const el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(el.querySelector('ui-loading')?.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelector('[role="status"]')?.textContent).toBe('Loading employees…');
    expect(el.querySelector('.skeleton')).toBeNull();

    await vi.advanceTimersByTimeAsync(SKELETON_DELAY_MS - 1);
    fixture.detectChanges();
    expect(el.querySelector('.skeleton')).toBeNull();

    await vi.advanceTimersByTimeAsync(1);
    fixture.detectChanges();
    const bar = el.querySelector<HTMLElement>('.skeleton')!;
    expect(bar.style.width).toBe('9rem');
    expect(bar.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('never shows the skeleton when the data arrives first', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    fixture.destroy();
    await vi.advanceTimersByTimeAsync(SKELETON_DELAY_MS * 2);
    expect(vi.getTimerCount()).toBe(0);
  });
});

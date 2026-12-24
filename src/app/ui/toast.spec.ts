import { LiveAnnouncer } from '@angular/cdk/a11y';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TOAST_TIMEOUT_MS, ToastService, UiToastHost } from './toast';

@Component({ imports: [UiToastHost], template: `<ui-toast-host />` })
class Host {}

describe('ToastService and UiToastHost', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function setup() {
    const announcer = TestBed.inject(LiveAnnouncer);
    const announce = vi.spyOn(announcer, 'announce').mockResolvedValue();
    const toasts = TestBed.inject(ToastService);
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return { toasts, announce, fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('success: shown, announced politely, not an alert, gone after 5 s', async () => {
    const { toasts, announce, fixture, el } = setup();
    toasts.success('Ada Byrne was deleted', 'Removed from 2 projects.');
    fixture.detectChanges();
    expect(el.querySelector('.toast strong')?.textContent).toBe('Ada Byrne was deleted');
    expect(el.querySelector('.toast span')?.textContent).toBe('Removed from 2 projects.');
    expect(el.querySelector('.toast')?.hasAttribute('role')).toBe(false);
    expect(announce).toHaveBeenCalledWith(
      'Ada Byrne was deleted. Removed from 2 projects.',
      'polite',
    );

    await vi.advanceTimersByTimeAsync(TOAST_TIMEOUT_MS);
    fixture.detectChanges();
    expect(el.querySelector('.toast')).toBeNull();
  });

  it('error: role="alert", stays until dismissed with the labelled button', async () => {
    const { toasts, announce, fixture, el } = setup();
    toasts.error("Ada Byrne wasn't deleted", 'Try again.');
    fixture.detectChanges();
    const toast = el.querySelector('.toast')!;
    expect(toast.getAttribute('role')).toBe('alert');
    expect(toast.classList).toContain('toast-error');
    expect(announce).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(TOAST_TIMEOUT_MS * 4);
    fixture.detectChanges();
    expect(el.querySelector('.toast')).not.toBeNull();

    el.querySelector<HTMLButtonElement>('button[aria-label="Dismiss notification"]')!.click();
    fixture.detectChanges();
    expect(el.querySelector('.toast')).toBeNull();
  });

  it('hover and focus pause the timer; leaving resumes it', async () => {
    const { toasts, fixture, el } = setup();
    toasts.success('Changes saved');
    fixture.detectChanges();
    const toast = el.querySelector<HTMLElement>('.toast')!;

    toast.dispatchEvent(new Event('mouseenter'));
    await vi.advanceTimersByTimeAsync(TOAST_TIMEOUT_MS * 3);
    fixture.detectChanges();
    expect(el.querySelector('.toast')).not.toBeNull();

    toast.dispatchEvent(new Event('mouseleave'));
    await vi.advanceTimersByTimeAsync(TOAST_TIMEOUT_MS);
    fixture.detectChanges();
    expect(el.querySelector('.toast')).toBeNull();
  });

  it('keeps several toasts and dismisses them one by one; resume never times an error out', async () => {
    const { toasts } = setup();
    toasts.success('One');
    toasts.error('Two');
    expect(toasts.toasts().map((t) => t.title)).toEqual(['One', 'Two']);
    toasts.resume(toasts.toasts()[1].id);
    await vi.advanceTimersByTimeAsync(TOAST_TIMEOUT_MS * 2);
    expect(toasts.toasts().map((t) => t.title)).toEqual(['Two']);
    toasts.dismiss(toasts.toasts()[0].id);
    expect(toasts.toasts()).toEqual([]);
  });
});

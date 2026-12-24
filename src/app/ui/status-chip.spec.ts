import { TestBed } from '@angular/core/testing';
import { ChipTone, UiStatusChip } from './status-chip';
import { IconName } from './icon';

describe('UiStatusChip', () => {
  async function chip(inputs: { label: string; tone?: ChipTone; icon?: IconName | null }) {
    const fixture = TestBed.createComponent(UiStatusChip);
    for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('prints the status as text, so colour is never the only signal', async () => {
    const el = await chip({ label: 'Active', tone: 'success' });
    expect(el.textContent?.trim()).toBe('Active');
    expect(el.className).toBe('chip chip-success');
  });

  it.each([
    ['success', 'i-check'],
    ['info', 'i-clock'],
    ['warning', 'i-warning'],
    ['danger', 'i-alert'],
  ] as const)('tone %s draws %s', async (tone, symbol) => {
    const el = await chip({ label: 'x', tone });
    expect(el.querySelector('use')?.getAttribute('href')).toBe(`icons.svg#${symbol}`);
  });

  it('neutral has no icon unless one is given; null removes the tone icon', async () => {
    expect((await chip({ label: 'Other' })).querySelector('svg')).toBeNull();
    expect((await chip({ label: 'Other' })).className).toBe('chip');
    expect(
      (await chip({ label: 'Done', icon: 'check-circle' }))
        .querySelector('use')
        ?.getAttribute('href'),
    ).toBe('icons.svg#i-check-circle');
    expect(
      (await chip({ label: 'Active', tone: 'success', icon: null })).querySelector('svg'),
    ).toBeNull();
  });
});

import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiIcon } from './icon';

@Component({
  imports: [UiIcon],
  template: `<svg uiIcon="users"></svg><svg uiIcon="check" small></svg>`,
})
class Host {}

describe('UiIcon', () => {
  it('points at the sprite relative to the base href and is decorative', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [users, check] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('svg'),
    );
    expect(users.querySelector('use')?.getAttribute('href')).toBe('icons.svg#i-users');
    expect(users.getAttribute('aria-hidden')).toBe('true');
    expect(users.getAttribute('focusable')).toBe('false');
    expect(users.classList).toContain('icon');
    expect(users.classList).not.toContain('icon-sm');
    expect(check.classList).toContain('icon-sm');
  });
});

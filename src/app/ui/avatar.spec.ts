import { TestBed } from '@angular/core/testing';
import { UiAvatar, initialsOf } from './avatar';

describe('initialsOf', () => {
  it.each([
    ['Ada Byrne', 'AB'],
    ['  grace   okafor  ', 'GO'],
    ['Elena Maria Petrova', 'EP'],
    ['Cher', 'C'],
    ['', '?'],
    [null, '?'],
  ])('%j → %s', (name, expected) => {
    expect(initialsOf(name)).toBe(expected);
  });
});

describe('UiAvatar', () => {
  it('draws the initials and hides itself from assistive technology', async () => {
    const fixture = TestBed.createComponent(UiAvatar);
    fixture.componentRef.setInput('name', 'Ada Byrne');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent?.trim()).toBe('AB');
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.classList).toContain('avatar');
  });
});

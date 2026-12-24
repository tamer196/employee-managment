import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiPageHeader } from './page-header';

@Component({
  imports: [UiPageHeader],
  template: `
    <ui-page-header heading="Employees" subtitle="134 people in 6 departments.">
      <span title-extra>chip</span>
      <a actions href="/new">New employee</a>
    </ui-page-header>
    <ui-page-header heading="Projects" />
  `,
})
class Host {}

describe('UiPageHeader', () => {
  it('renders the one h1, the sub-line and the projected parts', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [first, second] = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('ui-page-header'),
    );
    expect(first.querySelector('h1')?.textContent).toBe('Employees');
    expect(first.querySelector('.page-sub')?.textContent).toBe('134 people in 6 departments.');
    expect(first.querySelector('.title-row [title-extra]')?.textContent).toBe('chip');
    expect(first.querySelector('.page-actions a')?.textContent).toBe('New employee');
    expect(second.querySelector('.page-sub')).toBeNull();
  });
});

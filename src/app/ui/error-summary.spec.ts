import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormProblem, UiErrorSummary } from './error-summary';

@Component({
  imports: [UiErrorSummary],
  template: `
    <ui-error-summary [errors]="errors()" />
    <input id="email" />
    <input id="name" />
  `,
})
class Host {
  errors = signal<FormProblem[]>([]);
}

describe('UiErrorSummary', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
  }

  afterEach(() => document.body.replaceChildren());

  it('renders nothing without problems', async () => {
    const { el } = await setup();
    expect(el.querySelector('.error-summary')).toBeNull();
  });

  it('counts the problems, links each one and takes focus', async () => {
    const { host, fixture, el } = await setup();
    host.errors.set([{ fieldId: 'email', message: 'Enter a work email address' }]);
    await fixture.whenStable();
    expect(el.querySelector('h2')?.textContent).toContain('There is 1 problem');
    expect(el.querySelector('.error-summary')?.getAttribute('role')).toBe('alert');
    expect(document.activeElement).toBe(el.querySelector('.error-summary'));

    host.errors.set([
      { fieldId: 'email', message: 'Enter a work email address' },
      { fieldId: 'name', message: "Enter the employee's full name" },
    ]);
    await fixture.whenStable();
    expect(el.querySelector('h2')?.textContent).toContain('There are 2 problems');
    expect(el.querySelectorAll('li a')).toHaveLength(2);
  });

  it('moves focus to the field when its link is used, without navigating', async () => {
    const { host, fixture, el } = await setup();
    host.errors.set([{ fieldId: 'name', message: "Enter the employee's full name" }]);
    await fixture.whenStable();
    const link = el.querySelector<HTMLAnchorElement>('li a')!;
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('name');
  });
});

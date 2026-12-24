import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiControl, UiField } from './field';

@Component({
  imports: [UiField, UiControl],
  template: `
    <ui-field
      label="Work email"
      hint="Use the address on the badge."
      [error]="error()"
      [optional]="optional()"
    >
      <input uiControl type="email" />
    </ui-field>
    <ui-field label="Department" id="dept">
      <select uiControl>
        <option>Design</option>
      </select>
    </ui-field>
    <ui-field label="Notes"><textarea uiControl></textarea></ui-field>
  `,
})
class Host {
  error = signal<string | null>(null);
  optional = signal(false);
}

describe('UiField', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, host: fixture.componentInstance, el };
  }

  it('ties the label, hint and control together', async () => {
    const { el } = await setup();
    const input = el.querySelector('input')!;
    const label = el.querySelector('label')!;
    expect(label.getAttribute('for')).toBe(input.id);
    expect(input.id).toMatch(/^ui-field-\d+$/);
    expect(input.className).toBe('input');
    expect(input.getAttribute('aria-describedby')).toBe(el.querySelector('.hint')!.id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('shows the error under the field, marks the control invalid and describes it', async () => {
    const { host, fixture, el } = await setup();
    host.error.set('Enter a work email address');
    await fixture.whenStable();
    const input = el.querySelector('input')!;
    const error = el.querySelector('.field-error')!;
    expect(error.textContent).toContain('Enter a work email address');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(
      `${el.querySelector('.hint')!.id} ${error.id}`,
    );
  });

  it('marks optional fields', async () => {
    const { host, fixture, el } = await setup();
    expect(el.querySelector('.opt')).toBeNull();
    host.optional.set(true);
    await fixture.whenStable();
    expect(el.querySelector('.opt')?.textContent).toBe('Optional');
  });

  it('takes a fixed id (the error summary links to it) and styles each control kind', async () => {
    const { el } = await setup();
    expect(el.querySelector('select')!.id).toBe('dept');
    expect(el.querySelector('select')!.className).toBe('select');
    expect(el.querySelector('textarea')!.className).toBe('textarea');
    expect(el.querySelectorAll('select')[0].hasAttribute('aria-describedby')).toBe(false);
  });
});

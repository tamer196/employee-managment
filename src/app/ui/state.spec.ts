import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiState } from './state';

@Component({
  imports: [UiState],
  template: `
    <ui-state icon="alert" heading="Employees couldn't load" tone="error">
      <p>Check your connection.</p>
      <button type="button">Try again</button>
    </ui-state>
  `,
})
class Host {}

describe('UiState', () => {
  it('shows an icon tile, an H2 and the projected sentence and action', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toBe("Employees couldn't load");
    expect(el.querySelector('.state')?.classList).toContain('state-error');
    expect(el.querySelector('.state-icon svg')).not.toBeNull();
    expect(el.querySelector('p')?.textContent).toBe('Check your connection.');
    expect(el.querySelector('button')?.textContent).toBe('Try again');
  });
});

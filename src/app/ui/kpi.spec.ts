import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Bar, UiBarList, UiKpi } from './kpi';

@Component({
  imports: [UiKpi, UiBarList],
  template: `
    <ui-kpi label="Employees" [value]="134" note="in 6 departments" />
    <ui-kpi label="Projects" value="22" />
    <ui-bar-list [bars]="bars" />
  `,
})
class Host {
  bars: Bar[] = [
    { label: 'Engineering', value: 48, link: ['/employees'] },
    { label: 'Design', value: 12 },
    { label: 'Empty', value: 0 },
  ];
}

describe('KPI and bar list', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('prints label, value and the optional note', async () => {
    const el = await setup();
    const [first, second] = Array.from(el.querySelectorAll('ui-kpi'));
    expect(first.querySelector('.kpi-label')?.textContent).toBe('Employees');
    expect(first.querySelector('.kpi-value')?.textContent).toBe('134');
    expect(first.querySelector('.kpi-note')?.textContent).toBe('in 6 departments');
    expect(second.querySelector('.kpi-note')).toBeNull();
  });

  it('scales bars to the largest value and always prints the value', async () => {
    const el = await setup();
    const widths = Array.from(el.querySelectorAll<HTMLElement>('.bar-fill')).map(
      (b) => b.style.width,
    );
    expect(widths).toEqual(['100%', '25%', '0%']);
    expect(Array.from(el.querySelectorAll('.bar-value')).map((v) => v.textContent)).toEqual([
      '48',
      '12',
      '0',
    ]);
    expect(el.querySelector('.bar-label a')?.getAttribute('href')).toBe('/employees');
    expect(el.querySelectorAll('.bar-label a')).toHaveLength(1);
    expect(el.querySelector('.bar-track')?.getAttribute('aria-hidden')).toBe('true');
  });
});

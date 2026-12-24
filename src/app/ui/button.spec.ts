import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonVariant, UiButton, UiIconButton } from './button';

@Component({
  imports: [UiButton, UiIconButton],
  template: `
    <button id="b" type="button" uiButton [variant]="variant()" [busy]="busy()" [block]="block()">
      Save changes
    </button>
    <a id="a" href="/x" uiButton variant="primary" [busy]="busy()">Create</a>
    <button
      id="i"
      type="button"
      [uiIconButton]="'Edit Ada Byrne'"
      icon="edit"
      [danger]="danger()"
    ></button>
  `,
})
class Host {
  variant = signal<ButtonVariant>('primary');
  busy = signal(false);
  block = signal(false);
  danger = signal(false);
}

describe('buttons', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const q = <T extends HTMLElement>(sel: string) =>
      (fixture.nativeElement as HTMLElement).querySelector<T>(sel)!;
    return { fixture, host: fixture.componentInstance, q };
  }

  it('applies the variant class', async () => {
    const { host, fixture, q } = await setup();
    expect(q('#b').className).toContain('btn btn-primary');
    host.variant.set('danger-text');
    host.block.set(true);
    await fixture.whenStable();
    expect(q('#b').className).toContain('btn-danger-text');
    expect(q('#b').className).toContain('btn-block');
  });

  it('busy: a button is aria-busy and disabled, a link is aria-busy and aria-disabled', async () => {
    const { host, fixture, q } = await setup();
    expect(q('#b').getAttribute('aria-busy')).toBeNull();
    host.busy.set(true);
    await fixture.whenStable();
    expect(q('#b').getAttribute('aria-busy')).toBe('true');
    expect(q('#b').hasAttribute('disabled')).toBe(true);
    expect(q('#a').getAttribute('aria-busy')).toBe('true');
    expect(q('#a').hasAttribute('disabled')).toBe(false);
    expect(q('#a').getAttribute('aria-disabled')).toBe('true');
    expect(q('#b .spinner')).not.toBeNull();
  });

  it('icon button: the label names the object; danger turns it red', async () => {
    const { host, fixture, q } = await setup();
    expect(q('#i').getAttribute('aria-label')).toBe('Edit Ada Byrne');
    expect(q('#i').className).toBe('icon-btn');
    expect(q('#i svg')).not.toBeNull();
    host.danger.set(true);
    await fixture.whenStable();
    expect(q('#i').className).toContain('icon-btn-danger');
  });
});

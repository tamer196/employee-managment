import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiButton } from './button';
import { UiDialog, UiDialogFrame } from './dialog';

@Component({
  imports: [UiDialogFrame, UiButton],
  template: `
    <ui-dialog-frame heading="Add members">
      <input id="search" />
      <ng-container actions><button type="button" uiButton>Add members</button></ng-container>
    </ui-dialog-frame>
  `,
})
class FormDialog {}

async function render(): Promise<void> {
  TestBed.inject(ApplicationRef).tick();
  await vi.waitFor(() => expect(document.querySelector('.cdk-dialog-container')).not.toBeNull());
  TestBed.inject(ApplicationRef).tick();
  await new Promise((r) => setTimeout(r));
}

const container = () => document.querySelector<HTMLElement>('.cdk-dialog-container')!;
const button = (label: string) =>
  Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
    (b) => b.textContent?.trim() === label,
  )!;

describe('UiDialog', () => {
  afterEach(() => {
    TestBed.inject(UiDialog); // keep the injector alive until the overlay is gone
    document.body.replaceChildren();
  });

  it('confirm: a labelled modal dialog whose focus starts on Cancel, resolving true on the confirm button', async () => {
    const dialog = TestBed.inject(UiDialog);
    const opener = document.body.appendChild(document.createElement('button'));
    opener.focus();
    const result = dialog.confirm({
      title: 'Delete Ada Byrne?',
      message: 'Ada Byrne is removed from these projects:',
      items: ['Atlas portal rebuild', 'Harbor data warehouse'],
      note: "This can't be undone.",
      confirmLabel: 'Delete employee',
      destructive: true,
    });
    await render();

    expect(container().getAttribute('role')).toBe('dialog');
    expect(container().getAttribute('aria-modal')).toBe('true');
    const title = document.getElementById(container().getAttribute('aria-labelledby')!);
    expect(title?.tagName).toBe('H2');
    expect(title?.textContent).toBe('Delete Ada Byrne?');
    expect(Array.from(container().querySelectorAll('li')).map((li) => li.textContent)).toEqual([
      'Atlas portal rebuild',
      'Harbor data warehouse',
    ]);
    expect(container().textContent).toContain("This can't be undone.");
    expect(document.activeElement).toBe(button('Cancel'));
    expect(button('Delete employee').className).toContain('btn-danger');

    button('Delete employee').click();
    expect(await result).toBe(true);
  });

  it('confirm: Cancel resolves false; a soft action (Remove) uses the primary style', async () => {
    const result = TestBed.inject(UiDialog).confirm({
      title: 'Remove Elena?',
      confirmLabel: 'Remove',
    });
    await render();
    expect(button('Remove').className).toContain('btn-primary');
    button('Cancel').click();
    expect(await result).toBe(false);
  });

  it('confirm: the close button resolves false', async () => {
    const result = TestBed.inject(UiDialog).confirm({
      title: 'Remove Elena?',
      confirmLabel: 'Remove',
    });
    await render();
    document.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!.click();
    expect(await result).toBe(false);
  });

  it('confirm: Esc resolves false', async () => {
    const result = TestBed.inject(UiDialog).confirm({
      title: 'Remove Elena?',
      confirmLabel: 'Remove',
    });
    await render();
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }),
    );
    expect(await result).toBe(false);
  });

  it('open: a form dialog uses the wide panel and focuses its first field', async () => {
    const dialog = TestBed.inject(UiDialog);
    dialog.open(FormDialog, { wide: true });
    await render();
    expect(document.querySelector('.cdk-overlay-pane')?.className).toContain('dialog-wide');
    expect(document.activeElement?.id).toBe('search');
  });
});

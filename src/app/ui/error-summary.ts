import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { UiIcon } from './icon';

export interface FormProblem {
  /** Id of the control the message is about. */
  fieldId: string;
  message: string;
}

/** "There are 2 problems" and a link to each field. Pass a new array after each failed submit: it takes focus. */
@Component({
  selector: 'ui-error-summary',
  imports: [UiIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (errors().length) {
      <div #box class="error-summary" tabindex="-1" role="alert">
        <h2>
          <svg uiIcon="alert"></svg>
          <span>{{ heading() }}</span>
        </h2>
        <ul>
          @for (e of errors(); track e.fieldId) {
            <li>
              <a [attr.href]="'#' + e.fieldId" (click)="goTo($event, e.fieldId)">{{ e.message }}</a>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class UiErrorSummary {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly box = viewChild<ElementRef<HTMLElement>>('box');

  readonly errors = input.required<readonly FormProblem[]>();

  protected heading(): string {
    const n = this.errors().length;
    return n === 1 ? 'There is 1 problem' : `There are ${n} problems`;
  }

  constructor() {
    effect(() => {
      if (this.errors().length) {
        afterNextRender(() => this.box()?.nativeElement.focus(), { injector: this.injector });
      }
    });
  }

  protected goTo(event: Event, fieldId: string): void {
    event.preventDefault(); // "#id" would resolve against <base href>
    this.document.getElementById(fieldId)?.focus();
  }
}

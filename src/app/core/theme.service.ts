import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { THEME_KEY, readAllowed, writeValue } from './storage';

export type Theme = 'light' | 'dark';
const THEMES: readonly Theme[] = ['light', 'dark'];

/** Light/dark choice. The pre-paint script in index.html reads the same key, so there is no flash. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly win = this.document.defaultView;

  readonly theme = signal<Theme>(this.initialTheme());

  constructor() {
    this.apply(this.theme());
  }

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    this.apply(next);
    writeValue(this.win?.localStorage, THEME_KEY, next);
  }

  private initialTheme(): Theme {
    const stored = readAllowed(this.win?.localStorage, THEME_KEY, THEMES);
    if (stored) {
      return stored;
    }
    return this.win?.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private apply(theme: Theme): void {
    const root = this.document.documentElement;
    root.dataset['theme'] = theme;
    root.style.colorScheme = theme;
  }
}

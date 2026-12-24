import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { APP_NAME, PageTitleStrategy } from './page-title.strategy';

@Component({ template: '' })
class Page {}

describe('PageTitleStrategy', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'employees', title: 'Employees', component: Page },
          { path: 'untitled', component: Page },
        ]),
        { provide: TitleStrategy, useExisting: PageTitleStrategy },
      ],
    });
  });

  it('appends the app name to the page title', async () => {
    await TestBed.inject(Router).navigateByUrl('/employees');
    expect(TestBed.inject(Title).getTitle()).toBe('Employees · Employee Management');
  });

  it('uses the app name alone when a route has no title', async () => {
    await TestBed.inject(Router).navigateByUrl('/untitled');
    expect(TestBed.inject(Title).getTitle()).toBe(APP_NAME);
  });
});

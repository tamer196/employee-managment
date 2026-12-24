import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './guards';
import { test as plain } from '@playwright/test';

const BASE = '/employee-managment/';
const PAGES = [
  { path: '', h1: 'Dashboard', title: 'Dashboard · Employee Management' },
  { path: 'employees', h1: 'Employees', title: 'Employees · Employee Management' },
  { path: 'projects', h1: 'Projects', title: 'Projects · Employee Management' },
  { path: 'no/such/page', h1: 'Page not found', title: 'Page not found · Employee Management' },
];

/**
 * Opens a page the way a visitor does after the first load: the app is loaded at its root and the router takes
 * over. A direct request for a deep link gets GitHub Pages' 404.html (a 404 status, which Chromium logs as a console
 * error); that case has its own test below.
 */
async function open(page: Page, path = ''): Promise<void> {
  await page.goto(BASE);
  if (path) {
    await page.evaluate((url) => {
      history.pushState({}, '', url);
      dispatchEvent(new PopStateEvent('popstate'));
    }, BASE + path);
  }
}

async function useTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  // Only the first load: a reload must see the visitor's own choice.
  await page.addInitScript((t) => {
    if (!localStorage.getItem('employee-managment:theme'))
      localStorage.setItem('employee-managment:theme', t);
  }, theme);
}

for (const theme of ['light', 'dark'] as const) {
  for (const { path, h1, title } of PAGES) {
    test(`${h1} (${theme}): one h1, a title, no axe violations (WCAG 2.2 AA)`, async ({ page }) => {
      await useTheme(page, theme);
      await open(page, path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
}

test('the first Tab stop is the skip link, and it moves focus to the page', async ({ page }) => {
  await page.goto(BASE);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
  await expect(page).toHaveURL(BASE); // no "#main" navigation against <base href>
});

test('tab order: skip link, menu button, brand, theme toggle, then the navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto(BASE);
  const order: string[] = [];
  for (let i = 0; i < (isMobile ? 3 : 6); i++) {
    await page.keyboard.press('Tab');
    order.push(
      await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        return el.getAttribute('aria-label') || el.textContent?.trim() || el.tagName;
      }),
    );
  }
  expect(order.slice(0, 3)).toEqual([
    'Skip to main content',
    isMobile ? 'Open navigation' : 'Collapse navigation',
    'Employee Management',
  ]);
  if (!isMobile) expect(order.slice(3)).toEqual(['Dark theme', 'Dashboard', 'Employees']);
});

test('the theme toggle switches, is pressed, and survives a reload without a flash', async ({
  page,
}) => {
  await useTheme(page, 'light');
  await page.goto(BASE);
  const toggle = page.getByRole('button', { name: 'Dark theme' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

plain(
  'a deep link survives a refresh (GitHub Pages serves 404.html, the router renders the page)',
  async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => {
      // The only tolerated message is the browser's note about the 404 status of the document itself.
      if (m.type() === 'error' && !m.location().url.endsWith(`${BASE}employees`))
        problems.push(m.text());
    });
    const response = await page.goto(`${BASE}employees`);
    expect(response?.status()).toBe(404);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Employees');
    await expect(page.locator('nav#sidenav a[aria-current="page"]')).toHaveText('Employees');
    const crumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(crumb.locator('[aria-current="page"]')).toHaveText('Employees');
    expect(problems).toEqual([]);
  },
);

test('the navigation links work and focus moves to the page after each one', async ({
  page,
  isMobile,
}) => {
  await page.goto(BASE);
  if (isMobile) await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('link', { name: 'Projects' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projects');
  await expect(page.locator('main#main')).toBeFocused();
  await expect(page).toHaveURL(`${BASE}projects`);
});

test('no horizontal scroll and almost no layout shift on load', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __cls: number }).__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as unknown as {
        value: number;
        hadRecentInput: boolean;
      }[]) {
        if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(BASE);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForTimeout(500);
  const { overflow, cls } = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    cls: (window as unknown as { __cls: number }).__cls,
  }));
  expect(overflow).toBeLessThanOrEqual(0);
  expect(cls).toBeLessThan(0.1);
});

test.describe('wide screens (rail)', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('the menu button collapses to a rail and the choice survives a reload', async ({ page }) => {
    await page.goto(BASE);
    const button = page.getByRole('button', { name: 'Collapse navigation' });
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    const fullWidth = (await page.locator('nav#sidenav').boundingBox())!.width;

    await button.click();
    await expect(page.getByRole('button', { name: 'Expand navigation' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await expect(page.locator('.app')).toHaveAttribute('data-nav', 'rail');
    await expect
      .poll(async () => (await page.locator('nav#sidenav').boundingBox())!.width)
      .toBeLessThan(fullWidth);
    expect(await page.evaluate(() => localStorage.getItem('employee-managment:nav'))).toBe('rail');

    await page.reload();
    await expect(page.locator('.app')).toHaveAttribute('data-nav', 'rail');
    await expect(page.getByRole('button', { name: 'Expand navigation' })).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('narrow screens (drawer)', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('opens as a modal dialog, traps focus, closes with Esc and returns focus', async ({
    page,
  }) => {
    await page.goto(BASE);
    const button = page.getByRole('button', { name: 'Open navigation' });
    await expect(page.locator('nav#sidenav')).toBeHidden();
    await button.focus();
    await page.keyboard.press('Enter');

    const drawer = page.getByRole('dialog', { name: 'Main navigation' });
    await expect(drawer).toBeVisible();
    await expect(drawer).toHaveAttribute('aria-modal', 'true');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(drawer.getByRole('link').first()).toBeFocused();
    await expect(page.locator('main')).toHaveAttribute('inert', '');
    await expect(page.locator('header')).toHaveAttribute('inert', '');

    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(button).toBeFocused();
    await expect(page.locator('main')).not.toHaveAttribute('inert', '');
  });

  test('the scrim and the close button close it, and the page is usable at 360 px', async ({
    page,
  }) => {
    await page.goto(BASE);
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('button', { name: 'Close navigation' }).click();
    await expect(page.locator('nav#sidenav')).toBeHidden();

    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.locator('.scrim').click({ position: { x: 340, y: 400 } }); // right of the 18 rem drawer
    await expect(page.locator('nav#sidenav')).toBeHidden();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('breadcrumb shrinks to a back link', async ({ page }) => {
    await open(page, 'projects');
    const back = page
      .getByRole('link', { name: 'Dashboard' })
      .and(page.locator('.breadcrumb-back'));
    await expect(back).toBeVisible();
    await expect(page.locator('.breadcrumb ol')).toBeHidden();
  });
});

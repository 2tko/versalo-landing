import { expect, test, type Page } from '@playwright/test';

const leadEvents = (page: Page) =>
  page.evaluate(() => window.dataLayer.filter((e) => e['event'] === 'generate_lead'));

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test.describe('content', () => {
  test('exact headline, three benefits, Starter pricing', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Sell in 30 languages by Friday');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('#benefits .benefit')).toHaveCount(3);
    await expect(page.locator('#pricing')).toContainText('Starter');
    await expect(page.locator('#pricing')).toContainText('$19/month');
  });

  test('SEO metadata is present and absolute', async ({ page }) => {
    await expect(page).toHaveTitle(/Versalo/);
    expect(await page.locator('html').getAttribute('lang')).toBe('en');
    const attr = (sel: string, name: string) => page.locator(sel).getAttribute(name);
    expect(await attr('meta[name="description"]', 'content')).toBeTruthy();
    expect(await attr('meta[property="og:title"]', 'content')).toBeTruthy();
    expect(await attr('meta[property="og:description"]', 'content')).toBeTruthy();
    expect(await attr('meta[property="og:image"]', 'content')).toMatch(/^https?:\/\/.+\/og-image\.png$/);
    expect(await attr('link[rel="canonical"]', 'href')).toMatch(/^https?:\/\/.+\/$/);
    expect(await attr('link[rel="icon"]', 'href')).toBeTruthy();

    const ogImage = await attr('meta[property="og:image"]', 'content');
    const res = await page.request.get(new URL(new URL(ogImage!).pathname, page.url()).href);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
  });

  test('no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    await page.reload();
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('all in-page links point to existing sections', async ({ page }) => {
    const hrefs = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    for (const href of new Set(hrefs)) {
      await expect(page.locator(href), href).toHaveCount(1);
    }
  });
});

test.describe('layout', () => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('signup form', () => {
  test('empty submit shows inline errors and no event', async ({ page }) => {
    await page.getByRole('button', { name: 'Start free trial' }).last().click();
    await expect(page.locator('#name-error')).toBeVisible();
    await expect(page.locator('#email-error')).toBeVisible();
    await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#name')).toBeFocused();
    expect(await leadEvents(page)).toHaveLength(0);
  });

  test('whitespace-only name is rejected, values are kept', async ({ page }) => {
    await page.fill('#name', '   ');
    await page.fill('#email', 'ann@store.com');
    await page.locator('#signup-form button[type="submit"]').click();
    await expect(page.locator('#name-error')).toHaveText('Please enter your name.');
    await expect(page.locator('#email-error')).toBeHidden();
    await expect(page.locator('#email')).toHaveValue('ann@store.com');
    expect(await leadEvents(page)).toHaveLength(0);
  });

  for (const bad of ['ann', 'ann@', 'ann@store', '@store.com', 'ann @store.com', 'ann@store..com', 'ann@.com']) {
    test(`invalid email "${bad}" is rejected`, async ({ page }) => {
      await page.fill('#name', 'Ann');
      await page.fill('#email', bad);
      await page.locator('#signup-form button[type="submit"]').click();
      await expect(page.locator('#email-error')).toBeVisible();
      await expect(page.locator('#name-error')).toBeHidden();
      await expect(page.locator('#email')).toBeFocused();
      expect(await leadEvents(page)).toHaveLength(0);
    });
  }

  test('error clears once the field is fixed', async ({ page }) => {
    await page.locator('#signup-form button[type="submit"]').click();
    await page.fill('#name', 'Ann');
    await expect(page.locator('#name-error')).toBeHidden();
    await expect(page.locator('#name')).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('valid signup: success without reload, exact event once, no PII', async ({ page }) => {
    const navigations: string[] = [];
    page.on('framenavigated', (f) => f === page.mainFrame() && navigations.push(f.url()));
    await page.evaluate(() => window.dataLayer.push({ event: 'pre_existing' }));

    await page.fill('#name', 'Ann Lee');
    await page.fill('#email', 'ann@store.com');
    const submit = page.locator('#signup-form button[type="submit"]');
    await submit.dblclick();
    await page.locator('#signup-form').evaluate((f: HTMLFormElement) => f.requestSubmit());

    await expect(page.locator('#signup-success')).toBeVisible();
    await expect(page.locator('#signup-form')).toBeHidden();
    expect(navigations).toEqual([]);

    const dataLayer = await page.evaluate(() => window.dataLayer);
    expect(dataLayer[0]).toEqual({ event: 'pre_existing' });
    expect(await leadEvents(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
    expect(JSON.stringify(dataLayer)).not.toMatch(/ann/i);
  });

  test('keyboard only: tab to fields, submit with Enter', async ({ page }) => {
    await page.locator('#name').focus();
    await page.keyboard.type('Ann');
    await page.keyboard.press('Tab');
    await expect(page.locator('#email')).toBeFocused();
    await page.keyboard.type('ann@store.com');
    await page.keyboard.press('Enter');
    await expect(page.locator('#signup-success')).toBeVisible();
    await expect(page.locator('#signup-success')).toBeFocused();
    expect(await leadEvents(page)).toHaveLength(1);
  });

  test('skip link is the first tab stop', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Tab navigation is a desktop concern');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip-link')).toBeFocused();
  });
});

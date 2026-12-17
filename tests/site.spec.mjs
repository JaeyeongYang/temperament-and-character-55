import { test, expect, low, high, link, read, save } from './fixtures.mjs';

test('old and new links, invalid scores and missing fragment', async ({ page }) => {
  for (const url of [link(high), link(low).replace('result.html', '')]) {
    await page.goto(url);
    await expect(page.locator('.scale')).toHaveCount(7);
    await expect(page.locator('#restore')).toHaveCount(0);
    await expect(page.locator('#comparison')).toHaveCount(0);
  }
  for (const url of ['./result.html', link([9, ...low.slice(1)]) + '&restore', link(low) + '&restore&restore']) {
    await page.goto(url);
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.locator('#restore')).toHaveCount(0);
  }
});

test('restore requires confirmation and is stripped on reshare', async ({ page, baseURL }) => {
  await page.goto(link(low) + '&restore');
  await page.evaluate(() => Object.defineProperty(navigator, 'share', {
    value: payload => { window.shared = payload; }
  }));
  await page.locator('#share').click();
  await page.locator('#share-current').click();
  expect(await page.evaluate(() => window.shared.url)).toBe(new URL(link(low), baseURL).href);
  await page.locator('#restore').click();
  await page.keyboard.press('Escape');
  expect(await read(page)).toBeNull();
  await page.locator('#restore').click();
  await page.locator('#restore-confirm').click();
  expect(await read(page)).toEqual({ scores: low });
  await page.locator('#home-link').click();
  await expect(page.locator('.saved-entry time')).toHaveCount(0);
});

test('same scores retain the original timestamp', async ({ page }) => {
  await page.goto('./');
  await save(page, low);
  const before = await read(page);
  await page.goto(link(low) + '&restore');
  await expect(page.locator('#restore')).toHaveCount(0);
  await page.locator('#mine').click();
  expect(await read(page)).toEqual(before);
});

test('home navigation can be cancelled mid-quiz', async ({ page }) => {
  await page.goto('./');
  await page.locator('#start').click();
  await page.locator('[data-v="1"]').click();
  await expect(page.locator('.quiz .row strong')).toHaveText('2 / 55');
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('#home-link').click();
  await expect(page.locator('.quiz')).toBeVisible();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#home-link').click();
  await expect(page.locator('#start')).toBeVisible();
});

for (const width of [320, 390, 1280]) {
  test('comparison and navigation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto('./');
    await save(page, low);
    await page.goto(link(high) + '&restore');
    await page.locator('[aria-controls=comparison]').click();
    await expect(page.locator('#restore')).toBeHidden();
    await expect(page.locator('.rail')).toHaveCount(7);
    for (const mode of ['line', 'radar']) {
      await page.locator('[data-plot=' + mode + ']').click();
      await expect(page.locator('.profile ' + (mode === 'line' ? 'polyline' : 'polygon'))).toHaveCount(mode === 'line' ? 2 : 6);
      expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.locator('#home-link').click();
    await expect(page.locator('#previous')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#restore')).toBeVisible();
  });
}

test('both pages reference the tested revision and have distinct link previews', async ({ page }) => {
  const titles = new Set();
  for (const path of ['./', link(low)]) {
    await page.goto(path);
    const title = await page.title();
    titles.add(title);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    const image = 'https://jaeyeongyang.github.io/temperament-and-character-55/share.jpg';
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', image);
    await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    await expect(page.locator('script[src^="app.js"]')).toHaveAttribute('src', 'app.js?v=' + (process.env.GITHUB_SHA || 'local'));
  }
  expect(titles.size).toBe(2);
  const preview = await page.request.get('./share.jpg');
  expect(preview.ok()).toBeTruthy();
  expect(preview.headers()['content-type']).toBe('image/jpeg');
});

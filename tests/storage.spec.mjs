import { test, expect, key, low, high, link, read, save, complete } from './fixtures.mjs';

for (const answer of [0, 1]) {
  test('scoring and reverse scoring, answer ' + answer, async ({ page }) => {
    await page.goto('./');
    await complete(page, answer);
    const record = await read(page);
    const positive = [4, 4, 6, 1, 5, 5, 3];
    expect(record).toEqual({
      scores: answer ? positive : high.map((n, i) => n - positive[i]),
      uniform: true, completedAt: expect.any(Number)
    });
    await page.reload();
    await expect(page.locator('.feedback')).toBeVisible();
    await page.locator('#home-link').click();
    await expect(page.locator('.saved-entry time')).toHaveAttribute('datetime', new Date(record.completedAt).toISOString());
  });
}

test('a stale session cannot bring back a deleted result', async ({ page, context }) => {
  const other = await context.newPage();
  for (const tab of [page, other]) {
    await tab.goto('./');
    await tab.evaluate(([k, scores]) => sessionStorage.setItem(k, JSON.stringify(scores)), [key, low]);
  }
  await page.reload();
  await page.locator('#previous').click();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#again').click();
  await other.reload();
  expect(await read(other)).toBeNull();
  await expect(other.locator('#previous')).toHaveCount(0);
});

test('failed write and return home preserve saved data', async ({ page }) => {
  await page.goto('./');
  await save(page, high);
  const before = await read(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
  });
  await complete(page, 0);
  await page.locator('#again').click();
  expect(await read(page)).toEqual(before);
});

for (const stage of ['before', 'during']) {
  test('record changed ' + stage + ' restore dialog', async ({ page, context }) => {
    const other = await context.newPage();
    await other.goto('./');
    await save(other, low);
    await page.goto(link(high) + '&restore');
    if (stage === 'during') await page.locator('#restore').click();
    await save(other, low.map(() => 1));
    const latest = await read(other);
    await page.locator(stage === 'during' ? '#restore-confirm' : '#restore').click();
    await expect(page.locator('#restore-options')).toBeHidden();
    expect(await read(other)).toEqual(latest);
    await page.locator('#record-change button').click();
    await page.locator('#restore').click();
    await page.locator('#restore-confirm').click();
    expect(await read(other)).toEqual({ scores: high });
  });
}

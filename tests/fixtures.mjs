import { test as base, expect } from '@playwright/test';

// Synthetic boundary cases only. Each test gets an isolated browser context.
export const key = 'tci55.personal.v1';
export const low = [0, 0, 0, 0, 0, 0, 0];
export const high = [8, 8, 11, 2, 10, 10, 6];
export const link = scores => './result.html#result=v1.' + scores.join('.');
export const read = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
export const save = (page, scores) => page.evaluate(([k, scores]) => {
  localStorage.setItem(k, JSON.stringify({ scores, uniform: false, completedAt: 1000000000000 }));
}, [key, scores]);

export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route('https://cdn.jsdelivr.net/**', route => route.abort());
    await use(context);
  }
});
export { expect };

export async function complete(page, answer) {
  await page.locator('#start').click();
  // Advance synchronously instead of waiting for the animation after every answer.
  await page.evaluate(value => {
    const prompts = new Set();
    for (let i = 0; i < 55; i++) {
      prompts.add(document.querySelector('.quiz h1').textContent);
      document.querySelector('[data-v="' + value + '"]').click();
      document.querySelector('#next').click();
    }
    if (prompts.size !== 55) throw new Error('Expected 55 distinct questions');
  }, answer);
  await expect(page.locator('#again')).toBeVisible();
}

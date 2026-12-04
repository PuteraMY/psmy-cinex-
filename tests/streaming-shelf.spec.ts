import { expect, test } from '@playwright/test';

test('streaming lobby layers the watch CTA over the full hero art', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.cinex-streaming .hero');
  const art = hero.locator('.cinex-hero-still');
  const watch = hero.getByRole('button', { name: 'Watch Sita in CINEX' });
  await expect(watch).toBeVisible();
  const stage = (await hero.boundingBox())!;
  const frame = (await art.boundingBox())!;
  const button = (await watch.boundingBox())!;
  expect(frame.width).toBeCloseTo(stage.width, 0);
  expect(frame.height).toBeCloseTo(stage.height, 0);
  expect(button.y + button.height).toBeLessThan(stage.y + stage.height);
});

test('rail controls reveal later films without horizontally scrolling the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const rail = page.getByRole('region', { name: 'Full-length movie selection' });
  const previous = page.getByRole('button', { name: 'Previous full films' });
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await page.getByRole('button', { name: 'Next full films' }).click();
  await expect.poll(() => rail.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  await previous.click();
  await expect.poll(() => rail.evaluate(el => el.scrollLeft)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('short films have a separate shelf and do not load a player until selected', async ({ page }) => {
  await page.goto('/');
  const shorts = page.getByRole('group', { name: 'Choose an open movie' });
  await expect(shorts.getByRole('button')).toHaveCount(6);
  await expect(page.locator('#screening iframe')).toHaveCount(0);
  await shorts.getByRole('button', { name: 'Watch Spring' }).click();
  await expect(page.locator('#screening iframe')).toHaveAttribute('src', /8B5QmoLSS3mWJ4fmZZu3Ye/);
  await page.getByRole('button', { name: 'Close shorts player' }).click();
  await expect(page.locator('#screening iframe')).toHaveCount(0);
});

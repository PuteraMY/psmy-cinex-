import { test, expect } from '@playwright/test';

test('hero moves only its image and returns to neutral when the pointer leaves', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Parallax requires a fine, hover-capable pointer.');
  await page.goto('/');
  const frame = page.locator('.cinex-hero-still');
  const image = frame.locator('.hero-bg');
  const title = page.getByRole('heading', { level: 1 });
  const before = await title.boundingBox();
  const box = (await frame.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.84, box.y + box.height * 0.7);
  await expect.poll(() => frame.evaluate(el => el.style.getPropertyValue('--still-x'))).toMatch(/^4\./);
  await expect.poll(() => image.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41)).toBeGreaterThan(2);
  expect(await title.boundingBox()).toEqual(before);
  await page.mouse.move(4, 4);
  await expect.poll(() => frame.evaluate(el => el.style.getPropertyValue('--still-x'))).toBe('');
  await expect.poll(() => image.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41)).toBe(0);
});

test('reduced motion gives static art and the watch link still works', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const image = page.locator('.cinex-hero-still .hero-bg');
  await expect(image).toHaveCSS('transform', 'none');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await page.getByRole('button', { name: 'Watch Sita in CINEX' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('phone art stays static and catalogue controls keep an opaque background', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Touch device layout only.');
  await page.goto('/');
  await expect(page.locator('.cinex-hero-still .hero-bg')).toHaveCSS('transform', 'none');
  await expect(page.getByRole('banner')).toHaveCSS('backdrop-filter', 'none');
  await expect(page.locator('.feature-toolbar')).toHaveCSS('background-color', 'rgb(26, 29, 41)');
});

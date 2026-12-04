import { expect, test } from '@playwright/test';

test('English picks have publisher links without being counted as native streams', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'English picks' }).click();
  await expect(page).toHaveURL(/#english-picks$/);
  const shelf = page.getByRole('region', { name: 'English picks', exact: true });
  await expect(shelf.locator('article')).toHaveCount(6);
  await expect(shelf.getByRole('link', { name: /The Man from Earth on Plex/ })).toHaveAttribute('href', 'https://watch.plex.tv/movie/the-man-from-earth-2007');
  await expect(shelf.getByRole('link', { name: /Kung Fury on LaserUnicorns/ })).toHaveAttribute('target', '_blank');
  await expect(shelf.getByRole('link', { name: /The Gunfighter on Eric Kissack/ })).toHaveAttribute('href', 'https://vimeo.com/79306807');
  await expect(shelf.locator('iframe, video')).toHaveCount(0);
  await expect(page.locator('.feature-film-card')).toHaveCount(4);
});

test('a rejected provider thumbnail leaves a watchable English card on narrow screens', async ({ page }) => {
  await page.route('https://i.ytimg.com/vi/bS5P_LAqiVg/**', route => route.abort());
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  const card = page.locator('.cinex-english-card').filter({ has: page.getByRole('heading', { name: 'Kung Fury' }) });
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('.cinex-english-art-fallback')).toBeVisible();
  await expect(card.getByRole('link', { name: /Watch Kung Fury/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=bS5P_LAqiVg');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

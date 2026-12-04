import { expect, test } from '@playwright/test';

test('English picks have publisher links without being counted as native streams', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'English picks' }).click();
  await expect(page).toHaveURL(/#english-picks$/);
  const shelf = page.getByRole('region', { name: 'English picks', exact: true });
  await expect(shelf.locator('article')).toHaveCount(21);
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

test('expanded English catalogue filters by format, genre and title', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/#english-picks');
  const shelf = page.getByRole('region', { name: 'English picks', exact: true });
  const rail = shelf.getByRole('region', { name: 'English-language film selection' });
  await shelf.getByRole('button', { name: 'Show grid' }).click();
  await expect(rail).toHaveClass('cinex-english-expanded');
  await shelf.getByRole('button', { name: 'Feature films', exact: true }).click();
  await expect(rail.locator('article')).toHaveCount(17);
  await shelf.getByRole('combobox', { name: 'English film genre' }).selectOption('Sci-fi');
  await shelf.getByRole('searchbox', { name: 'Search English films' }).fill('cosmos');
  await expect(shelf.getByRole('status')).toHaveText('1 of 21 titles');
  await expect(shelf.getByRole('link', { name: /Watch Cosmos on Elliander Pictures/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=4Q_I9NOuShI');
  await shelf.getByRole('searchbox', { name: 'Search English films' }).fill('unmatched');
  await expect(shelf.getByText('No matching English films.')).toBeVisible();
  await shelf.getByRole('button', { name: 'Clear filters' }).click();
  await expect(shelf.getByRole('status')).toHaveText('21 of 21 titles');
  await shelf.getByRole('button', { name: 'Shorts', exact: true }).click();
  await expect(rail.locator('article')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

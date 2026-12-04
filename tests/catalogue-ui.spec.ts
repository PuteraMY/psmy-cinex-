import { expect, test } from '@playwright/test';

test('programme shows one featured film and clear keyboard entry to the full-film shelf', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to films' });
  await expect(skip).toBeFocused();
  await expect(page.getByRole('heading', { name: /SITA SINGS/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse full films' })).toHaveAttribute('href', '#screening');
  await skip.press('Enter');
  await expect(page).toHaveURL(/#screening$/);
  await expect(page.getByRole('heading', { name: 'Available to watch in CINEX' })).toBeInViewport();
});

test('narrow programme fits the viewport and recovers from an empty filter', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/');
  const shelf = page.locator('.feature-cinema');
  await expect(shelf.locator('.feature-film-card').first()).toBeVisible();
  const search = shelf.getByRole('searchbox', { name: 'Search full movies' });
  await search.fill('no matching title');
  await expect(shelf.getByRole('status')).toHaveText(/0 of \d+ full films shown/);
  await expect(shelf.getByText('No films match these filters.')).toBeVisible();
  await shelf.getByRole('button', { name: 'Show all films' }).click();
  await expect(search).toHaveValue('');
  await expect(shelf.locator('.feature-film-card').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('unavailable thumbnail keeps a legible cover and does not block playback entry', async ({ page }) => {
  await page.route('**/hqdefault.jpg', route => route.abort());
  await page.goto('/');
  const card = page.locator('.feature-film-card').filter({ has: page.getByRole('heading', { name: 'Sita Sings the Blues' }) });
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('.feature-cover-fallback')).toBeVisible();
  await expect(card.locator('img')).toBeHidden();
  await card.getByRole('button', { name: 'Play full movie Sita Sings the Blues' }).click();
  await expect(page.getByRole('dialog', { name: 'Now watching Sita Sings the Blues' })).toBeVisible();
});

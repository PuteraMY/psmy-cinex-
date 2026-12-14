import { test, expect } from '@playwright/test';

const shows = [{ id: 1, name: 'CINEX media QA', summary: '<p>Test</p>', image: { medium: 'https://example.com/test.jpg' }, genres: ['Drama'], rating: { average: 8 }, premiered: '2024-01-01' }];

test.beforeEach(async ({ page }) => {
  await page.route('https://api.tvmaze.com/shows?page=0', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(shows) })
  );
});

test('native player explains a network media failure without claiming playback', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'WATCH A FILM' }).click();
  await page.getByRole('button', { name: 'Play full movie Paywall: The Business of Scholarship' }).click();

  const video = page.locator('#feature-player video');
  await expect(video).toBeVisible();
  await video.evaluate(element => {
    Object.defineProperty(element, 'error', { configurable: true, value: { code: 2 } });
    element.dispatchEvent(new Event('error'));
  });

  await expect(page.locator('#feature-player .cinex-native-error')).toContainText('could not be fetched from its media host');
  await expect(page.getByRole('link', { name: 'OPEN LICENSED SOURCE' })).toHaveAttribute('href', /archive\.org/);
});

test('native player distinguishes unsupported media from a network failure', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'WATCH A FILM' }).click();
  await page.getByRole('button', { name: 'Play full movie Paywall: The Business of Scholarship' }).click();

  const video = page.locator('#feature-player video');
  await video.evaluate(element => {
    Object.defineProperty(element, 'error', { configurable: true, value: { code: 4 } });
    element.dispatchEvent(new Event('error'));
  });
  await expect(page.locator('#feature-player .cinex-native-error')).toContainText('does not support the supplied media format');
});

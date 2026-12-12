import { test, expect } from '@playwright/test';

const shows = [{ id: 1, name: 'CINEX rights QA', summary: '<p>Test</p>', image: { medium: 'https://example.com/test.jpg' }, genres: ['Drama'], rating: { average: 8 }, premiered: '2024-01-01' }];

test.beforeEach(async ({ page }) => {
  await page.route('https://api.tvmaze.com/shows?page=0', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(shows) })
  );
});

test('Sita remains discoverable but cannot start playback while soundtrack rights are unresolved', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'WATCH A FILM' }).click();
  await page.getByRole('button', { name: 'Review availability Sita Sings the Blues' }).click();

  await expect(page.getByText('PLAYBACK ON HOLD', { exact: true })).toBeVisible();
  await expect(page.getByText(/rights for every included music recording and composition have not been documented/i)).toBeVisible();
  await expect(page.locator('#feature-player video')).toHaveCount(0);
  await expect(page.locator('#feature-player iframe')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'FILMMAKER RIGHTS INFORMATION' })).toHaveAttribute('href', 'https://www.sitasingstheblues.com/watch.html');
});

test('Paywall remains eligible for native-player testing under its recorded CC BY 4.0 licence', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'WATCH A FILM' }).click();
  await page.getByRole('button', { name: 'Play full movie Paywall: The Business of Scholarship' }).click();
  await expect(page.locator('#feature-player video source')).toHaveAttribute('type', 'video/ogg');
  await expect(page.getByText('Rights review required')).toHaveCount(0);
});

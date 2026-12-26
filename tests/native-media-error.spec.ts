import { test, expect } from '@playwright/test';

test('CINEX explains when the browser cannot decode a media source', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', {
    name: 'Play full movie Paywall: The Business of Scholarship',
  }).click();

  const video = page.locator('#feature-player video');
  await expect(video).toBeVisible();
  await video.evaluate(element => {
    Object.defineProperty(element, 'error', {
      configurable: true,
      value: { code: 3, message: 'decode error' },
    });
    element.dispatchEvent(new Event('error'));
  });

  await expect(page.locator('#feature-player .cinex-native-error'))
    .toContainText('could not decode the video or audio stream');
  await expect(page.locator('#feature-player .cinex-playback-status'))
    .toHaveText('Source unavailable');
});

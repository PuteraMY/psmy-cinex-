import { test, expect } from '@playwright/test';

/**
 * A native media element can stall without immediately raising an error.
 * CINEX should expose the buffering state instead of leaving a stale status.
 */
test('CINEX announces a stalled native stream as buffering', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', {
    name: 'Play full movie Paywall: The Business of Scholarship',
  }).click();

  const video = page.locator('#feature-player video');
  await expect(video).toBeVisible();

  await video.evaluate(element => {
    element.dispatchEvent(new Event('stalled'));
  });

  await expect(page.locator('#feature-player .cinex-playback-status'))
    .toHaveText('Buffering…');
});

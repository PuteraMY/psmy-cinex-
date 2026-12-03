import { test, expect } from '@playwright/test';
import { stubWikimediaVideo } from './media-fixture';

test('native feature film can retry a media error without leaving CINEX', async ({ page }) => {
  // Use a deterministic WebM response instead of depending on an external CDN.
  await stubWikimediaVideo(page, 'https://upload.wikimedia.org/wikipedia/commons/0/0e/FULL_DOCUMENTARY_-_Panopticon_privacy_-_Peter_Vlemmix.webm');
  await page.goto('/');
  await page.getByRole('button', { name: 'Play full movie Panopticon' }).click();
  const video = page.locator('.cinex-native-viewport video');
  await expect(video).toHaveCount(1);
  const first = await video.evaluate(element => {
    (element as HTMLVideoElement).dataset.retryMarker = 'before';
    element.dispatchEvent(new Event('error'));
    return element.dataset.retryMarker;
  });
  expect(first).toBe('before');
  await expect(page.locator('.cinex-native-error[role="alert"]')).toContainText('could not load');
  await page.getByRole('button', { name: 'RETRY IN CINEX' }).click();
  await expect(page.locator('.cinex-native-error[role="alert"]')).toHaveCount(0);
  await expect(video).toHaveCount(1);
  await expect.poll(() => video.evaluate(element => element.dataset.retryMarker || 'new')).toBe('new');
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).readyState)).toBeGreaterThanOrEqual(1);
  // Fixture-backed recovery only; this does not certify real remote playback.
});

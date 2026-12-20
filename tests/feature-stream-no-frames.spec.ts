import { test, expect } from '@playwright/test';

/**
 * Regression: a media container may expose duration/metadata without yielding
 * any video frames in the current browser. CINEX must surface a truthful
 * fallback instead of presenting a blank surface as a ready movie.
 */
test('CINEX reports a source with no decoded video frames', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await page.getByRole('button', {
    name: 'Play full movie Paywall: The Business of Scholarship',
  }).click();

  const video = page.locator('#feature-player video');
  await expect(video).toBeVisible();
  // Next.js also renders a route-announcer with role="alert"; target the
  // player's own alert to avoid an ambiguous strict-mode locator.
  const playerAlert = page.locator('#feature-player .cinex-native-error[role="alert"]');
  await expect(playerAlert).toContainText(
    'this browser could not decode any video frames',
    { timeout: 60_000 },
  );

  const media = await video.evaluate(element => {
    const item = element as HTMLVideoElement;
    return {
      readyState: item.readyState,
      duration: item.duration,
      videoWidth: item.videoWidth,
      videoHeight: item.videoHeight,
    };
  });
  console.log('CINEX no-frame fallback evidence:', JSON.stringify(media));
  expect(media.videoWidth).toBe(0);
  expect(media.videoHeight).toBe(0);
  expect(media.duration).toBeGreaterThan(60 * 60);
});

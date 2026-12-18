import { test, expect } from '@playwright/test';

/**
 * Real browser smoke test for the CC BY 4.0 Paywall feature film.
 * This intentionally checks decoded video frames and timeline progression,
 * not merely the presence of a <video> element or a successful HTTP response.
 * It does not claim that audio is audible or certify Android/Malaysia playback.
 */
test('Paywall native stream decodes frames and advances in the CINEX player', async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  if (testInfo.project.name !== 'chromium') test.skip();

  await page.goto('/');
  await page.getByRole('button', {
    name: 'Play full movie Paywall: The Business of Scholarship',
  }).click();

  const video = page.locator('#feature-player video');
  await expect(video).toBeVisible();

  const mediaReady = await page.waitForFunction(() => {
    const element = document.querySelector<HTMLVideoElement>('#feature-player video');
    return Boolean(element && (
      element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA ||
      element.error
    ));
  }, undefined, { timeout: 45_000 }).then(() => true).catch(() => false);

  const initial = await video.evaluate(element => {
    const media = element as HTMLVideoElement;
    return {
      currentSrc: media.currentSrc,
      readyState: media.readyState,
      networkState: media.networkState,
      duration: media.duration,
      videoWidth: media.videoWidth,
      videoHeight: media.videoHeight,
      errorCode: media.error?.code ?? null,
      errorMessage: media.error?.message ?? null,
      canPlayOgg: media.canPlayType('video/ogg'),
    };
  });
  console.log('CINEX Paywall browser media readiness:', JSON.stringify({ mediaReady, ...initial }));

  expect(mediaReady, 'The licensed Ogg source did not reach decoded data or a browser media error').toBe(true);
  expect(initial.errorCode, 'The browser reported a media decode/network error').toBeNull();
  expect(initial.readyState).toBeGreaterThanOrEqual(2);
  expect(initial.videoWidth).toBeGreaterThan(0);
  expect(initial.videoHeight).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Play full movie in CINEX' }).click();
  await expect.poll(() => video.evaluate(element => ({
    currentTime: (element as HTMLVideoElement).currentTime,
    paused: (element as HTMLVideoElement).paused,
    width: (element as HTMLVideoElement).videoWidth,
    height: (element as HTMLVideoElement).videoHeight,
  })), { timeout: 25_000, message: 'Expected decoded frames and playback time to progress after the user pressed Play' })
    .toMatchObject({ paused: false });

  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).currentTime), {
    timeout: 20_000,
    message: 'The native video timeline did not advance',
  }).toBeGreaterThan(1);

  const final = await video.evaluate(element => {
    const media = element as HTMLVideoElement;
    return {
      currentSrc: media.currentSrc,
      currentTime: media.currentTime,
      duration: media.duration,
      videoWidth: media.videoWidth,
      videoHeight: media.videoHeight,
      paused: media.paused,
      errorCode: media.error?.code ?? null,
    };
  });
  console.log('CINEX Paywall browser playback result:', JSON.stringify(final));
  expect(final.errorCode).toBeNull();
  expect(final.videoWidth).toBeGreaterThan(0);
  expect(final.videoHeight).toBeGreaterThan(0);
  expect(final.currentTime).toBeGreaterThan(1);
});

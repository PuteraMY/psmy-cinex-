import { expect, test } from '@playwright/test';

test('native player explains an unsupported media source without claiming playback', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Play full movie Sita Sings the Blues' }).click();
  const video = page.locator('.cinex-native-viewport video');
  await expect(video).toHaveCount(1);

  await video.evaluate(element => {
    Object.defineProperty(element, 'error', {
      configurable: true,
      value: { code: 4, message: 'MEDIA_ERR_SRC_NOT_SUPPORTED' },
    });
    element.dispatchEvent(new Event('error'));
  });

  await expect(page.locator('.cinex-native-error[role="alert"]'))
    .toContainText('This browser cannot play the supplied video format or source.');
  await expect(page.locator('.cinex-playback-status')).toHaveText('Source unavailable');
  await expect(page.locator('.cinex-native-error a', { hasText: 'OPEN LICENSED SOURCE' }))
    .toHaveAttribute('href', 'https://www.sitasingstheblues.com/watch.html');
});

import { test, expect } from '@playwright/test';

test('native source failure exposes licensed fallback', async ({ page }) => {
  await page.route('https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e4/Sita_Sings_the_Blues.webm/**', route => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Play full movie Sita Sings the Blues' }).click();
  const source = page.locator('.cinex-native-viewport video source');
  await expect(source).toHaveCount(1);
  await source.dispatchEvent('error');
  const error = page.locator('.cinex-native-error[role="alert"]');
  await expect(error).toContainText('could not load');
  await expect(error.getByRole('link', { name: 'OPEN LICENSED SOURCE' })).toHaveAttribute('href', 'https://www.sitasingstheblues.com/watch.html');
  // Simulated source failure; not a real playback certification.
});

test('audio-only decode is not represented as successful movie playback', async ({ page }) => {
  await page.route('https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e4/Sita_Sings_the_Blues.webm/**', route => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Play full movie Sita Sings the Blues' }).click();
  const player = page.locator('.cinex-native-player');
  await player.locator('video').dispatchEvent('playing');
  await expect(player.getByRole('status')).toHaveText('Source unavailable');
  await expect(player.getByRole('link', { name: 'OPEN LICENSED SOURCE' })).toBeVisible();
});

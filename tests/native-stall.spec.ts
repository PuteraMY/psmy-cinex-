import { expect, test } from '@playwright/test';

test('stalled feature stream exposes recovery instead of spinning forever', async ({ page }) => {
  // Hold the request open without media data to reproduce a silent CDN stall.
  let finish: () => void = () => {};
  const held = new Promise<void>(resolve => { finish = resolve; });
  await page.route('https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e4/Sita_Sings_the_Blues.webm/**', async route => {
    await held;
    await route.abort().catch(() => {});
  });
  await page.clock.install();
  try {
    await page.goto('/');
    await page.getByRole('button', { name: 'Play full movie Sita Sings the Blues' }).click();
    const player = page.locator('.cinex-native-player');
    await expect(player.getByRole('status')).toHaveText('Loading source…');
    await page.clock.runFor(15_100);
    await expect(player.getByRole('alert')).toContainText('could not load');
    await expect(player.getByRole('link', { name: 'OPEN LICENSED SOURCE' })).toBeVisible();
    await player.getByRole('button', { name: 'RETRY IN CINEX' }).click();
    await expect(player.getByRole('status')).toHaveText('Loading source…');
  } finally {
    finish();
  }
});

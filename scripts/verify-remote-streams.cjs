/* Optional, network-dependent release check against real licensed sources.
 * Start the production build separately. No media requests are mocked.
 * CINEX_URL may be set to an accessible preview. A proxy is optional.
 */
const { chromium, devices } = require('playwright');
const app = new URL(process.env.CINEX_URL || 'http://127.0.0.1:3000');
const films = [
  ['Panopticon', 57],
  ['Within Our Gates', 77],
  ['Paywall: The Business of Scholarship', 65],
  ['Sita Sings the Blues', 81],
];
const proxy = process.env.CINEX_MEDIA_PROXY;
const checked = [];
(async () => {
  const browser = await chromium.launch({
    proxy: proxy ? { server: proxy } : undefined,
  });
  try {
    for (const [project, options] of [['desktop', devices['Desktop Chrome']], ['pixel-7-emulated', devices['Pixel 7']]]) {
      const context = await browser.newContext({
        ...options,
        // Only accept the proxy's certificate when the operator opts in.
        ignoreHTTPSErrors: process.env.CINEX_MEDIA_PROXY_ALLOW_CERT === '1',
      });
      const localProxy = proxy && ['127.0.0.1', 'localhost'].includes(app.hostname);
      const browserUrl = localProxy ? 'https://cinex-local.test' : app.origin;
      if (localProxy) {
        // Keep local app documents/assets local; the licensed media URLs
        // deliberately go straight through the browser's network stack.
        await context.route(browserUrl + '/**', async route => {
          const path = new URL(route.request().url());
          const res = await fetch(app.origin + path.pathname + path.search);
          await route.fulfill({
            status: res.status,
            contentType: res.headers.get('content-type') || undefined,
            body: Buffer.from(await res.arrayBuffer()),
          });
        });
      }
      for (const [title, minutes] of films) {
        const page = await context.newPage();
        const results = [];
        page.on('response', response => {
          if (response.request().resourceType() === 'media') results.push(response.status());
        });
        try {
          await page.goto(browserUrl + '/', { waitUntil: 'domcontentloaded' });
          await page.getByRole('button', { name: 'Play full movie ' + title, exact: true }).click();
          await page.getByRole('button', { name: 'Play full movie in CINEX', exact: true }).click();
          await page.waitForFunction(() => {
            const video = document.querySelector('.cinex-native-player video');
            return video && video.currentTime > 2 && video.videoWidth > 0 &&
              video.getVideoPlaybackQuality().totalVideoFrames > 0;
          }, {}, { timeout: 25_000 });
          const proof = await page.locator('.cinex-native-player video').evaluate(video => ({
            time: video.currentTime, width: video.videoWidth, duration: video.duration,
            decodedFrames: video.getVideoPlaybackQuality().totalVideoFrames,
          }));
          if (Math.abs(proof.duration - minutes * 60) > 90) throw Error('Source is not the expected full runtime.');
          await page.getByRole('button', { name: 'Close player and return to library' }).click();
          await page.getByRole('dialog', { name: 'Now watching ' + title }).waitFor({ state: 'hidden' });
          checked.push({ project, title, pass: true, ...proof, http: results });
        } catch (error) {
          const media = page.locator('.cinex-native-player video');
          const proof = await media.count() ? await media.evaluate(video => ({
            time: video.currentTime, width: video.videoWidth, duration: video.duration, error: video.error?.code,
          })) : {};
          checked.push({ project, title, pass: false, ...proof, http: results, failure: String(error.message).split('\n')[0] });
        } finally {
          console.log(JSON.stringify(checked.at(-1)));
          await page.close();
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  if (checked.some(check => !check.pass)) process.exitCode = 1;
})().catch(error => { console.error(error.message); process.exitCode = 1; });

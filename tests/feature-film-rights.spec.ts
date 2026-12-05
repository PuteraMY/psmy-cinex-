import { expect, test } from '@playwright/test';
import { FEATURE_FILMS } from '../app/featureFilms';

test('every feature-film entry has complete creator, source and license attribution', () => {
  expect(FEATURE_FILMS.length).toBeGreaterThan(0);

  for (const film of FEATURE_FILMS) {
    expect(film.title, film.id).toBeTruthy();
    expect(film.minutes, film.id).toBeGreaterThanOrEqual(60);
    expect(film.creator, film.id).toBeTruthy();
    expect(film.license, film.id).toBeTruthy();
    expect(film.rightsNote, film.id).toBeTruthy();

    for (const [label, value] of [
      ['sourceUrl', film.sourceUrl],
      ['filmSite', film.filmSite],
      ['licenseUrl', film.licenseUrl],
    ] as const) {
      const url = new URL(value);
      expect(url.protocol, film.id + ' ' + label).toBe('https:');
    }

    if (film.nativeSource) {
      const mediaUrl = new URL(film.nativeSource.url);
      expect(mediaUrl.protocol, film.id + ' native source').toBe('https:');
      expect(['video/mp4', 'video/ogg', 'video/webm']).toContain(film.nativeSource.type);
      expect(film.nativeSource.host, film.id + ' native host label').toBeTruthy();
    }
  }
});

test('the selected full film exposes its creator, license and original source links', async ({ page }) => {
  await page.goto('/');

  for (const film of FEATURE_FILMS) {
    await page.getByRole('button', { name: 'Play full movie ' + film.title, exact: true }).click();

    const rights = page.locator('.feature-film-rights');
    await expect(rights).toContainText(film.creator);
    await expect(rights).toContainText(film.license);
    await expect(rights.getByRole('link', { name: 'OPEN ORIGINAL PLAYER' }))
      .toHaveAttribute('href', film.sourceUrl);
    await expect(rights.getByRole('link', { name: 'FILM & RIGHTS INFORMATION' }))
      .toHaveAttribute('href', film.filmSite);
    await expect(rights.getByRole('link', { name: 'LICENSE DETAILS' }))
      .toHaveAttribute('href', film.licenseUrl);

    await page.getByRole('button', { name: 'CLOSE PLAYER' }).click();
  }
});

# CINEX by PSMY

CINEX is an independent film catalogue and viewing lobby. This branch contains
the Next.js 2.0 release candidate. The
[public CINEX site](https://psmy-cinex.vercel.app/) may still serve the prior
release until the new candidate is approved and promoted.

## Three viewing experiences

- **Full films:** four independent/open-license selections in CINEX’s HTML5
  player. The video comes directly from its licensed provider. CINEX never
  proxies or stores film files.
- **English picks:** features and shorts open at the actual publisher or
  licensed service. They're not counted as CINEX-hosted streams. Availability
  and ads may vary by region and provider.
- **Blender open shorts:** original Blender-hosted films with credit and
  alternate player options. **Explore titles** is a separate discovery catalogue,
  using TVMaze, Jikan, and Studio Ghibli metadata; discovery results are not
  free streams.

The lobby includes responsive shelves, search and filters, browser-local
watchlists, a keyboard-accessible theater, and optional desktop-only parallax
that respects reduced-motion preferences. See [artwork and source credits](public/stills/CREDITS.md).

## Develop and verify

Use Node.js 22 or newer.

```sh
npm ci --ignore-scripts
npm run dev
```

Production-equivalent verification:

```sh
npm run build
npm run typecheck
npm audit --omit=dev --audit-level=high
npx playwright install chromium --only-shell
CINEX_PRODUCTION=1 npm test
```

The deterministic browser suite covers routing, filters, keyboard behavior,
responsive layouts and error recovery. It does not certify external playback.
Run a separate real-stream probe alongside `npm run start`:

```sh
node scripts/verify-remote-streams.cjs
```

The probe verifies each full film advances past two seconds with decoded video
frames and a plausible full runtime, in desktop Chromium and Pixel 7
emulation. It reports each result and fails on any missing stream. It does not
replace a physical Android/Safari test or certify that every external-provider
title plays in a particular country. See [release checklist](RELEASE.md).

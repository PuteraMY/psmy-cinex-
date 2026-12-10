# CINEX — Beyond the Screen ✳

A cinematic discovery and licensed-feature-film experience developed by PSMY.

**Production:** https://psmy-cinex.vercel.app/

## Stack

- Next.js 14 (App Router)
- React 18 and TypeScript
- Semantic HTML5, responsive CSS and browser localStorage
- Vercel deployments
- Playwright for browser regression tests

## What CINEX currently provides

- Film, TV and anime discovery with search, genre filtering and saved titles.
- Feature-film catalogue with creator, source and licence attribution.
- A CINEX-branded HTML5 player for titles with a direct, documented media source.
- Provider-hosted playback for titles that do not have a verified direct HTML5 source.
- Playback progress saved locally where browser storage is available.
- Loading, buffering, error and unavailable states.

## Feature-film source status

The current feature-film catalogue contains three titles. Their playback modes must be described accurately:

| Title | Runtime | Playback mode | Important note |
| --- | ---: | --- | --- |
| Valkaama | 93 min | YouTube provider embed | Not a native CINEX HTML5 stream. Playback depends on YouTube. |
| Paywall: The Business of Scholarship | 65 min | Wikimedia Commons Ogg via HTML5 | CC BY 4.0 attribution applies; codec/device compatibility still needs real-device verification. |
| Sita Sings the Blues | 81 min | Internet Archive MP4 via HTML5 | Film licensing does not automatically clear every musical recording; separate soundtrack rights remain a release consideration. |

**Playback verification is still in progress.** A successful deployment, HTTP response, metadata event or rendered video element does not prove that a complete film's video frames and audio play on a viewer's device. See [the real-streaming QA runbook](docs/REAL-STREAMING-QA.md) for the required HTTP Range, browser, Android, decoded-frame, seek and human-audio checks.

Do not label provider embeds as native CINEX playback. Do not add copyrighted commercial films or episodes without documented distribution and streaming rights. Do not bypass DRM or rehost third-party media without permission.

## Develop

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

The CI quality workflow runs TypeScript, Next.js production build and Playwright tests on pull requests and pushes to `main`.

## Content rights and attribution

Original project code is MIT licensed. Third-party films, posters, artwork, metadata, music and other media are not covered by the project's MIT licence. Verify the exact asset, creator, licence version, attribution requirements and any separate music/performer rights before enabling a title for playback.

## Project status

CINEX is an active project. The production deployment is a baseline release; subsequent work is reviewed through pull requests. Production changes require explicit approval.

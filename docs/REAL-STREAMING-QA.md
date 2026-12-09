# CINEX real-streaming verification runbook

This runbook separates **page/build checks** from proof that a viewer can watch
and hear a complete film. A successful HTTP response, a rendered `<video>`
element, `loadedmetadata`, or a green CI build is not proof of playback.

## Current source inventory

The catalogue currently declares three feature films:

- **Valkaama (93 min):** provider-hosted YouTube embed. It is not a native
  CINEX HTML5 stream; availability and playback remain controlled by YouTube.
- **Paywall: The Business of Scholarship (65 min):** direct Wikimedia Commons
  Ogg source (`video/ogg`). Browser/device codec support must be tested.
- **Sita Sings the Blues (81 min):** filmmaker-linked Internet Archive MP4.
  The film licence does not automatically clear every musical recording.
  Keep the separate soundtrack-rights warning visible and do not redistribute
  or modify the soundtrack without documented permission.

Do not add a title to the native catalogue solely because its URL returns 200.
Record the creator, exact asset URL, licence/version, attribution, territory or
media restrictions, and any separate music/performer rights before enabling it.

## 1. Source and HTTP checks

Run from a network with access to the actual media host. Save response headers
and timestamp with the test report; do not infer results from a HEAD request
alone.

```sh
# Inspect response and range support for each exact nativeSource URL.
curl -sS -D /tmp/cinex-headers.txt -o /dev/null \
  -H 'Range: bytes=0-1023' 'REPLACE_WITH_EXACT_SOURCE_URL'
cat /tmp/cinex-headers.txt

# Fetch a bounded range and verify the server honours it.
curl -sS -D /tmp/cinex-range-headers.txt -o /tmp/cinex-range.bin \
  -H 'Range: bytes=0-1023' 'REPLACE_WITH_EXACT_SOURCE_URL'
wc -c /tmp/cinex-range.bin
```

Expected evidence: a valid partial response (normally `206 Partial Content`),
a coherent `Content-Range`, a non-empty bounded body, and a stable media
`Content-Type`. A server returning `200` to a range request is not necessarily
unplayable, but seeking/range delivery has not been demonstrated. Record
redirects, CORS headers, cache behaviour and any 403/429/5xx responses.

## 2. Real browser playback acceptance

Test the deployed preview on a physical Android phone using Chrome, then repeat
on desktop Chromium. Use a fresh browser profile and the actual source URL.

For each native title:

1. Open the film detail page and start playback with a direct user tap.
2. Wait for the browser's `playing` event; record `currentTime` at start and
   after at least 10 seconds.
3. Confirm decoded video dimensions are non-zero and frames are advancing
   (where supported, inspect `getVideoPlaybackQuality().totalVideoFrames`).
4. Confirm audible programme audio at a safe volume; visual playback alone is
   insufficient. Check mute state and audio track presence where exposed.
5. Seek forward and backward; confirm the displayed time and actual picture
   follow the seek.
6. Test pause/resume, fullscreen, screen rotation, background/foreground and
   a network interruption/recovery.
7. Capture browser/device model, OS, browser version, network type, source
   response headers, console/media errors and the exact test timestamp.

A minimal diagnostic snippet for the browser console:

```js
const v = document.querySelector('video');
({
  readyState: v?.readyState,
  networkState: v?.networkState,
  currentTime: v?.currentTime,
  duration: v?.duration,
  paused: v?.paused,
  videoWidth: v?.videoWidth,
  videoHeight: v?.videoHeight,
  error: v?.error && { code: v.error.code, message: v.error.message },
  frames: v?.getVideoPlaybackQuality?.().totalVideoFrames ?? null
});
```

Take this snapshot before playback and after the 10-second observation. A
non-null video element or duration alone does not pass. Audio must be listened
to by a human on the target device; browser APIs cannot reliably prove that
sound reached the speaker.

## 3. Pass/fail definitions

- **PASS — native playback:** real video frames advance, time advances, audible
  audio is confirmed, seek works, and no rights or source restrictions block
  the tested use.
- **PARTIAL — video only:** frames/time advance but audio is absent or
  unverified. Do not advertise as fully playable.
- **PARTIAL — metadata only:** metadata loads but frames/time do not advance.
- **FAIL — source unavailable:** network, CORS, HTTP, decode or policy errors
  prevent playback.
- **NOT TESTED:** no physical device or no access to the remote source. Never
  convert this state into a pass based on CI or a successful deployment.

## 4. Release evidence checklist

Attach a per-title matrix to the PR with:

- exact source URL and source owner;
- licence and attribution evidence, including separate soundtrack rights;
- HTTP status, range response, content type, CORS and redirect chain;
- Android device/OS/browser and desktop browser versions;
- video frame/time observations and human audio confirmation;
- seek, resume, fullscreen and recovery results;
- screenshots or short recordings that do not expose personal data.

Do not merge or deploy based on this runbook alone. Keep provider-hosted titles
clearly labelled as provider playback. Never bypass DRM, scrape restricted
streams, or replace an unavailable source with an unauthorised copy.

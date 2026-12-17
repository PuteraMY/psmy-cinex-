#!/usr/bin/env node
/**
 * CINEX licensed-source transport preflight.
 * Fetches one byte only; this is NOT a browser playback or Android certification.
 *
 * Range + media type are transport checks. ACAO is reported separately:
 * native <video> playback without crossOrigin may work without CORS, while
 * canvas/WebAudio access or a video element using crossOrigin requires it.
 */
const origin = 'https://psmy-cinex.vercel.app';
const sources = [
  {
    id: 'paywall',
    url: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/2018_documentary_%27Paywall_%E2%80%93_The_Business_of_Scholarship%27.ogg',
    expected: ['video/ogg', 'application/ogg'],
  },
  {
    id: 'sita-sings-the-blues',
    url: 'https://archive.org/download/Sita_Sings_the_Blues/Sita_Sings_the_Blues_480p_2150kbps.mp4',
    expected: ['video/mp4'],
  },
];

const timeoutMs = 15_000;
let transportFailures = 0;

for (const source of sources) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(source.url, {
      method: 'GET',
      headers: {
        Range: 'bytes=0-0',
        Origin: origin,
        'User-Agent': 'CINEX-native-stream-preflight/1.1',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    const contentType = (response.headers.get('content-type') || '')
      .split(';')[0].trim().toLowerCase();
    const contentRange = response.headers.get('content-range') || '';
    const acceptRanges = response.headers.get('accept-ranges') || '';
    const allowOrigin = response.headers.get('access-control-allow-origin') || '';
    const rangeOk = response.status === 206 && /^bytes\\s+0-0\\//i.test(contentRange);
    const typeOk = source.expected.includes(contentType);
    const cors = {
      advertised: Boolean(allowOrigin),
      allowsProductionOrigin: allowOrigin === '*' || allowOrigin === origin,
      value: allowOrigin || 'missing',
      requiredForBasicNativeVideo: false,
    };
    const transportOk = rangeOk && typeOk;

    console.log(JSON.stringify({
      source: source.id,
      status: response.status,
      finalHost: new URL(response.url).host,
      contentType: contentType || 'missing',
      contentRange: contentRange || 'missing',
      acceptRanges: acceptRanges || 'not advertised',
      cors,
      checks: { singleByteRange: rangeOk, mediaType: typeOk },
      result: transportOk ? 'TRANSPORT_PASS' : 'TRANSPORT_REVIEW',
    }));
    if (!transportOk) transportFailures += 1;
    await response.body?.cancel();
  } catch (error) {
    transportFailures += 1;
    console.log(JSON.stringify({
      source: source.id,
      result: 'ERROR',
      error: error instanceof Error ? error.message : String(error),
    }));
  } finally {
    clearTimeout(timeout);
  }
}

console.log(`CINEX transport preflight: ${sources.length - transportFailures}/${sources.length} passed.`);
console.log('CORS is advisory here; confirm the actual player crossOrigin mode in a browser.');
console.log('A transport pass does not prove decoded frames, audio, seeking, or Android playback.');
if (transportFailures > 0) process.exitCode = 1;

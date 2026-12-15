#!/usr/bin/env node
/**
 * Lightweight native-stream preflight for CINEX's explicitly licensed sources.
 * Requests only byte 0 (Range: bytes=0-0); never downloads a feature film.
 *
 * This is a host/CDN diagnostic, not proof of browser playback. Browser CORS,
 * codec decoding, audio output and Android compatibility still need real-device QA.
 */
const origin = 'https://psmy-cinex.vercel.app';
const sources = [
  {
    id: 'paywall',
    url: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/2018_documentary_%27Paywall_%E2%80%93_The_Business_of_Scholarship%27.ogg',
    expected: 'video/ogg',
  },
  {
    id: 'sita-sings-the-blues',
    url: 'https://archive.org/download/Sita_Sings_the_Blues/Sita_Sings_the_Blues_480p_2150kbps.mp4',
    expected: 'video/mp4',
  },
];

const timeoutMs = 15_000;
let failures = 0;

for (const source of sources) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(source.url, {
      method: 'GET',
      headers: {
        Range: 'bytes=0-0',
        Origin: origin,
        'User-Agent': 'CINEX-native-stream-preflight/1.0',
      },
      redirect: 'follow',
      signal: controller.signal,
    });
    const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const range = response.headers.get('content-range') || '';
    const acceptRanges = response.headers.get('accept-ranges') || '';
    const cors = response.headers.get('access-control-allow-origin') || '';
    const length = response.headers.get('content-length') || '';
    const rangeOk = response.status === 206 && /^bytes\s+0-0\//i.test(range);
    const typeOk = type === source.expected || (type === 'application/ogg' && source.expected === 'video/ogg');
    const corsOk = cors === '*' || cors === origin;
    const ok = rangeOk && typeOk && corsOk;

    console.log(JSON.stringify({
      source: source.id,
      status: response.status,
      finalHost: new URL(response.url).host,
      contentType: type || 'missing',
      expectedType: source.expected,
      contentRange: range || 'missing',
      acceptRanges: acceptRanges || 'not advertised',
      contentLength: length || 'unknown',
      accessControlAllowOrigin: cors || 'missing',
      checks: { singleByteRange: rangeOk, mediaType: typeOk, corsForProductionOrigin: corsOk },
      result: ok ? 'PASS' : 'REVIEW',
    }));
    if (!ok) failures += 1;
    await response.body?.cancel();
  } catch (error) {
    failures += 1;
    console.log(JSON.stringify({
      source: source.id,
      result: 'ERROR',
      error: error instanceof Error ? error.message : String(error),
    }));
  } finally {
    clearTimeout(timeout);
  }
}

console.log(`CINEX native stream preflight: ${sources.length - failures}/${sources.length} passed.`);
if (failures > 0) process.exitCode = 1;

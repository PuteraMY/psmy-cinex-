# CINEX feature-film rights register

This register is a release gate, not a legal opinion. A title may be listed for
discovery while native playback remains disabled or clearly caveated until the
specific asset and every included audio component are cleared.

Last reviewed: 2026-12-11

| Title | Delivery | Evidence recorded in repository | Open rights / technical gate | Release treatment |
|---|---|---|---|---|
| Sita Sings the Blues (81 min) | Internet Archive MP4, filmmaker-linked | Film-level licence information is documented in the real-streaming runbook. | The film-level licence does not establish rights for every musical recording, composition, performer or territory. Obtain documented clearance or use a version whose complete audio rights are explicitly documented. | Keep the soundtrack caveat visible. Do not promote as fully rights-cleared native playback until resolved. |
| Paywall: The Business of Scholarship (65 min) | Wikimedia Commons Ogg | Runbook records CC BY 4.0 attribution requirement and source host. | Verify the exact file revision, attribution metadata, codec support, range delivery and actual playback on target devices. | Native candidate; technical playback remains unverified until device evidence is attached. |
| Valkaama (93 min) | YouTube provider | Runbook identifies provider-hosted playback. | Provider availability and its own playback controls remain external to CINEX. | Label as provider playback; do not describe as native CINEX streaming. |

## Required evidence before enabling a native title

- Exact source asset URL, uploader/creator and immutable asset or revision identifier.
- Licence name, version, source link, attribution text and any share-alike obligations.
- Separate written evidence for soundtrack recordings, compositions, performers
  and other embedded third-party material where applicable.
- Territory, commercial-use, modification and redistribution restrictions.
- HTTP range/content type/CORS/redirect observations from the actual source.
- Physical Android and desktop playback evidence: advancing frames and time,
  human-confirmed audible audio, seeking and recovery.

A poster, trailer, film-level licence statement, HTTP 200, metadata event or
successful CI run does not clear the underlying audiovisual asset.

## Release policy

If any rights component is uncertain, keep the uncertainty visible and do not
claim the title is fully cleared. Prefer removing or replacing an uncleared
audio component only when the resulting version itself has documented rights.
Never bypass DRM, scrape restricted streams, or substitute an unauthorised copy.

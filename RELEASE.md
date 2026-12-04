# CINEX 2.0 release checklist

1. Open the exact candidate Vercel Preview. It must not own a production alias.
2. Ensure the locked install, production build, TypeScript, audit and browser
   checks pass for the main-target release PR.
3. Run the real-stream probe and verify decoded video, not merely an HTTP
   206 or moving audio clock. Changes here use Wikimedia's full-film VP9/Opus
   WebM transcodes of [Sita Sings the Blues](https://commons.wikimedia.org/wiki/File:Sita_Sings_the_Blues.webm)
   and [Paywall](https://commons.wikimedia.org/wiki/File:2018_documentary_%27Paywall_%E2%80%93_The_Business_of_Scholarship%27.ogg)
   in place of browser-dependent H.264/Theora sources. The runtime is
   unchanged; originals and filmmaker links remain available.
4. On physical Android Chrome, try Sita and Paywall: verify visible picture,
   playback progress, tap-to-pause, and the return to the catalogue. Repeat on
   Safari for iOS support; test at least one Blender short and one English Pick
   from the deployment's intended country. A provider's regional restriction
   is not a CINEX native-stream bug and must not be bypassed.
5. Review the approval to publish to the public Vercel alias. After approval,
   merge the approved candidate, verify the alias actually changed, then repeat
   watch, search and mobile checks against the production hostname. Keep the
   preceding Vercel deployment accessible for rollback.

Do not promote a preview or bypass the site's protection if release approval
or target-device acceptance is still pending.

/** Convert the browser MediaError code into a user-actionable, non-speculative message. */
export function describeMediaError(code: number | null | undefined): string {
  switch (code) {
    case 1:
      return 'Playback was interrupted before the film finished loading. Press Play to try again.';
    case 2:
      return 'The film could not be fetched from its media host. Check your connection, then try again or open the licensed source.';
    case 3:
      return 'The browser received media but could not decode it. This format or codec may not be supported on this device.';
    case 4:
      return 'This browser does not support the supplied media format or source. Open the licensed source to check available playback options.';
    default:
      return 'The browser could not start this media source. Try the licensed source link below.';
  }
}

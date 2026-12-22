/**
 * Public store pages for iaLingo, put in the share message a grown-up sends
 * from the bedtime screen or the parent area (ADR 0012). The app itself
 * never opens them or sends them anywhere: the system share sheet does.
 */
export const STORE_LINKS: { readonly googlePlay: string; readonly appStore: string | null } = {
  /** `android.package` in app.json (a unit test keeps them in step). */
  googlePlay: 'https://play.google.com/store/apps/details?id=com.binnicordova.ialingo',
  /**
   * `https://apps.apple.com/app/id<Apple ID>` once the app is live on the App
   * Store. Until then the message tells iPhone families to search for it.
   */
  appStore: null,
};

/**
 * The message a grown-up shares: a line about the app in their language and
 * the store links. Nothing about the child (no pet name, no progress).
 */
export function shareAppMessage(intro: string, iosFallback: string, links = STORE_LINKS): string {
  return [
    intro,
    `Google Play: ${links.googlePlay}`,
    links.appStore ? `App Store: ${links.appStore}` : iosFallback,
  ].join('\n');
}

import { shareAppMessage, STORE_LINKS } from '@/infrastructure/content/store-links';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const appJson = require('../../../app.json') as { expo: { android: { package: string } } };

describe('store links (bedtime share, ADR 0012)', () => {
  it('points Google Play at the Android package in app.json', () => {
    expect(STORE_LINKS.googlePlay).toBe(`https://play.google.com/store/apps/details?id=${appJson.expo.android.package}`);
  });

  it('shares the intro and the links, and tells iPhone families to search until there is an App Store link', () => {
    const withoutApple = shareAppMessage('Hi!', 'Search iaLingo', { googlePlay: 'https://play', appStore: null });
    expect(withoutApple).toBe('Hi!\nGoogle Play: https://play\nSearch iaLingo');
    const withApple = shareAppMessage('Hi!', 'Search iaLingo', { googlePlay: 'https://play', appStore: 'https://apple' });
    expect(withApple).toBe('Hi!\nGoogle Play: https://play\nApp Store: https://apple');
  });
});

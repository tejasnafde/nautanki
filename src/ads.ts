// Full-screen ads (react-native-google-mobile-ads). One after every second finished
// round, only on the way out of a results screen, never during play (adDue in logic.ts).
// Nothing is requested before Google's consent form allows it.
// The unit ids below are Google's public TEST units: they show test ads only.
import { Platform } from 'react-native';

// Our interstitial units (AdMob apps "Nautanki", unit "nautanki-interstitial-after-round"). A development
// build uses Google's test units, so nobody taps a real ad while testing.
const UNIT = __DEV__
  ? (Platform.OS === 'ios' ? 'ca-app-pub-3940256099942544/4411468910' : 'ca-app-pub-3940256099942544/1033173712')
  : (Platform.OS === 'ios' ? 'ca-app-pub-8366452176995091/6646899744' : 'ca-app-pub-8366452176995091/3636546840');

type Mod = typeof import('react-native-google-mobile-ads');
type Interstitial = ReturnType<Mod['InterstitialAd']['createForAdRequest']>;

let mod: Mod | null = null;
let ad: Interstitial | null = null;
let loaded = false;
let started = false;
let onClose: (() => void) | null = null;

function finish(): void {
  const done = onClose;
  onClose = null;
  done?.();
}

/** Loads the next ad in the background so it shows without a wait. */
function preload(): void {
  if (!mod) return;
  loaded = false;
  ad = mod.InterstitialAd.createForAdRequest(UNIT);
  ad.addAdEventListener(mod.AdEventType.LOADED, () => { loaded = true; });
  ad.addAdEventListener(mod.AdEventType.CLOSED, () => { finish(); preload(); });
  ad.addAdEventListener(mod.AdEventType.ERROR, () => { loaded = false; finish(); });
  ad.load();
}

/** Asks for consent where the law needs it, then starts the SDK. Once per app start. */
export async function initAds(): Promise<void> {
  if (started || Platform.OS === 'web') return;
  started = true;
  try {
    // Lazy, so a build without the native module still runs.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('react-native-google-mobile-ads') as Mod;
    // Offline, or no form to show: the answer stored earlier still decides below.
    await mod.AdsConsent.gatherConsent().catch(() => {});
    const info = await mod.AdsConsent.getConsentInfo();
    if (!info.canRequestAds) return;
    await mod.default().setRequestConfiguration({ maxAdContentRating: mod.MaxAdContentRating.PG });
    await mod.default().initialize();
    preload();
  } catch {
    mod = null; // no ads this session; the games work the same
  }
}

/** Shows the loaded ad and calls `done` when it closes. Returns false, without calling `done`, when no ad is ready. */
export function showAd(done: () => void): boolean {
  if (!ad || !loaded) return false;
  onClose = done;
  loaded = false;
  ad.show().catch(() => finish());
  return true;
}

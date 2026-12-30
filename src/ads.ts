// Full-screen ads (react-native-google-mobile-ads). One after every second finished
// round, only on the way out of a results screen, never during play (adDue in logic.ts).
// Nothing is requested before Google's consent form allows it.
import { Platform } from 'react-native';
import { track } from './events';
import { SHOTS, TEST_TOOLS, setTelemetryConsent } from './telemetry';

// Our interstitial units (AdMob apps "Nautanki", unit "nautanki-interstitial-after-round"). A development
// build, and a test build made with APP_TEST_TOOLS=1, use Google's test units, so nobody taps a real ad while testing.
const UNIT = __DEV__ || TEST_TOOLS
  ? (Platform.OS === 'ios' ? 'ca-app-pub-3940256099942544/4411468910' : 'ca-app-pub-3940256099942544/1033173712')
  : (Platform.OS === 'ios' ? 'ca-app-pub-8366452176995091/6646899744' : 'ca-app-pub-8366452176995091/3636546840');

type Mod = typeof import('react-native-google-mobile-ads');
type Interstitial = ReturnType<Mod['InterstitialAd']['createForAdRequest']>;

let mod: Mod | null = null;
let ad: Interstitial | null = null;
let loaded = false;
/** What the current ad is doing, so a failure is reported once and says when it happened. */
let step: 'load' | 'show' | 'failed' = 'load';
let started = false;
let onClose: (() => void) | null = null;

function finish(): void {
  const done = onClose;
  onClose = null;
  done?.();
}

function fail(): void {
  if (step !== 'failed') track('ad_failed', { placement: 'after_round', at: step });
  step = 'failed';
  loaded = false;
  finish();
}

/** Loads the next ad in the background so it shows without a wait. */
function preload(): void {
  if (!mod) return;
  loaded = false;
  step = 'load';
  // Non-personalized only: chosen by the app's content and general area, as the privacy policy says.
  ad = mod.InterstitialAd.createForAdRequest(UNIT, { requestNonPersonalizedAdsOnly: true });
  ad.addAdEventListener(mod.AdEventType.LOADED, () => { loaded = true; });
  ad.addAdEventListener(mod.AdEventType.OPENED, () => track('ad_shown', { placement: 'after_round' }));
  ad.addAdEventListener(mod.AdEventType.CLOSED, () => { track('ad_closed', { placement: 'after_round' }); finish(); preload(); });
  ad.addAdEventListener(mod.AdEventType.ERROR, fail);
  ad.load();
}

/** Asks for consent where the law needs it, then starts the SDK. Once per app start. */
export async function initAds(): Promise<void> {
  // The screenshot build asks for no consent and loads no ad.
  if (started || Platform.OS === 'web' || SHOTS) return;
  started = true;
  try {
    // Lazy, so a build without the native module still runs.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('react-native-google-mobile-ads') as Mod;
    // Offline, or no form to show: the answer stored earlier still decides below.
    await mod.AdsConsent.gatherConsent().catch(() => {});
    const info = await mod.AdsConsent.getConsentInfo();
    await reportConsent(info.status);
    if (!info.canRequestAds) return;
    await mod.default().setRequestConfiguration({ maxAdContentRating: mod.MaxAdContentRating.PG });
    await mod.default().initialize();
    preload();
  } catch {
    mod = null; // no ads this session; the games work the same
  }
}

/** Tells telemetry whether it may run: always where no form applies, else only if the player allowed storage on the device. */
async function reportConsent(status: string): Promise<void> {
  if (!mod) return;
  if (status === mod.AdsConsentStatus.NOT_REQUIRED) return setTelemetryConsent(true);
  // Unknown (for example offline on the first start): leave telemetry as it was.
  if (status !== mod.AdsConsentStatus.OBTAINED) return;
  const choices = await mod.AdsConsent.getUserChoices().catch(() => null);
  if (choices) setTelemetryConsent(choices.storeAndAccessInformationOnDevice === true);
}

/** Shows the loaded ad and calls `done` when it closes. Returns false, without calling `done`, when no ad is ready. */
export function showAd(done: () => void): boolean {
  if (!ad || !loaded) return false;
  onClose = done;
  loaded = false;
  step = 'show';
  ad.show().catch(fail);
  return true;
}

/** True where Google's consent form applies (for example the EEA and the UK): Settings must then offer a way back to it. */
export async function adChoicesNeeded(): Promise<boolean> {
  if (!mod) return false;
  const info = await mod.AdsConsent.getConsentInfo().catch(() => null);
  return info?.privacyOptionsRequirementStatus === mod.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
}

/** Opens Google's form so the player can change the consent answer. */
export function showAdChoices(): void {
  const m = mod;
  if (!m) return;
  void m.AdsConsent.showPrivacyOptionsForm()
    .then(() => m.AdsConsent.getConsentInfo())
    .then((info) => reportConsent(info.status))
    .catch(() => {});
}

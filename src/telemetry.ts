// Analytics and crash reports through Firebase. Does nothing when the Firebase config files were not in
// the build (extra.firebase false) or the native module is missing. No user id is ever set.
// What Analytics may collect is limited in firebase.json.
import Constants from 'expo-constants';
import { setSink } from './events';

type AnalyticsMod = typeof import('@react-native-firebase/analytics');
type CrashMod = typeof import('@react-native-firebase/crashlytics');
type LogEvent = (a: unknown, name: string, params: Record<string, string | number>) => void;
interface Firebase {
  am: AnalyticsMod;
  cm: CrashMod;
  a: ReturnType<AnalyticsMod['getAnalytics']>;
  c: ReturnType<CrashMod['getCrashlytics']>;
}
interface Hermes {
  enablePromiseRejectionTracker?: (o: { allRejections: boolean; onUnhandled: (id: number, err: unknown) => void }) => void;
}

const extra = (Constants.expoConfig?.extra ?? {}) as { firebase?: boolean; testTools?: boolean; shots?: boolean };
/** True only in a build made with APP_TEST_TOOLS=1. Shows the test crash row in Settings. */
export const TEST_TOOLS = extra.testTools === true;
/** The simulator screenshot build (APP_SHOTS=1). Never true in a store build. */
export const SHOTS = extra.shots === true;

/**
 * true: where Google's consent form applies (EEA, UK, Switzerland), Analytics and Crashlytics stay off until
 * the player has answered it and allowed storage on the device. Everywhere else they start at once.
 * false: they start at launch everywhere. This is the only switch; ads.ts reports the answer either way.
 */
const WAIT_FOR_CONSENT = true;

let fb: Firebase | null = null;
let started = false;

/** ads.ts calls this once the consent answer is known, and again when the player changes it. Firebase remembers it. */
export function setTelemetryConsent(allowed: boolean): void {
  if (!fb) return;
  const on = allowed || !WAIT_FOR_CONSENT;
  void fb.am.setAnalyticsCollectionEnabled(fb.a, on).catch(() => {});
  // Development builds send no crash reports, unless they were made to test exactly that.
  void fb.cm.setCrashlyticsCollectionEnabled(fb.c, on && (!__DEV__ || TEST_TOOLS)).catch(() => {});
}

/** Call once, before the first screen. */
export function initTelemetry(): void {
  if (started) return;
  started = true;
  if (extra.firebase === true) {
    try {
      // Lazy, so a build without the native module still runs.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const am = require('@react-native-firebase/analytics') as AnalyticsMod;
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const cm = require('@react-native-firebase/crashlytics') as CrashMod;
      // getCrashlytics also sets the global handler (ErrorUtils) for unhandled JS errors. It records
      // the error, then calls the handler that was there before. A second handler here would report twice.
      fb = { am, cm, a: am.getAnalytics(), c: cm.getCrashlytics() };
      // firebase.json keeps both off in a fresh install. With WAIT_FOR_CONSENT they stay as Firebase last
      // remembered them until ads.ts reports the consent answer.
      if (!WAIT_FOR_CONSENT) setTelemetryConsent(true);
    } catch {
      fb = null;
    }
  }
  // Firebase's own rejection handler does not see the promises of the Hermes engine, so ask Hermes.
  // In development React Native already does this, to show its warning.
  if (!__DEV__) {
    const hermes = (globalThis as unknown as { HermesInternal?: Hermes }).HermesInternal;
    hermes?.enablePromiseRejectionTracker?.({ allRejections: true, onUnhandled: (_id, err) => recordError(err) });
  }
  setSink((name, params) => {
    if (__DEV__) console.debug(`[track] ${name}`, params);
    if (!fb) return;
    const log = fb.am.logEvent as unknown as LogEvent;
    if (name !== 'screen_view') return log(fb.a, name, params);
    const screen = String(params.screen);
    log(fb.a, name, { screen_name: screen, screen_class: screen });
    // Every later crash report says which screen was open.
    void fb.cm.setAttribute(fb.c, 'screen', screen).catch(() => {});
  });
}

/** Records an error that did not close the app. */
export function recordError(err: unknown, screen?: string): void {
  // Something thrown that is not an Error could be any text, so its content is not sent.
  const e = err instanceof Error ? err : new Error('Something that is not an Error was thrown');
  if (__DEV__) console.debug('[recordError]', screen ?? '', e.message);
  if (!fb) return;
  try {
    if (screen) fb.cm.log(fb.c, `Error on screen ${screen}`);
    fb.cm.recordError(fb.c, e);
  } catch {
    // telemetry must never break the app
  }
}

/** Closes the app with a real native crash, to check that reports arrive. Does nothing in a release build. */
export function testCrash(): void {
  if (TEST_TOOLS && fb) fb.cm.crash(fb.c);
}

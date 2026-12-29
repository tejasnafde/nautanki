// The one purchase: pay once, no ads for life (RevenueCat, entitlement "no_ads").
// It removes every ad and unlocks nothing else. Off until a public SDK key is set in
// app.json extra.revenuecat; with no key, or no product from the store, the offer stays hidden.
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { track } from './events';
import { useApp } from './store';

type RC = typeof import('react-native-purchases').default;
type CustomerInfo = import('react-native-purchases').CustomerInfo;
type Package = import('react-native-purchases').PurchasesPackage;

export const NO_ADS = 'no_ads';
let rc: RC | null = null;
let pkg: Package | null = null;

function apply(info: CustomerInfo): boolean {
  const on = NO_ADS in info.entitlements.active;
  if (on !== useApp.getState().settings.noAds) useApp.getState().save({ noAds: on });
  return on;
}

/** Starts the SDK, reads what the user owns, and loads the product with the store's own price. */
export async function initPurchases(): Promise<void> {
  if (rc || Platform.OS === 'web') return;
  const keys = ((Constants.expoConfig?.extra ?? {}) as { revenuecat?: { ios?: string; android?: string } }).revenuecat;
  const key = Platform.OS === 'ios' ? keys?.ios : keys?.android;
  if (!key) return;
  try {
    // Lazy, so a build without the native module still runs.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-purchases') as typeof import('react-native-purchases');
    mod.default.configure({ apiKey: key });
    rc = mod.default;
    apply(await rc.getCustomerInfo());
    const offerings = await rc.getOfferings();
    pkg = offerings.current?.lifetime ?? offerings.current?.availablePackages[0] ?? null;
    useApp.setState({ price: pkg?.product.priceString ?? null });
  } catch {
    rc = null; // no store, no offer; ads stay as they were
  }
}

/** Buys "no ads". True when the user now owns it; false on cancel or failure. */
export async function buyNoAds(): Promise<boolean> {
  if (!rc || !pkg) return false;
  track('noads_started');
  try {
    const ok = apply((await rc.purchasePackage(pkg)).customerInfo);
    if (ok) track('noads_bought');
    else track('noads_failed', { step: 'buy', reason: 'not_owned' });
    return ok;
  } catch (e) {
    if ((e as { code?: string }).code === rc.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) track('noads_cancelled');
    else track('noads_failed', { step: 'buy', reason: 'error' });
    return false;
  }
}

export async function restoreNoAds(): Promise<boolean> {
  if (!rc) return false;
  try {
    const ok = apply(await rc.restorePurchases());
    if (ok) track('noads_restored');
    else track('noads_failed', { step: 'restore', reason: 'not_owned' });
    return ok;
  } catch {
    track('noads_failed', { step: 'restore', reason: 'error' });
    return false;
  }
}

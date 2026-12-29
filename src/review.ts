// The system "rate this app" prompt. The store decides whether it really appears.
import * as StoreReview from 'expo-store-review';

export async function askForReview(): Promise<void> {
  try {
    if (await StoreReview.isAvailableAsync()) await StoreReview.requestReview();
  } catch {
    // never let a review prompt break the app
  }
}

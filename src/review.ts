// The system "rate this app" prompt. The store decides whether it really appears.
import * as StoreReview from 'expo-store-review';
import { track } from './events';

export async function askForReview(): Promise<void> {
  try {
    if (!(await StoreReview.isAvailableAsync())) return;
    track('review_prompt_asked');
    await StoreReview.requestReview();
  } catch {
    // never let a review prompt break the app
  }
}

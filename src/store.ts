// App state: which screen is showing, settings (saved on the phone) and the current game.
import { create } from 'zustand';
import type { Who } from './content/lines';
import { showAd } from './ads';
import { track } from './events';
import { abandonFeature } from './feature';
import { SURPRISE, adDue, adsAllowed, reviewDue, type Deal, type Pack } from './logic';
import { askForReview } from './review';
import { getJSON, setJSON } from './storage';

export type Route =
  | 'home' | 'settings' | 'noads'
  | 'fh-decks' | 'pack' | 'fh-ready' | 'fh-count' | 'fh-play' | 'fh-results'
  | 'tb'
  | 'im-setup' | 'im-pass' | 'im-talk' | 'im-vote' | 'im-reveal';

/** Forehead is held sideways; everything else is upright. */
export const LANDSCAPE: readonly Route[] = ['fh-ready', 'fh-count', 'fh-play', 'fh-results'];

/** Where the Android back button goes. Screens that need more (pause, count a round) add their own handler. */
export const BACK_TO: Partial<Record<Route, Route>> = {
  settings: 'home', noads: 'settings', 'fh-decks': 'home', pack: 'fh-decks', 'fh-ready': 'fh-decks', 'fh-count': 'fh-decks', 'fh-results': 'fh-decks',
  tb: 'home', 'im-setup': 'home', 'im-pass': 'im-setup', 'im-talk': 'im-setup', 'im-vote': 'im-talk', 'im-reveal': 'home',
};

/** Screens inside a round. Going anywhere else before the round ends counts as leaving it. */
const IN_ROUND: readonly Route[] = ['fh-count', 'fh-play', 'tb', 'im-pass', 'im-talk', 'im-vote', 'im-reveal'];

export interface Settings {
  sound: boolean;
  buzz: boolean;
  secs: number;
  firstRun: boolean;
  picked: string[];
  names: string[];
  who: Who;
  /** Players in 10 but. Follows the Imposter player count until the user changes it there (tbOwn). */
  tbPlayers: number;
  tbOwn: boolean;
  /** The user's own packs. They never leave the phone. */
  packs: Pack[];
  /** Finished rounds since install, and whether the review prompt was already asked for. */
  roundsEver: number;
  askedReview: boolean;
  /** Opt-in 18+ content. Off by default; while on, no ads and no review prompt. */
  spicy: boolean;
  /** The user bought "no ads". Kept here so it also holds offline; the store is asked again on every start. */
  noAds: boolean;
}
const DEFAULTS: Settings = { sound: true, buzz: true, secs: 60, firstRun: true, picked: [], names: ['Player 1', 'Player 2', 'Player 3', 'Player 4'], who: "He's", tbPlayers: 5, tbOwn: false, packs: [], roundsEver: 0, askedReview: false, spicy: false, noAds: false };

export interface Imposter { cat: string; hint: boolean; deal: Deal | null; turn: number; pick: number }

interface State {
  route: Route;
  /** Goes up on every move, so going to the same screen again starts it fresh. */
  nonce: number;
  settings: Settings;
  /** Finished rounds since the app started, and the round count at the last ad. */
  rounds: number;
  adAt: number;
  words: string[];
  results: [string, boolean][];
  im: Imposter;
  /** The pack open in the editor; null for a new one. */
  editPack: string | null;
  /** The store's own price text for "no ads"; null while no product has loaded, which hides the offer. */
  price: string | null;
  go: (route: Route) => void;
  out: (dest: Route) => void;
  save: (p: Partial<Settings>) => void;
}

export const useApp = create<State>((set, get) => ({
  route: 'home',
  nonce: 0,
  settings: { ...DEFAULTS, ...getJSON<Partial<Settings>>('settings', {}) },
  rounds: 0,
  adAt: 0,
  words: [],
  results: [],
  im: { cat: SURPRISE, hint: true, deal: null, turn: 0, pick: -1 },
  editPack: null,
  price: null,
  go: (route) => {
    const from = get().route;
    if (!IN_ROUND.includes(route)) abandonFeature(from);
    if (route !== from) track('screen_view', { screen: route });
    set((s) => ({ route, nonce: s.nonce + 1 }));
  },
  // Leaving a results screen: the only place a full-screen ad or the review prompt may appear, and never both.
  out: (dest) => {
    const s = get();
    // Before the ad, so the time in the ad is not counted.
    if (!IN_ROUND.includes(dest)) abandonFeature(s.route);
    if (adsAllowed(s.settings.noAds, s.settings.spicy) && adDue(s.rounds, s.adAt) && showAd(() => get().go(dest))) {
      set({ adAt: s.rounds });
      return;
    }
    s.go(dest);
    if (reviewDue(s.settings.roundsEver, s.settings.askedReview, false, s.settings.spicy)) {
      s.save({ askedReview: true });
      void askForReview();
    }
  },
  save: (p) => set((s) => {
    const settings = { ...s.settings, ...p };
    setJSON('settings', settings);
    return { settings };
  }),
}));

export const endRound = () => {
  const s = useApp.getState();
  useApp.setState({ rounds: s.rounds + 1 });
  s.save({ roundsEver: s.settings.roundsEver + 1 });
};

// Pure game logic: no React, no native modules, so vitest can run it.
import { DECKS, IMPOSTER_CATS, type Deck } from './content/decks';
import { SPICY_DECK } from './content/spicy';
import { DECK_IDS, type DeckId } from './events';

export type Rnd = () => number;

export function shuffle<T>(list: readonly T[], rnd: Rnd = Math.random): T[] {
  const a = [...list];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(rnd() * (k + 1));
    [a[k], a[j]] = [a[j]!, a[k]!];
  }
  return a;
}

export function pick<T>(list: readonly T[], rnd: Rnd = Math.random): T {
  return list[Math.min(list.length - 1, Math.floor(rnd() * list.length))]!;
}

/** A random item that is not `last`, so a cheer never shows twice in a row. */
export function pickNoRepeat<T>(list: readonly T[], last: T | undefined, rnd: Rnd = Math.random): T {
  const rest = list.filter((x) => x !== last);
  return pick(rest.length ? rest : list, rnd);
}

export const deckKey = (d: Deck): string => d.key ?? d.name;
/** What analytics may know about the chosen decks: a built-in deck by its id, a user's own pack only as "custom". */
export function deckId(keys: readonly string[]): DeckId {
  if (keys.length !== 1) return 'several';
  return DECK_IDS.find((d) => d === keys[0]) ?? 'custom';
}

// --- the user's own packs: made on the phone, kept on the phone ---
export interface Pack { id: string; name: string; words: string[] }
export const PACK_MIN = 5;
export const PACK_MAX = 300;
export const PACK_COLOR = '#fff4dc';
/** Typed or pasted text, one card per line: trimmed, no blanks, no repeats (ignoring case), long lines cut. */
export function parsePack(text: string): string[] {
  const seen = new Set<string>(), out: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const w = line.replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!w || seen.has(w.toLowerCase())) continue;
    seen.add(w.toLowerCase());
    out.push(w);
    if (out.length >= PACK_MAX) break;
  }
  return out;
}
export function packReady(name: string, words: readonly string[]): boolean {
  return name.trim().length > 0 && words.length >= PACK_MIN;
}
/** Built-in decks plus the user's packs, as one list. The 18+ deck is in it only while spicy mode is on. */
export function allDecks(packs: readonly Pack[], spicy = false): Deck[] {
  return [...packs.map((p) => ({ name: p.name, color: PACK_COLOR, key: `my:${p.id}`, words: p.words })), ...(spicy ? [SPICY_DECK] : []), ...DECKS];
}

/** All words of the picked decks, without duplicates, shuffled. */
export function buildWords(picked: readonly string[], rnd: Rnd = Math.random, decks: readonly Deck[] = DECKS): string[] {
  const words = decks.filter((d) => picked.includes(deckKey(d))).flatMap((d) => d.words);
  return shuffle([...new Set(words)], rnd);
}

// --- tilt ---
// z is gravity along the screen normal in g: near 0 with the phone upright on a
// forehead, below 0 when the screen faces the floor (got it), above 0 when it
// faces the ceiling (pass). The caller fixes the sign per platform.
export const TILT_NEUTRAL = 0.4;
export const TILT_TRIGGER = 0.66;

export interface TiltStep { armed: boolean; hit: 'ok' | 'pass' | null }

/** One accelerometer reading. A tilt counts once, then the phone must come back upright. */
export function tiltStep(z: number, armed: boolean): TiltStep {
  if (Math.abs(z) < TILT_NEUTRAL) return { armed: true, hit: null };
  if (armed && z < -TILT_TRIGGER) return { armed: false, hit: 'ok' };
  if (armed && z > TILT_TRIGGER) return { armed: false, hit: 'pass' };
  return { armed, hit: null };
}

// --- ads ---
export const AD_EVERY = 2;
/** One full-screen ad after every second finished round, shown once, on the way out of results. */
export function adDue(rounds: number, adAt: number): boolean {
  return rounds > 0 && rounds % AD_EVERY === 0 && adAt !== rounds;
}
/** No ads once they are bought off, and none at all while spicy mode is on. */
export function adsAllowed(noAds: boolean, spicy: boolean): boolean {
  return !noAds && !spicy;
}

// --- 10 but ---
// --- store review prompt ---
export const REVIEW_AFTER_ROUNDS = 3;
/** Ask once, on the way out of results after the third finished round ever, and never at the same moment as an ad. */
export function reviewDue(roundsEver: number, asked: boolean, adNow: boolean, spicy = false): boolean {
  return !asked && !adNow && !spicy && roundsEver >= REVIEW_AFTER_ROUNDS;
}

/** 10 but has no results screen: a round is one spin per player, and never fewer than this many spins. */
export const TENBUT_MIN_SPINS = 5;
export const TENBUT_MIN_PLAYERS = 2;
export const TENBUT_MAX_PLAYERS = 20;
export function spinsPerRound(players: number): number {
  return Math.max(TENBUT_MIN_SPINS, players);
}
/** Counts one spin. `progress` is the spins so far in this round; the player count may change between spins. */
export function countSpin(progress: number, players: number): { progress: number; round: boolean } {
  const p = progress + 1;
  return p >= spinsPerRound(players) ? { progress: 0, round: true } : { progress: p, round: false };
}

/** Delays between number changes while the spin slows down, in ms. scripts/gen-sfx.mjs uses the same numbers. */
export function spinDelays(): number[] {
  const out: number[] = [];
  for (let d = 45; d <= 300; d *= 1.17) out.push(Math.round(d));
  return out;
}
export function rand10(rnd: Rnd = Math.random): number {
  return Math.min(10, Math.floor(rnd() * 10) + 1);
}

// --- imposter ---
export const IM_MIN = 3;
export const IM_MAX = 10;
export const SURPRISE = 'Random';
export interface Deal { word: string; cat: string; imp: number }

export function dealImposter(players: number, cat: string, rnd: Rnd = Math.random, decks: readonly Deck[] = DECKS): Deal {
  const name = cat === SURPRISE ? pick(IMPOSTER_CATS, rnd) : cat;
  const deck = decks.find((d) => deckKey(d) === name) ?? decks.find((d) => !d.key) ?? decks[0]!;
  const short = deck.words.filter((w) => w.length < 16);
  return { word: pick(short.length ? short : deck.words, rnd), cat: deck.name, imp: Math.min(players - 1, Math.floor(rnd() * players)) };
}

export function cleanNames(names: readonly string[]): string[] {
  return names.map((n, k) => n.trim() || `Player ${k + 1}`);
}

export function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

import { describe, expect, it } from 'vitest';
import { DECKS, IMPOSTER_CATS } from './content/decks';
import { BUTS, butLine, CHEERS } from './content/lines';
import { SPICY_BUTS, SPICY_DECK } from './content/spicy';
import { adDue, adsAllowed, allDecks, reviewDue, buildWords, packReady, parsePack, cleanNames, clock, countSpin, dealImposter, pickNoRepeat, rand10, shuffle, spinDelays, spinsPerRound, SURPRISE, tiltStep } from './logic';

// Small deterministic generator so failures repeat.
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

describe('decks', () => {
  it('ships the family decks only, about 40 cards each, no duplicates', () => {
    const names = DECKS.map((d) => d.name);
    expect(names).toContain('Cricket');
    for (const cut of ['Adults only', 'Explicit', 'Brands', 'Bigg Boss', 'Kids cartoons']) expect(names).not.toContain(cut);
    for (const d of DECKS) {
      expect(d.words.length).toBeGreaterThanOrEqual(38);
      expect(new Set(d.words).size).toBe(d.words.length);
    }
    const celebs = DECKS.find((d) => d.name === 'Celebs')!.words;
    expect(celebs).not.toContain('Narendra Modi');
    expect(celebs).not.toContain('Barack Obama');
  });
  it('every imposter category is a deck', () => {
    for (const c of IMPOSTER_CATS) expect(DECKS.some((d) => d.name === c)).toBe(true);
  });
});

describe('words', () => {
  it('shuffle keeps every item', () => {
    const a = [1, 2, 3, 4, 5, 6];
    expect(shuffle(a, seeded(1)).sort()).toEqual(a);
    expect(a).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('buildWords merges picked decks without duplicates', () => {
    const w = buildWords(['Food', 'Cricket'], seeded(2));
    expect(new Set(w).size).toBe(w.length);
    expect(w).toContain('Biryani');
    expect(w).toContain('Googly');
    expect(w).not.toContain('Elephant');
    expect(buildWords([], seeded(2))).toEqual([]);
  });
  it('a cheer never repeats straight away', () => {
    const rnd = seeded(3);
    let last: string | undefined;
    for (let k = 0; k < 200; k++) {
      const next = pickNoRepeat(CHEERS, last, rnd);
      expect(next).not.toBe(last);
      last = next;
    }
    expect(pickNoRepeat(['only'], 'only', rnd)).toBe('only');
  });
});

describe('own packs', () => {
  it('cleans pasted text', () => {
    expect(parsePack('  Papa snoring \n\nThe  Goa trip\r\npapa snoring\n   \nNani pickle')).toEqual(['Papa snoring', 'The Goa trip', 'Nani pickle']);
    expect(parsePack('')).toEqual([]);
    expect(parsePack('x'.repeat(200))[0]!.length).toBe(60);
    expect(parsePack(Array.from({ length: 500 }, (_, k) => `card ${k}`).join('\n')).length).toBe(300);
  });
  it('a pack needs a name and five cards', () => {
    expect(packReady('Office', ['a', 'b', 'c', 'd'])).toBe(false);
    expect(packReady('  ', ['a', 'b', 'c', 'd', 'e'])).toBe(false);
    expect(packReady('Office', ['a', 'b', 'c', 'd', 'e'])).toBe(true);
  });
  it('plays in Forehead and Imposter, even with a built-in deck name', () => {
    const packs = [{ id: '1', name: 'Food', words: ['Reply all', 'Monday standup', 'Appraisal', 'Team outing', 'Coffee machine'] }];
    const decks = allDecks(packs);
    const w = buildWords(['my:1'], seeded(7), decks);
    expect(w.sort()).toEqual([...packs[0]!.words].sort());
    expect(buildWords(['Food'], seeded(7), decks)).toContain('Biryani');
    const d = dealImposter(4, 'my:1', seeded(8), decks);
    expect(packs[0]!.words).toContain(d.word);
    expect(d.cat).toBe('Food');
    // a deleted pack falls back to a built-in deck instead of crashing
    expect(DECKS.some((x) => x.words.includes(dealImposter(4, 'my:gone', seeded(9), decks).word))).toBe(true);
  });
});

describe('tilt', () => {
  it('down is got it, up is pass, once per tilt', () => {
    expect(tiltStep(-0.9, true)).toEqual({ armed: false, hit: 'ok' });
    expect(tiltStep(0.9, true)).toEqual({ armed: false, hit: 'pass' });
    // still tilted: no second answer until the phone is upright again
    expect(tiltStep(-0.9, false)).toEqual({ armed: false, hit: null });
    expect(tiltStep(0.1, false)).toEqual({ armed: true, hit: null });
  });
  it('a half tilt does nothing', () => {
    expect(tiltStep(-0.5, true)).toEqual({ armed: true, hit: null });
    expect(tiltStep(0.5, false)).toEqual({ armed: false, hit: null });
  });
});

describe('ads', () => {
  it('one ad after every second round, shown once', () => {
    expect(adDue(0, 0)).toBe(false);
    expect(adDue(1, 0)).toBe(false);
    expect(adDue(2, 0)).toBe(true);
    expect(adDue(2, 2)).toBe(false);
    expect(adDue(3, 2)).toBe(false);
    expect(adDue(4, 2)).toBe(true);
  });
});

describe('spicy mode', () => {
  it('the 18+ deck exists only while spicy mode is on', () => {
    expect(allDecks([]).some((d) => d.key === 'spicy')).toBe(false);
    expect(allDecks([], true).some((d) => d.key === 'spicy')).toBe(true);
    // a deck left picked from an earlier spicy session gives no cards once the mode is off
    expect(buildWords(['spicy'], seeded(1), allDecks([]))).toEqual([]);
    expect(buildWords(['spicy'], seeded(1), allDecks([], true)).length).toBe(SPICY_DECK.words.length);
  });
  it('the spicy content stays out of the family content', () => {
    const family = new Set(DECKS.flatMap((d) => d.words));
    for (const w of SPICY_DECK.words) expect(family.has(w)).toBe(false);
    for (const b of SPICY_BUTS) expect(BUTS.some((x) => x[0] === b[0])).toBe(false);
    expect(new Set(SPICY_DECK.words).size).toBe(SPICY_DECK.words.length);
  });
  it('no ads and no review prompt while it is on', () => {
    expect(adsAllowed(false, false)).toBe(true);
    expect(adsAllowed(false, true)).toBe(false);
    expect(adsAllowed(true, false)).toBe(false);
    expect(reviewDue(5, false, false, true)).toBe(false);
  });
});

describe('review prompt', () => {
  it('asks once, from the third finished round, never together with an ad', () => {
    expect(reviewDue(2, false, false)).toBe(false);
    expect(reviewDue(3, false, false)).toBe(true);
    expect(reviewDue(3, false, true)).toBe(false);
    expect(reviewDue(4, false, false)).toBe(true);
    expect(reviewDue(9, true, false)).toBe(false);
  });
});

describe('10 but', () => {
  it('the spin slows down and ends', () => {
    const d = spinDelays();
    expect(d[0]).toBe(45);
    expect(d.length).toBeGreaterThan(8);
    for (let k = 1; k < d.length; k++) expect(d[k]!).toBeGreaterThan(d[k - 1]!);
    expect(d[d.length - 1]!).toBeLessThanOrEqual(300);
  });
  it('numbers stay between 1 and 10', () => {
    const rnd = seeded(4);
    const seen = new Set<number>();
    for (let k = 0; k < 500; k++) seen.add(rand10(rnd));
    expect([...seen].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(rand10(() => 0.9999999)).toBe(10);
  });
  it('a round is one spin per player, at least five', () => {
    expect(spinsPerRound(2)).toBe(5);
    expect(spinsPerRound(5)).toBe(5);
    expect(spinsPerRound(8)).toBe(8);
    const rounds = (players: number, spins: number) => {
      let progress = 0, n = 0;
      for (let k = 0; k < spins; k++) { const r = countSpin(progress, players); progress = r.progress; if (r.round) n++; }
      return n;
    };
    expect(rounds(3, 4)).toBe(0);
    expect(rounds(3, 5)).toBe(1);
    expect(rounds(8, 7)).toBe(0);
    expect(rounds(8, 16)).toBe(2);
  });
  it('the player count can change halfway through a round', () => {
    // 8 players, 5 spins in: not done. Three people leave: the next spin is the sixth, which is enough for 5.
    let progress = 0;
    for (let k = 0; k < 5; k++) progress = countSpin(progress, 8).progress;
    expect(progress).toBe(5);
    expect(countSpin(progress, 5)).toEqual({ progress: 0, round: true });
    // 5 players, 4 spins in, then the group grows to 9: the round now needs 9 spins.
    progress = 0;
    for (let k = 0; k < 4; k++) progress = countSpin(progress, 5).progress;
    expect(countSpin(progress, 9)).toEqual({ progress: 5, round: false });
    for (let k = 0; k < 3; k++) progress = countSpin(progress, 9).progress;
    expect(progress).toBe(7);
    expect(countSpin(8, 9)).toEqual({ progress: 0, round: true });
  });
  it('they gets plural grammar', () => {
    expect(butLine("They're", BUTS[0]!)).toBe('...they clap when the plane lands.');
    expect(butLine("He's", BUTS[0]!)).toBe('...he claps when the plane lands.');
    expect(butLine("She's", BUTS[3]!)).toBe('...she has 47 unheard voice notes.');
  });
});

describe('imposter', () => {
  it('deals a word from the category and an imposter in range', () => {
    const rnd = seeded(5);
    for (let k = 0; k < 100; k++) {
      const d = dealImposter(5, 'Food', rnd);
      expect(d.cat).toBe('Food');
      expect(DECKS.find((x) => x.name === 'Food')!.words).toContain(d.word);
      expect(d.imp).toBeGreaterThanOrEqual(0);
      expect(d.imp).toBeLessThan(5);
    }
  });
  it('surprise me picks a real category', () => {
    const d = dealImposter(3, SURPRISE, seeded(6));
    expect(IMPOSTER_CATS as readonly string[]).toContain(d.cat);
    expect(dealImposter(4, SURPRISE, () => 0.9999999).imp).toBe(3);
  });
  it('blank names get a default', () => {
    expect(cleanNames(['Meera', '  ', ''])).toEqual(['Meera', 'Player 2', 'Player 3']);
  });
  it('formats the clock', () => {
    expect(clock(120)).toBe('2:00');
    expect(clock(59.2)).toBe('1:00');
    expect(clock(0)).toBe('0:00');
  });
});

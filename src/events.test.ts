import { afterEach, describe, expect, it, vi } from 'vitest';
import { DECKS } from './content/decks';
import { DECK_IDS, clean, setSink, track } from './events';
import { abandonFeature, finishFeature, startFeature } from './feature';
import { allDecks, deckId, deckKey } from './logic';

const sent = () => {
  const list: [string, Record<string, string | number>][] = [];
  setSink((name, params) => { list.push([name, params]); });
  return list;
};
afterEach(() => { setSink(null); vi.useRealTimers(); });

describe('events accept no free text', () => {
  it('drops a string that is not in the fixed list', () => {
    expect(clean('screen_view', { screen: 'home' })).toEqual({ screen: 'home' });
    expect(clean('screen_view', { screen: 'Rohit' })).toEqual({});
    expect(clean('feature_started', { feature: 'imposter', deck: 'Office gossip', round: 1, spicy: false })).toEqual({ feature: 'imposter', round: 1, spicy: 0 });
  });
  it('drops text in a number or boolean, and names that are not listed', () => {
    expect(clean('custom_pack_created', { words: 'my secret word' })).toEqual({});
    expect(clean('custom_pack_created', { words: Number.NaN })).toEqual({});
    expect(clean('custom_pack_created', { words: 12, name: 'Goa trip' })).toEqual({ words: 12 });
    expect(clean('settings_changed', { setting: 'sound', on: 'yes' })).toEqual({ setting: 'sound' });
    expect(clean('app_open', { note: 'hello' })).toEqual({});
  });
  it('drops an event that is not listed', () => {
    expect(clean('typed_name', { screen: 'home' })).toBeNull();
    expect(clean('toString', {})).toBeNull();
  });
  it('track sends only what passed the check', () => {
    const list = sent();
    // @ts-expect-error a free string is a type error too
    track('screen_view', { screen: 'Rohit' });
    track('settings_changed', { setting: 'spicy', on: true });
    expect(list).toEqual([['screen_view', {}], ['settings_changed', { setting: 'spicy', on: 1 }]]);
  });
});

describe('deck ids', () => {
  it('lists every built-in deck', () => {
    for (const d of allDecks([], true)) expect(DECK_IDS).toContain(deckKey(d));
  });
  it("never gives the name or key of a user's own pack", () => {
    expect(deckId(['my:abc'])).toBe('custom');
    expect(deckId([DECKS[0]!.name])).toBe(DECKS[0]!.name);
    expect(deckId(['Food', 'my:abc'])).toBe('several');
  });
});

describe('feature timing', () => {
  it('sends one end for each start, with the seconds', () => {
    vi.useFakeTimers();
    const list = sent();
    startFeature({ feature: 'tenbut', round: 1, spicy: false });
    vi.advanceTimersByTime(12_000);
    abandonFeature('tb');
    abandonFeature('tb');
    finishFeature();
    expect(list.map(([name]) => name)).toEqual(['feature_started', 'feature_abandoned']);
    expect(list[1]![1]).toEqual({ feature: 'tenbut', round: 1, spicy: 0, where: 'tb', seconds: 12 });
  });
});

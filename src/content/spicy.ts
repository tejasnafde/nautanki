// Spicy mode content: opt-in, 18+, off by default. Suggestive, never explicit.
// The deck is the owner's old "Adults only" deck reviewed line by line: the blunter
// cards and the brand names were dropped and replaced. The old "Explicit" deck is not used.
import type { Deck } from './decks';

export const SPICY_DECK: Deck = {
  name: 'After dark', color: '#ff4a2e', key: 'spicy',
  words: ['Walk of shame', 'Hangover', 'Situationship', 'Ghosting', 'Swipe right', 'Sliding into DMs', 'Ex at a wedding', 'Hickey', 'Strip poker', 'Skinny dipping',
    'Bachelor party', 'Honeymoon suite', 'Morning after', 'Drunk text', 'Thirst trap', 'Red flag', 'Love bite', 'Blind date', 'Speed dating', 'Wardrobe malfunction',
    'Sugar daddy', 'Dirty dancing', 'Beer pong', 'Truth or dare', 'Spin the bottle', 'Hot tub', 'Kissing in the rain', 'Friends with benefits', 'Body shots', 'Pole dance',
    'Dating app date', 'Late night text', "Replying to your crush's story", 'Flirting with the bartender', 'Secret office romance', 'First kiss', 'Stolen hoodie', 'Make-up kiss', 'Holiday fling', 'Meeting the ex'],
};

/** Extra "give us a but" lines for spicy mode: [with he or she, with they]. */
export const SPICY_BUTS: [string, string][] = [
  ['still texts the ex "u up?"', 'still text the ex "u up?"'],
  ['kisses like a washing machine', 'kiss like a washing machine'],
  ['calls it a situationship after two years', 'call it a situationship after two years'],
  ['has a dating profile that says "here for a good time"', 'have a dating profile that says "here for a good time"'],
  ['flirts with the waiter in front of you', 'flirt with the waiter in front of you'],
  ['falls asleep halfway through the make-out', 'fall asleep halfway through the make-out'],
  ['sends thirst traps to the family group by mistake', 'send thirst traps to the family group by mistake'],
  ['says the ex was "just a friend"', 'say the ex was "just a friend"'],
  ['wears socks to bed, and only socks', 'wear socks to bed, and only socks'],
  ['gets a hangover from two beers', 'get a hangover from two beers'],
  ['brings mummy along on the honeymoon', 'bring mummy along on the honeymoon'],
  ['double texts after being ghosted', 'double text after being ghosted'],
  ['kisses with the eyes open', 'kiss with the eyes open'],
  ['thinks foreplay is asking "you awake?"', 'think foreplay is asking "you awake?"'],
];

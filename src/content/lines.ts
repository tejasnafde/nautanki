// Words and lines written for this app. All original text.

/** Shown on a correct answer. Rotates with no immediate repeat; colour and sound stay the same. */
export const CHEERS = ['Sahi!', 'Ekdum sahi!', 'Kya baat!', 'Jhakaas!', 'Shabaash!', 'Wah!'];
/** Shown on a pass. */
export const PASSES = ['Pass', 'Agla!', 'Chhodo', 'Skip'];

export type Who = "He's" | "She's" | "They're";
export const WHO: Who[] = ["He's", "She's", "They're"];
export const PRONOUN: Record<Who, string> = { "He's": 'he', "She's": 'she', "They're": 'they' };

/** "Give us a but" lines: [with he or she, with they]. Family-friendly set. */
export const BUTS: [string, string][] = [
  ['claps when the plane lands', 'clap when the plane lands'],
  ['puts ketchup on biryani', 'put ketchup on biryani'],
  ['replies "k" to long messages', 'reply "k" to long messages'],
  ['has 47 unheard voice notes', 'have 47 unheard voice notes'],
  ['talks through the whole movie', 'talk through the whole movie'],
  ['double dips the pani puri', 'double dip the pani puri'],
  ['never returns the tiffin box', 'never return the tiffin box'],
  ['bargains at the mall', 'bargain at the mall'],
  ['sings louder than the shaadi DJ', 'sing louder than the shaadi DJ'],
  ['forwards every good morning message', 'forward every good morning message'],
  ['says "actually" before every sentence', 'say "actually" before every sentence'],
  ['keeps the phone on full brightness in the cinema', 'keep the phone on full brightness in the cinema'],
  ['stands up the second the plane stops', 'stand up the second the plane stops'],
  ['takes 40 minutes to pick a restaurant', 'take 40 minutes to pick a restaurant'],
  ['thinks Maggi is a personality', 'think Maggi is a personality'],
  ['sends voice notes longer than songs', 'send voice notes longer than songs'],
  ['still asks mummy to pick the outfit', 'still ask mummy to pick the outfit'],
  ['honks at red lights', 'honk at red lights'],
  ['reads your phone over your shoulder', 'read your phone over your shoulder'],
  ['eats pizza with a fork and knife', 'eat pizza with a fork and knife'],
];

export function butLine(who: Who, pair: [string, string]): string {
  return `...${PRONOUN[who]} ${who === "They're" ? pair[1] : pair[0]}.`;
}

export function verdict(got: number): string {
  if (got === 0) return 'Zero. Legendary, in its own way.';
  if (got < 4) return 'Warming up. Blame the clues.';
  if (got < 7) return 'Solid. The clue givers earned chai.';
  if (got < 10) return 'On fire. Someone check for cheating.';
  return 'Suspiciously good. Recount demanded.';
}

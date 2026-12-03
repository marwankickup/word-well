// Seeded randomness for Word Well: one tiny generator (mulberry32) drives
// every letter draw, so a seed always replays the same game — the screenshot
// scenes and any replay use it. The letter bag is weighted toward common
// English letters, with enough vowels that words stay formable.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Letter weights: roughly English frequency, vowels lifted so a well of random
// tiles can still spell words. J, Q, X and Z are the rare golden letters.
export const LETTER_WEIGHTS = [
  ['E', 12], ['A', 9], ['I', 9], ['O', 8], ['N', 6], ['R', 6], ['T', 6],
  ['L', 4], ['S', 4], ['U', 4], ['D', 4], ['G', 3], ['B', 2], ['C', 2],
  ['M', 2], ['P', 2], ['F', 2], ['H', 2], ['V', 2], ['W', 2], ['Y', 2],
  ['K', 1], ['J', 1], ['X', 1], ['Q', 1], ['Z', 1],
];

const BAG = [];
for (const [letter, weight] of LETTER_WEIGHTS) {
  for (let i = 0; i < weight; i += 1) BAG.push(letter);
}

/** Draw one letter from the weighted bag using the given rng. */
export function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

/** Golden letters score double inside a word. */
export const GOLDEN_LETTERS = new Set(['J', 'Q', 'X', 'Z']);

export function isGolden(letter) {
  return GOLDEN_LETTERS.has(letter);
}

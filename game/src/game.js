// The game itself: state, rules and scoring, with no DOM in it. Everything
// here is synchronous and deterministic from the seed, so a screenshot scene
// can replay the same game and a test can play a whole game in a loop.
//
// One turn: the player picks one of three letters in hand and drops it into
// a column. If the column is full the well overflows and the game ends.
// Otherwise every word on the board clears at once (rows and columns), the
// tiles above fall, and any words the fall spells clear too — each cascade
// step multiplies the points. Every 5 words raises the level, which earns a
// Pop charge and a small score bonus. Hold swaps the picked letter once per
// drop; Pop removes a column's top tile. Choosing the letter is the skill:
// the right letter can finish a row word and a column word at once.
import { COLS, ROWS, applyGravity, boardSnapshot, clearCells, columnHeight, dropTile, emptyBoard, findWords } from './board.js';
import { drawLetter, isGolden, mulberry32 } from './random.js';

export const WORDS_PER_LEVEL = 5;
export const START_POPS = 3;
export const MAX_POPS = 5;

/** Points for one word before cascade and level multipliers. */
export function wordBasePoints(word) {
  let points = word.length * word.length * 10;
  if ([...word].some(isGolden)) points = Math.round(points * 1.5);
  return points;
}

export class Game {
  constructor(seed = 7) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.board = emptyBoard();
    this.hand = [drawLetter(this.rng), drawLetter(this.rng), drawLetter(this.rng)];
    this.selected = 0;
    this.held = null;
    this.holdUsed = false;
    this.pops = START_POPS;
    this.score = 0;
    this.level = 1;
    this.wordsFound = [];
    this.bestWord = null;
    this.state = 'title'; // title | playing | over
    this.cursor = Math.floor(COLS / 2);
    this.lastClear = null;
    this.drops = 0;
    this.animating = false;
  }

  start() {
    this.reset();
    this.state = 'playing';
  }

  /** The letter the player has picked from the hand. */
  get currentLetter() {
    return this.hand[this.selected];
  }

  /** Pick a letter from the hand (index 0, 1 or 2). */
  select(index) {
    if (index >= 0 && index < this.hand.length) this.selected = index;
  }

  /**
   * Drop the picked letter (or the hand slot named) into a column. Returns
   * what happened: whether the drop landed, where, whether the well
   * overflowed, and the cascade steps (each with the words it cleared, their
   * points, the cells they used, and board snapshots before and after the
   * step) so the screen can animate them one at a time.
   */
  drop(col, handIndex = this.selected) {
    if (this.state !== 'playing') return { ok: false, steps: [] };
    const letter = this.hand[handIndex];
    const placed = dropTile(this.board, col, letter);
    if (placed === null) {
      this.state = 'over';
      return { ok: false, overflow: true, placed: null, steps: [] };
    }
    this.drops += 1;
    this.cursor = col;
    this.selected = handIndex;
    const steps = this.resolveClears();
    this.hand[handIndex] = drawLetter(this.rng);
    this.holdUsed = false;
    return { ok: true, overflow: false, placed, steps };
  }

  /** Clear words until none remain, scoring each cascade step. */
  resolveClears() {
    const steps = [];
    let cascade = 0;
    for (;;) {
      const words = findWords(this.board);
      if (words.length === 0) break;
      cascade += 1;
      const levelMult = 1 + 0.1 * (this.level - 1);
      let stepPoints = 0;
      const scored = words.map((found) => {
        const points = Math.round(wordBasePoints(found.word) * cascade * levelMult);
        stepPoints += points;
        return { word: found.word, cells: found.cells, points };
      });
      const cellSet = new Set();
      for (const found of words) {
        for (const cell of found.cells) cellSet.add(cell.row * COLS + cell.col);
      }
      const before = boardSnapshot(this.board);
      const cells = [...cellSet].map((index) => ({ col: index % COLS, row: Math.floor(index / COLS) }));
      clearCells(this.board, cells);
      applyGravity(this.board);
      this.score += stepPoints;
      for (const entry of scored) {
        this.wordsFound.push({ word: entry.word, points: entry.points });
        if (this.bestWord === null || entry.points > this.bestWord.points) {
          this.bestWord = { word: entry.word, points: entry.points };
        }
      }
      const step = {
        cascade,
        words: scored,
        cells: [...cellSet],
        points: stepPoints,
        before,
        after: boardSnapshot(this.board),
        levelUp: false,
      };
      const newLevel = Math.floor(this.wordsFound.length / WORDS_PER_LEVEL) + 1;
      if (newLevel > this.level) {
        this.level = newLevel;
        this.pops = Math.min(this.pops + 1, MAX_POPS);
        step.levelUp = true;
      }
      steps.push(step);
    }
    if (steps.length > 0) {
      this.lastClear = {
        words: steps.flatMap((step) => step.words.map((entry) => entry.word)),
        points: steps.reduce((sum, step) => sum + step.points, 0),
        cascade: steps.length,
      };
    }
    return steps;
  }

  /** Swap the picked letter with the held one; once per drop. */
  hold() {
    if (this.state !== 'playing' || this.holdUsed) return false;
    const current = this.hand[this.selected];
    if (this.held === null) {
      this.held = current;
      this.hand[this.selected] = drawLetter(this.rng);
    } else {
      this.hand[this.selected] = this.held;
      this.held = current;
    }
    this.holdUsed = true;
    return true;
  }

  /** Remove the top tile of a column, spending one Pop charge. */
  pop(col) {
    if (this.state !== 'playing' || this.pops <= 0) return false;
    for (let row = 0; row < ROWS; row += 1) {
      if (this.board[row * COLS + col] !== null) {
        this.board[row * COLS + col] = null;
        this.pops -= 1;
        applyGravity(this.board);
        return true;
      }
    }
    return false;
  }

  /** How tall the tallest column is, for the autopilot and the end screen. */
  tallestColumn() {
    let tallest = 0;
    for (let col = 0; col < COLS; col += 1) {
      tallest = Math.max(tallest, columnHeight(this.board, col));
    }
    return tallest;
  }
}

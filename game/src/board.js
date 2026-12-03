// The well: a pure grid model with no DOM in it. A board is a flat array of
// 7 columns by 8 rows (row 0 is the top); a cell holds one letter or null.
// Tiles always rest on the bottom, so a column's height is its tile count.
import { isWord } from './words.js';

export const COLS = 7;
export const ROWS = 8;

export function emptyBoard() {
  return new Array(COLS * ROWS).fill(null);
}

export function at(board, col, row) {
  return board[row * COLS + col];
}

/** How many tiles a column holds, counted up from the bottom. */
export function columnHeight(board, col) {
  let height = 0;
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    if (board[row * COLS + col] === null) break;
    height += 1;
  }
  return height;
}

/**
 * Drop a letter into a column: it lands on the lowest empty cell. Returns the
 * cell it landed in, or null when the column is already full (the well
 * overflows and the game ends).
 */
export function dropTile(board, col, letter) {
  const height = columnHeight(board, col);
  if (height >= ROWS) return null;
  const row = ROWS - 1 - height;
  board[row * COLS + col] = letter;
  return { col, row };
}

/**
 * Scan one maximal run of letters for words, longest first: at each position
 * try the longest word the run allows, then shorter ones, and skip past a
 * word once it is found so no letter belongs to two words in one line.
 */
function scanRun(letters, cells) {
  const found = [];
  let start = 0;
  while (start < letters.length) {
    if (letters[start] === null) {
      start += 1;
      continue;
    }
    let end = start;
    while (end < letters.length && letters[end] !== null) end += 1;
    let pos = start;
    while (pos < end) {
      let matched = false;
      for (let len = Math.min(8, end - pos); len >= 3; len -= 1) {
        const word = letters.slice(pos, pos + len).join('');
        if (isWord(word.split(''))) {
          found.push({ word, cells: cells.slice(pos, pos + len) });
          pos += len;
          matched = true;
          break;
        }
      }
      if (!matched) pos += 1;
    }
    start = end;
  }
  return found;
}

/**
 * Every word on the board: each row left to right, then each column top to
 * bottom. A tile may belong to a row word and a column word at once — that
 * is the game's twist, and both words clear together.
 */
export function findWords(board) {
  const found = [];
  for (let row = 0; row < ROWS; row += 1) {
    const letters = [];
    const cells = [];
    for (let col = 0; col < COLS; col += 1) {
      letters.push(board[row * COLS + col]);
      cells.push({ col, row });
    }
    found.push(...scanRun(letters, cells));
  }
  for (let col = 0; col < COLS; col += 1) {
    const letters = [];
    const cells = [];
    for (let row = 0; row < ROWS; row += 1) {
      letters.push(board[row * COLS + col]);
      cells.push({ col, row });
    }
    found.push(...scanRun(letters, cells));
  }
  return found;
}

/** Remove the given cells (a flat list of {col, row}) from the board. */
export function clearCells(board, cells) {
  for (const { col, row } of cells) board[row * COLS + col] = null;
}

/** Let every column's tiles fall until they rest on the bottom or each other. */
export function applyGravity(board) {
  for (let col = 0; col < COLS; col += 1) {
    let write = ROWS - 1;
    for (let row = ROWS - 1; row >= 0; row -= 1) {
      const letter = board[row * COLS + col];
      if (letter === null) continue;
      board[write * COLS + col] = letter;
      if (write !== row) board[row * COLS + col] = null;
      write -= 1;
    }
  }
}

/** A shallow copy of the board, for snapshots and what-if simulations. */
export function boardSnapshot(board) {
  return board.slice();
}

// The screenshot scenes behind ?shot=start|play|clear|end. Each one plays the
// real game forward from a fresh seeded game, steered by an autopilot, so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. The smart pilot drops where the current letter completes a
// word, and otherwise into the lowest column; the end scene's pilot ignores
// words entirely, so it overflows the way a careless player does.
import { COLS, ROWS, boardSnapshot, columnHeight, dropTile, emptyBoard, findWords } from './board.js';
import { wordBasePoints } from './game.js';
import { drawLetter } from './random.js';

/** What dropping the current letter in a column would score, on a clone. */
function simulateDrop(board, col, letter) {
  const clone = boardSnapshot(board);
  const placed = dropTile(clone, col, letter);
  if (placed === null) return null;
  return { words: findWords(clone) };
}

/**
 * The best move right now: the (letter, column) pair that scores the most,
 * else the pair that keeps the board lowest. The pilot picks from the hand
 * the way a player would.
 */
function smartMove(game) {
  let best = { col: 0, handIndex: 0 };
  let bestScore = -Infinity;
  for (let handIndex = 0; handIndex < game.hand.length; handIndex += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const sim = simulateDrop(game.board, col, game.hand[handIndex]);
      if (sim === null) continue;
      const points = sim.words.reduce((sum, found) => sum + wordBasePoints(found.word), 0);
      const score = points * 10 - columnHeight(game.board, col);
      if (score > bestScore) {
        bestScore = score;
        best = { col, handIndex };
      }
    }
  }
  return best;
}

/** The lowest column, words ignored, always the first letter in hand. */
function dumbMove(game) {
  let bestCol = 0;
  let bestHeight = Infinity;
  for (let col = 0; col < COLS; col += 1) {
    const height = columnHeight(game.board, col);
    if (height < bestHeight) {
      bestHeight = height;
      bestCol = col;
    }
  }
  return { col: bestCol, handIndex: 0 };
}

/** Play up to `count` drops with the given pilot; returns drops made. */
function playDrops(game, count, pick) {
  let made = 0;
  let guard = 0;
  while (made < count && guard < count * 4) {
    guard += 1;
    if (game.state !== 'playing') return made;
    const move = pick(game);
    game.select(move.handIndex);
    const result = game.drop(move.col);
    if (result.ok) made += 1;
    else return made;
  }
  return made;
}

/**
 * Set the game to the named scene (start, play, clear or end) and draw it.
 * Any other name is the start scene.
 */
export function stageShot(name, game, renderer) {
  if (name === 'play') {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      game.start();
      playDrops(game, 30, smartMove);
      if (game.state === 'playing' && game.wordsFound.length >= 3) break;
    }
    renderer.renderAll(game);
    renderer.showPlaying();
    return { screen: 'playing' };
  }
  if (name === 'clear') {
    // A staged double clear: the board is set so one real drop finishes two
    // words at once — CAT across row 5 and TAP down column 4, sharing the
    // dropped T. The rest of the board is filled with seeded letters, re-rolled
    // until the fill holds no word of its own, so the drop's clear is exactly
    // the crossing. The clear itself is the real game logic: game.drop()
    // resolves it, scores it and shows it in the banner and found list.
    game.start();
    const target = { col: 4, row: 5, letter: 'T' };
    let placed = false;
    for (let attempt = 0; attempt < 60 && !placed; attempt += 1) {
      // Fresh board each attempt, but the rng keeps running so every fill differs.
      game.board = emptyBoard();
      // The crossing: row 5 holds C A _ and column 4 holds _ A P below it.
      game.board[5 * COLS + 2] = 'C';
      game.board[5 * COLS + 3] = 'A';
      game.board[6 * COLS + 4] = 'A';
      game.board[7 * COLS + 4] = 'P';
      // Fill the other low cells with seeded letters.
      for (let row = 5; row < ROWS; row += 1) {
        for (let col = 0; col < COLS; col += 1) {
          if (game.board[row * COLS + col] !== null) continue;
          if (row === 5 && col === target.col) continue;
          game.board[row * COLS + col] = drawLetter(game.rng);
        }
      }
      // The fill must hold no word yet, and the drop must clear two or more.
      if (findWords(game.board).length !== 0) continue;
      const sim = simulateDrop(game.board, target.col, target.letter);
      if (sim === null || sim.words.length < 2) continue;
      placed = true;
    }
    game.hand = ['T', 'E', 'A'];
    game.select(0);
    game.drop(target.col);
    renderer.renderAll(game);
    renderer.showPlaying();
    return { screen: 'playing' };
  }
  if (name === 'end') {
    game.start();
    playDrops(game, 200, dumbMove);
    renderer.renderAll(game);
    renderer.showOver(game);
    return { screen: 'over' };
  }
  // start: the title screen over a well pre-filled with seeded letters, so the
  // first frame already looks like a game in progress.
  game.reset();
  game.state = 'title';
  for (let col = 0; col < COLS; col += 1) {
    for (let row = ROWS - 3; row < ROWS; row += 1) {
      game.board[row * COLS + col] = drawLetter(game.rng);
    }
  }
  renderer.renderAll(game);
  renderer.showTitle();
  return { screen: 'title' };
}

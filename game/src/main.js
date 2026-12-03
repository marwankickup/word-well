// Word Well's entry point: build the game, wire the screen to it, and play.
// With ?shot=start|play|clear|end in the URL the page stages that scene
// instead (same seed, same frame every time) for screenshots; without it the
// game waits on the title screen for a player.
//
// A drop is animated by the controller: the game itself resolves the whole
// turn synchronously and hands back the cascade steps, and the controller
// paints each step — the clearing tiles, the points, the tiles falling —
// one at a time before letting the player move again.
import { Game } from './game.js';
import { createRenderer } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import * as sound from './sound.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shot = params.get('shot');

const game = new Game(seed);
const renderer = createRenderer();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Exposed for scripted tests: a test can drive game.drop() and read the state.
window.__wordWell = { game, renderer };

async function animateDrop(col) {
  if (game.state !== 'playing' || game.animating) return;
  game.animating = true;
  const result = game.drop(col);
  if (!result.ok) {
    // The well overflowed: show the full well, then the game-over card.
    renderer.renderAll(game);
    await sleep(300);
    renderer.showOver(game);
    sound.playGameOver();
    game.animating = false;
    return;
  }
  renderer.renderBoard(game, { fresh: result.placed });
  renderer.renderQueue(game);
  renderer.renderHold(game);
  renderer.renderHUD(game);
  sound.playDrop();
  for (const step of result.steps) {
    renderer.renderBoard(game, { board: step.before, clearing: new Set(step.cells) });
    renderer.showPoints(step);
    sound.playClear(step.cascade);
    await sleep(480);
    renderer.renderBoard(game, { board: step.after });
    renderer.renderHUD(game);
    renderer.renderFound(game);
    renderer.renderBanner(game);
    if (step.levelUp) sound.playLevelUp();
  }
  renderer.renderBanner(game);
  game.animating = false;
}

const controller = {
  game,
  drop: (col) => {
    void animateDrop(col);
  },
  hold: () => {
    if (game.hold()) {
      sound.playHold();
      renderer.renderQueue(game);
      renderer.renderHold(game);
    }
  },
  pop: () => {
    if (game.pop(game.cursor)) {
      sound.playPop();
      renderer.renderBoard(game);
      renderer.renderHUD(game);
    }
  },
  newGame: () => {
    game.start();
    renderer.showPlaying();
    renderer.renderAll(game);
  },
  start: () => {
    game.start();
    renderer.showPlaying();
    renderer.renderAll(game);
    sound.playDrop();
  },
  setCursor: (col) => {
    if (game.state === 'playing') {
      game.cursor = col;
      renderer.renderCursor(game);
    }
  },
  selectHand: (index) => {
    if (game.state === 'playing') {
      game.select(index);
      renderer.renderQueue(game);
      renderer.renderCursor(game);
    }
  },
};

if (shot !== null) {
  stageShot(shot, game, renderer);
} else {
  bindInput(controller);
  renderer.renderAll(game);
  renderer.showTitle();
}

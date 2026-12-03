// Keyboard and mouse for Word Well. The input layer owns no rules: it
// translates keys and clicks into calls on the controller the page hands it
// (drop a column, hold, pop, start a new game, move the drop cursor).
import { COLS } from './board.js';

export function bindInput(controller) {
  const game = controller.game;

  function isPlaying() {
    return game.state === 'playing';
  }

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      if (!isPlaying()) return;
      event.preventDefault();
      const next = game.cursor + (key === 'ArrowLeft' ? -1 : 1);
      controller.setCursor(Math.max(0, Math.min(COLS - 1, next)));
      return;
    }
    if (key === 'ArrowDown' || key === ' ') {
      event.preventDefault();
      if (game.state === 'title' || game.state === 'over') {
        controller.start();
        return;
      }
      if (isPlaying()) controller.drop(game.cursor);
      return;
    }
    if (key === 'Enter') {
      if (game.state === 'title' || game.state === 'over') controller.start();
      else if (isPlaying()) controller.drop(game.cursor);
      return;
    }
    if (key >= '1' && key <= '3') {
      if (isPlaying()) controller.selectHand(Number(key) - 1);
      return;
    }
    if (key === 'h' || key === 'H') {
      if (isPlaying()) controller.hold();
      return;
    }
    if (key === 'p' || key === 'P') {
      if (isPlaying()) controller.pop();
      return;
    }
    if (key === 'r' || key === 'R') {
      controller.newGame();
    }
  });

  const boardEl = document.getElementById('board');
  boardEl.addEventListener('click', (event) => {
    const cell = event.target.closest('.cell');
    if (cell === null || !isPlaying()) return;
    controller.drop(Number(cell.dataset.col));
  });
  boardEl.addEventListener('mouseover', (event) => {
    const cell = event.target.closest('.cell');
    if (cell === null || !isPlaying()) return;
    controller.setCursor(Number(cell.dataset.col));
  });

  document.getElementById('queue').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile === null || !isPlaying()) return;
    controller.selectHand(Number(tile.dataset.index));
  });
  document.getElementById('pop-btn').addEventListener('click', () => controller.pop());
  document.getElementById('new-btn').addEventListener('click', () => controller.newGame());
  document.getElementById('start-btn').addEventListener('click', () => controller.start());
  document.getElementById('again-btn').addEventListener('click', () => controller.newGame());
}

// Everything Word Well draws on the page: the well, the queue, the hold
// slot, the HUD, the found-words list, the banner and the two overlays. The
// renderer owns no rules — the game hands it a board and it paints it.
import { COLS, ROWS } from './board.js';
import { isGolden } from './random.js';

function $(id) {
  return document.getElementById(id);
}

function tileElement(letter, extraClass = '') {
  const tile = document.createElement('div');
  tile.className = `tile${isGolden(letter) ? ' golden' : ''}${extraClass ? ` ${extraClass}` : ''}`;
  tile.textContent = letter;
  return tile;
}

export function createRenderer() {
  const boardEl = $('board');
  const cursorRowEl = $('cursor-row');
  const cells = [];
  const cursorCells = [];
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.col = String(col);
      cell.dataset.row = String(row);
      boardEl.appendChild(cell);
      cells.push(cell);
    }
  }
  for (let col = 0; col < COLS; col += 1) {
    const marker = document.createElement('div');
    marker.className = 'cursor-cell';
    marker.dataset.col = String(col);
    cursorRowEl.appendChild(marker);
    cursorCells.push(marker);
  }

  /** Paint a board array; `clearing` marks cells mid-clear, `fresh` the tile that just landed. */
  function renderBoard(game, options = {}) {
    const board = options.board ?? game.board;
    const clearing = options.clearing ?? new Set();
    const fresh = options.fresh ?? null;
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const index = row * COLS + col;
        const cell = cells[index];
        cell.replaceChildren();
        const letter = board[index];
        if (letter === null) continue;
        const extra = [
          clearing.has(index) ? 'clearing' : '',
          fresh !== null && fresh.col === col && fresh.row === row ? 'fresh' : '',
        ].filter(Boolean).join(' ');
        cell.appendChild(tileElement(letter, extra));
      }
    }
    renderCursor(game);
  }

  function renderCursor(game) {
    for (let col = 0; col < COLS; col += 1) {
      const marker = cursorCells[col];
      marker.classList.toggle('active', col === game.cursor);
      marker.innerHTML = '';
      if (col === game.cursor && game.state === 'playing') {
        const arrow = document.createElement('div');
        arrow.textContent = '▼';
        marker.appendChild(arrow);
        const letter = document.createElement('div');
        letter.className = 'drop-letter';
        letter.textContent = game.currentLetter;
        marker.appendChild(letter);
      }
    }
  }

  function renderQueue(game) {
    const queueEl = $('queue');
    queueEl.replaceChildren();
    game.hand.forEach((letter, i) => {
      const tile = tileElement(letter, i === game.selected ? 'selected' : '');
      tile.dataset.index = String(i);
      tile.style.cursor = 'pointer';
      queueEl.appendChild(tile);
    });
  }

  function renderHold(game) {
    const slot = $('hold-slot');
    slot.replaceChildren();
    if (game.held === null) {
      const empty = document.createElement('span');
      empty.className = 'empty';
      empty.textContent = '—';
      slot.appendChild(empty);
    } else {
      slot.appendChild(tileElement(game.held));
    }
    slot.style.opacity = game.holdUsed ? '0.55' : '1';
  }

  function renderHUD(game) {
    $('hud-score').textContent = String(game.score);
    $('hud-level').textContent = String(game.level);
    $('hud-words').textContent = String(game.wordsFound.length);
    $('pop-count').textContent = String(game.pops);
    $('pop-btn').disabled = game.pops <= 0 || game.state !== 'playing';
  }

  function renderFound(game) {
    const list = $('found-list');
    list.replaceChildren();
    const recent = game.wordsFound.slice(-8).reverse();
    for (const entry of recent) {
      const item = document.createElement('li');
      const word = document.createElement('b');
      word.textContent = entry.word;
      item.appendChild(word);
      item.append(` +${entry.points}`);
      list.appendChild(item);
    }
    const best = $('best-word');
    best.textContent = game.bestWord === null ? '—' : `${game.bestWord.word} +${game.bestWord.points}`;
  }

  function renderBanner(game) {
    const banner = $('banner');
    if (game.lastClear === null) {
      banner.replaceChildren();
      return;
    }
    const clear = game.lastClear;
    const text = document.createElement('span');
    const cascade = clear.cascade > 1 ? `CASCADE ×${clear.cascade} — ` : '';
    text.textContent = `${cascade}${clear.words.join(' + ')}  `;
    const points = document.createElement('span');
    points.className = 'points';
    points.textContent = `+${clear.points}`;
    banner.replaceChildren(text, points);
  }

  /** A floating "+points WORD" note over the well for a cleared word. */
  function showPoints(step) {
    const banner = $('banner');
    const words = step.words.map((entry) => entry.word).join(' + ');
    const cascade = step.cascade > 1 ? `CASCADE ×${step.cascade} — ` : '';
    const text = document.createElement('span');
    text.textContent = `${cascade}${words}  `;
    const points = document.createElement('span');
    points.className = 'points';
    points.textContent = `+${step.points}`;
    banner.replaceChildren(text, points);
  }

  function showTitle() {
    $('screen-title').classList.remove('hidden');
    $('screen-over').classList.add('hidden');
  }

  function showPlaying() {
    $('screen-title').classList.add('hidden');
    $('screen-over').classList.add('hidden');
  }

  function showOver(game) {
    $('over-score').textContent = String(game.score);
    $('over-words').textContent = String(game.wordsFound.length);
    $('over-best').textContent = game.bestWord === null ? '—' : `${game.bestWord.word} +${game.bestWord.points}`;
    $('over-level').textContent = String(game.level);
    $('screen-over').classList.remove('hidden');
    $('screen-title').classList.add('hidden');
  }

  function renderAll(game) {
    renderBoard(game);
    renderQueue(game);
    renderHold(game);
    renderHUD(game);
    renderFound(game);
    renderBanner(game);
  }

  return {
    renderBoard,
    renderCursor,
    renderQueue,
    renderHold,
    renderHUD,
    renderFound,
    renderBanner,
    showPoints,
    showTitle,
    showPlaying,
    showOver,
    renderAll,
  };
}

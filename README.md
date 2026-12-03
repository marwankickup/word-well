# Word Well

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/marwankickup/word-well/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/marwankickup/word-well/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A falling-letter word stacker: pick a letter from a hand of three, drop it
into a well, spell real words in rows **and** columns, and clear them before
the well overflows.

**The twist:** you choose each letter, and words clear in any direction — the
right letter can finish a word across a row and down a column at the same
time, and the tiles that fall after a clear can spell new words on their own.
Cascades multiply your score, golden letters (J, Q, X, Z) are worth double,
and a Hold slot plus a few Pop charges give you room to plan your way out of
trouble.

## How to play

- **Pick a letter** from your hand of three (click it, or press 1–3), then
  **drop it:** click a column, or move with ← → and press Space / ↓.
- **Spell words:** any run of 3+ letters that is a real word clears — across a
  row or down a column. Longer words score much more.
- **Cascades:** after a clear, tiles fall and may spell new words by
  themselves. Each cascade step multiplies the points.
- **Hold (H):** stash the picked letter and swap it back later — once per
  drop.
- **Pop (P):** remove the top tile of the selected column. You start with 3,
  and earn more as you level up.
- **Game over:** a column fills to the top and the next letter has nowhere
  to go. Every 5 words you clear raises your level.

## Play it

Serve the `game/` folder with any static server and open `game/index.html`
in desktop Chrome. No install, no network, no build step.

```sh
node serve.ts
# then open http://localhost:8080
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with the vendored
make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entered in the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

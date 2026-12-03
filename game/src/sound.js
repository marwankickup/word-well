// Tiny synthesized sounds for Word Well: plain WebAudio tones, no audio
// files, so the game stays offline and self-contained. Everything is guarded:
// in a browser without audio the calls simply do nothing.
let context = null;

function audio() {
  try {
    if (context === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (AudioContext === undefined) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(freq, seconds, type, volume, delay = 0) {
  const ctx = audio();
  if (ctx === null) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  } catch {
    // A sound failing must never break the game.
  }
}

/** A soft thock when a letter lands. */
export function playDrop() {
  tone(210, 0.07, 'triangle', 0.1);
}

/** A rising chime when words clear; higher cascades climb higher. */
export function playClear(cascade = 1) {
  const base = [523, 659, 784];
  const extra = cascade > 1 ? [1047] : [];
  [...base, ...extra].forEach((freq, i) => tone(freq, 0.13, 'sine', 0.11, i * 0.06));
}

/** A short arpeggio when the level rises. */
export function playLevelUp() {
  [392, 523, 659, 784].forEach((freq, i) => tone(freq, 0.12, 'sine', 0.1, i * 0.07));
}

/** A low descending phrase when the well overflows. */
export function playGameOver() {
  [330, 262, 196].forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.1, i * 0.14));
}

/** A click for Hold and Pop. */
export function playHold() {
  tone(440, 0.05, 'square', 0.05);
}

export function playPop() {
  tone(180, 0.09, 'sawtooth', 0.06);
}

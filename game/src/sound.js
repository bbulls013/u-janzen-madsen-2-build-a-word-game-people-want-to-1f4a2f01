// Wordloop sound: tiny WebAudio bleeps, no audio files, no network.
// Good word = rising chirp, bad word = low buzz, round end = little fanfare.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.12) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur);
}

export function soundGood(wild) {
  tone(660, 0, 0.12);
  tone(880, 0.09, 0.14);
  if (wild) tone(1320, 0.18, 0.2, "triangle", 0.14);
}

export function soundBad() {
  tone(160, 0, 0.22, "square", 0.08);
}

/** Short warning tick for the final seconds of a round. */
export function soundTick() {
  tone(1200, 0, 0.05, "sine", 0.06);
}

export function soundEnd(win) {
  if (win) {
    tone(523, 0, 0.15);
    tone(659, 0.13, 0.15);
    tone(784, 0.26, 0.25);
  } else {
    tone(392, 0, 0.18);
    tone(330, 0.16, 0.18);
    tone(262, 0.32, 0.3);
  }
}

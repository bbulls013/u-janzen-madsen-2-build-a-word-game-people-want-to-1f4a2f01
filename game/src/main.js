// Wordloop boot: wires state, render, input and sound into one playable
// round loop — start screen → timed chain play → end screen → next round.

import { createGame } from "./state.js";
import { render } from "./render.js";
import { buildKeys, focusInput } from "./input.js";
import { soundGood, soundBad, soundEnd, soundTick } from "./sound.js";
import { shotScene } from "./shots.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const game = shot ? shotScene(shot, Number(params.get("seed")) || 7) : createGame();
const input = document.getElementById("word-input");
const form = document.getElementById("word-form");
let clock = null;

function stopClock() {
  if (clock) clearInterval(clock);
  clock = null;
}

function startClock() {
  stopClock();
  clock = setInterval(() => {
    const running = game.tick();
    if (running && game.state.secondsLeft <= 5) soundTick();
    render(game);
    if (!running) {
      stopClock();
      soundEnd(game.state.endReason === "time" && game.state.accepted >= 5);
    }
  }, 1000);
}

function submitWord() {
  if (game.state.phase !== "playing") return;
  const verdict = game.playWord(input.value);
  if (verdict.ok) soundGood(game.state.wildFlags[game.state.wildFlags.length - 1]);
  else soundBad();
  focusInput(input);
  render(game);
  if (game.state.phase === "over") {
    stopClock();
    soundEnd(false);
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  submitWord();
});

document.getElementById("btn-start").addEventListener("click", () => {
  game.startRound(1);
  render(game);
  focusInput(input);
  startClock();
});

document.getElementById("btn-next").addEventListener("click", () => {
  game.startRound(game.state.round + 1);
  render(game);
  focusInput(input);
  startClock();
});

document.getElementById("btn-restart").addEventListener("click", () => {
  game.state.score = 0;
  game.startRound(1);
  render(game);
  focusInput(input);
  startClock();
});

buildKeys(document.getElementById("keys"), input, submitWord);
render(game);
if (!shot) input.focus();

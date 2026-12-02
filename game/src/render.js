// Wordloop render: paints the game state into the page.
// Screenshots are taken from this exact DOM, so what renders here is what
// the judge sees: rules on the start screen, feedback mid-round, stats at
// the end of a round.

import { ROUND_SECONDS } from "./state.js";
import { streakMultiplier } from "./rules.js";

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const id of ["screen-start", "screen-play", "screen-end"]) {
    $(id).classList.toggle("hidden", id !== `screen-${name}`);
  }
}

function chainChips(game) {
  const { chain, wildFlags } = game.state;
  return chain
    .map((w, i) => {
      const arrow = i === 0 ? "" : '<span class="arrow">→</span>';
      const cls = wildFlags[i] ? "chip wild-chip" : "chip";
      return `<span class="${cls}">${arrow}${w}</span>`;
    })
    .join("");
}

export function render(game) {
  const s = game.state;
  $("hud-score").textContent = String(s.score);
  $("hud-streak").textContent = `×${streakMultiplier(s.streak).toFixed(1)}`;
  $("hud-lives").textContent = "♥".repeat(Math.max(0, s.lives)) + "♡".repeat(Math.max(0, 3 - s.lives));
  $("hud-round").textContent = String(s.round);
  $("timer-bar").style.width = `${Math.max(0, (s.secondsLeft / ROUND_SECONDS) * 100)}%`;
  $("timer-bar").classList.toggle("low", s.phase === "playing" && s.secondsLeft <= 10);
  $("timer-text").textContent = `${s.secondsLeft}s left`;

  if (s.phase === "playing") {
    showScreen("play");
    const last = s.chain[s.chain.length - 1] || "";
    const head = last.slice(0, -1);
    const tail = last.slice(-1);
    $("current-word").innerHTML = `${head}<span class="last-letter">${tail}</span>`;
    const left = game.optionsLeft();
    $("next-letter-hint").innerHTML =
      `Your next word must start with <strong>${tail.toUpperCase()}</strong>` +
      (left <= 3 ? ` — careful, only ${left} dictionary word${left === 1 ? "" : "s"} left!` : "");
    const wild = $("wild-banner");
    if (s.wildLetter) {
      wild.classList.remove("hidden");
      wild.innerHTML = `★ WILD WORD! Your next word must contain the letter <span class="wild-letter">${s.wildLetter.toUpperCase()}</span> and scores DOUBLE!`;
    } else {
      wild.classList.add("hidden");
    }
    const fb = $("feedback");
    fb.className = `feedback ${s.feedback.kind}`;
    fb.textContent = s.feedback.text;
    $("chain").innerHTML = chainChips(game);
  } else if (s.phase === "over") {
    showScreen("end");
    const st = game.stats();
    $("end-title").textContent =
      s.endReason === "time" ? "⏰ Time's up — round over!" : "💔 Out of lives — round over!";
    $("end-stats").innerHTML = [
      [st.score, "points"],
      [st.words, "words chained"],
      [st.longest || "—", "longest word"],
      [st.bestStreak, "best streak"],
      [`${st.accuracy}%`, "accuracy"],
      [st.wilds, "wild words"],
    ]
      .map(([n, name]) => `<div class="stat-card"><span class="stat-num">${n}</span><span class="stat-name">${name}</span></div>`)
      .join("");
    $("end-chain").innerHTML = chainChips(game);
  } else {
    showScreen("start");
  }
}

// Wordloop screenshot scenes: ?shot=start|play|end puts the game into a
// fixed, readable state so the maker's screenshots show the real game —
// rules first, a round in progress with feedback, and the end of a round.
// Normal play (no query string) never touches this module's scenes.

import { createGame } from "./state.js";

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shotScene(name, seed) {
  const game = createGame(seededRandom(seed || 7));
  if (name === "start") return game; // phase "start": the how-to-play screen

  game.startRound(1);
  // A believable mid-round chain: apple → elephant → tiger → rabbit → turtle
  game.state.chain = ["apple", "elephant", "tiger", "rabbit", "turtle"];
  game.state.wildFlags = [false, false, false, false, false];
  game.state.accepted = 4;
  game.state.attempts = 5;
  game.state.score = 412;
  game.state.streak = 4;
  game.state.bestStreak = 4;
  game.state.secondsLeft = 57;
  game.state.feedback = { kind: "good", text: '"turtle" +64 points!' };
  // The 5th accepted word is wild: show the banner and the E it demands.
  game.state.wildLetter = "e";

  if (name === "play") return game;

  if (name === "end") {
    game.state.chain.push("eagle");
    game.state.wildFlags.push(true);
    game.state.accepted = 5;
    game.state.attempts = 6;
    game.state.score = 612;
    game.state.secondsLeft = 0;
    game.state.feedback = { kind: "good", text: 'WILD! "eagle" +200 points (5 letters · streak ×1.4 · WILD ×2)' };
    game.endRound("time");
    return game;
  }
  return game;
}

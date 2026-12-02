// Wordloop state: one round of play — chain, clock, lives, streak, score.
// The render module only reads this; the input module only calls playWord().

import { STARTER_WORDS, START_COUNTS, WORD_SET } from "./words.js";
import { judgeWord, normalizeWord, scoreWord, describeScore, isWildTurn, TIME_BONUS_SECONDS } from "./rules.js";

export const ROUND_SECONDS = 90;
export const START_LIVES = 3;
const WILD_LETTERS = ["a", "e", "i", "o", "u", "r", "s", "t", "n", "l"];

export function createGame(random = Math.random) {
  const state = {
    phase: "start", // start | playing | over
    round: 1,
    chain: [],
    wildFlags: [], // parallel to chain: was this word a wild word?
    score: 0,
    streak: 0,
    bestStreak: 0,
    lives: START_LIVES,
    secondsLeft: ROUND_SECONDS,
    attempts: 0,
    accepted: 0,
    wildLetter: null,
    lastPoints: 0,
    feedback: { kind: "info", text: "" },
    endReason: "",
  };

  function pickStarter() {
    return STARTER_WORDS[Math.floor(random() * STARTER_WORDS.length)];
  }

  function pickWildLetter(requiredStart) {
    // A fair wild letter: common enough that some dictionary word starting
    // with requiredStart contains it. Try the friendly list first.
    for (const letter of WILD_LETTERS) {
      for (const w of WORD_SET) {
        if (w[0] === requiredStart && w.includes(letter) && !state.chain.includes(w)) return letter;
      }
    }
    return "e";
  }

  function refreshWild() {
    const last = state.chain[state.chain.length - 1];
    state.wildLetter = isWildTurn(state.accepted) && last
      ? pickWildLetter(last[last.length - 1])
      : null;
  }

  function startRound(round) {
    state.round = round;
    state.chain = [pickStarter()];
    state.wildFlags = [false];
    state.streak = 0;
    state.lives = START_LIVES;
    state.secondsLeft = ROUND_SECONDS;
    state.attempts = 0;
    state.accepted = 0;
    state.lastPoints = 0;
    state.endReason = "";
    state.phase = "playing";
    state.feedback = { kind: "info", text: `Round ${round}! Chain a word from "${state.chain[0]}".` };
    refreshWild();
  }

  function endRound(reason) {
    state.phase = "over";
    state.endReason = reason;
  }

  /** One second of clock. Returns true while the round is still running. */
  function tick() {
    if (state.phase !== "playing") return false;
    state.secondsLeft -= 1;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      endRound("time");
      return false;
    }
    return true;
  }

  /** The player submits a word. Returns the judgement for instant feedback. */
  function playWord(raw) {
    if (state.phase !== "playing") return { ok: false, reason: "not-playing" };
    const word = normalizeWord(raw);
    state.attempts += 1;
    const verdict = judgeWord(word, state.chain, state.wildLetter);
    if (!verdict.ok) {
      state.lives -= 1;
      state.streak = 0;
      state.feedback = { kind: "bad", text: verdict.message };
      if (state.lives <= 0) endRound("lives");
      return verdict;
    }
    const wasWild = state.wildLetter !== null;
    const points = scoreWord(word, state.streak, wasWild);
    const detail = describeScore(word, state.streak, wasWild);
    state.score += points;
    state.lastPoints = points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.accepted += 1;
    state.chain.push(word);
    state.wildFlags.push(wasWild);
    state.secondsLeft = Math.min(ROUND_SECONDS, state.secondsLeft + TIME_BONUS_SECONDS);
    state.feedback = {
      kind: "good",
      text: wasWild
        ? `WILD! "${word}" +${points} points (${detail})`
        : `"${word}" +${points} points (${detail})`,
    };
    refreshWild();
    return { ok: true, reason: "ok", points };
  }

  /** Words the player could still play from the current last letter. */
  function optionsLeft() {
    const last = state.chain[state.chain.length - 1];
    if (!last) return 0;
    const letter = last[last.length - 1];
    let used = 0;
    for (const w of state.chain) if (w[0] === letter) used += 1;
    return (START_COUNTS[letter] || 0) - used;
  }

  function stats() {
    const played = state.chain.slice(1);
    const longest = played.reduce((a, b) => (b.length > a.length ? b : a), "");
    return {
      score: state.score,
      words: played.length,
      longest,
      bestStreak: state.bestStreak,
      accuracy: state.attempts ? Math.round((state.accepted / state.attempts) * 100) : 100,
      wilds: state.wildFlags.filter(Boolean).length,
    };
  }

  return { state, startRound, tick, playWord, optionsLeft, stats, endRound };
}

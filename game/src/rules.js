// Wordloop rules: what makes a played word legal, and what it scores.
// Pure functions only — the state module owns the clock and the scoreboard.

import { WORD_SET } from "./words.js";

export const MIN_WORD_LENGTH = 3;
export const RARE_LETTERS = new Set(["j", "q", "x", "z", "k"]);
export const RARE_BONUS = 3;
export const TIME_BONUS_SECONDS = 3;
export const WILD_EVERY = 5; // every 5th accepted word is a wild word

/** Clean up raw input: lowercase letters only. */
export function normalizeWord(raw) {
  return String(raw ?? "").toLowerCase().replace(/[^a-z]/g, "");
}

/**
 * Judge one attempted word against the chain so far.
 * Returns { ok, reason, message } — reason is a stable code, message is
 * the friendly line the player sees (readable feedback on every guess).
 */
export function judgeWord(word, chain, wildLetter) {
  const last = chain[chain.length - 1];
  const needed = last ? last[last.length - 1] : null;
  if (word.length === 0) {
    return { ok: false, reason: "empty", message: "Type a word first!" };
  }
  if (word.length < MIN_WORD_LENGTH) {
    return { ok: false, reason: "short", message: `"${word}" is too short — words need at least ${MIN_WORD_LENGTH} letters.` };
  }
  if (needed && word[0] !== needed) {
    return { ok: false, reason: "wrong-start", message: `"${word}" must start with the letter ${needed.toUpperCase()} (the last letter of "${last}").` };
  }
  if (chain.includes(word)) {
    return { ok: false, reason: "repeat", message: `"${word}" is already in this chain — find a new one!` };
  }
  if (!WORD_SET.has(word)) {
    return { ok: false, reason: "not-a-word", message: `"${word}" is not in the Wordloop dictionary. Try another ${needed ? needed.toUpperCase() : ""} word.` };
  }
  if (wildLetter && !word.includes(wildLetter)) {
    return { ok: false, reason: "wild-missing", message: `WILD word! It must contain the letter ${wildLetter.toUpperCase()} — "${word}" does not.` };
  }
  return { ok: true, reason: "ok", message: "" };
}

/** Base points for one accepted word, before the streak multiplier. */
export function basePoints(word) {
  let points = word.length * word.length;
  for (const ch of word) if (RARE_LETTERS.has(ch)) points += RARE_BONUS;
  return points;
}

/** Streak multiplier: +0.1 per word in a row, capped at ×2.0. */
export function streakMultiplier(streak) {
  return Math.min(2, 1 + streak * 0.1);
}

/** Full score for one accepted word. Wild words score double. */
export function scoreWord(word, streak, isWild) {
  const raw = basePoints(word) * streakMultiplier(streak) * (isWild ? 2 : 1);
  return Math.round(raw);
}

/** Is the next accepted word (counting from 1) a wild word? */
export function isWildTurn(acceptedCount) {
  return (acceptedCount + 1) % WILD_EVERY === 0;
}

/** Human-readable score breakdown, e.g. "7 letters ×7 + rare J — streak ×1.4". */
export function describeScore(word, streak, isWild) {
  const rare = [...word].filter((c) => RARE_LETTERS.has(c));
  const parts = [`${word.length} letters`];
  if (rare.length) parts.push(`rare ${rare.map((c) => c.toUpperCase()).join(" ")}`);
  parts.push(`streak ×${streakMultiplier(streak).toFixed(1)}`);
  if (isWild) parts.push("WILD ×2");
  return parts.join(" · ");
}

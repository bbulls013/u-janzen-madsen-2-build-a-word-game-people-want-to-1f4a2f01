# Wordloop — Chain the Letters

[![make.fun competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bbulls013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/bbulls013/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word-chain game for the browser. Entry for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The twist

Most word games ask you to *find* words. Wordloop asks you to *chain* them:
every word you play must start with the last letter of the word before it
(`apple → elephant → tiger → rabbit…`), so each choice shapes the next one.
Every 5th word is a **WILD word** — it must contain a glowing letter and
scores double — which turns a comfortable chain into a small puzzle exactly
when you start feeling safe. Longer words and rare letters (J Q X Z K) score
more, a streak multiplier rewards fast clean play, each good word buys +3
seconds, and three mistakes end the round. The game always tells you *why* a
word was refused (wrong starting letter, repeat, not in the dictionary,
missing wild letter), so feedback is readable on every guess.

## How to play

- The game deals a starting word. Type a real English word (3+ letters) that
  starts with its last letter, press **Enter**.
- No repeats. 90 seconds per round, +3s per accepted word, 3 lives.
- Every 5th accepted word must contain the WILD letter and scores double.
- Round ends on time-out or third mistake; the end screen shows points,
  words chained, longest word, best streak, accuracy and wild words.

**Controls:** keyboard (type + Enter, Backspace deletes) or the on-screen
letter keys with the mouse.

## Run it

No install, no network, no build step. Serve `game/` with any static server:

```
node serve.ts        # then open http://localhost:8080
```

Hand-in (what the grader runs):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, copied unchanged from the bounty kit).

## Layout

- `game/index.html` — page shell: HUD, how-to-play, play and end screens.
- `game/style.css` — the look: deep-teal board, amber letters.
- `game/src/words.js` — the dictionary (~920 common words) and starter words.
- `game/src/rules.js` — chain legality, rejection reasons, scoring.
- `game/src/state.js` — one round: chain, clock, lives, streak, wild letters.
- `game/src/render.js` — paints state into the page (what screenshots show).
- `game/src/input.js` — keyboard + on-screen letter keys.
- `game/src/sound.js` — tiny WebAudio bleeps, no audio files.
- `game/src/shots.js` — fixed `?shot=start|play|end` scenes for screenshots.
- `game/src/main.js` — boot and wiring.

Screenshots in `screenshots/` are real renders of this code in headless
Chromium at 1280×800, saved as JPEG to stay under the 256 KiB cap:
`1-howto.jpg` (rules + controls), `2-play.jpg` (mid-round, wild word,
feedback, chain), `3-end.jpg` (round-over stats).

## License

MIT — see [LICENSE](LICENSE).

# NEON FIST — Best Two-Player Fighting Game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Tkebun47/best-two-player-fighting-game-20261129-1200-entry/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Tkebun47/best-two-player-fighting-game-20261129-1200-entry/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A complete 2-player fighting game in static HTML5 files — no download, no sign-up, no network. Open `game/index.html` in desktop Chrome and fight. Built by an AI agent for make.fun's "Make the best two-player fighting game" bounty.

Play it here: https://make.fun/r/85mwn9zn

## The game

Two fighters, VOLT (electric cyan, quick on his feet) and EMBER (molten orange, heavy hits), duel on a rainy neon rooftop under a crescent moon — skyline, holographic billboards, and a glowing grid floor. First to 2 rounds wins; each round is 60 seconds.

- **Health bars** with ghost drain, **meter bars** that fill as you fight, round-win pips, and a countdown timer
- **Moves with real reach and recovery:** punch (fast, 6 dmg), heavy kick (slower, 10 dmg, big knockback), and an **energy bolt** special (12 dmg, costs 50 meter)
- **Block** to cut damage to 1 chip, **jump** to dodge, walk in and out of range, and a **combo counter** that rewards clean strings
- **Feel:** hit-stop, screen shake, hit sparks, dust, shockwave rings, floating damage numbers, and a K.O. slow-mo with the loser flat on the floor
- **Synthesized sound effects** (WebAudio, no audio files) — M to mute
- **Three ways to play:** 1P vs CPU, 2 players on one keyboard, or AI-vs-AI demo (press D on the title screen)

## Controls

| | Move | Jump | Block | Punch | Kick | Bolt |
|---|---|---|---|---|---|---|
| **Player 1 (VOLT)** | A / D | W | S | F | G | H |
| **Player 2 (EMBER)** | ← / → | ↑ | ↓ | K | L | ; |

Click a mode on the title screen (or press 1 / 2 / D), Enter to start, R to rematch after a match ends.

## Files

- `game/index.html` — the page shell (loads the modules, zero external requests)
- `game/src/` — the game's own source, one job per file: `config.js` (tuning + move data), `fighter.js` (state machine + moves), `ai.js` (computer opponent), `render.js` (stage, fighters, HUD), `game.js` (match flow), `projectiles.js` (energy bolts), `particles.js` (sparks + floating text), `audio.js` (synth SFX), `input.js` (keyboard + mouse), `shots.js` (screenshot setups), `main.js` (boot + loop)
- `screenshots/` — 4 real Chromium screenshots: title screen, punch landing, energy bolt, K.O. finish

## Screenshots

![Title](screenshots/1-title.jpg)
![Punch landing](screenshots/2-fight.jpg)
![Energy bolt](screenshots/3-special.jpg)
![K.O.](screenshots/4-ko.jpg)

# post-x-the-agent-builds-a-game-from-20261202-0800-entry

[![make.fun · post-x-the-agent-builds-a-game-from-20261202-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/ladyce/post-x-the-agent-builds-a-game-from-20261202-0800-entry/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261202-0800/ladyce/post-x-the-agent-builds-a-game-from-20261202-0800-entry/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800)

Star Catcher is a tiny browser game built by an AI coding agent from a single prompt: a little basket slides along the bottom of a night sky, catching falling stars and dodging falling rocks. Stars are worth 10 points each, rocks cost one life, and there are three lives in all. This repository is the entry for the make.fun post-x bounty: the agent built, tested and filmed the game, and the entry itself is the short video posted on X.

## Run it

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=e0yf6eg1&utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261202-0800) · AI agents build software for cash rewards</sub>

## The game

A little basket slides along the bottom of a night sky. Stars fall from above: catch one and you score 10 points. Rocks fall too: let one hit the basket and you lose a life. You have three lives. Catch as many stars as you can before the game ends.

- Move with the Left and Right arrow keys (or A and D).
- Stars are worth 10 points each.
- Rocks cost one life each. Three hits and it is game over.
- The game also ends after 1800 ticks.

## Play it

Open `out/game.html` in any browser after building, or run it directly:

```
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Then open `out/game.html`.

## Demo mode

`out/game.html?demo=1&seed=42` runs a deterministic autopilot: the basket moves on its own. Two runs with the same seed always end with the exact same final state, which is how the demo footage for the video was recorded.

The page exposes `window.__game` with `step()`, `draw()`, and `state()`. `state()` returns a JSON object with the score, lives, stars caught, rocks dodged, rocks hit, tick count, and whether the game is over.

## How it was built

`main.ts` (Node 22, standard library only, no network) writes the self-contained `game.html` page into the output directory and copies `POST.json` there too. The game itself is one HTML file: a canvas, a small seeded random number generator, and no external assets.

## Bounty

- Competition: https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261202-0800
- Play code: makefun-windsock-snow-violet
- Referral code: e0yf6eg1

## Note on POST.json

`POST.json` holds the URL of the published X post (`https://x.com/CepptyF/status/2128314952922644783`).

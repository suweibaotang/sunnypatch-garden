# Sunnypatch Garden

[![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/suweibaotang/sunnypatch-garden/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/suweibaotang/sunnypatch-garden/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A tiny 2D gardening game built for the make.fun bounty **"Make the best gardening game"** ([bounty page](https://make.fun/bounty/best-gardening-game-20261201-2200), [competition page](https://make.fun/c/best-gardening-game-20261201-2200)). You are Pip, the gardener of a sunny patch of land. Plant seeds, water them every day, harvest when they are ready — and mind the seasons: tomatoes pay double in summer, pumpkins are the autumn showpiece, and winter freezes everything.

![Cover — a spring garden in full growth](screenshots/1-cover.jpg)

## How to play

Open `game/index.html` in a browser, or run `node serve.ts` and play at <http://localhost:8080>. No build step, no network requests — everything is local.

| Input | Action |
|---|---|
| 1–5 | Pick a seed packet (radish, lettuce, tomato, strawberry, pumpkin) |
| Mouse click | Plant / water / harvest / weed the plot under the cursor |
| Q | Watering can |
| E | Harvest basket |
| X | Trowel (clear weeds) |
| WASD / arrows | Walk Pip around the garden |
| Space | End the day |
| H | Help |
| M | Mute |
| P / Esc | Pause |

## The loop

- **Plant:** seeds cost coins; every crop has its own schedule — radishes are ready in 2 days, pumpkins take 6.
- **Water:** a crop only grows overnight if it was watered that day. Rainy days water every bed for free.
- **Harvest:** mature crops sell at once for coins. A crop in its favourite season sells for 1.5×.
- **Seasons:** spring, summer, autumn, winter, 7 days each. Winter freezes growth, so stock up before it comes.
- **Weeds:** sprout overnight and choke a plot until you clear them with the trowel.
- **Quests:** five garden quests pay bonus coins — harvest radishes, earn 100 coins, grow a pumpkin, and more.
- **A year:** 28 days. Finish the year to see your totals, then start a new one and keep growing.

## Files

- `game/` — the game itself: `index.html` plus `game/src/` split by responsibility (`config.js`, `random.js`, `audio.js`, `state.js`, `world.js`, `plants.js`, `input.js`, `render.js`, `game.js`, `main.js`). Vanilla JavaScript, no libraries.
- `screenshots/` — four real renders of the game running: spring cover, day-one planting, summer harvest, autumn pumpkins. Taken with a headless browser; never edited or composited. `shots.json` records the `?shot=` preset behind each one.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` (Node 22, standard library only).
- `serve.ts` — a small static server for local play.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Originality

All art is drawn in canvas code, all sound is synthesized in WebAudio, all names are invented for this game. No assets, names, or characters are copied from any commercial game.

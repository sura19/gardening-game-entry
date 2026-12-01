# MOONSHIFT HARVEST — Plant by day, the moon grows it

[![Bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/sura19/gardening-game-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/sura19/gardening-game-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**MOONSHIFT HARVEST — Plant by day, the moon grows it: 6 crops, 4 seasons, 12 days, 600 coins.**

An original gardening game for the [best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on make.fun. It runs offline in a desktop browser from static files — no network, no build step, keyboard and mouse.

## The twist: MOONSHIFT

**The season changes every dawn.** Each new day brings a new season (Spring → Summer → Autumn → Winter → Spring…), and every crop has a season it loves: a loved crop grows double overnight and pays double at harvest. So the real choice is never "what do I plant now" — it is "what do I plant for *tomorrow's* season".

Water and soil carry between days: a bed watered today is still moist tomorrow morning, and rain waters every bed at once. Crops pay off on different schedules — Pea Sprout in 2 nights, Golden Corn in 6 — so the 12-day race to 600 coins is a planning puzzle, not a clicking contest.

## How to play

- **Plant** — pick a seed from the pouch (click it, or keys 1–6), then click an empty bed.
- **Water** — take the watering can (W or the tool button) and click a bed. Only watered crops grow overnight.
- **Harvest** — take the basket (H) and click a READY crop. Loved-season harvests pay double.
- **End day** — press E or the END DAY button. Night falls, the moon grows your watered crops, and dawn brings a new season and new weather.
- **Buy seeds** — click a seed card with 0 left to buy one more, if you can afford it.
- **Win** — earn 600 coins by the end of Day 12. **R** restarts.

## The crops

| Crop | Nights to grow | Coins | Loves |
| --- | --- | --- | --- |
| Pea Sprout | 2 | 8 | Spring |
| Sunberry | 3 | 14 | Summer |
| Frost Turnip | 3 | 16 | Winter |
| Moonmelon | 4 | 24 | Autumn |
| Ember Pepper | 4 | 26 | Summer |
| Golden Corn | 6 | 40 | Autumn |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshot scenes are deterministic: `?shot=cover|title|harvest|results&seed=7` stages that moment of a real game.

## Files

- `main.ts` — the hand-in program (Node 22, stdlib only): copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `game/index.html` — the page; `game/src/` — one job per file:
  - `config.js` — crops, seasons, tuning, palette, layout
  - `garden.js` — the garden's state and rules (plant, water, harvest, end day)
  - `render.js` — everything drawn on the canvas
  - `input.js` — mouse and keyboard
  - `shots.js` — the deterministic screenshot scenes
  - `random.js` — seeded random numbers
  - `sound.js` — tiny WebAudio bleeps, no sound files
  - `main.js` — boot and the one loop
- `screenshots/` — 4 real renders of the game's own code (cover, title, harvest, results).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `LICENSE` — MIT.

## License

MIT — see [LICENSE](LICENSE).

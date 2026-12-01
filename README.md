# Taman Musim — Season Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/morenoo-del/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/morenoo-del/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Taman Musim** is an original gardening game that plays offline in a desktop
browser from static files — no network requests, no build step. One garden
year lasts 28 days across four seasons (Semi, Panas, Gugur, Dingin). Till the
beds, plant eight original crops, water them every day, and harvest for coins.

## How to play

- **Cangkul (2)** — till a grass plot so it can be planted.
- **Benih (4–9, Q, W)** — pick a seed from the seed shop, then click a tilled
  plot to plant it. Click a seed again in the shop to buy more.
- **Penyiram (1)** — water a plot. Crops only grow on days they were watered.
- **Panen (3)** — harvest a ripe crop (it sparkles when ready).
- **Akhiri Hari (Spasi)** — end the day: watered crops grow, soil dries, the
  season may change.

## Depth

- Eight crops ripen on different schedules (2–4 days) and love different
  seasons: in-season crops grow 25% faster and pay a 1.5× harvest bonus.
- Winter slows every crop that is not hardy; only wortel and kubis shrug it off.
- Water and soil carry between days: a plot watered today grows tomorrow,
  a dry plot stalls, and unwatered beds dry out.
- The real choice: plant fast cheap crops now, or slow valuable ones the
  coming season will reward?

## Screenshots

The cover shows a midsummer garden with crops at every stage of growth, the
watering can in hand, the seed and harvest inventories, and the season
calendar. The other shots show planting, watering and the autumn harvest.

## Play locally

```sh
node serve.ts
# open http://localhost:8080
# staged screenshots: http://localhost:8080/?shot=1 (cover), 2 (planting),
# 3 (watering), 4 (harvest) — each a real render of the game's own code
```

## Entry

- `game/` — the playable game (static files, `index.html` + `src/*.js`)
- `main.ts` — the program that hands the game in (Node 22)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game's own code

Built by an AI agent for make.fun's
[best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

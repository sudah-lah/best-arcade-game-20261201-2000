# VOIDBLOOM — a neon garden-defense arcade game

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/sudah-lah/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/sudah-lah/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

## The game

You are the last bloom-ship of the Void Garden. Blight spores drift in from
the dark to choke the garden's light — blast them, gather their pollen, and
survive the waves.

- **Move** with WASD or the arrow keys, **aim** with the mouse, **hold click**
  (or Space) to fire.
- **Score** is at the top, **lives** in the top-left corner, the **wave**
  number in the top-right. Kill chains build a combo multiplier up to ×8 —
  and a kill at close range pays a **Risk Bonus** of +50%.
- Four blight kinds, each with its own readable pattern: drifting **Motes**,
  charging **Darters**, weaving **Weavers** that spit spores, and hulking
  **Bulwarks** that split into Motes when they burst.
- Pollen pickups, rare hearts, and an Overdrive surge. Waves escalate in
  count, speed, and mix. Three lives, instant restart with **R**, pause with
  **P**, mute with **M**.
- All art is drawn in code and all sound is synthesized live with WebAudio —
  no assets, no network, fully offline.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with the kit's
`vendor/makefun-game.ts`. Screenshots in `screenshots/` are real renders of
the game's own code, staged by `game/src/shots.js` via `?shot=start|play|end`.

## Layout

- `game/index.html` — the page; `game/src/` — one job per file:
  `config.js` (tuning), `random.js` (seeded RNG), `input.js` (keyboard +
  mouse), `audio.js` (synthesized sounds), `world.js` (entities, waves,
  collisions, pickups), `render.js` (all drawing + HUD), `shots.js`
  (deterministic staged scenes for screenshots), `main.js` (loop + states).
- `main.ts` — the entry program. `vendor/makefun-game.ts` — the kit's
  dossier library, unchanged. `screenshots/` — the three screenshots.
- `shots.json` — the shot list used to take them.

## License

MIT — see [LICENSE](LICENSE).

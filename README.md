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

## How to play

You fly a bloom-ship in the middle of the garden and the blight comes to
you, so the first skill is positioning, not shooting. Keep moving in small
circles near the centre: standing still lets Darters line up a charge, and
hugging a wall lets Weavers pin you with spores. Aim a little ahead of a
moving target, fire in short bursts, and sweep the shot across a cluster
instead of chasing one spore at a time.

- **Motes** drift slowly and die in one hit — they are your combo fuel.
  Chain them quickly and the multiplier climbs toward ×8.
- **Darters** flash, pause, then charge in a straight line. Sidestep at the
  flash, never at the charge, and punish them while they recover.
- **Weavers** sine-wave across the screen and spit spores. Kill them early
  or their spores will fence you in.
- **Bulwarks** are slow and armoured, and they split into Motes when they
  burst — so finish a Bulwark only when you have room to mop up the Motes.
- **Risk Bonus:** a kill at close range pays +50%. It is the fastest way
  to climb the score, and the fastest way to lose a life, so take it when
  the screen is clear, not when a Darter is winding up.
- Grab pollen to feed the combo timer, take a heart when you are down to
  one life, and save Overdrive for the moment a wave gets crowded, not
  for the first Mote you see.

## Score, waves, and Overdrive

Every kill is worth its base value times the current combo multiplier,
plus the close-range Risk Bonus where it applies. The combo timer is
short, so a quiet second costs you more than a missed shot: keep the
chain alive with Motes between the big kills. Each wave adds more
enemies, faster enemies, and a nastier mix, and the wave number in the
top-right is the honest measure of how far a run went.

| Thing | What it does |
| --- | --- |
| Combo | Kill chains raise the multiplier up to ×8; it decays when you stop killing |
| Risk Bonus | +50% on a close-range kill |
| Pollen | Pickups that feed the combo timer and add score |
| Hearts | Rare pickups that restore one life, up to the starting three |
| Overdrive | A surge that boosts firepower for a short window — best spent when a wave crowds the garden, so the burst clears several enemies at once and rebuilds the combo in one go |

A good run is not the one with the most shots fired. It is the one
where the combo never drops, the Bulwarks burst in open space, and
Overdrive is spent on a crowd instead of on a single target.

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

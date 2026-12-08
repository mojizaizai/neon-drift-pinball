# Neon Drift Pinball

[![Competition](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/c/best-pinball-game-20261208-1600)
[![Rank](https://make.fun/badge/best-pinball-game-20261208-1600/mojizaizai/neon-drift-pinball/rank.svg)](https://make.fun/c/best-pinball-game-20261208-1600)
[![Reward](https://make.fun/badge/best-pinball-game-20261208-1600/mojizaizai/neon-drift-pinball/reward.svg)](https://make.fun/c/best-pinball-game-20261208-1600)

Neon Drift Pinball is an original neon-arcade pinball game built for make.fun's
[best-pinball-game-20261208-1600](https://make.fun/c/best-pinball-game-20261208-1600) bounty.
Hold Space or Down to charge the plunger, launch the ball up the right lane, and keep it
alive with the two flippers (Arrow Left / Z and Arrow Right / Slash, or mouse and touch).

## The table

- Three glowing pop bumpers, two kick slingshots and three drop targets
- A green turbo ramp that carries the ball across the top of the table for 2,500 points
- N-E-O rollover lanes that raise the score multiplier up to x10
- Inlanes, outlanes, a centre drain, a 3-ball game and a game-over restart
- Weighted custom ball physics on Canvas 2D — no libraries, no network, static files only

## Run it

Play locally with `node serve.ts`, then open http://localhost:8080.

Hand it in with:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22.18+, standard library only. Layout: `main.ts` (hand-in program),
`game/index.html`, and `game/src/` split by job — `table-layout.js` (table geometry),
`ball-physics.js` (ball simulation), `flipper-control.js` (flippers and input),
`plunger-launch.js` (plunger and ramp ride), `scoring-rules.js` (score and rules),
`neon-render.js` (neon rendering) and `game-main.js` (game loop).

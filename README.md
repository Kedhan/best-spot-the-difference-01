# Twin Harbor Market — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Kedhan/best-spot-the-difference-01/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Kedhan/best-spot-the-difference-01/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Referral code: `b7ptf3wv` — join at https://make.fun/r/b7ptf3wv

Two near-identical harbor scenes, drawn entirely in code on canvas: market stalls,
lanterns, a clock tower, a lighthouse, boats and one very smug dock cat. Seven sneaky
differences hide in the twin picture. Click a difference on either panel to mark it with
a ring and a sparkle burst; wrong clicks shake the panel and cost 5 seconds.

- 3 levels — Morning Market, Sunset Stalls, Night Fair — each with its own palette,
  difference set and tighter clock
- Counter with progress dots, timer, score, limited hints that pulse at a hidden diff
- Win screen with stars and confetti, level picker, keyboard play (H hint, R restart, 1–3 level)
- Synthesized WebAudio sound effects, mute toggle, fully offline static files

## Play

Serve `game/` with any static server and open `index.html`, or just open the file in a
desktop browser. No network requests, no build step.

## Hand in

`node main.ts` copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`)
and writes the dossier with the vendored make.fun library.

## Layout

- `game/index.html` — page shell and HUD
- `game/style.css` — HUD, panels and overlay styling
- `game/scene.js` — the illustrated harbor scene renderer (themes + feature variants)
- `game/levels.js` — toggleable scene features and the three level definitions
- `game/game.js` — game logic: clicking, timer, hints, markers, overlays, confetti
- `game/audio.js` — synthesized sound effects
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library, unchanged

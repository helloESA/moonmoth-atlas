# MOONMOTH ATLAS

![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/helloESA/moonmoth-atlas/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/helloESA/moonmoth-atlas/reward.svg)

A spot-the-difference atlas for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Eight painted plates were printed twice — and the second printing went quietly
wrong. Hunt the **76 misprints** hiding across the Observatory Roof, the
Snowbound Station, the Clockwork Conservatory, the Coral Library, the Desert
Caravan Camp, the Rainy Rooftop Garden, the Volcano Bakery and the Underwater
Post Office.

- **6 misprint types** — Missing, Recolored, Moved, Mirrored, Resized, Extra.
  Collect one stamp of each on a plate for +15 seconds of mothlight.
- **Mothlight hint** — the moth circles the neighbourhood of a misprint,
  never the exact spot.
- **Fold the plate** — hold F (or the button) to fold Plate B translucently
  over Plate A and watch the misprints shiver.
- **3 difficulties**, streaks, star ratings per plate, full keyboard play
  (arrows + Enter, Tab switches plate, H hint, P pause, M mute).
- Every scene is painted from code on canvas — seeded brush strokes, rim
  light and paper grain. No images, no network, no build step.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` in a desktop browser. Screenshot staging lives at
`?shot=cover`, `?shot=menu`, `?shot=fold` and `?shot=complete`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Fonts: Fraunces, Fredoka and Nunito under the SIL Open Font License
(see `game/fonts/`). Code under MIT (see `LICENSE`).

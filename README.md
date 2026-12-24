# Things Not Spoken Of — Chapters I to X

A voiced pixel-art gothic adventure after *Pride and Prejudice and Things Not Spoken Of* (after Jane Austen).
Volume I and the beginning of Volume II, chapters 1–10: narrated cutscenes with lip-synced portraits, and mini-games between them.

| Chapter | Mini-game |
|---|---|
| I. Three Little Strokes | **Tea or Coffee**: pass the breakfast things; answer every knock with a question; never look under the table |
| II. Tolerable | **Keep Your Seat**: hold on when the carpet pulls; laugh at Sir William (and nobody else) |
| III. The North Parlour | **The Repeating Rooms**: find the room that is not like the others before the stooping thing reaches the door |
| IV. The Lower Meadows | **The Lower Meadows**: run to Netherfield in the rain: change path, leap, curtsey. The rain falls on everything that is safe. Then **The Sash** |
| V. The Patron's Place | **Original Readings**: read the print under the ink by candlelight and copy it for Mary |
| VI. At This Distance | **The Needle**: tap the grating the compass points to, before anything has hold of an ankle |
| VII. The Northern Reel | **The Northern Reel**: step left and right in time to the tune; mind the open boards, and never the looking-glass |
| VIII. The Disposal of the Key | **Sitting Up**: hold to write out the receipt; let go when something stands in the light under the door |
| IX. Thirteen Minutes | **The Person in the Corner**: tap the tea things back to the old lady in the order she tapped them |
| X. A Lamp for Miss de Bourgh | **A Lamp for Miss de Bourgh**: turn the lamp on the callers till they recollect an engagement; put it out for Mr. Collins |

## Play

Serve `game/` with any static server (`cd game && python3 -m http.server`) and open it in a browser.
Portrait layout; touch, mouse or Space/Enter. Debug: `?step=N` jumps to a story step, `?game=parlour` opens a mini-game.

For itch.io: zip the contents of `game/` (index.html at the root) and upload as an HTML game, viewport 432×768 or mobile-friendly.

## Layout

- `game/` — the shipping build (`index.html`, `js/`, `assets/`)
- `design/` — `DESIGN.md` (whole-novella plan) and `script.json` (chapters 1–10 script and voice casting)
- `tools/` — asset pipeline: PixelLab art, portraits and visemes, music and sfx; `build_assets.py` assembles `game/assets` and `game/js/data.js`
- `assets/` — manifests, portrait picks, style anchors, voice timing data

Pixel art: PixelLab. Voices: ElevenLabs. Type: IM Fell by Igino Marini (SIL OFL).

## Nacht

`game/nacht.html` is a separate, frightening telling of the first three chapters, laid over the same game without changing it. See `design/NACHT.md`.

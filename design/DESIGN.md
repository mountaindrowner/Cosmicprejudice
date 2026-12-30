# Things Not Spoken Of — game design

*A portrait-mode, voiced, pixel-art game made from the novella
"Pride and Prejudice and Things Not Spoken Of" (after Jane Austen).*

## The idea in one line

Manners are wards. Everything frightening in this story is beaten by
civility, composure and **not acknowledging it**. So the game's verbs are
social verbs: keep your seat, keep your eyes on your partner, pass the salt,
curtsey to the lake, decline to introduce a stranger. The horror never jumps
out. It waits politely at the edge of the frame.

## Tone rules (different from the earlier blueprint)

- **No jump scares, no gore.** The story never shows the thing. Neither do
  we. We show its effects: a bulge under a carpet, a chair moving an inch, a
  crack running down a pane, water standing against glass.
- **Restraint is the scare.** Long holds, quiet rooms, one wrong detail.
  The music stops instead of stinging.
- **Comedy stays.** Mr. Collins, Mrs. Bennet and Sir William are funny.
  The jokes make the dread land.
- **The narrator is the star.** The prose's dry, exact voice is read aloud
  by a narrator over the scenes, like a beautifully illustrated audiobook
  that you sometimes have to play.

## Look and sound

| Item | Choice |
|---|---|
| Canvas | 216×384 logical pixels (9:16), scaled with crisp pixels; text drawn sharp on top |
| Scenes | PixelLab Pro, one style anchor image (`assets/raw/style_anchor.png`) so every room matches: muted Regency greens, browns and candle gold |
| Characters | PixelLab bust portraits (talking, lip-synced from word timings) for dialogue; small full-body sprites in mini-games |
| Voices | ElevenLabs: one narrator plus a voice for each speaking character |
| Music | ElevenLabs music: chamber pieces, an eerie Northern Reel, an old country dance |
| SFX | ElevenLabs sound effects: knocks, glass, water, chandeliers, clocks |
| Text | A period serif for dialogue and narration, on a paper-coloured box |

### Picture rules

1. **Nothing is cut off.** No sprite shows a half-object at the edge of its image: half a spoon, the rim of the next
   plate, a sleeve that stops in mid-air. The build (`tools/build_assets.py` with `tools/edge_clean.py`) removes any
   separate piece touching a sprite's edge and reports a main object that touches it. An arm or sleeve that has to
   leave the picture is carried on past the edge of the screen (see `s_bread_arm`), never left ending in the air.
   Head-and-shoulders busts are allowed to meet the bottom edge only when they are drawn inside a frame.
2. **Everything is in proportion.** People are sized against the room's own furniture: a standing adult is about
   1.7 chair-heights at the depth where they stand, smaller further back. Props sit on the furniture they belong on
   (a platter fits on its table; nobody sits at a desk on top of a card table). When a game needs big props, use a
   close-up of the table instead of enlarging the props over a room picture.
3. **Glimpses, not lingering.** The eldritch is shown only in glimpse panels: about two seconds, on the exact word of
   the narration (`glimpse` on a script line), partly hidden by cloth, a doorway, shadow or the frame, and always followed
   by the next line's politeness as the bathos. Part One has five: the spoon, the hand, the rooms, the garden-seat, the
   Patron's place.
4. **Check by looking.** After placing anything new, take a screenshot at phone size and look for both of the above.
5. **Things are upon the thing they belong to.** A picture drawn by `drawScene` is enlarged a little and drifts, so
   whatever is laid over it (a light in a window, a figure, a place to touch) has to be drawn, and touched, through
   `CAM`: `ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z)`. A touch is aimed at the middle of the very thing the words name.
   `node tools/qa/play.js --zones --shots DIR` outlines every place that can be tapped, over the picture; `tools/qa/touches.js DIR`
   shows the glove upon every touch in the story. Read the words
   and then look at what the ring is upon ("Play the bar again" once enlarged a gentleman's breeches); the ring stays clear of
   the box and of the edge of the screen. Words sit evenly in their box at five lines as at one. Buttons that are left when others have gone close up to the middle.
6. **It could happen.** Before a scene is called finished: where is the floor, and are they standing on it? How do they
   get in, over what, and holding what? What does each thing stand upon? Is anybody walking through a bed of flowers?
   And whoever comes near is looked at near: enlarge them. Breeches have a plain front (`tools/breeches.py`).
   Stand them in a row, too: people are not all of one height. And read what is said of them while looking at them: he who "walked away" must walk.

**Before anything is sent out: `tools/qa/all.sh DIR`.** It plays every game, in both versions. A journey through the story only lets each game be won;
Tea or Coffee once stood broken for a day because nobody had played it after a small change.

## Structure: 3 volumes, 19 chapters, 13 mini-games

Each chapter: title card → voiced cutscene → (mini-game) → voiced cutscene.
Checkpoint at every chapter card.

### Volume I — The Neighbourhood

| # | Chapter | Source | Mini-game (one verb) |
|---|---|---|---|
| 1 | Three Little Strokes | I | **Tea or Coffee.** Knocking under Jane's chair. Keep your eyes on the table and keep the breakfast pleasant: pour, pass, answer. Never look down. |
| 2 | Tolerable | II | **Keep Your Seat.** A hand under the carpet tugs your chair. Hold on, and laugh at Sir William's civilities. Laughter drives it back. |
| 3 | The North Parlour | III | **The Repeating Rooms.** Room after identical room of card-tables. Spot what is different in each before the stooping thing reaches the nearest door. |
| 4 | The Lower Meadows | IV | **The Lower Meadows.** Run to Netherfield in the rain, three paths abreast: swipe aside, leap, curtsey. The rain falls on everything that is safe; still pools, dry ground, dry sheep and dry gentlemen are not. Puddles are mud, and mud is a protection. Stumble, and the place where it is not raining comes up behind. Then: raise the sash while the lawn rises. |
| 5 | The Patron's Place | V | **Original Readings.** Help Mary copy the Devotions. Find every word someone altered in ink and restore it. (Plants "*by a friend*" for Vol III.) |
| 6 | At This Distance | VI | One game, at the grating in Meryton. Wickham's brass compass, not his watch, is the instrument: the needle goes twice round, rises at one end, and stands upright. (The watch, stopped at a quarter to four, is only seen in the cutscene.) |
| 7 | The Northern Reel | VII | **The Northern Reel.** Dance on the beat. In the great glass a black interval opens. *"Do not look there. Look at me."* Keep your eyes on Darcy. |
| 8 | The Disposal of the Key | VIII | **Sitting Up.** The night before Charlotte's wedding. The handle turns. Stay perfectly still. |

### Volume II — Rosings

| # | Chapter | Source | Mini-game |
|---|---|---|---|
| 9 | Thirteen Minutes | IX | One game: Jane calls in Grosvenor Street, and sits by the person in the corner. |
| 9b | A Lamp for Miss de Bourgh | X | One game: the lamp in the back-room window. |
| 10 | Two Hundred Feet | XI | **Manners at Rosings.** Lady Catherine watches. Curtsey to the lake, pass the salt, do not read the paper. |
| 11 | Come Away from the Glass | XII | **The Glass.** The first proposal. Every sharp answer runs the crack further. When he asks, step away in time. |
| 12 | The Plan of Pemberley | XIII | **The Plan.** Read the letter. Tilt the plan of the ground floor until the lines go down into the paper. Find the wet footprint. |
| 13 | The Old Family | XIV–XV | **Pemberley.** Tour the house with Mrs. Reynolds. Find the three windows of the room on the plan. Don't open the breakfast-room door twice. |

**Chapters XI to XV are now planned in [CHAPTERS-11-15.md](CHAPTERS-11-15.md), which replaces the games in the last four rows above.**

### Volume III — The Gate

| # | Chapter | Source | Mini-game |
|---|---|---|---|
| 14 | A Yellow House | XVI | (cutscene) |
| 15 | By a Friend | XVII | **The Devotions.** Lydia laughs from the linen-press. Put the evidence together: the stopped watch, the Collector's book, the altered Devotions, the new moon. |
| 16 | The Vacant Place | XVIII–XIX | (cutscene) |
| 17 | No Promise of the Kind | XX | **No Promise.** Lady Catherine in the wilderness. Answer civilly and firmly while the long shadow of the house crosses the grass. |
| 18 | The Bridge | XXI | (cutscene, walk) |
| 19 | Miss Darcy's Ball | XXII | **The Finale.** The Reel again; the ribbon trailing out onto the lake; the long walk across the room without turning round; ask him to dance; the old country dance, in which the stranger is quite overlooked. |
| — | Epilogue | XXIII | Darcy listens at the floor. |

### What the player should discover, and when (from the revised manuscript)

Never explained by the narrator, a caption, a tip or a glossary. No game may state it early.

| Chapter | What may be noticed |
|---|---|
| IV | Bingley: Darcy is better for being at home, and the farther north they went the less they saw of him. "I was at dinner both days." |
| VI | Wickham's compass. "They seldom venture so far from their principal." His father kept an account of Darcy's sleep. The steel point is **not** shown. |
| X | Mr. Collins's congregation grows while his parish shrinks. |
| XIII | Darcy's letter: his father told him it was asleep. He believes it. He is not lying. Georgiana was told to watch his shadow. |
| XV | First physical evidence: in the water Elizabeth sees the others exactly and Darcy hardly at all; he lifts his hat and the opposite shore moves. "A great deal of him is." |
| XVIII | The Collector cannot find when Darcy's years began. Wickham makes his case; the steel point is seen in the compass lid. |
| XIX | At Longbourn Darcy is more as he was in Hertfordshire. There might be considerably more of him at Pemberley. |
| XX | "My dear Miss Bennet, who do you suppose is asleep?" The chapter ends on the line. |
| XXI | He admits it. Elizabeth chooses knowing it. |
| XXII | The compass case is empty; the point is in Lady Catherine's ring; Anne throws the ring out of the window. "You were at the instrument, and you were obliged to begin again." Never say whether he woke. |
| XXIII | Wickham's publication. His watch goes on. The last line is unchanged. |

Rules that follow for the games and pictures:

- Darcy's pride is real, and so is his belief that he guards something. He never hints, winks or knows more than he says.
- Wickham is charming, right about the danger, kind to the apprentice, and using everybody. No game makes him an obvious villain before XIII.
- The lady with the teacup (his mother's likeness) is not the sleeper. Do not connect them.
- The compass and the stopped watch are two different objects. Draw them so they cannot be confused: a brass box with a needle, a watch on a chain.
- The comet is mentioned twice, in I and VI, and never drawn or explained.
- After every strong strange moment, ordinary social business.

## Systems

- **Composure.** A shared idea across games: acknowledging the unspoken
  (looking, stopping, answering) costs composure. Lose it all and the
  chapter ends with a quiet line ("She looked.") and an instant retry.
- **Callbacks.** What the player notices is remembered (`localStorage`): the
  time on Wickham's watch, the needle of his compass, the words in the
  Devotions. They come back as answers in Vol III.
- **Voiced cutscenes.** Each line plays its recording; the portrait's mouth
  follows the word timings; subtitles stay on; music ducks under speech;
  tap to finish a line, tap again to go on; SKIP skips the scene.
- **Layered scenes.** Background art, then figures, then light, dust and
  candle flicker, then a slow camera drift so no panel is ever still.

## Production pipeline

1. `assets/manifest.json` lists every asset: prompt, size, seed.
2. `tools/pl.py` (PixelLab) and the ElevenLabs connector generate them into
   `assets/raw/`; `tools/build_assets.py` crops, palettes and packs them into
   `game/assets/`.
3. `game/` is the playable build: `index.html`, `js/`, `assets/`.
4. Headless Chromium sweeps every chapter after each change. Zero console
   errors before anything ships.

## Touches in the scenes, and the frame round the story

- **Touches** (`game/js/touches.js`): one touch on a thing in the picture, asked for when a line has been said. No score, no failing; a second touch anywhere will do, and with AUTO on it happens by itself after 14 seconds. The first comes about 25 seconds into the game, and no stretch without something to do is longer than about two minutes. Keep it so in new chapters. An effect moves or recolours the painting's own pixels; nothing is explained by it.
- **The last picture of X** (`STILL`): silence, the hen-yard, and one hen. Nothing is said about it, ever.
- **The place** is saved by name with its line (`c4b c4b_07`, `meadow`, `card3`), so steps may be added to `FLOW` without losing anybody's place.
- **Panels** (`game/js/panels.js`): the story menu, Look Back, Sound, and questions. Whatever is behind a panel is drawn but does not move.

## Rewards: the keepsake drawer, and the games between chapters

- Every game puts one small thing in a drawer (`game/js/keepsakes.js`, `KEEPS`). Won with any number of candles, it is there with its first line, which is ordinary. With all three candles it has a second line, which is not. Nothing is explained, and no line gives away anything the story has not said by then.
- The drawer is on the title page as soon as there is something in it. What is not there yet shows as a mark in the lining. When all seventeen are in, there is an eighteenth, which nobody won.
- What is in the drawer is worked out from the candles already kept (`tnso_best`), so old players find theirs there; nothing new is saved.
- The four games that are not in the story are offered between chapters (`INVITES`; `{ ask }` steps in `FLOW`): Where Is Everybody? after II, Lady Lucas Deals after III, A Little Soup after V, The Master of Ceremonies after VI (not VII: that ball is at Netherfield, and Miss Bingley would hardly be shown in at her own door). Each may be declined, is not offered again once won, and is always open in the list of games. Nothing is locked.
- Pictures: `assets/art16_manifest.json`, made ready by `tools/make_keeps.py`. Check: `node tools/qa/keeps.js`.

## After the first full play-test
- **The Sash**: her thumbs are to the middle; the lawn has a meter, and every good heave sinks it a little, so that one sees what the window is for.
- **Lady Lucas Deals**: the next card is a reflection, bent to the bowl of the spoon.
- **The Person in the Corner**: all four things stand on the table.
- **The Northern Reel**: a second ring closes on the first, and that is the moment. Earlier taps count, and the game allows for a slow telephone.
- **Sitting Up**: a step is three heavy treads, each nearer, and nothing else in the house sounds like it. Owl, dog, snoring and Maria are named, and do no harm.
- **A Lamp**: callers walk up the wall, start when the light finds them, bow, and walk down again. One who gets in is seen standing by her.
- **A Little Soup**: the skin comes off before the backbone. The second fish is a sole, and is skinned from the tail.
- **The Master of Ceremonies**: a knock, a shutter, a face, a card put through. Those let in come from the left and go in to the dancing.
- A second, spookier version is kept for later: see `NACHT.md`.

## Play notes of the 24th of December, and what was done

- **The Northern Reel**: Elizabeth and Mr. Darcy talk as they go down the dance (thirteen short lines in `TALK`, shewn where the figure's notice was): civil in the first figure, then the floor, then the lady in the glass, and at the last how many couple are left. They are captions only until recorded; `sayLine` will speak each as soon as there is a recording of the same words in `game_lines`.
- **The Needle**: the gratings are in a different place for every bout (`LAY`), and Mr. Wickham is carried along on the one he stands on. Something pale goes along under the stones from grating to grating. At the end the compass is put by in the corner, pointing at the middle, so that the middle grating and the gentleman on it can be seen.
- **Sitting Up**: the pen holds a line of ink. The inkstand in the picture is touched to dip it; at the door, the thing hears glass.
- **A Lamp for Miss de Bourgh**: nobody climbs a wall. Gentlemen come in at the gate and go up the stairs, and are seen passing the two windows under hers. Her three candles, and every candle of the lists and results, are the painted one (`tools/make_candles.py`).
- **Manners at Rosings**: nine orders, not twelve. The clock waits while an order is read, longer the first time a kind is met; and an order not understood the first time is given once more and not counted.
- **The four games offered at the ends of chapters** are listed under their chapters (II, III, V, VI), and each is offered as what else happened that evening, with its place and time.
- The thirteen lines of talk in the Northern Reel are recorded (`g_rl_t01` to `g_rl_t13`, one take each, 376 ElevenLabs credits), Elizabeth and Mr. Darcy in their own voices; eight of the quieter ones are raised in `assets/vo_lift.json`.

## The Last Carriage (Chapter VII, after the ball)

After *The Last Elevator* (Hirako, 2026): a door that opens by itself, one button that shuts it, and somebody coming who may not be what they were at the far end of the path. What we took is the loop and where the fear lies: one has to wait, to be sure, and waiting brings them nearer.

- **Why here.** In the Reel, some gentlemen "came forward to make up any deficiency in the sets". The ball is over, the Longbourn party are the last to go (Mrs. Bennet contrived it), and the gentlemen wish to be taken home as well. Elizabeth is at the carriage door. Lead-in: the scene `c7c`.
- **A stop.** The coach draws up; the door opens; somebody walks up the path (4 to 9 seconds). Your own party must be let in, and then the door shut behind them. A stranger changes on the way, between about half and three quarters of the distance, and is plain in the last quarter: a head that turns over, a smile, a body that turns round without its face, arms that go on. Nothing is hidden that cannot be seen by looking.
- **What complicates it.** False alarms (Mr. Harrington, with the floorboard still on his leg; Mr. Denny); somebody behind the person you are waiting for; nobody at all, and then Kitty, late, from the side; and somebody who is in the carriage *already*, which only the twelve faces along the ceiling will tell you (he makes no sound upon the gravel). A door left standing open brings something up the path by itself.
- **Mistakes.** One of ours shut out is left to walk. One of theirs let in sits down opposite, and the last person in has to get down and walk: "There was not room for both." A third ends the drive. Nothing is ever begun again for one mistake.
- **Order.** The first time is always the same, and teaches one thing at a stop. After it has been won the company comes in another order, a little faster, with more of those who are in already.
- **Light.** Everybody is lit by the place they are standing in (warm at Netherfield, cold in the avenue and the lane) till they come into the light of the carriage lamp; and goes out of it again, getting in past her.
- **Getting in.** The floor of the coach is 70 above the road (`DROP`), so whoever comes up to it is knee-deep behind the sill, at the step. Then one foot on the step, the other over the sill, and the coach dips and creaks at each, more for Mr. Bennet than for Lydia (`climb`, `HEAVY`). The one that crawls and the one that stoops draw themselves up to the window and look in.
- **By the road.** From the end of the first stretch somebody is standing among the trees as the carriage goes by, then two, then three. Nobody mentions them.
- **The first who is in already** has his face at the top ringed, once. After that the player looks for himself.
- **Result.** How many of the twelve were brought home: nine for two candles, twelve for three.
- **Made by** `tools/make_carriage.py` (pictures), `game/js/games/carriage.js`. `?game=carriage&leg=2&stop=3` begins at one place, for looking at it. It is not in NACHT.

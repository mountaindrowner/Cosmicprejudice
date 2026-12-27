# Chapters XVI to XXIII: script and games

**Status: script written; games and scenes being built from what we have; nothing bought yet.**
The words are in `design/script_16_23.txt` (the revised text word for word; only "said she" and the like are left out; checked against the manuscript by machine). `tools/build_script3.py` makes `design/script_16_23.json` and `game/js/data3.js` from it. The staging is in `game/js/chapters3.js`.

Volume the Third. One game to a chapter, and none in the last, which ends with something to do instead. Each game is a kind of play that is not elsewhere in the book, one finger, one rule.

| | Chapter card | Game | Its relations elsewhere |
|---|---|---|---|
| XVI | **The Yellow House**: In which Mr. Darcy puts down the bottle. | The Number of Horses | red light, green light, with a gentleman for the lamp |
| XVII | **Immediately Below**: In which Mrs. Bennet is believed. | Immediately Below | hot and cold |
| XVIII | **A Quarter of an Hour**: In which Lydia has a new gown. | Above a Quarter of an Hour | Snap |
| XIX | **The Vacant Place**: In which Mr. Bingley is only a tenant. | Mr. Bingley Shoots | *Duck Hunt* |
| XX | **No Promise of the Kind**: In which Lady Catherine takes no leave. | The Wrong Side of the Sun | a dodging game |
| XXI | **The Little Wooden Bridge**: In which the wood is quite dry. | Wholly Inattentive | an escort mission, the other way about |
| XXII | **Room for Two**: In which Miss Darcy gives a ball. | Room for Two | *Matchmaking*, come back |
| XXIII | **Sit Quite Still**: In which Mr. Darcy will see who it is. | none | |

## Order

XVI `c16a`, game `pails`, `c16b` · XVII `c17a`, game `below`, `c17b` · XVIII `c18a`, game `quarter`, `c18b` · XIX `c19a`, game `shoot`, `c19b` · XX `c20a`, game `shadow` (or `c20q` as an ordinary scene if it is skipped), `c20b` · XXI `c21a`, game `inattentive`, `c21b` · XXII `c22a`, game `room` (or `c22q`), `c22b` · XXIII `c23a`, `c23b`, the end.

## XVI. The Number of Horses

*"...put a pail over a little puddle by the pump, and went on with the number of horses."*

**You want** to get Elizabeth home to Lydia: four horses are to cross the yard to the carriage.

- The screen is in two. Above, the room where she has just told Mr. Darcy everything: he walks up and down, stops, and turns round. Below, the yard. Whenever he turns, every puddle in it boils. Nobody remarks on the connexion.
- Hold, and the horse goes where the finger is. Cross the puddles while he walks; be on dry stones when he turns.
- A horse that is scalded goes in again. The second time in the same place, the landlady puts two pails over it, so that there is a way through.
- The grey does not quite stand. The fourth yard has the large puddle, which wants the trough.
- **Three candles:** none sent in again.

## XVII. Immediately Below

*"Then I wish your uncle would send to the linen-press. She has been there since four o'clock."*

**You do:** draw a glass along the wall, and listen. The nearer she is, the louder she laughs, and the more the glass rings. Let go where it is loudest.

- Three places, each lower than the last: the wall of mamma's room, the floor of the passage, the linen-press.
- In the press the sheets are lifted out pile by pile after the sound. There are a good many more sheets than the house owns.
- Her mother's patience is the clock, and it is a long one. Nothing is found. That is the end of the game, and the next line of the book.
- **Three candles:** found quickly. The laugh is shown as well as heard, so it may be played with the sound off.

## XVIII. Above a Quarter of an Hour

Lydia's account of the front parlour. *"She had been there six days."*

**You do:** play Snap. You are Lydia, at the card table in the front parlour, and somebody has dealt for two. When the two cards turned up are the same, tap before the other hand does. The house plays for time: a pair is a minute, three pairs are a hand, five hands are a quarter of an hour. If the other hand wins three, it takes one of her things (fan, ribbon, locket, purse); when she has none left she goes down to hurry him.

- **The window:** Monday noon, Tuesday sunset, Thursday, Friday, Saturday night, Sunday. The clock allows fifteen minutes of it.
- **The other chair:** nobody; then a pair of gloves; then a suit of evening clothes with nobody in it; then a gentleman whose head is on the wrong way round. Nobody remarks on it.
- **It turns:** a queen with no face, who pairs with nobody (Thursday); the gloves pretend to have seen a pair (Friday); quicker (Saturday).
- **The end:** her father at the door. The last card is a bonnet.
- **Why it belongs:** Mr. Darcy's uncle can get no answer as to "how many years were required of him". This is what that house plays for.
- **Three candles:** one pair lost, at most.
- The table is drawn in true perspective (`flat` in `quarter.js`): everything on it lies down in it, with its own shadow, in the light of the hour. Pictures: `assets/art28_manifest.json`, `tools/make_snap.py`.

## XIX. Mr. Bingley Shoots

*"The birds, by the end of a week, were so little sensible of his being in the country..."*

**You do:** touch where Mr. Bingley is to aim. He fires. He always misses by the same distance, on the same side, and the smoke shows where. So aim to miss, by as much, on the other side.

- Five birds for Mrs. Bennet's dinner. Twelve charges.
- When he is pleased he misses by more. He is pleased whenever he hits one.
- **It turns:** by the end the birds do not trouble to get up. One sits on the gate. One is on the barrel.
- **Three candles:** five birds with eight shots.

## XX. The Wrong Side of the Sun

*"The long shadow of the house, which had got before them into the wilderness though the sun was on the wrong side of it..."*

**You do:** draw Elizabeth to one side or the other, and keep her in the sun. The shadow of the house puts down one chimney at a time. The grass darkens a moment before it comes.

- **The conversation is the clock**, as the quarrel was in *The Pane*: nothing is heard twice, and if the game is skipped it is played as an ordinary scene.
- A demand from Lady Catherine brings two at once. While she speaks of her mother the shadow stands still, and there is nothing to do but listen.
- **The end:** one thing to touch, and it is LAUGH. The shadow goes back across the grass.
- **Three candles:** never once in the shade.

## XXI. Wholly Inattentive

*"...so well employed in settling what had passed between them as to be wholly inattentive to what was passing under their feet."*

**You do:** they walk, and look at nothing. Touch whatever is in their way before they come to it: open the gate, send off the sheep, lift the bough, answer Kitty.

- It is *The Lower Meadows* the other way about. Then she ran and everything was in her way; now the country gets out of it.
- If they are obliged to notice something three times, they come home by the road.
- **The end:** the water. There is nothing to touch. It does not need you.
- **Three candles:** they noticed nothing whatever.

## XXII. Room for Two

*"She gave him her hand. There was room for two."*

**You do:** touch a gentleman, then a lady. They stand up together, and there is more room. Everybody else is curtseying to the window.

- First Mr. Bingley, who has been asking for some time. Then Mr. Bennet. Then whom you please.
- The story goes on as they stand up, as in *The Pane*; if the game is skipped it is a scene.
- The hand goes round the room, looking for somebody to present it. It passes over those who are dancing. Anybody standing alone goes down again. Do not touch the hand.
- **The end:** eight couples, and a country dance which nobody knows. The stranger is overlooked.
- **Three candles:** nobody went down twice.

## XXIII. Sit Quite Still

No game. Three small things to touch on the way (ring for Mrs. Collins; take down the lamp; the key), and at the last, with Mr. Darcy's ear to the floor, the thing to do is nothing: the game waits until it has not been touched for a little while.

## Touches in the scenes

| Line | To touch |
|---|---|
| c16a_09 | Put down the bottle |
| c16b_02 | Give him your hand |
| c17b_01 | Shut the press |
| c17b_09 | Touch the ink. It is wet |
| c17b_18 | Bring Mary's chair round |
| c17b_21 | Look up |
| c18b_06 | Listen to his watch |
| c19b_06 | Watch the chair |
| c19b_11 | Shut the door on them |
| c21b_15 | Put your hand on the rail |
| c22a_18 | Look at the bow |
| c22a_44 | Turn your back upon the window |
| c22a_49 | Give him your hand |
| c23a_11 | Take down the lamp, and ring |
| c23b_13 | Sit quite still |

## For the keepsake drawer

All from pictures paid for long ago and never used. The drawer now holds thirty things, five to a row.
XVI a green bottle, put down · XVII a wine-glass, for listening at the floor · XVIII Lydia's fan · XIX a feather · XX no compliments (a card, blank on both sides) · XXI a gate-latch · XXII a wet glove

## What it will cost

**Voices (ElevenLabs).** 273 story lines and 41 short game lines, one recording to a line: 34,789 characters, **about 17,600 credits** at today's price (speech is still at half price; ElevenLabs' own estimate for the first line is 106 credits for 211 characters). Two new people, with voices ElevenLabs already has: Miss Harrington, and the landlady at Lambton.

**Pictures and sounds (PixelLab).** The first count was 33. Building everything first with what the project owns has brought it down to **16**:

| For | What is still to buy | Generations |
|---|---|---|
| XVI | a wooden pail; a horse-trough | 2 |
| XVIII | a straw bonnet | 1 |
| XIX | a partridge: wings up, wings down, sitting | 3 |
| XXII | the long window with the water against it and the lady with the cup beyond; the little boy in the brown coat, in a glass | 2 |
| XXIII | Miss Harrington's face, and her three mouths; the last picture (Mr. Darcy with his ear to the floor) | 5 |
| Sounds | a gun; the yard boiling; the water at the glass | 3 |
| | **Planned** | **16** |
| | Allowed for second tries, and not to be passed without asking | **25** |

Made for nothing, from what there was:

| Wanted | Made from |
|---|---|
| the inn room at Lambton | the little back room at Hunsford, turned about |
| the inn yard, its puddles, horses and pails | the Meryton street of the other version, the riders of Chapter X, meadow water, a barrel |
| Mrs. Bennet's room | the chaise picture, turned about and warmed |
| the linen-press, and the linen | kitchen boards stained oak; the folded silk of Chapter X |
| the lawn at dusk | Longbourn by day, darkened |
| the front parlour | Lucas Lodge, turned about and dulled |
| the stubble field | the hen-yard of Chapter X without the hens |
| the lane | the grove, in autumn |
| the little wooden bridge | the last moment of the game before it, kept as a picture |
| the ball-room at Pemberley, and the company in it | the ball-room of the game, with the same fourteen people standing in it |
| the long window, before the lady comes | the window of Chapter XII, the night outside it turned to water |
| the little breakfast-room, late | the Longbourn one, turned about, by candle |
| the library at Pemberley, the Harringtons' parlour, the shrubbery | pictures bought earlier and never used |
| the landlady | the housekeeper's face, in a green shawl and brown hair |
| Mr. Darcy after London | his own face, grey at the temples from Chapter XIX on |
| ~~the letter read out of doors~~ | replaced: see "Letters and rooms" below |

Nothing is bought without the number being said first and a yes.

## Order of work

1. The script. *Done.*
2. All seven games, built and played with what we have. *Done; nothing spent.*
3. The scenes, the touches, the keepsakes, the end of the book. *Done; nothing spent.* The game runs from Chapter I to "The End", the new chapters silent and with a few stand-in pictures.
4. After the yes: the voices, the bought pictures and sounds; then the same sweeps as before.


## After the sweep (24 December)

Tested with nothing spent: every line of the 18 scenes looked at; all 273 lines compared with the book; 69 saved places
left and come back to; old saves; the two scenes heard inside their games (win, skip, lose and go on, lose and win);
all 29 games begun, paused, resumed and started over; each new game played by a good player, a careless one, an idle one,
a wild tapper and by touch on a phone.

One thing made here that might be bought instead: Mr. Bingley's gun is a small picture of our own making
(`sh_gun.png`, from `tools/make_g3_shoot.py`). A drawn fowling-piece would be one more PixelLab picture (17 planned in all).

Still stand-ins until the buying is agreed: the pail and trough (XVI), the bonnet (XVIII), the birds (XIX), the lady and
the boy in the glass (XXII), Miss Harrington's face and the last picture (XXIII).

## After the yes: what was recorded and bought

**Voices.** All 314 lines, one take each (34 minutes): 17,325 ElevenLabs credits, against an estimate of 17,600. Each was listened to by machine against its text; 57 that came out much quieter than the rest are raised (`assets/vo_lift.json`).

**Pictures and sounds.** Seventeen requests, all kept from the first try (`assets/art22_manifest.json`, `assets/art23_manifest.json`; put in their places by `tools/make_bought3.py`): the pail, the trough, the bonnet, the partridge three times, the lady at the long window, the boy in the glass, Miss Harrington and her mouths, Mr. Darcy with his ear to the floor, Mr. Darcy on the stairs, a lit cloud with something hanging out of it for the title, and three sounds. **The account's counter went down by 152, not 17**: PixelLab counts a sheet of small pictures, and a large picture, as several. The table above counted requests. Any later list must be given in the counter's own units, measured first on one request.

The yellow house was not bought: there was one already (`i_yellow`).

**Lydia.** No word of the story is changed. The yellow house is seen when Elizabeth describes it and when Mrs. Gardiner speaks of its two doors; a gentleman's voice is under Mrs. Bennet's line about him; the laugh is heard again in the library and under the stars, fainter and slower each time; the front parlour is seen for two seconds under "above a quarter of an hour"; Mr. Darcy is seen on the stairs; and Lydia comes home with one lock of her hair gone white (`LYDIA2`), of which nobody takes any notice.

**The title.** From Chapter X somebody stands now and then at a window; from XIV there is lightning a long way behind the house, and for as long as it lasts something is hanging out of the cloud; from XVI somebody is under the great tree where the couple were; from XX the lightning shews somebody at every window. It calls itself A Romance till Chapter X, A History till XVII, A Warning till the end, and then A Romance, notwithstanding.

**Found on the way.** Two games had lost half a line each to a comment written in the middle of it (the big puddle of Chapter XVI made no sound; the sea of Chapter XIV kept a player waiting who had come home). Both mended.

## Letters and rooms (repainted after a count)

Which picture is up was counted for every line of the story. Where one had to serve for several, new ones were painted (`assets/art29_manifest.json`, put in by `tools/make_art29.py`).

| Picture | Where | Instead of |
|---|---|---|
| `lt_darcy`, `lt_plan`, `lt_back` | XIII | the one held letter, which was also Jane's and Mrs. Gardiner's |
| `lt_lydia` | XIV | Mr. Collins's letter at breakfast |
| `lt_jane` | XVI | the held letter |
| `lt_terms`, `lt_gard` | XVIII | the breakfast letter; the held letter |
| `lambton_inn` | XVI | Hunsford, the other way about |
| `lucas_lodge` | III, VIII | the Longbourn breakfast-room, rearranged. The hidden version keeps the old one, which its own pictures are made to match |
| `lb_evening` | XIV, XIX | the drawing-room by day |
| `lb_spring` | XXIII | the same |
| `lib_night` | XVII, XXI | the library by day |
| `pem_after` | XXII, after the dance | the ball-room. The picture begins low, on what was left on the floor, and rises to the window |

The drawing-room by day stays for I, IV, V, VIII and IX, the library by day for VIII and XIV, and Hunsford for Hunsford.

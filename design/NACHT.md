# Nacht: the plan

The same chapters, told by something less well-disposed. **Chapters I to XXIII are built: the whole of it.** No PixelLab or ElevenLabs spending without a number agreed beforehand; XI to XXIII were made without any. It must not give away anything that happens after Chapter XX.

## The idea in one paragraph

Something has noticed the player. It is never named, shown whole, or explained. It has excellent manners, and it is learning how the game is played so that it may take part. First it listens. Then it copies a sound, a voice, a button. By Chapter X it knows the player's name, their habits and what time it is. That gives every trick a reason, and lets the menace grow without a word of explanation.

## Kept apart from the present game

- Its own title page, saved place and keepsake drawer. **Since the 27th of December it travels inside the game, as a secret, at the user's wish**: see "The way in". No menu or page names it.
- The same games, scenes and pictures underneath, with the haunting laid over them. A mend to one mends both.
- The haunting is a separate piece that is simply absent from the present game, and a test will prove the present game is unchanged.

## The way in

- `game/js/door.js`, on the title page of the present game. If nothing is touched for seventeen seconds (and every forty-two after that) the upper window on the far right goes dark, somebody pale is at it, and there are three little strokes, not loud. It is the knock of Chapter I.
- Three touches upon that window are three knocks. The title fades, all the daylight of the story goes in two seconds and a half, and the knocks are given back; at each of the three somebody is nearer (`n_title`, `n_title1`, `n_title2`). Then the door of the Master of Ceremonies, the shutter, and "Yes?" One may ask to come in, or say good night, and then it is spring again. Whoever has been in before is met sooner, with "You again."
- It goes to `nacht.html#in`. Come in that way, the warning is given every time, and there is LET ME OUT on the warning and on the title. When Nacht has been seen to its end, somebody stays at that window.
- The copy for the public (`tools/make_zip.py --public`) has it too, without its list of games and without the list of every moment; holding the word "Nacht" shows only what it was told.
- Its pictures and sounds travel in two files (`tools/pack_nacht.py`), because the page's host takes no more than 512 files; `tools/build_nacht.py` makes them again.
- Test: `tools/qa/door.js [pictures] [port]`.

## What we take from other games

| Game | What it did | What we do with it |
|---|---|---|
| *Metal Gear Solid* (Psycho Mantis) | Remarked on the player's own saved games and habits. Beaten by moving the controller to the other socket | It remarks on what you really did. Once, the way to beat it is outside the rules of the game |
| *Eternal Darkness* | Pretended to turn down the volume and delete the save, then took it back | One false disaster, over in seconds |
| *Alien: Isolation* | Measured how hard it was pressing the player, and backed off at the peak | Our pacing: see "Keeping it unpredictable" |
| *Doki Doki Literature Club*, *Pony Island* | Made the menus part of the horror | Pause, Sound, Look Back and the drawer are all fair game |
| *Year Walk*, *Distraint* | Horror on a phone from sound and atmosphere, with few sudden shocks | Headphones, silence, and very few loud moments |
| *FAITH* | Left things out, and let the player fill them in | We never show it whole |

## Four stages

| Chapters | Stage | What the player feels |
|---|---|---|
| I to III | **It listens** | "Did I imagine that?" |
| IV and V | **It copies** | "That was not me." |
| VI to VIII | **It takes part** | "It is playing against me." |
| IX and X | **It knows you** | "How does it know that?" |

## Keeping it unpredictable

**Two kinds of moment.** About three in each chapter are fixed, because they belong to the story. The rest are drawn from a larger pool, so two people playing side by side do not get the same evening.

**A pack of cards, dealt once.** (Changed on 30 December, twice. First, after "I barely saw any horror": it had been spaced for somebody who sits still and listens, and anybody who tapped through it met with almost nothing. Then, after "We're reusing a lot of the same gag, or the same trick, only really use it once so it really has more powerful of an effect": what had been put in to mend the first was the same few things over and over.)

Rule 45. **Every trick is used once.** Not once in a while: once, till the story is begun again.
- Every loose thing is upon a card. The table is `HA.DECK`, at the end of `js/nacht/dread.js`: its pile, and the first and last chapter it may come in. A card that has been played is written in `KNOWN.used` and does not go back. "Begin again" shuffles, and so does ALL AGAIN in the hidden list.
- The piles: *shock* (five full frights, and no more), *phone* (eleven tricks upon the player's own telephone), *story* and *game* (the quiet ones), and *event* (coming back to the game; the name).
- A chapter is dealt at most one shock, one telephone and two quiet things, each due at a different place in it every time. A shock or a telephone not come to by the end of a chapter may still be dealt in the next, while its chapters last.
- Two things that are the same trick in different clothes are one trick. The better was kept. Four visiting cards are now one; the lights go out and there is something nearer, once; hands strike the glass, once; he is told of and then is there, once; the name is written once (XII, in the broken glass) and said once (from VII).
- **A face is shown once.** Not once at each size: once. The man with the wet hair had been put in eight places, large and small. He is now at the door at Pemberley (XV), with his fingers round the edge of it, and nowhere else. The scream is Mrs. Bennet's (IV to V). The one that smiles is at the end of the Repeating Rooms (III). The maid is in the water (XV). So is a telephone notice shown once, and a call, and a conversation.
- Nothing calls back to an earlier fright. No "it is here again".
- Fixed moments keep the same rule against each other and against the pack. Before anything is added, look down the table and at the gallery for one like it.
- Loose things are kept eleven seconds apart, and anything fixed has its own quiet round it.
- **Nothing is lost to a quick finger.** What was to come later in a line comes at once if the player would go on (`HA.hasten`), and it is counted in story, not in seconds.
- `tools/qa/nacht_evenings.js` plays four hundred evenings on paper and fails if anything comes twice in one, or never comes at all. `tools/qa/nacht_brisk.js` plays it in a hurry, for real.
- What a trick does is looked at, large, before it is called done. `tools/build_gallery.py` makes a page of every moment, with films from `tools/gallery/film.js`.

**The great frights (js/nacht/dread.js).** Something is seen a long way off in the dark, then not at all, then very near (I). Whoever is speaking leaves off, has no face, and then has one (IV to V). Something behind the player beats upon the door (II to V). Hands strike the glass, nearer to where the finger was; it is quiet; and then there are fifty (VII to VIII). He stands at the far end of the room, and runs (X to XIII). He has a place on the floor of twenty-seven rooms, far, half way and near, and is the right height in each.

**No proof.** Go back to check a strange line in Look Back, and it reads quite normally. Later, Look Back holds a line that was never said.

## The seven ways in

1. **Touch.** A button does not answer. A card you swiped comes back. The coaching hand points at the wrong thing.
2. **The edge of the screen.** A figure for a quarter of a second, always in a corner you are not using.
3. **Sound.** A step half a beat after yours. A knock in one ear only. The rain stops, except on the left.
4. **Voices.** Recordings we already have, in the wrong place. Mr. Wickham's "There you are" when you come back to the game after putting the phone down.
5. **Faces.** A portrait whose eyes have moved. Somebody still smiling after the scene has changed.
6. **Words.** One word altered in a line, and put right before you are sure.
7. **What it knows.** Your name, the hour, how often you lost, whom you turned away, how long you were gone.

## Chapter by chapter

| | In the story | In the games |
|---|---|---|
| **Opening** | The same title page, later at night. "By what name shall you be announced?" If you decline: "Very well. We shall find it out." | |
| **I** | Almost clean. One low knock beneath the narrator. At breakfast there is a chair too many. | **Tea or Coffee?** One request comes while nobody's mouth is moving. **Yes, Mama:** near the end you swipe NO; the card comes back, and answers YES. |
| **II** | The hand under the carpet rises at the very place you last touched the screen. | **Matchmaking:** a gentleman you sent away is standing at the edge of the screen. **The accident retold:** one choice of word is the true one, and it is what gets read back. **Where Is Everybody?** You are asked to find yourself. The whole crowd turns to look. |
| **III** | Something coming up the rooms, one door nearer each time you tap. | **The repeating rooms:** in the second room there is one more at table than there was, without a face, and nobody has dealt to him. **Lady Lucas:** she plays to beat the card you were *about* to play. The way to win is to put your thumb over the spoon, so that she cannot see you. |
| **IV** | The false disaster: the title page, your place gone, only BEGIN. Press it, and you hear "Pray make haste." You are still at the window. | **Lower Meadows:** a second set of footsteps. Pause, and they go on for two more. **The Sash:** finger-marks appear on the outside of the glass, where *your* fingers have been. |
| **V** | A place is laid for the Patron. A speech box opens for him, and stays open, empty. | **Original Readings:** in one flash, a line that is not in the book. **The soup and the fish:** the sole breathes when its skin comes off. Her ladyship counts the bones. One of them is wearing a ring. |
| **VI** | The eye over the church follows your finger, for the rest of the chapter. "He asked her the time", and the clock shows the real time where you are. | **The compass:** it turns from the street and points out of the screen, at you. **The Master of Ceremonies:** a knock, an empty slot, and a card with your name. It is on the list. The ink is wet. |
| **VII** | "Which of the Bingleys is she speaking to?" By now, neither. | **The Northern Reel:** in the great glass Elizabeth stops dancing and turns round, while yours goes on. You are told to hold on; and, when it ought to be over, you are not told to let go. |
| **VIII** | Mr. Collins is refused three times. Each time, the button says something nearer to YES. | **Sitting Up:** the voice at the door tries Mama, then Maria, then you by name. The feet go from under the door. They come back at the bottom edge of your screen. |
| **IX** | Jane's letter mentions, kindly, how often you have been lost in the meadows. The number is right. | **The Person in the Corner:** her last remark is not Jane's name. It is yours. She had been at the trouble of learning it. |
| **X** | The lamp in the window. After the last line, the drawer opens by itself. There is a visiting card in it. | **A Lamp for Miss de Bourgh:** one caller does not mind the light. He is not looking at her window. |
| **Afterwards** | Open it another day, and the title page has one more window lit. It knows how long you were gone. | |

These are the fixed moments. The pool of loose ones comes on top.

## More menace, a little gore

- Seen for a moment, dealt with politely, never dwelt on: a tooth in the sugar, a finger-nail in the window-frame, Mr. Harrington's shoe with something still in it.
- No torture, nothing done to children, and no blood for its own sake. The horror stays in good society.
- The story and its secrets stay as written. Nothing before Chapter XXI may give away who is under the floor.

## From Chapter IV: absurd, bodily, uncomfortable

Asked for by the user, after the manner of Junji Ito, and on top of everything above. We take the *method*, never his characters, stories or drawings.

**The method**
- **One absurd idea, followed to its end.** Not a monster: a rule. It is silly for a moment, and then it goes on.
- **It gets into the body.** Skin, hair, teeth, fingers, holes, joints that bend once too often.
- **A pattern that spreads.** First in one place, then in the wallpaper, then in somebody's face.
- **People want it.** They queue, they admire it, they are a little proud. Nobody is dragged.
- **The page turn.** A quiet picture, a touch, and then the whole screen, still, in very fine line, and held a little too long. A detail to be found in it, not a jump.
- **Nobody is frightened but you.** The manners of the novel do the rest.

**How it differs from I to III.** There the fright is a doubt: did I see that? Here you are quite sure of what you saw, and cannot stop looking.

**One idea to a chapter** (proposed; to be agreed before any is made)

| | The absurd thing |
|---|---|
| **IV** | The mud has not finished with her. Six inches deep when she arrives; a little higher at every line; and it has begun to have finger-nails. Everybody in the room is civil about it |
| **V** | Mr. Collins's neck. He bows, and goes on bowing: along the table, round the candlesticks, and back to look at you |
| **VI** | Everybody in Meryton has begun to lean the same way as the needle. By the card-party they have grown so |
| **VII** | The dancers' hands will not come apart. By the last figure there are no hands, only the one long arm that goes round the room |
| **VIII** | Charlotte's grey ribbon. There is always a little more of it. It is coming out of her wrist, and she is winding it very neatly upon a card. (In X she gives Miss de Bourgh "a yard of mine") |
| **IX** | Jane's acquaintance has a great many joints, and folds, very neatly, to take up less room: once for every minute of the thirteen |
| **X** | The faces in the lit windows of the lane are all the one face, a little larger in each. In the last there is room only for the eye |

Two earlier ideas were put aside: foot-prints that fit (IV), and a key-hole in the shape of a person (VIII). Both came too near to a story of Junji Ito's.

**Limits.** The fair-play rules stand: nothing done to children (in VI the apprentice stands quite straight), no torture, and the story's own secrets kept. In the gentler setting these come up slowly instead of all at once.

## Fair play

1. **It never makes you lose.** If a button will not answer, the clock stops too.
2. **It never looks like a broken game for long.** Something must happen within about three seconds.
3. **Leaving always works.** Pause and the way out are never truly taken away.
4. **It may pretend about the telephone, but not for long, and never to any harm.** A false message, a false call, a false low battery (see "The telephone"). Nobody's app, name or mark is copied; the sender is always "Unknown"; no real number, link, code or payment is ever shown; nothing is asked for; it is all taken back within seconds, and the house takes the blame. It never asks for the camera, microphone, contacts or location.
5. **What it knows stays on the phone.**
6. **No strobing.** Never more than three flashes in a second, which is the accepted safety limit. There is a plain warning before the title page.
7. **A gentler setting** without sudden pictures or loud noises.

One limit: Android phones can shudder at the right moment. iPhones do not let a web game do that, so nothing will depend on it.

## Building it

1. **The frame.** Separate link, title, name, warning, saved place; the haunting itself; and a hidden panel for setting off any moment, so that each can be judged by itself.
2. **Chapters I to III, complete.** You play these before anything else is made. If they do not frighten, we change the method and not only the tricks.
3. **Chapters IV to VII.**
4. **Chapters VIII to X, and afterwards.**
5. **Tuning.** Many simulated evenings, to check that no two run alike, nothing causes a loss, nothing gets stuck, and the present game has not changed.

**What it will use.** Most voices are ones we have. New ones would be perhaps 25 to 40 short lines, chiefly whispers and near-copies of people we know. A name typed by the player can be written, but not spoken (a few can: see "Names it can say"). About 25 new pictures, some 500 PixelLab generations out of the 4,736 left, and about 20 sounds.

## To settle

- **The name.** First spelt *Noct*, now *Nacht*, which is German for "night". This plan uses *Nacht*.
- **The gore.** Is the level above right?
- **New voice lines.** None will be recorded until they are asked for.

## Where this comes from

Search summaries, and general knowledge of these games. The longer articles could not be opened from here.
[Psycho Mantis](https://en.wikipedia.org/wiki/Psycho_Mantis) · [Eternal Darkness](https://www.dreadcentral.com/editorials/481054/nroke-reality-the-unsettling-results-of-eternal-darkness-sanity-effects/) · [Alien: Isolation](https://www.gamedeveloper.com/design/the-perfect-organism-the-ai-of-alien-isolation) · [FAITH](https://gamasutra.com/design/eight-tools-for-creating-chilling-horror-from-the-maker-of-i-faith-i-) · [Doki Doki Literature Club](https://www.pcgamer.com/au/doki-doki-literature-club-hides-a-gruesome-horror-game-under-its-cute-surface/) · [Horror on phones](https://www.gamesradar.com/best-mobile-horror-games) · [Flash safety](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)


## As built (Chapters I to III)

- `game/nacht.html` is made from `game/index.html` by `tools/build_nacht.py`, with five scripts laid over the same game: `before.js` (its own saves, what it has noticed), `haunt.js` (the machinery, and the one who decides when), `fixed.js` (ten moments with their own place in the story), `moments.js` (thirty-eight loose ones), `front.js` (warning, name, title, end, the hidden list). No file of the game itself is changed.
- The hidden list: on the title, hold the word "Nacht" for two seconds.
- The likelihood of the quiet, the plain and the shocking changes with each chapter (60/34/6, 45/43/12, 32/50/18). An evening has as a rule 6 to 11 loose moments, 13 seconds to ten minutes apart, and a second telling uses what the first did not.
- Tests: `tools/qa/nacht_own.js`, `nacht_story.js`, `nacht_loose.js`, `nacht_evenings.js`; and any other test may be run upon it with `NODE_OPTIONS="--require ./tools/qa/on_nacht.js"`.

## As built (Chapters IV to VII)

**Bought afterwards, on the user's word.** Two things: the still of the long neck, repainted from our own made picture (one PixelLab edit, 15 generations; `assets/art24_manifest.json`), and one whispered word for the Patron's empty place, "Presently.", in the Narrator's voice (one take, 11 ElevenLabs credits; `nb_presently`).

**Dark from the start.** Nacht never shows daylight. Its title is the night picture from the first visit (the other game's spring title, which darkens a little with each chapter, is not used). Every story room is drawn through a cold, dim grade with the corners closing in, and the four games that were bright in the other game (Matchmaking, On Elizabeth's Account, Where Is Everybody, the soup) are graded the same way. The frights still build slowly; only the light is dark from the first page.


Nothing was bought for these four chapters: every picture is made by `tools/build_nacht.py` from pictures the game had already, and every sound and voice is one we had. One more script, `later.js`, is laid over the game after `moments.js`.

- **IV. The mud has not done with her.** In the drawing-room at Netherfield it rises a little at every line: over the carpet in pools, then behind the sofa and up the legs of the tea-table, to a foot and a half; and from the fourth line hands come up out of it, of the size that hands are in that room, which at the last all stop moving; "six inches" is for a moment "nine". Nobody mentions the carpet. At "Pray make haste" there is only the title page, a BEGIN, and "No story is in progress" (it comes back when BEGIN is pressed, or by itself in fourteen seconds). In the Lower Meadows there is a second pair of feet for a third of the way, and two more steps after you pause. At the Sash, hand-marks come on the other side of the glass where your fingers have been, and somebody is at the upper pane for half a second (not in the gentler setting).
- **V. Mr. Collins's neck.** From "the Patron's place" his head is carried on a neck that is a little longer at each line and looks from one end of the table to the other; at "a very long answer" there is one still, held in silence, of where it has got to. A speech-box is opened for the Patron, and nothing is said in it. In Original Readings his neck is longer in every room, and the third page reads for two seconds "... is reading this by a light that is not her own." In the soup game the fish, skinned, draws one breath.
- **VI. Everybody leans.** The street and everybody in it lean a little more at every line, to the card-party. The eye over the church stays, small, and its pupil follows your finger. After "He asked her the time" you are told the time where you are sitting. In the Needle the game stops for four seconds and the compass points out of the glass at you. At the Master of Ceremonies the sixth knock is nobody, with your own name on the card and on the list; whichever you do is right.
- **VII. The hands.** "That is his sister" reads for two seconds "That is his other." In the Northern Reel she turns round in the glass while the rest dance on; when the HOLD is over you are told you may let go, and that it has not; the two hands stay joined to the end; and in the last figure one arm goes round the room.
- **Lady Lucas Deals** is harder and nearer: in the second room and the last the cards can be won only by looking in the spoon first; she is larger and greyer in every room, her eyes are lit, a second voice speaks under hers, and if she is kept waiting she raps the table. She never plays a card for you.
- Eight more loose moments (it taps too, your touch leaves a hand, a second glove, it has kept its own score, the room the wrong way round, the floor not level, "Allow me", your name where hers should be). From the fourth chapter the light sometimes falls and nothing comes; from the sixth a thing may come and the light never have moved.
- What would be better bought than made: the still of the neck (it is put together from his portrait and a drawn line), and a whispered line or two for the Patron.

## As built (Chapters VIII to X)

These three chapters were made from pictures, sounds and recordings already owned; two things were bought afterwards (see the end of this section). All of it is in `game/js/nacht/last.js`.

- **VIII. He is refused three times.** Where the story waits for "Decline Mr. Collins once more", the words under your finger become "Decline him, if you can" and then "Do not decline Mr. Collins". He smiles a little more each time, and the third is "put down as a yes". Nothing is lost by it and the story goes on.
- **VIII. The ribbon.** "Untie the ribbon" takes three touches; each brings more of it out of her cuff ("There is more of it", "There is always a little more"). Afterwards: "She wound what there was upon a card. She was quite in the habit of it."
- **VIII. Sitting Up.** The voice at the door tries Mama, then (the fourth time) Maria; the last time it says "There is no hurry," and then your name is written where "my dear" was and the recording stops short of it. When the last of them has gone, a strip of light and two feet come up at the bottom edge of the screen.
- **IX. The acquaintance who folds.** At "Look at the clock" Miss Bingley is there, and folds, from below and then from above, once for each of the thirteen minutes, with the count shown. "She took up very little room. Mrs. Gardiner remarked upon it afterwards."
- **IX. The postscript.** Before Elizabeth lays the letter down there is a postscript in Jane's hand that says how many times you were lost in the Lower Meadows (or how many times you fell, or that you did not fall once, and that somebody watched the whole way). The number is the true one.
- **IX. The Person in the Corner.** It is night there. Her sixth remark is your name and not Jane's, the recording gives way to a breath, and the result says she had been at the trouble of learning it (or, if you gave none, that she can manage without).
- **X. The lane.** As the night goes on a face comes to three of the lit windows, the same face, larger each time; in the lowest there is room only for the eye, and it minds your lamp. After half a minute a tall man stands in the lane who does not go when the light is on him ("He does not mind the light." "He is not looking at her window."); he moves only while he is not lit, and never climbs, so nothing can be lost by him.
- **X. The yard of ribbon.** "It was a yard exactly. She had not needed the scissors."
- **X. The drawer.** After the last line the keepsake drawer has opened by itself. There is a visiting card in it with your name; turned over, it says "Presently." in the Patron's whisper. Then the end of the Tenth Chapter.
- **Afterwards.** Each later day the page is opened, once the end has been seen, one more window of the house on the title page is lit (ten at most).
- Six more loose moments: a little more of the ribbon comes down from the top of the screen; somebody stands below the screen; whoever is listening folds a little; it has kept count of your losses; those you turned away are still on the step; it knows the hour. From Chapter VIII the director would sooner use these than the older ones.
- MENU and SKIP answer at once in the middle of any of these.
- **Bought afterwards, on the user's word.** Two things: "Charlotte? It is only Maria.", in the same voice as the one that is only Mama (one take, 28 ElevenLabs credits; `nb_maria`), and Miss Bingley at four stages of folding, put together from her own portrait by `tools/fold_src.py` and repainted (one PixelLab request, `assets/art25_manifest.json`). Between the four she settles a little at every minute, and at the thirteenth there is only the strip with her eyes in it.

## As built (Chapters XI to XV)

`game/js/nacht/farther.js`. Nothing was bought: the seven new pictures (`n_rosings`, `n_gallery`, `n_yellow`, `n_plan`, `n_sash`, `n_garden`, `n_relief`) are made out of the game's own by `tools/build_nacht.py`, and every sound is one we had. The one idea underneath the five: **it has been a long way off, and what it is coming to is the glass between it and the player.** So the table is long, the plan is deep, the sea comes up inside the screen, and at the end the company is at the window and then is not.

| | In the story | In the game |
|---|---|---|
| **XI** | *The salt.* The player passes it down the table; each hand that takes it is a little less of one, then there are no hands; an arm sends it back, with the slip of paper, and the slip has their name. The footmen lose their faces while Lady Catherine is talking. | *Manners.* While nothing is to be touched, an arm comes down the table to see whether you will. The slip of paper is always dealt, and says "You are there already" of the player's bed. |
| **XII** | *The crack.* From the proposal on, every touch leaves a star in the player's own glass. Then the crack in the window goes on, and can be read. "Will you come away from the glass?" is Mr. Darcy's own line; he was not speaking to Elizabeth. | *The Pane.* From the third speech there are three of them in the glass. |
| **XIII** | *The stair.* Where the room should have been the plan goes down; at the bottom is somebody reading a plan; and so on; the last has other hands; and somebody is at the top, looking down. *Feel for the stairs:* the steps are pressed from the other side, coming up. | *The Third Sheet.* One of the rooms is the player's, and occupied. |
| **XIV** | *Kitty had not been there. You were.* The sea comes up inside the screen: hold it, and do not breathe. The gentleman is at every window of the yellow house. | *The Sea Stood Up.* A second stone beside Lydia's. When the sea begins to come down, everybody looks at the player before they run. |
| **XV** | *Very little trouble.* The door is a little way open, three times, and is to be shut. Mr. Darcy goes out of his picture; they meet him by the river; it is not he who is in the water. | *Fishing.* Somebody else is fishing too, and the bait is a button that says GO ON. |

**The end** is now the lawn (`Lawn`): the company comes out, comes nearer, is at every pane, and is not there. The drawer that opens by itself, which was the end of Chapter X, keeps its place between X and XI. Its card says one thing and the last card says the next.

**Loose ones** from here on: the salt goes by; "That was not said to Miss Bennet"; a star in your own glass; the face behind yours; water down the inside; a fly on the inside.

Left alone, on purpose: Georgiana, the little boy of eight, and the small wet foot.

## As built (Chapters XVI to XX)

`game/js/nacht/indoors.js`. Nothing was bought. The new pictures are made out of the game's own: `n_linen`, `n_ledger` and `n_supper` by `tools/build_nacht.py`, the feathers `n_plume_*` by `tools/nacht_flesh.py`. The one idea underneath the five: **it was let in at the end of Chapter XV, and is very well-behaved, and wants what any visitor wants: to be waited for, to be fed, and to be asked to sit down.** It is what is under, behind and upon things in the house now, not outside them.

| | In the story | In the game |
|---|---|---|
| **XVI** | Mr. Darcy is answered, and asks it again. *The pail.* The landlady puts a pail over a little puddle, and this is how it was in the puddle: her face looking down, then the pail. The horses are counted, overhead. Knock, and "Never mind that. It does it in wet weather." It is lifted once more, to see whether you have done, and she has no face. | *The Number of Horses.* Why they will not cross it while it boils: there are hands upon the edge. From the third horse somebody is walking about up stairs with Mr. Darcy. |
| **XVII** | The laugh is under the glass. There is nothing in the press but linen, and somebody behind it. *The wet ink.* The player's name, and what o'clock it is, are written under Mr. Wickham's; rubbed out, they are put down again; the third time they fill the page. It does not come off the fingers: every touch after that leaves a print. The last two stars are a pair, and shut. | *Immediately Below.* What is knocked upon, knocks. At the back of the press somebody is holding the linen up. |
| **XVIII** | *The dust.* She waits, and the player wipes the glass: it is later each time, then there is a candle, then a sitter, and then he has got up and come to the glass. If it is not wiped it is wiped from the other side. *The black glass.* The telephone is made as black as it can be, so that it is a looking-glass; somebody looks over one shoulder, and then over the other. | *A Quarter of an Hour.* One of the things she plays for is a visiting card with the player's name. |
| **XIX** | *Some more partridge.* Feathers come down at dinner. Afterwards Jane and Mr. Bingley have them, more at every line, and it is not remarked upon; Elizabeth and Mr. Darcy were never helped, and have none. *The vacant place* is laid for the player: cover under cover under cover, and one feather, and then another, from above. | *Mr. Bingley Shoots.* Somebody else is in the stubble. Every miss, he is nearer. He does not mind being hit. |
| **XX** | The sun is upon the wrong side: the player's finger throws the shadow of a hand, and a larger one comes down to take it. *The promise.* "And will you promise me?", and this time she is not looking at Elizabeth. Either answer will do, or none: she stays. She takes no leave: she gets into the carriage, and is also standing beside it. | *The Wrong Side of the Sun.* Elizabeth has a shadow. After a while there is another beside it, in a tall hat, and nobody beside her. |

**The end** is now supper (`Supper`): the dining-room, some people beyond the table, more of them, and then some on this side of it. It would not be civil to sit down before you. The card says "Here." The lawn, which was the end of Chapter XV, keeps its place between XV and XVI, as the drawer does between X and XI.

**Loose ones** from here on: they are counting again; it is walking about overhead, and there is dust coming down; there is dust upon you; a watch near your ear, which stops; a feather, which is yours; a hand goes over the picture.

Left alone, on purpose: what Mr. Wickham had got in his hair, and everything Mr. Darcy did. It is not to be explained here.

## As built (Chapters XXI to XXIII)

`game/js/nacht/asked.js`. Nothing was bought. The pictures are made out of the game's own by `tools/nacht_below.py`: Mr. Darcy's smile (`n_smile`), a floor from underneath and the light that comes through it (`n_boards`, `n_gaps`), those who have come with the lady (`n_company`), and the view from under the breakfast table (`n_below`). The one idea underneath the three: **the book's own rule is that no stranger from below may sit down till a guest has introduced him and a Darcy has asked him to stay. The stranger from below is you.** It is not said until Mr. Darcy goes down upon his knees, on the last page. Nothing earlier may give it away.

| Chapter | What happens |
|---|---|
| **XXI** | Before "At last she was gone", Kitty asks whether she may go. She is told that she may, and comes back to ask it again, nearer. *The bridge.* It is first seen from underneath, with two pairs of feet stopping the light; one knocks, with an arm longer than one had supposed; somebody who is there already moves up to make room; at the third knock Mr. Darcy looks down, as the book says. *The smile.* It goes on a little farther at each of his lines, as far as the ear, and is put away again. *Wholly Inattentive*: there are three of them walking. When they come to the bridge, he goes under it |
| **XXII** | "You had sat down already." *The window.* The lady has not come by herself: one or two more at each line, in the water behind her. *The hand.* It searches amongst the company, comes to the end of them, and there is nobody left but you: PRESENT HER, or SAY NOTHING. It is the same arm that is in the room already, and the room has not got it meanwhile. *The civility.* Ladies sink in curtseys, and go on sinking, to the waist and then to the shoulders. *Room for Two*: they have made room by going down; whoever is asked to dance gets up; and there is a gentleman dancing by himself, who is keeping the next for you |
| **XXIII** | *Miss Mary's index.* Under Removals one is referred to one's own name, and from there to Guest, to Floor, to Chair, and back again; the last entry has been altered since one looked. *The leg of your chair.* "He has got hold of yours", and keeps it till the end |

**The end** (`Below`): the picture goes down through the floor. Mr. Harrington says that he knows you, which is an introduction; Mr. Darcy asks you to stay where you are. Then it is a long time, and there are other people overhead, at breakfast. One knocks three times, and the narrator says the sentence from the first chapter. Elizabeth stoops, and is upside down, and asks what nobody has asked before: tea or coffee? Afterwards (`KNOWN.below`), the first chapter knows whose the three strokes were.

`Supper`, which was the end of Chapter XX, keeps its place between XX and XXI, as the lawn and the drawer do.

**Left alone, on purpose:** Georgiana and the little boy do not sink with the others, nor does anything happen to them. Mr. Darcy and Elizabeth are never frightened. What Mr. Darcy did is still not said.

## The pass over Chapters I to XV (28 December)

Everything was looked at against the forty-four rules. What came of it, and is now the rule for new moments too:

- **Nothing covers what is being said.** In a scene the box is in front. A figure at the edge stands behind the people talking (`behind: 1`); a head comes up between them, from behind the box (`behind: 2`); when fingers come over the box the words draw down out of their way (`HA.shy`), and they do not come if the line is a long one.
- **Made of the same stuff.** `tools/nacht_flesh.py` paints Mr. Collins's neck (`n_throat`: folds, a cord, rather too many Adam's apples; it comes out of his collar and goes in under his jaw, at table and in the passages), the faces with skin grown over the features, in five flat tones like the rest of them, and a plain visiting card.
- **Night falls on what is seen, not on what is read.** `DUSK` in `farther.js`: every game that was by daylight, once, just before the first words of the picture.
- **Every mistake lets it come a step nearer** (`NEAR`, `farther.js`). In every game: the light draws in, a board goes on the side you are not touching, and the tall gentleman is there, further in each time, to the fourth. It stays dark till the game is over. If you lost, it starts from where it was. In the gentler setting there is the dark and the board, and not the gentleman.
- One face had been used seven times. The woman now has the reflections; the peeping face keeps the glass, the drawer and the bottom of the stair.
- Lines that could not be followed were put plainly.

## The pass over Chapters XVI to XX (28 December)

Against the same forty-four rules, and the style guide. Bought: three attitudes of the tall gentleman (hat in his hands, a bow, a hand held out), 30 generations, `assets/art31_manifest.json`; made ready by `tools/nacht_poses.py`; drawn by `gent()` in `fixed.js`.

- **He does what the words say he does.** In the stubble he bows when he is hit ("He bowed"), and has his hat in his hands when he is near enough to be asked. On the lawn, and at supper, no two of him stand alike; the nearest at supper shows you to the table. In a game, after the third and the fourth mistake, he holds out his hand.
- **Two people out of their own pictures, and not the peeping face again.** The pail is lifted by the landlady with her face grown over (`n_landlady`). The gentleman who sat down in the front parlour has got up and come to the glass, and it is still the back of his head (`n_sitter`).
- **A remark is not a second nightfall.** Words laid over a game used to darken it again, instructions and all. Night falls once in a picture (`fallen` is reset by `beginFrame`).
- **Remarks lie where nobody is speaking**: under the speaker's box or above the instruction, and never upon either.
- The two old entries in the book at the inn are wholly upon the page.

## What is asked for can be found by looking (28 December)

A player could not finish the Repeating Rooms: the third difference was the pause button, which had changed corners, and nobody looks there. The test players had been told the answer. So:

- **Anything a game asks for is in the picture, in that light, and where a finger can go.** Nacht may frighten, hide its reasons and change the furniture; it may not put the answer where nobody would look, or point to the wrong one (the second hand that shews you now points to the same thing).
- **A test player that knows the answers proves only that the game can end.** `tools/qa/visible.js` finds the differences in the picture itself and touches those; touches the tea things anywhere upon them; and looks behind people. Run it upon both games (`on_nacht.js`).
- Nothing of Nacht's is drawn while the game is paused, so the buttons are always to be seen.
- Night does not fall at a word that belongs to the picture and moves with it.

## Names it can say

- A few names can be spoken, if they are the name the player has given (`game/js/nacht/names.js`). It is never said where one would look for it: there it is only written, and the voice stops short, as before. Eighteen to forty-five seconds after the name has gone from the screen, or else every three to seven minutes, somebody says it in the background: close by; called, from another room; or in talk between two people who have not noticed you ("Is that ...? No, no. Not yet."). Nothing upon the screen takes any notice.
- It is never said within a quarter of a minute of being written. Any other name is only written, as it always was.
- The names are not in the repository or the page in clear, only a number made from each. The list and the recordings as they came are in `assets/raw/names` (kept out of the repository); `tools/nacht_names.py` puts them in.

## Notes kept for when Nacht is taken up again

- **Lady Lucas Deals** (the old lady at the card-table; the phrases she says were liked as they are in the main game). In Nacht this one "can definitely be more difficult and more scary. More menacing too." Built on the 25th of December with Chapters IV to VII: see above.

## The telephone (js/nacht/telephone.js)

Asked for after Chapter XXIII: tricks upon the player's own telephone, so that for a moment what is wrong does not seem to be the game. They are drawn plainly, in the telephone's own letters, because there ought to be no such thing in this house. All are loose moments of the kind `phone`. From Chapter II every chapter owes one, as a rule, and the strongest come first (a message, a picture taken, the battery, a call, touches not taken). None in a game that is being played. **They remember.** The second message has the first still above it, and knows which hand you are holding the telephone in; the third sends you a picture of the room you are in, with somebody in it; after that, he has come in. The second picture has two people in it. If a message is left alone twice, a finger that is not yours comes in from the side and opens it.

| Trick | From | What happens | If it is touched, and if it is not |
|---|---|---|---|
| Touches not taken | II | Up to three touches do nothing, for 2.6 seconds at most | They come back as knocks, in the same time, with a mark on the other side of the glass wherever they fell |
| How many are reading | II | "2 people are reading this" | It becomes 3 |
| It goes dim | II | As a telephone does when it is left alone. Only after a time without a touch, never the same time | Each touch wakes it, and he is nearer. Untouched, it wakes by itself with him before you |
| Are you still there? | III | Only when it has been left longer | "Yes": "So are we." "No": "Then who touched it?" Nothing: "We can wait." |
| The loudness goes | III | The bar goes down by itself to nothing | In the quiet, something listens. Then it goes up, farther than it goes |
| A message | II | "Are you still up?" (or "Are you on your own?", by the hour) | Opened, it can see the light on your face; you may ask who it is; then the face. Left alone: "You read that." |
| A picture is taken | III | A flash, and the small picture in the corner | There is somebody in it who was not in the room |
| Turned on its side | IV | The picture turns as if the telephone had been | He was standing behind it, and has not been turned |
| Very little left | III | "Battery low", 2, 1, 0, and black | In the black glass, somebody is looking over your shoulder |
| Your finger is not lifted | IV | The mark of your last touch stays, and wanders, and presses MENU | It stands over TO THE TITLE, and does not press it. Your own finger puts it off at once |
| Somebody is calling | IV | He rings. Answered, there is a breath, and then a quiet whispering that cannot quite be made out. While it whispers the call turns to video: squares first, as on a bad line, and then a man with nothing but his own telephone to light him, who looks at you and comes a little nearer. The whispering stops. "There you are." He goes on looking; then it is he who rings off | Declined, it is answered for you. Press END while he is only whispering, and it says "One moment", and there he is; press it again and he is gone. Left to ring: "Missed call (23)" |

**The man on the telephone** (the user's own idea) is in the call and nowhere else: he was painted early on and never used. His lips do not move, and he does not blink. The corner where one's own picture would be is black and says "Your camera is off", because it is, and nothing has asked for it; and he says "There you are" all the same. It is nobody's product and has nobody's name. The whispering is made from recordings we had, with the voice taken out and breath put in its place, several at once (`tools/nacht_caller.py`).

Whoever is speaking stops for the long ones and goes on from the same word. In the gentler setting he is dimmer and comes no nearer. In the gentler setting there is no face at the end of the message, no flash, and he is dimmer. The story goes on by itself unless AUTO is off, so nothing here may depend upon a touch coming.

## As built (the house shut up)

`js/nacht/shutting.js`; the user's own idea: "a small little black figure in the distance, slowly gets closer. You need to complete some kind of tasks, and the longer you take, the faster it runs, and the closer it gets." A whole game of Nacht's own, the only one the other version has not. It comes at the end of Chapter XIX, after `c19b`, and is the thirtieth game (`shutup`).

- **Why it is there.** All that week a place has been laid at dinner next Mr. Bingley, for nobody. Somebody has seen it. Elizabeth is the last down stairs. It looks forward to the supper at the end of XX, when they have let themselves in.
- **Five things to shut, one finger:** pull down the drawing-room window and turn the catch; hold each flame in the dining-room till it is out (some are lit again); slide three bolts across the kitchen door and shut the slot; the drawing-room window, which is open again, and has fingers under it while he is still only half way; put the key in the garden door and turn it twice, during which he cannot be seen.
- **How he comes.** `p` is how far over the field he is. His height goes as one over the distance, so half way across he is still thirty pixels high and the last of it is very quick. His pace grows with the square of the time spent on this one thing: a walk, a quick walk, a run. His arms hang still in all three. The next thing begins with him the nearer for his having been let come near to the last.
- **If he gets there** he stands at the glass a moment and looks in; there is one shock (none in the gentler setting, or after the fourth time), a civil remark, and that one is begun again with him sent back and slower. After three times at one thing it has been shut for her. It cannot be lost.
- **For the curious:** when the key is turned there is a button to look through the keyhole. And at the end there are two of them to go home, which is whose the fingers were.
- Nothing was bought. `tools/nacht_shutting.py` makes the field by night, the twelve steps of his walk and run, the whole kitchen door, the long bolt, the brass and the key, out of pictures we have.
- Tests: `node tools/qa/play.js [--slow|--rough] shutup` with `NODE_OPTIONS="--require ./tools/qa/on_nacht.js"`; it prints how near he was at each. A quick player is never reached; a slow one twice or so.
- Nacht's drawer has one-and-thirty things in it, six to a row; before this they had run off the bottom of it.

## Play notes of the 29th of December: "the scenes weren't smooth or well working"

Two scenes had been put together from pieces laid in front of the picture. Both had been looked at, and passed, because each picture was asked "is it frightening?" and not "is it *in the room*?". Now:

- **IV, the mud** was a flat strip with three huge hands on its edge. `tools/nacht_mud.py` now makes a picture of the room in which every point says how high it stands above the floor (`n_mudmap`); the mud is level, and so it goes behind things and round them by itself (`MUD`, later.js).
- **III, the door** was a flat leaf that slid, and an arm that was stretched. The door is now hung in the doorway that is painted in `g_rooms`; it turns upon its hinge and follows the finger exactly; he comes up through the rooms to it, stooping, at sizes that agree with the floor (`drawDoor`, parlour.js; `tools/make_rooms_door.py`). The figure on the wall was one that belonged to the *round before*: nothing had told it to stop.
- **XIV, the sea in the breakfast-room** was a flat blue sheet with a white zigzag. The same method (`n_seamap`, `SEA`, farther.js): over the floor, up the sideboard, over the cloth and the cups, and then over your own head.
- **XX, the shadow of the hand** was paler than the shadow of the house beside it, and lay over the buttons. It is now the same shadow upon the same grass, under everything written; and she who stands in it is only the darker.
- **IV, the Sash**: the face at the pane was laid over the bars. It is now outside: behind both sashes, the frame, Mr. Darcy and her arms, and in moonlight; and so are the hand-marks.
- **The Repeating Rooms, lost at the door**: the words say how far the door had got, the advice is about the door, and TRY AGAIN begins at the door (`parlourDoor`), with two seconds' grace.
- **XXII, the curtsey, and Room for Two**: the company were cut off flat against dry boards. What they go down into can now be seen: a round black pool each, ripples, a line that goes round the body, and a little of them given back in it (`Guests.sinks`). Whatever sinks, anywhere, goes through that.
- **XXI, the third walker**: was gone under the bridge in half a second. He walks down into the river beside them in a second and a half, with the same ripples.
- **The gentleman at the edge** (after mistakes) leans in from the side of the picture and draws back; he does not fade.

**So, before anything is called done:** whatever comes into a room must touch its floor, go behind what is nearer, be of the size of its neighbours, and be in the same light; nothing is stretched; nothing lies over the buttons but words; and whatever is laid over a game says which part of the game it belongs to.

## Once only (30 December): what was taken out

This is said after the chapters above, and overrules them where they differ.
- **Loose:** the full face and the scream in the dark, the second dead button, the lights going out by themselves, the maid at the wall, peeping faces, hands at the edges, the wet print, the slip in a word and the one after it, the blank face, the taps, the look, "Who is that by the wall?" (the message ends in the same way, and better), the handprint, the glove, the voice that says the name in a scene, eyes that open, the blow in a game, the glimpse after a line, the candle that dips.
- **When the telephone goes dim** nobody comes nearer (that is Chapter I's, and the Repeating Rooms'). They are heard to move about, and stop at a touch.
- **In games:** what was behind the linen in *Immediately Below* (the story shows it), the salt's second slip, the stone, the sash's face at the pane, the one long arm in the Reel, "find yourself" said aloud, the supper card, the foot, the knock with a hand after it.
- **Between chapters:** the card at the drawer (X), the stake (XVIII), the bridge (XXI), the yard, the tally, "Welcome", the page that was signed for you.
- **Shutting Up the House:** he arrives, and it goes black. The face that filled the page is gone; he was already at the window, and that was the fright.
- **The man with the wet hair**, everywhere but at the door. The head behind the listener is gone. The hands on the glass end in more hands. The window with the name has only the name. Whoever looks down the stair (XIII) and over your shoulder in the dark glass (XVIII) is the tall gentleman, who has no face to use up. The sky (XVII) has only its two stars. And when the battery has gone, somebody is seen going off with the light.
- **The man with the wet hair**, again, behind the lady at the window (XXII: five of the seven were he) and in the linen-press (XVII). Those at the window are seven different people of the story, in outline. She who is laughing in the press is Lydia.
- **Hands over the edge of the words**, the second time (XXIII). Whoever has hold of your chair is not seen; it goes down, a pull at a time, and the room with it.
- **The shadow of a hand, the first time** (XX). There were two within a minute. There is only the one which closes round her, and takes yours.

**Seen before he can be sent away.** At the dark glass (XVIII) one touch in the first second used to send him off before anybody could have made him out, so that whoever tapped at an ordinary pace saw a black glass and nothing else. A thing which goes when it is touched must first have been seen.

## Five that were wanting (30 December; js/nacht/within.js)

The jump scares stopped at Chapter XIII. Five faces were bought for the second half of the book, one for each, and each is frightening for a reason of its own. Each is seen once, and never with *without the shocks*.

| Where | Who | The trick |
|---|---|---|
| XIV to XVI, loose, while Elizabeth is by | Elizabeth | She looks past you, at what is behind you. It is heard coming. It takes her instead, and takes her down out of the picture. |
| XVII, "nobody had called" | Mr. Collins, whose eyes have grown over | He cannot see you. You are told not to touch the glass. If you do, he is against it, and stays there, and it clouds with his breath; if you do not, he goes away, and says her name in one ear in the dark. |
| XIX, "before you had shut the door" | Jane | No warning whatever: at the word *door* her head is open like a tea-caddy. She goes on talking, and her head goes with the words. Then she shuts it. |
| XXI, "Ten thousand a year!" | Mrs. Bennet | Her mouth opens and she is in it, with her mouth open, and she is in that. You go in. It is dark, and quiet, and she is quite near. |
| XXII, "find her a chair near the fire" | Miss de Bourgh | The view is lifted from the dancers to the ceiling. She has not waited for a chair. She comes down over the words. |

The one in XIV to XVI is dealt with the other loose shocks and is met in every simulated evening. The other four are fixed upon their lines, and hold the story while they last; MENU and SKIP answer throughout.

**Pictures.** `assets/art33_manifest.json` (six stills), `tools/gen_nin.py` (the movements: it spends without asking, and is not to be run again), `tools/nacht_ins.py` (makes them into `game/assets/nacht/n_in_*`). They cost 114 generations and not the 105 agreed: a movement is charged after it is delivered, and for more than its receipt says. Two are left. Another time, reckon by the balance before and after the first one, and not by the receipt.

**The pass over the five (31 December).** What was found, and is now a rule for whatever comes after them:

- *An ending is a trick too.* Three of the five had ended with the same bang in the dark, and four had begun with the same shriek. None of them uses `HA.bang` now. She is dragged; he stops against the glass; a lid is shut; a voice speaks close by; she lands.
- *A sound is to be looked at before it is used.* `creakstep` and `clink` are fifteen to twenty decibels below everything of ours; `nb_heart` is six beats and not one; `nb_breath` and `nb_drag` are quiet for their first second; `doorshut` strikes a quarter of a second late. Use `from`, `to` and `vol`.
- *What is said is seen to be said.* Jane's head is moved by the times of the words in `DATA.vo`.
- *Whoever is interrupted goes on afterwards from the same word* (`HA.still`), if the words after it say so.
- *A room keeps its own light when the view is moved.* The ceiling is drawn as part of the room, and not over it.
- *No straight line across a face:* where a moving sheet lies upon a still page, the join is put where the two agree best (`tools/nacht_ins.py`).

## At the corner of the eye

Asked for after the page of frights had been gone through: "Little things at the corner of your eyes are the best", and "a few instances where there's not much of body horror". They are in `js/nacht/quiet.js`, their pictures are made by `tools/nacht_quiet.py` out of the rooms themselves, and nothing was bought.

Rules for them: nobody is hurt or the wrong shape; the thing is really in the picture, in its light and behind what is before it; nobody mentions it; it may be missed; if it is touched it answers, civilly, once.

| Where | What | If touched |
|---|---|---|
| V. Mary puts the copy away | Her candle is reflected in the black window. Then the reflection goes for a walk, and is seen once more, higher up and nearer. | It is put out. |
| XI. "You do not walk any faster, when the wood goes quiet." | A hat goes along behind the hedge while they talk, and stops when they stop. Where the hedge leaves off there is nobody under it. | It is raised to them. |
| XV. "He has never been able to leave it altogether." | The marble heads go out of their niches upon the stairs. | He is there again directly. |
| XVII. Mrs. Bennet sat up | Somebody sits down upon her sofa. | Whoever it was gets up, and goes. |
| XVII. The sky was not at any great distance | There are stars in the tree, where the leaves are thin. They go out as the others do. Two of them do not; and, for whoever goes on looking, there is a face to them. | They shut, and are opened lower down. |
| XXIII. At the Harringtons' | The two candles lean to the dark door between them, and away from it, as with breath. | It is held. |

**The door at Pemberley (XV)** was altered at the same time. The face in the opening had been larger than belonged to its hands, and looked straight out, like a picture put behind a hole. He leans round the door now with his head upon its side, over his own hands, and goes back as it is pushed to.

## Nothing is lost to a quick finger, again

Four readers went over both games. The one who read Nacht found that twelve of its great scenes never came to anybody who tapped on before the voice had done: they were waiting for the end of the line, and the line had been left. Now the touch which would have gone on to the next line brings the scene on instead (`stepWhen` and `leaving` in last.js, `wouldLeave` in cut.js). `tools/qa/nacht_hasty.js` taps at all twelve.

Mended at the same time: Lady Catherine sits in her carriage and stands upon the drive, a long way behind it (she had been a large doll beside the wheel). Jane's feathers fly off when her face opens. The false name of a place knows every place from Chapter XI on. Whoever is speaking is let finish before their face goes. The sofa sinks and has no stain. The leaning room can be seen to lean.

Taken out, or made into something else, because the same thing was done elsewhere: the feet below the screen (they are under the door in Sitting Up); the hand-marks on the sash (something leans upon the window instead, and there is no night till it gets up); the real time in Chapter VI (it is in the visitors' book in XVII); "not looking at Elizabeth", twice.

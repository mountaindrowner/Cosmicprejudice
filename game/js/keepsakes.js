// keepsakes.js: one small thing from every game, kept in a drawer; and the invitations to the games that are not in the story
'use strict';
// Won with any number of candles, the thing is put away with the first line. With all three candles there is a second line to it.
const KEEPS = {
  teacoffee: ['The Other Cup', 'One cup more than there were people to breakfast.', 'It came back from under the chair, quite clean.'],
  yesmama: ['Smelling Salts', 'Mrs. Bennet\u2019s second-best bottle.', 'It was asked for once, from under the floor.'],
  matchmaking: ['Mrs. Bennet\u2019s Fan', 'Broken in a good cause.', 'Somebody returned it to her, whom nobody had introduced.'],
  tableau: ['A Piece of Carpet', 'From the assembly room, where the floor was.', 'It has never been got to lie flat.'],
  parlour: ['A Door-Handle', 'It came off the north parlour when Sir William shut it.', 'Sir William has looked, and there is one on the door.'],
  meadow: ['One Boot', 'With six inches of the Lower Meadows still upon it.', 'The lace was sent after her from the ditch, washed.'],
  sash: ['A Window-Catch', 'From the long window on the stairs at Netherfield.', 'The screws were on the outside.'],
  devotions: ['Mary\u2019s Pen', 'She copied out four pages with it, and made no remark.', 'It has gone on a little since, without her.'],
  needle: ['A Paper of Pins', 'Bought at Meryton. They all lie one way.', 'They did not, when they were put in the drawer.'],
  reel: ['A Shoe-Rose', 'For the Netherfield ball; got by proxy, on account of the rain.', 'It was only silk. By morning it had opened.'],
  carriage: ['A Dance Card', 'Elizabeth\u2019s, from the Netherfield ball. Every line of it is filled.', 'It is all in the one hand. She danced four.'],
  sitting: ['A Candle-End', 'What was left of it at daylight.', 'It was put away unlit. The drawer is sometimes warm.'],
  corner: ['A Visiting-Card', 'Left for Jane. The name is on the back.', 'It is on the back whichever way it is turned.'],
  lamp: ['The Snuffers', 'For trimming a candle. Lady Catherine advises this pair in particular.', 'She advised it before the parcel was opened.'],
  everybody: ['A Quizzing-Glass', 'Found in the gallery, after everybody had gone.', 'There is always one more in it than in the room.'],
  lucas: ['A Card', 'It was in her glove when she came home from Lady Lucas\u2019s.', 'Lady Lucas has counted the pack. There is none missing.'],
  soup: ['A Small Bone', 'Her ladyship expected to count none.', 'It was not from the fish.'],
  ceremonies: ['A Gentleman\u2019s Glove', 'Left at the door of the assembly.', 'He has written, very civilly, to ask for all three.'],
  list: ['A List', 'Of everything in this drawer, in a neat hand.', 'It was here before any of them.'],
};
const KEEP_IDS = Object.keys(KEEPS), KEEP_GAMES = KEEP_IDS.filter(k => k !== 'list');
const Keep = {
  // 0: not here. 1, 2: it is here. 3: and there is more to be said of it. The list comes when all the rest have, by itself
  n(k) { if (k !== 'list') { const b = BEST.get(k); return b ? clamp(Math.floor(+b.n || 0), 0, 3) : 0; } const l = KEEP_GAMES.map(Keep.n); return l.every(n => n) ? (l.every(n => n === 3) ? 3 : 1) : Keep.listed ? 1 : 0; },
  get listed() { return STORE.getItem('tnso_list') === '1'; }, // it has been given, and is not taken back when there is more to find
  count: () => KEEP_IDS.filter(k => Keep.n(k)).length,
  // what a win has just brought: 'new', 'more', or nothing
  since(id, old, now) { return !KEEPS[id] ? null : !old ? 'new' : (+old.n || 0) < 3 && now === 3 ? 'more' : null; },
};
const gameName = id => (GAME_LIST.find(g => g && g[0] === id) || [])[2] || '';
const marks = {}; // the mark in the lining where a thing will lie
function keepMark(k) {
  const im = IMG['k_' + k]; if (!im || marks[k]) return marks[k];
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2f3428'; g.fillRect(0, 0, c.width, c.height); return marks[k] = c;
}
function drawKeep(k, x, y, size, has) { // its middle, and how large
  const im = has ? IMG['k_' + k] : keepMark(k); if (!im) return; const s = size / 96; size = im.width * s; // drawn 96 wide, with a margin
  if (has) img(keepMark(k), x - size / 2 + size * .035, y - size / 2 + size * .045, { s, a: .38 }); // its shadow
  img(im, x - size / 2, y - size / 2, { s, a: has ? 1 : .2 });
}
// one thing, close to. why: 'new' or 'more' when it has just been won, and then on() follows; otherwise it was taken out of the drawer to be looked at
function keepPanel(k, why, on) {
  const [name, one, two] = KEEPS[k]; let t = 0;
  const P = { update(dt) { t += dt; }, draw() {
    const n = Keep.n(k), has = n > 0, TS = { size: 14, italic: true }, HS = { size: 12 }, fade = (at, sp = 1.6) => why ? clamp((t - at) * sp, 0, 1) : 1;
    rect(0, 0, W, H, '#060403', .975 * (why ? clamp(t * 3, 0, 1) : 1)); box(10, 26, W - 20, 332);
    if (why) txt(why === 'new' ? 'Something for the drawer' : 'She took it out, and looked again', W / 2, 47, { align: 'center', size: 13, italic: true, color: '#d8c8a8' });
    else candleRow(W / 2 - 9, 38, k === 'list' ? 0 : n, k === 'list' ? 0 : 3);
    const F = { x: W / 2 - 60, y: 56, w: 120, h: 116 }, bg = IMG.k_drawer; if (bg) ctx.drawImage(bg, 48, 150, F.w, F.h, F.x, F.y, F.w, F.h);
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.strokeRect(F.x + .5, F.y + .5, F.w - 1, F.h - 1); ctx.restore();
    drawKeep(k, W / 2, F.y + F.h / 2 - (why ? (1 - easeOut(clamp(t * 1.8, 0, 1))) * 10 : 0), 96, has);
    txt(has ? name : 'Nothing here yet', W / 2, 196, { align: 'center', size: 18, italic: true, color: GOLD, a: fade(.3) });
    let y = 216; const say = (s, st, color, a, lh) => { even(s, 172, st).forEach(l => { txt(l, W / 2, y, { align: 'center', ...st, color, a }); y += lh; }); y += 5; };
    const met = !PUBLIC || k === 'list' || reached(k);
    if (!has) say(met ? `Win ${gameName(k)}, and something will be put here.` : 'Something will be put here, further on in the story.', HS, '#e0d2b4', 1, 15);
    else {
      say(one, TS, INK, fade(.7), 16.5);
      if (n === 3) say(two, TS, '#e8c98c', fade(why === 'new' ? 2.2 : 1.4, 1.1), 16.5); else if (k !== 'list') say(why ? 'Light all three candles, and there will be more to say of it.' : `Light all three candles in ${gameName(k)}, and look again.`, HS, '#c8b896', fade(1.6), 15); else say('Light every candle, and look again.', HS, '#c8b896', fade(1.6), 15);
    }
    if (why) { if (t > .9 && (button({ x: 20, y: 316, w: W - 40, h: 32 }, 'PUT IT IN THE DRAWER', { size: 12.5, pulse: true }) || inp.hit.Enter || inp.hit.Escape)) { AU.sfx('drawer', .8, .9); over(null); on(); } return; }
    const play = k !== 'list' && n < 3 && met;
    if (play && button({ x: 24, y: 318, w: 92, h: 30 }, has ? 'PLAY AGAIN' : 'PLAY IT', { size: 12, pulse: true })) { over(null); on ? on(k) : playFree(k); }
    else if (button({ x: play ? 122 : W / 2 - 46, y: 318, w: play ? 70 : 92, h: 30 }, 'BACK', { size: 12, color: '#d0c2a4' }) || inp.hit.Escape) over(null);
  } };
  P.dbg = () => ({ k, why, n: Keep.n(k) });
  return P;
}
// after a win: show what it has brought, and the list if that was the last of them; then go on
function putAway(id, why, on) {
  const l = Keep.n('list'), had = Keep.listed, list = l && !had ? 'new' : l === 3 ? 'more' : null; if (l) STORE.setItem('tnso_list', '1');
  over(keepPanel(id, why, list ? () => over(keepPanel('list', list, on)) : on));
}
// the drawer itself, four in a row
const KEEP_AT = [], layKeeps = () => { KEEP_AT.length = 0; KEEP_IDS.forEach((k, i) => KEEP_AT.push({ k, x: 41.5 + i % 4 * 44.4, y: 82 + Math.floor(i / 4) * 43, s: 37, w: 44 })); }; layKeeps();
function drawDrawer(shut) {
  if (IMG.k_drawer) ctx.drawImage(IMG.k_drawer, 0, 0, W, H); else rect(0, 0, W, H, '#8a8c78');
  const INKS = { color: '#2a2219', shadow: false, align: 'center' }, c = Keep.count();
  txt('Keepsakes', W / 2, 43, { ...INKS, size: 17, sc: true });
  txt(c ? c >= KEEP_IDS.length ? typeof Deep !== 'undefined' && Deep.open ? 'Everything is here, and so are you' : 'Everything is here' : `${c} put away. Touch one to look at it` : 'Win a game, and something is put here', W / 2, 56, { ...INKS, size: 11, italic: true });
  for (const q of KEEP_AT) {
    const n = Keep.n(q.k), u = q.w || 58, r = { x: q.x - u / 2, y: q.y - 21, w: u, h: 42 }; if (q.k === 'list' && !n) continue;
    const hot = inp.down && inRect(inp.x, inp.y, r); drawKeep(q.k, q.x, q.y - (hot && n ? 1.5 : 0), q.s || 40, n > 0);
    if (n === 3) candleGlow(q.x + u / 2 - 7, q.y + 13);
    if (tapIn(r)) { AU.unlock(); AU.sfx(n ? 'rustle' : 'ui_tap', .6); over(keepPanel(q.k)); return; }
  }
  const lock = typeof Deep !== 'undefined'; if (button({ x: lock ? 21 : W / 2 - 46, y: 330, w: lock ? 60 : 92, h: 28 }, 'BACK', { size: 13 }) || inp.hit.Escape) { AU.sfx('drawer', .7, .85); shut(); }
}
function candleGlow(x, y) { rect(x, y, 2.5, 6, '#f4ead0'); rect(x + .5, y - 3, 1.5, 2.5, '#ffd080'); rect(x - 1, y - 4.5, 4.5, 5, '#ffb040', .3); } // all three were lit

// ---------- four games more, each belonging to the chapter just read: what else happened that evening. One may go on without, and it is always to be found in the list ----------
const INVITES = {
  everybody: { when: 'The Meryton assembly, the same night', pic: ['assembly', 0, 214, 216], say: 'Mrs. Long counted twenty-nine people into the assembly room, and now makes it thirty. She would be obliged to anybody with good eyes.' },
  lucas: { when: 'Lucas Lodge, before the door was shut', pic: ['cardroom', 0, 14, 216], say: 'There were four rooms, and Lady Lucas was dealing in every one of them. At the nearest table somebody was wanted to make up the game.' },
  soup: { when: 'Longbourn, Mr. Collins still speaking', pic: ['kitchen_top', 0, 30, 216], say: 'Mr. Collins has explained exactly how her ladyship\u2019s dinner is got ready at Rosings. It only remains for somebody to cook it.' },
  ceremonies: { when: 'Meryton, the week of the Netherfield ball', pic: ['mc_desk', 0, 92, 216], say: 'Not everybody Mr. Wickham met in the street that morning was on the list. There is another assembly, and somebody must keep the door, and be particular.' },
};
function Invite(id, yes, no) {
  const v = INVITES[id]; let t = 0, out = false;
  AU.music('none', 1.2); AU.ambience('none'); AU.sfx('page', .7);
  return { update(dt) { t += dt; }, draw() {
    rect(0, 0, W, H, '#0b0907'); const a = clamp(t * 1.4, 0, 1), [pic, sx, sy, sw] = v.pic, F = { x: 12, y: 34, w: W - 24, h: 142 }, im = IMG[pic];
    txt(v.when, W / 2, 23, { align: 'center', size: Math.min(12, 12 * 196 / measure(v.when, { size: 12, italic: true })), italic: true, color: '#d0c2a4', a });
    ctx.save(); ctx.globalAlpha = a; if (im) ctx.drawImage(im, sx, sy, sw, sw * F.h / F.w, F.x, F.y, F.w, F.h); ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.strokeRect(F.x + .5, F.y + .5, F.w - 1, F.h - 1); ctx.restore();
    const name = gameName(id), NS = { size: 19, italic: true }; txt(name, W / 2, 202, { align: 'center', ...NS, size: Math.min(19, 19 * 192 / measure(name, NS)), color: GOLD, a });
    const TS = { size: 13 }; even(v.say, 190, TS).forEach((l, i) => txt(l, W / 2, 222 + i * 16, { align: 'center', ...TS, color: INK, a: clamp(t * 1.4 - .4, 0, 1) }));
    drawPost(); if (t < .6 || out) return;
    if (button({ x: 20, y: 298, w: W - 40, h: 32 }, 'PLAY THE GAME', { size: 14, pulse: true })) { out = true; yes(); }
    else if (button({ x: 20, y: 337, w: W - 40, h: 30 }, 'GO ON WITH THE STORY', { size: 12.5, color: '#d0c2a4' })) { out = true; no(); }
  } };
}

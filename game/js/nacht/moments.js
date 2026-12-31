// moments.js: the loose ones. The director in haunt.js draws them out of here: which, and when, is different every time.
//   level: 1 they may have imagined it; 2 they did not; 3 a shock      kind: never two of a kind running
//   where: cut, play, howto, result, lose, card, invite, title, pause, panel      from: not before that chapter      when(): and only if
//   event: not drawn by lot: it answers something the player does      at: where the hidden panel goes to show it
'use strict';
const far = () => inp.x > W / 2 ? -.95 : .95; // the ear on the other side from the hand
const inScene = (...n) => HA.mode === 'cut' && n.includes(HA.scene);
const gameIs = (...n) => HA.mode === 'game' && window.__G && n.includes(window.__G.cfg.id);
const ANY = ['cut', 'play', 'howto', 'result', 'card', 'title'], QUIET = ['cut', 'howto', 'result', 'card', 'title'];
const clocked = () => inScene('longbourn_breakfast') || HA.mode === 'game' && gameIs('teacoffee', 'yesmama', 'parlour', 'lucas');
// one word of a line is another word, till it is looked at again
const ALTERED = {
  c1a_10: ['laughed.', 'listened.'], c1b_02: ['delighted.', 'hollow.'], c2a_03r: ['tall', 'long'], c2b_01: ['She laughed,', 'It laughed,'], c2b_05: ['civil', 'hungry'], c3a_08b: ['company.', 'breathing.'], c3a_10: ['Jane', 'you'], c3b_05: ['friend\u2019s', 'neighbour\u2019s'], c3a_16: ['difficulty', 'appetite'],
};
const PLACES = { 'Longbourn, Hertfordshire': 'Longbourn. It is quite safe', 'The drawing-room at Longbourn': 'The other drawing-room at Longbourn', 'Breakfast at Longbourn': 'Breakfast at Longbourn, for one more', 'The assembly rooms, Meryton': 'Under the assembly rooms, Meryton', 'Lucas Lodge': 'Lucas Lodge. Do not turn round', 'An evening at Lucas Lodge': 'Another evening at Lucas Lodge',
  'The drawing-room at Rosings': 'Under the drawing-room at Rosings', 'The dining-room at Rosings': 'The dining-room at Rosings. You are expected', 'The grove, near the parsonage': 'The grove. Keep to the path', 'The parsonage, Hunsford': 'The parsonage. Nobody is at home', 'The little back room, Hunsford': 'The other little back room',
  'Pemberley, Derbyshire': 'Pemberley. It has been waiting', 'Pemberley: the great stairs': 'Pemberley: the stairs below those', 'Pemberley: the breakfast-room': 'A room like the breakfast-room', 'Pemberley: the gallery': 'The gallery. They are all at home', 'By the water at Pemberley': 'In the water at Pemberley', 'The music-room at Pemberley': 'The music-room. Nobody is playing',
  'Brighton, by Lydia\u2019s account': 'Brighton. This is not Lydia\u2019s account', 'The yard of the inn': 'The yard of the inn. They know you here', 'The inn at Lambton': 'The inn at Lambton. The beds are taken', 'Mrs. Bennet\u2019s dressing-room': 'Mrs. Bennet\u2019s dressing-room, and another\u2019s', 'The linen-press, Longbourn': 'Inside the linen-press', 'The lawn at Longbourn': 'Under the lawn at Longbourn',
  'The shrubbery, Longbourn': 'The shrubbery. It is nearer the house', 'Mr. Bennet\u2019s stubble': 'Mr. Bennet\u2019s stubble. Somebody is lying in it', 'The little wilderness, Longbourn': 'The wilderness. It is not so little', 'The lane to Lucas Lodge': 'The lane. It does not go to Lucas Lodge', 'The little wooden bridge': 'Under the little wooden bridge', 'Mr. Bennet\u2019s library': 'The library. The door does not lock',
  'The ball-room at Pemberley': 'The ball-room at Pemberley, some time after', 'Pemberley: the long windows': 'The long windows, from outside', 'The library at Pemberley': 'The library. Something has been reading', 'The little breakfast-room': 'The breakfast-room. It was not little', 'Pemberley': 'Not Pemberley', 'The Harringtons\u2019, Meryton': 'There are no Harringtons', 'Longbourn church': 'Longbourn church. They are all in', 'Netherfield': 'The nether field',
  'Gracechurch Street, London': 'Gracechurch Street. It is not London', 'Grosvenor Street, London': 'Grosvenor Street. It is not London' };
const slipOf = { longbourn_drawing: 'n_drawing', longbourn_breakfast: 'n_breakfast', assembly: 'n_assembly', assembly_carpet: 'n_carpet', lucas_room: 'n_lucas', lucas_party: 'n_party' };

const LOOSE = [
  // ---------- heard ----------
  { id: 'overhead', name: 'Something dragged overhead', level: 1, kind: 'house', where: ANY, run() { HA.sfx('nb_drag', { vol: .75, pan: [-.5, .4], wet: .3 }); } },
  { id: 'page_', name: 'A page is turned behind you', level: 1, kind: 'house', where: ANY, run() { HA.sfx('page', { vol: .8, rate: .8, pan: far() }); HA.sfx('creakstep', { vol: .4, rate: .7, pan: far(), at: 1.1 }); } },
  { id: 'sag', name: 'The tune sags', level: 1, kind: 'tune', where: ['play'], when: () => AU.musicName !== 'none', run() { HA.act({ dur: 5, quiet: true, start() { HA.drag(.78); }, undo() { HA.drag(1); } }); }, at: { game: 'tableau' } },
  { id: 'cross', name: 'A whisper crosses the room', level: 1, kind: 'voice', where: ANY, run() { const s = far(); HA.sfx('whisper', { vol: .7, pan: [s, -s] }); } },
  { id: 'hum', name: 'Somebody humming', level: 1, kind: 'voice', where: ['cut', 'howto', 'result', 'title', 'play'], run() { HA.act({ dur: 7, quiet: true, start() { AU.musicVol(.25, .6); }, undo() { AU.musicVol(1, .8); } }); HA.sfx('nb_hum', { vol: .9, pan: .8, wet: .4, low: 1700, fade: 1 }); } },
  { id: 'nail', name: 'A finger-nail on wood', level: 2, kind: 'house', where: ANY, run() { HA.sfx('nb_scratch', { vol: .55, pan: [far(), far() * .5] }); } },
  { id: 'heart', name: 'A heart, not yours', level: 1, kind: 'body', where: ['play'], run() { HA.sfx('nb_heart', { vol: .5, low: 300, fade: .6 }); }, at: { game: 'tableau' } },
  { id: 'clock', name: 'The clock stops', level: 1, kind: 'clock', where: ['play'], when: clocked, run() { HA.act({ dur: 4.2, quiet: true, start() { AU.ambVol(0); }, undo() { AU.ambVol(1); }, after() { HA.sfx('nb_strike', { vol: .7, pan: far() * .4 }); } }); }, at: { game: 'yesmama' } },
  { id: 'echo', name: 'The end of a line, said again', level: 2, kind: 'voice', where: ['cut'], when: () => HA.line && (DATA.vo[HA.line] || { w: [] }).w.length > 5, run() { const id = HA.line; HA.armed.push(function f(l) { HA.armed.splice(HA.armed.indexOf(f), 1); if (l !== id) HA.voice(id, { first: -3, last: -1, rate: .8, vol: .75, low: 1700, pan: far(), wet: .5, at: .5 }); }); }, at: { cut: 'c1a', line: 'c1a_04' } },
  { id: 'dear', name: '\u201cHere, dear.\u201d', level: 2, kind: 'voice', where: QUIET.concat('play'), run() { HA.stitch(SAYINGS.dear, { vol: .8, pan: far(), wet: .7, low: 2600 }); } },
  { id: 'didyou', name: '\u201cDid you see?\u201d \u201cI did.\u201d', level: 1, kind: 'voice', where: QUIET.concat('play'), from: 3, run() { const s = far(); HA.stitch(SAYINGS.see, { vol: .55, pan: s, wet: .5, low: 2200 }); HA.stitch(SAYINGS.did, { vol: .55, pan: -s, wet: .5, low: 2200, at: 3.4 }); } },
  // ---------- seen ----------
  { id: 'curtain', name: 'Behind the curtain', level: 1, kind: 'room', where: ['cut'], when: () => HA.scene === 'longbourn_drawing', run() { creep('longbourn_drawing', 'n_drawing1'); HA.wait(4.2, () => { closer('n_drawing1', 0, 120, 60, 3); HA.remark('The curtain had feet. It was a good curtain, and nothing was said.', 3.4); }); }, at: { cut: 'c1a', line: 'c1a_04' } },
  { id: 'breath_', name: 'Breath on the glass', level: 2, kind: 'body', where: ['cut', 'howto', 'result'], run() { breath(); } },
  { id: 'paw', name: 'The glove is not a glove', level: 2, kind: 'hand', where: ['howto', 'play'], when: () => HA.t - HA.gloved < .3, run() { HA.glove = 3.4; HA.sfx('rustle', { vol: .3, rate: .6 }); }, at: { game: 'lucas' } },
  // ---------- words ----------
  { id: 'stay', name: 'SKIP says STAY', level: 1, kind: 'words', where: ['cut'], run() { HA.act({ dur: 3.2, start(a) { a.w = { from: 'SKIP', to: 'STAY', whole: true }; HA.words.push(a.w); }, undo(a) { HA.words = HA.words.filter(w => w !== a.w); } }); } },
  { id: 'word', name: 'One word is another', level: 1, kind: 'words', where: ['cut'], when: () => ahead(Object.keys(ALTERED)), run() { HA.armed.push(function f(l) { const w = ALTERED[l]; if (!w) return; HA.armed.splice(HA.armed.indexOf(f), 1); const rule = { from: w[0], to: w[1] }; HA.words.push(rule); HA.act({ dur: 60, quiet: true, update(dt, a) { if (rule.met && HA.t - rule.met > 1.7 || HA.line !== l) a.t = 99; }, undo() { HA.words = HA.words.filter(q => q !== rule); } }); }); }, at: { cut: 'c3a', line: 'c3a_09' } },
  { id: 'place', name: 'The wrong name of a place', level: 1, kind: 'words', where: ['card', 'howto', 'result'], when: () => !HA.leaving.length, run() { const was = {}; for (const k in LOC) if (PLACES[LOC[k]]) { was[k] = LOC[k]; LOC[k] = PLACES[LOC[k]]; } HA.leaving.push(function f(mode) { if (mode !== 'cut') return; Object.assign(LOC, was); HA.leaving.splice(HA.leaving.indexOf(f), 1); }); }, at: { card: 1 } },
  // ---------- touched ----------
  { id: 'dead2', name: 'The button is pressed from the other side', level: 3, kind: 'button', where: ['howto', 'result'], run() { HA.dead = 1; HA.deadOn = null; HA.onDead = r => HA.pound(r); HA.wait(40, () => { HA.dead = 0; }); }, at: { game: 'matchmaking' } },
  // ---------- and seldom ----------
  // ---------- it answers ----------
  { id: 'goon', name: '\u201cPray go on.\u201d (when you pause)', level: 2, kind: 'voice', event: 'pause', where: ['pause', 'panel'], run() { HA.act({ dur: 4, any: true, quiet: true, after() { if (OVER || HA.where() === 'pause') HA.stitch(SAYINGS.goon, { vol: 1, rate: .9, pan: far() * .5 }); } }); }, at: { game: 'tableau' } },
  { id: 'back', name: 'Nobody has sat down (when you come back)', level: 1, kind: 'words', event: 'back', where: ['cut', 'play', 'howto', 'result', 'title', 'pause', 'panel', 'card'], run() { const m = Math.round((HA.back || 60) / 60); HA.sfx('chairscrape', { vol: .5, rate: .7, at: .4 }); HA.remark(m > 1 ? `You were gone ${m < 60 ? inWords(m) + ' minutes' : 'above an hour'}. Nobody has sat down.` : 'You were not gone long. Nobody has sat down.', 4, ['howto', 'result', 'pause', 'panel'].includes(HA.where()) ? 357 : 60); }, at: { game: 'tableau' } },
];
// the room changes so slowly that nobody could say when
// one part of a picture, much nearer, and going on coming nearer: so that what is in it has certainly been seen
function closer(pic, x, y, w, sec) { HA.act({ dur: sec, behind: 2, start() { HA.sfx('nb_dead', { vol: .8, to: sec }); HA.sfx('creakstep', { vol: .5, rate: .5, at: .3 }); }, draw(a) { const im = IMG[pic]; if (!im) return; const k = 1 - .1 * a.t / sec, ww = w * k, hh = ww * 280 / W, h0 = w * 280 / W; ctx.filter = 'brightness(.95) saturate(.8)'; ctx.drawImage(im, x + (w - ww) / 2, y + (h0 - hh) / 2, ww, hh, 0, 0, W, 280); } }); }
function creep(scene, pic) { HA.act({ dur: 24, quiet: true, start() { HA.slow[scene] = { img: pic, k: 0 }; }, update(dt, a) { const s = HA.slow[scene]; if (s) s.k = clamp(a.t / 7, 0, 1); }, undo() { delete HA.slow[scene]; } }); }
// is one of these lines still to come in this scene
function ahead(ids) { if (!HA.line) return false; const ls = DATA.script.cuts[HA.cutId].flatMap(p => p.lines.map(l => l[0])), i = ls.indexOf(HA.line); return ls.slice(i + 1).some(l => ids.includes(l)); }
// somebody breathes on the glass from the other side
let fog = null;
function breath() {
  const x = inp.x > W / 2 ? 66 : W - 66, y = 190; HA.sfx('nb_breath', { vol: 1, pan: x < W / 2 ? -.6 : .6 }); 
  HA.act({ dur: 6.5, name: 'breath', draw(a) {
    const k = clamp(Math.min((a.t - .5) / 1.3, (6.5 - a.t) / 2.4), 0, 1); if (k <= 0) return; if (!fog) { fog = document.createElement('canvas'); fog.width = 128; fog.height = 96; } const q = Math.round(k * 24); // it comes as breath does: thick in the middle, and in grains at the edge
    if (fog.k !== q) { fog.k = q; const g = fog.getContext('2d'), d = g.createImageData(128, 96), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let j = 0; j < 96; j++) for (let i = 0; i < 128; i++) { const r = Math.hypot((i - 64) / 60, (j - 48) / 44) + .1 * Math.sin(i * .21 + 1) * Math.sin(j * .27) + .05 * Math.sin(i * .5 + j * .3), v = (q / 24 * 1.25 - r) * 2.1, e = (B[(j & 3) * 4 + (i & 3)] + .5) / 16; if (v > e) { const p = (j * 128 + i) * 4, deep = v > .75 + e * .5; d.data[p] = 176; d.data[p + 1] = 190; d.data[p + 2] = 194; d.data[p + 3] = deep ? 150 : 96; } } g.putImageData(d, 0, 0); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(fog, x - 64, y - 44); ctx.imageSmoothingEnabled = true;
  } });
}
// what it answers: the game made to wait; and sound turned off
{
  let was = '';
  const fx = fxUpdate; fxUpdate = dt => { const w = HA.where(); if (w !== was) { if ((w === 'pause' || w === 'panel' && HA.mode === 'cut') && was !== 'pause' && was !== 'panel' && KNOWN.warned && !HA.trial) { const m = LOOSE.find(m => m.id === 'goon'); if (!HA.spent(m) && HA.rand() < .5) HA.fire(m); } was = w; } fx(dt); };
}
HA.always.push({ from: 'ALL SOUND IS OFF', to: 'YOU WILL STILL HEAR IT', whole: true, when: () => KNOWN.warned }); // it is only a label. When it is off, it is off
HA.always.push({ from: 'It will be a little easier this time.', to: 'It will be a little nearer this time.', whole: true });
// when the story is told again, there is somebody upon the drive from the first
{ const c0 = Cut; Cut = (id, ...a) => { const m = c0(id, ...a); if (id === 'c1a' && KNOWN.warned && !HA.trial && KNOWN.ended) HA.next = () => { creep('longbourn_ext', 'n_ext1'); }; return m; }; }

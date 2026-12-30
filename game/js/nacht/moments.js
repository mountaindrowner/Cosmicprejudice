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
const PLACES = { 'Longbourn, Hertfordshire': 'Longbourn. It is quite safe', 'The drawing-room at Longbourn': 'The other drawing-room at Longbourn', 'Breakfast at Longbourn': 'Breakfast at Longbourn, for one more', 'The assembly rooms, Meryton': 'Under the assembly rooms, Meryton', 'Lucas Lodge': 'Lucas Lodge. Do not turn round', 'An evening at Lucas Lodge': 'Another evening at Lucas Lodge' };
const slipOf = { longbourn_drawing: 'n_drawing', longbourn_breakfast: 'n_breakfast', assembly: 'n_assembly', assembly_carpet: 'n_carpet', lucas_room: 'n_lucas', lucas_party: 'n_party' };
const dead = then => { HA.dead = 1; HA.deadOn = null; HA.onDead = (r, label) => { HA.silence(3); then(r, label); }; HA.wait(40, () => { HA.dead = 0; }); }; // the next button does not answer. Something else does

const LOOSE = [
  // ---------- heard ----------
  { id: 'knock_', name: 'One knock, in one ear', level: 1, kind: 'knock', where: ANY, run() { HA.sfx('knock1', { vol: .8, rate: .8, pan: far() }); } },
  { id: 'taps', name: 'Your taps come back', level: 1, kind: 'tap', where: ['play', 'cut'], when: () => HA.touch && HA.t - HA.touch.t < 8, run() { HA.tapsLate = 6; }, at: { game: 'matchmaking' } },
  { id: 'overhead', name: 'Something dragged overhead', level: 1, kind: 'house', where: ANY, run() { HA.sfx('nb_drag', { vol: .75, pan: [-.5, .4], wet: .3 }); } },
  { id: 'wet', name: 'Wet feet, coming nearer', level: 2, kind: 'steps', where: QUIET, run() { HA.silence(4.6); HA.sfx('nb_wet', { vol: 1, pan: [far(), 0], at: .5 }); } },
  { id: 'page_', name: 'A page is turned behind you', level: 1, kind: 'house', where: ANY, run() { HA.sfx('page', { vol: .8, rate: .8, pan: far() }); HA.sfx('creakstep', { vol: .4, rate: .7, pan: far(), at: 1.1 }); } },
  { id: 'sag', name: 'The tune sags', level: 1, kind: 'tune', where: ['cut', 'play', 'title'], when: () => AU.musicName !== 'none', run() { HA.act({ dur: 5, quiet: true, start() { HA.drag(.78); }, undo() { HA.drag(1); } }); }, at: { game: 'tableau' } },
  { id: 'cross', name: 'A whisper crosses the room', level: 1, kind: 'voice', where: ANY, run() { const s = far(); HA.sfx('whisper', { vol: .7, pan: [s, -s] }); } },
  { id: 'hum', name: 'Somebody humming', level: 1, kind: 'voice', where: ['cut', 'howto', 'result', 'title', 'play'], run() { HA.act({ dur: 7, quiet: true, start() { AU.musicVol(.25, .6); }, undo() { AU.musicVol(1, .8); } }); HA.sfx('nb_hum', { vol: .9, pan: .8, wet: .4, low: 1700, fade: 1 }); } },
  { id: 'nail', name: 'A finger-nail on wood', level: 2, kind: 'house', where: ANY, run() { HA.sfx('nb_scratch', { vol: .55, pan: [far(), far() * .5] }); } },
  { id: 'heart', name: 'A heart, not yours', level: 1, kind: 'body', where: ['play', 'cut'], run() { HA.sfx('nb_heart', { vol: .5, low: 300, fade: .6 }); }, at: { game: 'tableau' } },
  { id: 'clock', name: 'The clock stops', level: 1, kind: 'clock', where: ['cut', 'play'], when: clocked, run() { HA.act({ dur: 4.2, quiet: true, start() { AU.ambVol(0); }, undo() { AU.ambVol(1); }, after() { HA.sfx('nb_strike', { vol: .7, pan: far() * .4 }); } }); }, at: { game: 'yesmama' } },
  { id: 'echo', name: 'The end of a line, said again', level: 2, kind: 'voice', where: ['cut'], when: () => HA.line && (DATA.vo[HA.line] || { w: [] }).w.length > 5, run() { const id = HA.line; HA.armed.push(function f(l) { HA.armed.splice(HA.armed.indexOf(f), 1); if (l !== id) HA.voice(id, { first: -3, last: -1, rate: .8, vol: .75, low: 1700, pan: far(), wet: .5, at: .5 }); }); }, at: { cut: 'c1a', line: 'c1a_04' } },
  { id: 'dear', name: '\u201cHere, dear.\u201d', level: 2, kind: 'voice', where: QUIET.concat('play'), run() { HA.stitch(SAYINGS.dear, { vol: .8, pan: far(), wet: .7, low: 2600 }); } },
  { id: 'didyou', name: '\u201cDid you see?\u201d \u201cI did.\u201d', level: 1, kind: 'voice', where: QUIET.concat('play'), from: 3, run() { const s = far(); HA.stitch(SAYINGS.see, { vol: .55, pan: s, wet: .5, low: 2200 }); HA.stitch(SAYINGS.did, { vol: .55, pan: -s, wet: .5, low: 2200, at: 3.4 }); } },
  { id: 'look', name: '\u201cLook at me.\u201d', level: 2, kind: 'voice', where: ['howto', 'result', 'card'], from: 2, run() { HA.silence(2.4); HA.stitch(SAYINGS.look, { vol: .9, rate: .82, pan: 0, at: .7 }); } },
  // ---------- seen ----------
  { id: 'edge', name: 'Somebody at the edge', level: 2, kind: 'figure', where: ANY, run() { HA.sfx('creakstep', { vol: .5, rate: .7, pan: far() }); HA.edge(1.3); } },
  { id: 'peep', name: 'A head from below', level: 2, kind: 'face', where: QUIET, run() { HA.peep(2.8); } },
  { id: 'maid', name: 'A different head from below', level: 2, kind: 'face', where: ['result', 'howto', 'cut'], from: 2, run() { HA.peep(1.5, { img: 'n_maid' }); } },
  { id: 'stare', name: 'The listener looks at you', level: 1, kind: 'portrait', where: ['cut'], when: () => HA.has('listener'), run() { const l = HA.line; HA.faces.listener = () => HA.line === l ? 'stare' : (delete HA.faces.listener, null); }, at: { cut: 'c3a', line: 'c3a_02' } },
  { id: 'blank', name: 'No face, for a moment', level: 2, kind: 'portrait', where: ['cut'], when: () => HA.has('speaker', 'blank'), run() { HA.act({ dur: 1.7, start() { HA.faces.speaker = 'blank'; HA.silence(1.7); HA.sfx('nb_dead', { vol: .6, to: 1.5 }); }, undo() { delete HA.faces.speaker; } }); }, at: { cut: 'c1a', line: 'c1a_05' } },
  { id: 'slip', name: 'Another room, for a moment', level: 2, kind: 'room', where: ['cut'], when: () => slipOf[HA.scene] && !(HA.scene === 'longbourn_breakfast'), run() { HA.slip(HA.scene, slipOf[HA.scene], 1.1); }, at: { cut: 'c2a', line: 'c2a_02r' } },
  { id: 'slip2', name: 'Another room, and not so short', level: 2, kind: 'room', where: ['cut'], from: 2, when: () => slipOf[HA.scene] && HA.scene !== 'longbourn_breakfast', run() { HA.slip(HA.scene, slipOf[HA.scene], 2.2, { stare: 'stare' }); }, at: { cut: 'c3a', line: 'c3a_09' } },
  { id: 'curtain', name: 'Behind the curtain', level: 1, kind: 'room', where: ['cut'], when: () => HA.scene === 'longbourn_drawing', run() { creep('longbourn_drawing', 'n_drawing1'); HA.wait(4.2, () => { closer('n_drawing1', 0, 138, 66, 2.6); HA.remark('The curtain had feet. It was a good curtain, and nothing was said.', 3.4); }); }, at: { cut: 'c1a', line: 'c1a_04' } },
  { id: 'drive', name: 'Somebody on the drive', level: 1, kind: 'room', where: ['cut'], when: () => HA.scene === 'longbourn_ext', run() { creep('longbourn_ext', 'n_ext1'); HA.wait(4.2, () => { closer('n_ext1', 42, 166, 72, 2.6); HA.remark('There was a gentleman upon the drive. He had been there since the summer.', 3.4); }); }, at: { cut: 'c1a', line: 'c1a_01' } },
  { id: 'breath_', name: 'Breath on the glass', level: 2, kind: 'body', where: ['cut', 'howto', 'result'], run() { breath(); } },
  { id: 'who', name: '\u201cWho is that by the wall?\u201d', level: 2, kind: 'figure', where: ['cut', 'result', 'howto'], from: 2, run() { HA.stitch(SAYINGS.who, { vol: .85, pan: far() * .6 }); HA.wait(2.1, () => { HA.sfx('nb_dead', { vol: .7, to: 1.6 }); HA.edge(2, { b: 1.05 }); }); } },
  { id: 'out', name: 'All the candles go out', level: 2, kind: 'dark', where: ['cut', 'howto', 'result', 'play'], run() { HA.sfx('nb_snuff', { vol: 1 }); HA.black(2.3); HA.sfx('nb_breath', { vol: 1, at: .5, to: 1.8, pan: far() * .7 }); HA.wait(2.2, () => HA.edge(.9, HA.mode === 'cut' ? {} : { h: 430, y: 64 })); }, at: { game: 'tableau' } },
  { id: 'paw', name: 'The glove is not a glove', level: 2, kind: 'hand', where: ['howto', 'play'], when: () => HA.t - HA.gloved < .3, run() { HA.glove = 3.4; HA.sfx('rustle', { vol: .3, rate: .6 }); }, at: { game: 'lucas' } },
  { id: 'fingers_', name: 'Fingers over the edge', level: 2, kind: 'hand', where: ['cut'], from: 3, when: () => HA.textOf().length < 96, run() { HA.fingers(HA.touch ? HA.touch.x : W / 2, 2.2); }, at: { cut: 'c3a', line: 'c3a_11' } },
  // ---------- words ----------
  { id: 'stay', name: 'SKIP says STAY', level: 1, kind: 'words', where: ['cut'], run() { HA.act({ dur: 3.2, start(a) { a.w = { from: 'SKIP', to: 'STAY', whole: true }; HA.words.push(a.w); }, undo(a) { HA.words = HA.words.filter(w => w !== a.w); } }); } },
  { id: 'word', name: 'One word is another', level: 1, kind: 'words', where: ['cut'], when: () => ahead(Object.keys(ALTERED)), run() { HA.armed.push(function f(l) { const w = ALTERED[l]; if (!w) return; HA.armed.splice(HA.armed.indexOf(f), 1); const rule = { from: w[0], to: w[1] }; HA.words.push(rule); HA.act({ dur: 60, quiet: true, update(dt, a) { if (rule.met && HA.t - rule.met > 1.7 || HA.line !== l) a.t = 99; }, undo() { HA.words = HA.words.filter(q => q !== rule); } }); }); }, at: { cut: 'c3a', line: 'c3a_09' } },
  { id: 'place', name: 'The wrong name of a place', level: 1, kind: 'words', where: ['card', 'howto', 'result'], when: () => !HA.leaving.length, run() { const was = {}; for (const k in LOC) if (PLACES[LOC[k]]) { was[k] = LOC[k]; LOC[k] = PLACES[LOC[k]]; } HA.leaving.push(function f(mode) { if (mode !== 'cut') return; Object.assign(LOC, was); HA.leaving.splice(HA.leaving.indexOf(f), 1); }); }, at: { card: 1 } },
  // ---------- touched ----------
  { id: 'dead', name: 'The button does not answer', level: 2, kind: 'button', where: ['howto', 'result'], run() { dead(() => { HA.wait(1.3, () => HA.sfx('knock1', { vol: 1, rate: .75, pan: far() })); HA.wait(2, () => HA.peep(1.6)); }); }, at: { game: 'tableau' } },
  { id: 'dead2', name: 'The button does not answer; something does', level: 3, kind: 'button', where: ['howto', 'result'], run() { dead(() => { HA.wait(1.7, () => HA.shock('n_face', .5, { say: HA.pick(['Somebody was desired to shut the door.', 'It was generally agreed to have been the wind.']) })); }); }, at: { game: 'matchmaking' } },
  // ---------- and seldom ----------
  { id: 'face', name: 'The face', level: 3, kind: 'shock', where: ['cut', 'card', 'result'], run() { HA.silence(3); HA.wait(1.5, () => HA.shock('n_face', .45, { say: 'Nobody else appeared to have remarked it.' })); }, at: { cut: 'c2a', line: 'c2a_02r' } },
  { id: 'scream', name: 'The other face', level: 3, kind: 'shock', where: ['cut', 'howto'], from: 2, run() { HA.sfx('nb_breath', { vol: .9, pan: 0 }); HA.silence(4); HA.wait(2.4, () => HA.shock('n_face2', .5, { say: 'Mrs. Bennet hoped that it would stay to dinner.' })); }, at: { cut: 'c3a', line: 'c3a_09' } },
  // ---------- it answers ----------
  { id: 'goon', name: '\u201cPray go on.\u201d (when you pause)', level: 2, kind: 'voice', event: 'pause', where: ['pause', 'panel'], run() { HA.act({ dur: 4, any: true, quiet: true, after() { if (OVER || HA.where() === 'pause') HA.stitch(SAYINGS.goon, { vol: 1, rate: .9, pan: far() * .5 }); } }); }, at: { game: 'tableau' } },
  { id: 'back', name: '\u201cThere you are.\u201d (when you come back)', level: 2, kind: 'voice', event: 'back', where: ['cut', 'play', 'howto', 'result', 'title', 'pause', 'panel', 'card'], run() { HA.stitch(SAYINGS.there, { vol: 1, rate: .94, at: .6 }); HA.wait(1.3, () => HA.edge(1.2, HA.mode === 'cut' ? {} : { h: 430, y: 64 })); }, at: { game: 'tableau' } },
];
// the room changes so slowly that nobody could say when
// one part of a picture, much nearer, and going on coming nearer: so that what is in it has certainly been seen
function closer(pic, x, y, w, sec) { HA.act({ dur: sec, behind: 2, start() { HA.sfx('nb_dead', { vol: .8, to: sec }); HA.sfx('creakstep', { vol: .5, rate: .5, at: .3 }); }, draw(a) { const im = IMG[pic]; if (!im) return; const k = 1 - .1 * a.t / sec, ww = w * k, hh = ww * 280 / W, h0 = w * 280 / W; ctx.filter = 'brightness(.72) saturate(.8)'; ctx.drawImage(im, x + (w - ww) / 2, y + (h0 - hh) / 2, ww, hh, 0, 0, W, 280); } }); }
function creep(scene, pic) { HA.act({ dur: 24, quiet: true, start() { HA.slow[scene] = { img: pic, k: 0 }; }, update(dt, a) { const s = HA.slow[scene]; if (s) s.k = clamp(a.t / 7, 0, 1); }, undo() { delete HA.slow[scene]; } }); }
// is one of these lines still to come in this scene
function ahead(ids) { if (!HA.line) return false; const ls = DATA.script.cuts[HA.cutId].flatMap(p => p.lines.map(l => l[0])), i = ls.indexOf(HA.line); return ls.slice(i + 1).some(l => ids.includes(l)); }
// somebody breathes on the glass from the other side: and, when they know it, writes a name in it, for themselves to read
let fog = null;
function breath() {
  const x = inp.x > W / 2 ? 66 : W - 66, y = 190; HA.sfx('nb_breath', { vol: 1, pan: x < W / 2 ? -.6 : .6 }); const name = KNOWN.name && HA.chapter() > 2 ? KNOWN.name : '';
  HA.act({ dur: 6.5, name: 'breath', draw(a) {
    const k = clamp(Math.min((a.t - .5) / 1.3, (6.5 - a.t) / 2.4), 0, 1); if (k <= 0) return; if (!fog) { fog = document.createElement('canvas'); fog.width = 128; fog.height = 96; } const q = Math.round(k * 24); // it comes as breath does: thick in the middle, and in grains at the edge
    if (fog.k !== q) { fog.k = q; const g = fog.getContext('2d'), d = g.createImageData(128, 96), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let j = 0; j < 96; j++) for (let i = 0; i < 128; i++) { const r = Math.hypot((i - 64) / 60, (j - 48) / 44) + .1 * Math.sin(i * .21 + 1) * Math.sin(j * .27) + .05 * Math.sin(i * .5 + j * .3), v = (q / 24 * 1.25 - r) * 2.1, e = (B[(j & 3) * 4 + (i & 3)] + .5) / 16; if (v > e) { const p = (j * 128 + i) * 4, deep = v > .75 + e * .5; d.data[p] = 176; d.data[p + 1] = 190; d.data[p + 2] = 194; d.data[p + 3] = deep ? 150 : 96; } } g.putImageData(d, 0, 0); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(fog, x - 64, y - 44); ctx.imageSmoothingEnabled = true;
    if (name && a.t > 2.2) { const n = Math.min(name.length, Math.floor((a.t - 2.2) / .22) + 1), f = { size: Math.min(27, 27 * 96 / measure(name, { size: 27, italic: true })), italic: true }; ctx.save(); ctx.translate(x, y + 12); ctx.scale(-1, 1); const w = measure(name, f); txt(name.slice(0, n), -w / 2, 0, { ...f, color: '#23292b', shadow: false, a: k * .85 }); ctx.restore(); }
  } });
}
// what it answers: the game made to wait; and sound turned off
{
  let was = '';
  const fx = fxUpdate; fxUpdate = dt => { const w = HA.where(); if (w !== was) { if ((w === 'pause' || w === 'panel' && HA.mode === 'cut') && was !== 'pause' && was !== 'panel' && KNOWN.warned && !HA.trial) { const m = LOOSE.find(m => m.id === 'goon'); if (!KNOWN.used.includes('goon') && HA.rand() < .4) HA.fire(m); } was = w; } fx(dt); };
}
HA.always.push({ from: 'ALL SOUND IS OFF', to: 'YOU WILL STILL HEAR IT', whole: true, when: () => KNOWN.warned }); // it is only a label. When it is off, it is off
HA.always.push({ from: 'It will be a little easier this time.', to: 'It will be a little nearer this time.', whole: true });
// the first picture of all is too soon for the lot to fall on it: so it has a chance of its own, and a certainty when the story is told again
{ const c0 = Cut; Cut = (id, ...a) => { const m = c0(id, ...a); if (id === 'c1a' && KNOWN.warned && !HA.trial && (KNOWN.ended || HA.rand() < .4)) HA.next = () => { creep('longbourn_ext', 'n_ext1'); if (!KNOWN.ever.includes('drive')) KNOWN.ever.push('drive'); }; return m; }; }

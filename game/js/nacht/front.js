// front.js: what stands before the story: the warning, the name, the title, the end; how much of the story there is; and the hidden list of every moment
'use strict';
// ---------- as much of it as is made ----------
{
  const only = ['teacoffee', 'yesmama', 'matchmaking', 'tableau', 'everybody', 'parlour', 'lucas', 'meadow', 'sash', 'devotions', 'soup', 'needle', 'ceremonies', 'reel', 'sitting', 'corner', 'lamp', 'manners', 'pane', 'plan', 'sea', 'fishing', 'pails', 'below', 'quarter', 'shoot', 'shutup', 'shadow', 'inattentive', 'room'], keep = (a, f) => { const k = a.filter(f); a.length = 0; a.push(...k); };
  { const i = FLOW.findIndex(s => s.cut === 'c7c'); if (i >= 0) FLOW.splice(i, 2); } // nobody is taken home from Netherfield in this one
  { const i = FLOW.findIndex(s => s.card === NACHT.last); if (i >= 0) FLOW.splice(i); if (!FLOW[FLOW.length - 1].end) FLOW.push({ end: true }); } CHAPTERS.length = NACHT.last;
  FLOW.splice(FLOW.findIndex(s => s.card === 10), 0, { left: true }); // (a place kept, where the drawer used to open by itself: so that whoever is past it finds their place again)
  FLOW.splice(FLOW.findIndex(s => s.card === 15), 0, { lawn: true }); // nor does Chapter XV: there is the window (farther.js)
  FLOW.splice(FLOW.findIndex(s => s.card === 20), 0, { supper: true }); // nor Chapter XX: supper has been laid (indoors.js)
  FLOW.splice(FLOW.findIndex(s => s.cut === 'c19b') + 1, 0, { game: 'shutup' }); // and there is the house to be shut up (shutting.js)
  { const s0 = stepMode; stepMode = (i, from) => { const s = FLOW[i], m = s.left ? f => f() : s.lawn ? Lawn : s.supper ? Supper : null; if (!m) return s0(i, from); SAVE.put(i + 1); return m(() => stepMode(i + 1)); }; }
  keep(GAME_LIST, g => g && only.includes(g[0])); for (const [id, r] of [['everybody', 'II'], ['lucas', 'III'], ['soup', 'V'], ['ceremonies', 'VI']]) GAME_LIST.find(g => g[0] === id)[1] = r; // each belongs to its chapter
  GAME_LIST.sort((a, b) => only.indexOf(a[0]) - only.indexOf(b[0])); GAME_IDS.length = 0; GAME_IDS.push(...GAME_LIST.map(g => g[0])); GAMES_PER.length = 0; GAMES_PER.push(GAME_LIST.slice(0, 9), GAME_LIST.slice(9, 17), GAME_LIST.slice(17, 22), GAME_LIST.slice(22)); HA.never.push('MORE GAMES');
  for (const k in KEEPS) if (k !== 'list' && !only.includes(k)) delete KEEPS[k]; keep(KEEP_IDS, k => KEEPS[k]); keep(KEEP_GAMES, k => KEEPS[k]);
  KEEP_AT.length = 0; KEEP_IDS.forEach((k, i) => KEEP_AT.push({ k, x: 34.5 + i % 6 * 29.4, y: 82 + Math.floor(i / 6) * 41, s: 26, w: 29 })); // one-and-thirty things, six to a row
  Object.assign(KEEPS.teacoffee, { 2: 'It is warm. Somebody has only just put it down.' }); KEEPS.yesmama[2] = 'There is less in it than when you opened the drawer.'; KEEPS.matchmaking[2] = 'It has been kept moving, in the dark, so as not to be missed.'; KEEPS.tableau[2] = 'There is still something under it.';
  KEEPS.parlour[2] = 'It turned, a moment ago.'; KEEPS.meadow[2] = 'There are two sets of prints in the mud upon it.'; KEEPS.sash[2] = 'It has been tried from the outside.'; KEEPS.devotions[2] = 'The page it is open at was not there before.'; KEEPS.soup[2] = 'It has been counted. There is one too many.';
  KEEPS.needle[2] = 'It does not point north. It points at whoever opens the drawer.'; KEEPS.ceremonies[2] = 'It has been closed into a fist.'; KEEPS.reel[2] = 'It has taken root in the bottom of the drawer.'; KEEPS.everybody[2] = 'Hold it up. No, not towards the room.'; KEEPS.lucas[2] = 'It is the one you were about to play.';
  KEEPS.sitting[2] = 'It has been lit since. Not by you.'; KEEPS.corner[2] = 'It is for you. Nobody was let in.'; KEEPS.lamp[2] = 'They are shut upon something.';
  KEEPS.manners[2] = 'It has been unfolded again. There is another line.'; KEEPS.pane[2] = 'There is somebody in it. It is too small to see who.'; KEEPS.plan[2] = 'It is a little farther down the sheet than it was.'; KEEPS.sea[2] = 'It has been answered. They are on their way up.'; KEEPS.fishing[2] = 'Do not look inside. He is still using it.';
  KEEPS.pails[2] = 'It is full again. Nobody has filled it.'; KEEPS.below[2] = 'Hold it to your ear. That is not Lydia.'; KEEPS.quarter[2] = 'It has been opened since. There is a finger-mark in the dust, and it is yours.'; KEEPS.shoot[2] = 'It did not come off the bird.'; KEEPS.shadow[2] = 'It is blank on both sides. It was not, this morning.';
  KEEPS.inattentive[2] = 'It has been unfastened. That was done from underneath.'; KEEPS.room[2] = 'It has not dried; and it is not empty.';
  Object.defineProperty(KEEPS.list, 2, { get: () => 'The last thing upon it is you.' });
  esteem = n => n >= GAME_IDS.length * 3 ? 'Every candle is lit. It prefers them out.' : n >= 45 ? 'You are very much spoken of. Not up stairs.' : n >= 9 ? 'You have been noticed.' : n > 0 ? 'Not yet much spoken of.' : 'Win a game to light a candle.';
}
// ---------- its pictures and sounds ----------
HA.ready = false;
HA.load = (async () => {
  const P = ['title', 'title1', 'title2', 'ext1', 'drawing', 'drawing1', 'breakfast', 'assembly', 'carpet', 'party', 'lucas', 'rooms1', 'rooms2', 'under', 'face', 'face2', 'hole', 'grip_l', 'grip_r', 'lean', 'hedge', 'hat', 'niche', 'seat', 'wick', 'leaf', 'spoon', 'edge', 'peep', 'maid', 'sugarbowl', 'creamjug', 'teapot', 'coffeepot', 'ports', 'nobody', 'mudmap', 'mudarms', 'seamap', 'print_l', 'print_r', 'eye', 'pupil', 'longarm', 'neck', 'netherfield_drawing', 'longbourn_dining', 'meryton', 'phillips_party', 'nf_ball', 'win1', 'win2', 'win3', 'lit', 'fold1', 'fold2', 'fold3', 'fold4', 'rosings', 'gallery', 'yellow', 'plan', 'sash', 'garden', 'relief', 'throat', 'card', 'edge_hat', 'edge_bow', 'edge_hand', 'landlady', 'caller', 'callroom', 'sitter', 'linen', 'ledger', 'supper', 'plume_BINGLEY', 'plume_JANE', 'smile', 'boards', 'gaps', 'below', 'company', 'stubble', 'runner', 'planks', 'batten', 'bolt', 'loop', 'staple', 'escut', 'key', 'keyend', 'in_mrsb', 'in_mrsb_m', 'in_collins', 'in_eliz', 'in_eliz_m', 'in_lid', 'in_jaw', 'in_ceiling', 'in_ceiling_m'].map(n => 'n_' + n);
  await Promise.all(P.map(n => loadImage(`assets/nacht/${n}.png`).then(im => { if (im) IMG[n] = im; })));
  loadImage('assets/nacht/k_shutup.png').then(im => { if (im) IMG.k_shutup = im; });
  if (IMG.n_ports) ['stare', 'blank'].forEach((k, r) => ['MRSB', 'JANE', 'KITTY', 'MRB', 'ELIZ', 'CHAR', 'DARCY', r ? 'LONG' : 'SIRW'].forEach((ch, i) => { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(IMG.n_ports, -i * 128, -r * 128); IMG[`port/${ch}_${k}`] = c; }));
  IMG['port/NOBODY_rest'] = IMG.n_nobody; HA.base.title = HA.base.title_now = 'n_title'; HA.ready = true;
  await Promise.all(['breath', 'scratch', 'hum', 'shock', 'drag', 'wet', 'dead', 'heart', 'tooth', 'door', 'snuff', 'strike', 'presently', 'maria'].map(n => AU.load(HA.url('nb_' + n))).concat(Object.values(SAYINGS).flat().map(s => AU.load(AU.voUrl(s[0])))));
})();
// ---------- how long it was left alone ----------
const GONE = (() => {
  const s = KNOWN.seen ? (Date.now() - KNOWN.seen) / 1000 : 0, say = (n, w) => `You were gone ${n === 1 ? (w === 'hour' ? 'an' : 'a') : n} ${w}${n > 1 ? 's' : ''}.`; KNOWN.visits++; KNOWN.save();
  return s < 180 ? '' : s < 5400 ? say(Math.round(s / 60), 'minute') : s < 129600 ? say(Math.round(s / 3600), 'hour') : say(Math.round(s / 86400), 'day');
})();
const CAME = location.hash === '#in', out = () => { AU.ambience('none'); AU.music('none', .4); go(() => { location.href = 'index.html'; return { update() { }, draw() { rect(0, 0, W, H, '#050403'); } }; }); }; if (CAME) KNOWN.warned = false; // let in at the window of the other game's title page (js/door.js): it is told again what is in here, and there is a way back
const wordy = n => n < 13 ? ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][n] : String(n);

// ---------- the warning. It is meant ----------
function Warning() {
  let t = 0; AU.music('none'); AU.ambience('none'); HA.nextMode = 'front';
  const BODY = ['This is the frightening version. There are sudden pictures and loud sounds, and some of it is unpleasant.', 'Now and then it will pretend to misbehave. It is only pretending. You can pause or leave whenever you like.', 'What it learns about you stays on this device.'];
  return { update(dt) { t += dt; }, draw() {
    rect(0, 0, W, H, '#050403'); const a = clamp(t * 1.2, 0, 1); txt(NACHT.name, W / 2, 56, { align: 'center', size: 38, italic: true, color: INK, a }); rect(W / 2 - 26, 70, 52, .6, GOLD, a * .7);
    let y = 97; BODY.forEach((s, i) => { even(s, 186, { size: 12.5 }).forEach(l => { txt(l, W / 2, y, { align: 'center', size: 12.5, color: '#e0d5bc', a: clamp(t * 1.2 - i * .5, 0, 1) }); y += 16; }); y += 9; });
    txt('Best with headphones, in the dark.', W / 2, y + 3, { align: 'center', size: 12.5, italic: true, color: GOLD, a: clamp(t * 1.2 - 1.6, 0, 1) }); if (t < 1.6) return;
    if (!HA.ready) { txt('A candle is being put out...', W / 2, 318, { align: 'center', size: 12, italic: true, color: DIM }); return; }
    const on = soft => { KNOWN.soft = soft; KNOWN.warned = true; KNOWN.save(); AU.unlock(); go(KNOWN.name ? Title : Announce); };
    const Y = CAME ? [280, 317, 351] : [292, 334]; if (button({ x: 20, y: Y[0], w: W - 40, h: CAME ? 32 : 34 }, 'I UNDERSTAND', { size: 14, pulse: true })) on(false); else if (button({ x: 20, y: Y[1], w: W - 40, h: CAME ? 29 : 34 }, 'WITHOUT THE SHOCKS', { size: 12.5, color: '#d0c2a4' })) on(true); else if (CAME && button({ x: 20, y: Y[2], w: W - 40, h: 27 }, 'LET ME OUT', { size: 12, color: '#d0c2a4' })) out();
  } };
}
// ---------- by what name ----------
function Announce() {
  let t = 0, s = '', done = 0, ans = ''; HA.nextMode = 'front'; const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat('\u2190');
  const press = k => { AU.sfx('quill', .5, rnd(.9, 1.1)); if (k === '\u2190') s = s.slice(0, -1); else if (s.length < 10) s += s ? k.toLowerCase() : k; };
  const end = n => { KNOWN.name = n; KNOWN.asked = true; KNOWN.save(); done = .001; ans = n ? `${n}. Thank you.` : 'Very well.'; HA.sfx(n ? 'quill' : 'nb_strike', { vol: .8 }); if (n) HA.wait(1.5, () => HA.stitch(SAYINGS.thanks, LOW)); };
  return { update(dt) { t += dt; if (done) { done += dt; if (done > 4 && done - dt <= 4) go(Title); return; } for (const k of KEYS) if (inp.hit['Key' + k]) press(k); if (inp.hit.Backspace) press('\u2190'); }, draw() {
    rect(0, 0, W, H, '#050403'); const a = clamp(t, 0, 1);
    if (done) { const b = clamp(done * 1.5, 0, 1); txt(ans, W / 2, 176, { align: 'center', size: 19, italic: true, color: INK, a: b }); txt(KNOWN.name ? 'It has been written down.' : 'We shall find it out.', W / 2, 202, { align: 'center', size: 14, italic: true, color: GOLD, a: clamp(done * 1.5 - 1.8, 0, 1) }); return; }
    even('By what name shall you be announced?', 180, { size: 17, italic: true }).forEach((l, i) => txt(l, W / 2, 42 + i * 21, { align: 'center', size: 17, italic: true, color: INK, a }));
    rect(38, 114, W - 76, .8, GOLD, a * .8); txt(s + (Math.floor(t * 2) % 2 ? '|' : '\u2009'), W / 2, 108, { align: 'center', size: 26, italic: true, color: '#ffe8c0', a });
    KEYS.forEach((k, i) => { const r = { x: 8 + i % 7 * 28.7, y: 132 + Math.floor(i / 7) * 34, w: 27, h: 31 }; if (button(r, k, { size: 15, a: Math.max(.51, a) })) press(k); });
    if (s && button({ x: 20, y: 280, w: W - 40, h: 34 }, 'THAT IS MY NAME', { size: 14, pulse: true })) end(s); if (button({ x: 20, y: 326, w: W - 40, h: 32 }, 'I HAD RATHER NOT SAY', { size: 12, color: '#d0c2a4' })) end('');
  } };
}
// ---------- the title ----------
{
  const only = w => HA.always.push({ whole: true, when: () => HA.mode === 'title' || HA.mode === '', ...w });
  only({ from: 'Things Not Spoken Of', to: NACHT.name, o: { size: 28 } }); only({ from: 'and', to: '' }); only({ from: 'Things', to: NACHT.name, o: { size: 54 }, dy: 13 }); only({ from: 'Not Spoken Of', to: 'and Things Not Spoken Of', o: { size: 13.5, color: '#d8c8a8' }, dy: 3 }); only({ from: 'A Romance, notwithstanding', to: 'Chapters I to XXIII', o: {}, dy: 16 });
  // the other game's title is a spring morning that darkens as it is read. This one was never anything but night
  { const set0 = TitlePic.set, look0 = TitlePic.look, night = q => Object.assign(q, { flash: 0, figure: false, second: false, under: false, every: false }); TitlePic.set = () => night(set0(23)); TitlePic.look = () => night(look0(23)); }
  const title = Title; Title = open => {
    if (!KNOWN.warned) return Warning(); if (!KNOWN.asked) return Announce();
    HA.base.title = HA.base.title_now = KNOWN.ended ? 'n_title2' : SAVE.max > 0 ? 'n_title1' : 'n_title'; let hold = 0;
    HA.titleOver = dt => { // hold the name of it for two seconds, and there is a list
      if (HA.modeT > 1.5 && GONE && !open && !OVER) txt(GONE, W / 2, 26, { align: 'center', size: 12, italic: true, color: '#c8b896', halo: true, a: clamp(HA.modeT * .7 - 1.4, 0, 1) });
      hold = inp.down && !OVER && Math.hypot(inp.x - W / 2, (inp.y - 95) * 1.4) < 70 ? hold + dt : 0; if (hold > 1.8) { hold = -99; AU.sfx('drawer', .8); inp.down = false; over(PUBLIC ? keptPanel() : momentsPanel()); }
    };
    const M = title(open); if (CAME) { const draw = M.draw; let t = 0; const up = M.update; M.update = dt => { t += dt; up(dt); }; M.draw = () => { draw(); if (t > 1.4 && !OVER && !(M.sub && M.sub()) && button({ x: W - 84, y: 5, w: 79, h: 24 }, 'LET ME OUT', { size: 11, pad: 4, fill: 'rgba(12,10,9,.8)' })) out(); }; } return M;
  };
}
const card0 = Card; Card = (c, d) => { if (c === 1 && KNOWN.invited) HA.nextOver = () => txt('You said that it might come up.', W / 2, 338, { align: 'center', size: 13, italic: true, color: '#b8a888', a: clamp(Math.min(HA.modeT - 2.3, 1), 0, 1) }); return card0(c, d); };
// told from the beginning, everything may happen again; what has not been met with comes first
const step0 = stepMode; stepMode = (i, from) => { if (i === 0) { KNOWN.used = []; KNOWN.stays = KNOWN.phone = KNOWN.msgs = KNOWN.pics = KNOWN.calls = 0; HA.D.shocks = {}; HA.D.plan = {}; HA.D.prog = {}; KNOWN.save(); } return step0(i, from); };

// in the games one is invited to, LOOK BACK has to know where in the story that was
const lines0 = linesSoFar; linesSoFar = (step, upTo) => lines0(step >= 0 ? step : Math.max(0, FLOW.findIndex(s => window.__G && s.ask === __G.cfg.id)), upTo);

// ---------- the end ----------
const TheEnd = () => {
  let t = 0; HA.nextMode = 'end'; AU.music('none', 2); AU.ambience('wind', .7); KNOWN.ended = true; KNOWN.save(); HA.base.title = HA.base.title_now = 'n_title2'; const m = Math.max(1, Math.round(KNOWN.minutes)), L = [`You have been here ${wordy(m)} minute${m > 1 ? 's' : ''}.`, `You have touched the glass ${KNOWN.touches} times.`, KNOWN.stays ? 'Lady Catherine has not taken leave of you.' : KNOWN.sent ? `You sent ${wordy(KNOWN.sent)} away. ${KNOWN.sent > 1 ? 'They have' : 'He has'} not gone far.` : KNOWN.under ? 'You looked under the table.' : 'You sent nobody away.', 'You have been asked to stay.'];
  return { update(dt) { t += dt; }, draw() {
    drawScene('title', t * .5, { at: t }); rect(0, 0, W, H, '#050403', .5); const a = clamp(t * .5, 0, 1); txt('End of the', W / 2, 60, { align: 'center', size: 15, italic: true, color: INK, a }); txt('Twenty-third Chapter', W / 2, 86, { align: 'center', size: 22, italic: true, color: INK, a }); rect(W / 2 - 26, 98, 52, .6, GOLD, a * .7);
    let y = 128; L.forEach((s, i) => { even(s, 184, { size: 14, italic: true }).forEach(l => { txt(l, W / 2, y, { align: 'center', size: 14, italic: true, color: i === 3 ? GOLD : '#e0d5bc', halo: true, a: clamp(t - 1.5 - i * 1.5, 0, 1) }); y += 17; }); y += 8; });
    ['After Jane Austen. Pixel art made with PixelLab.', 'Voices made with ElevenLabs. Type: IM Fell.'].forEach((l, i) => txt(l, W / 2, 364 + i * 13, { align: 'center', size: 11, italic: true, color: '#a89a7e', a })); drawPost(); if (t > 8.5 && button({ x: W / 2 - 70, y: 312, w: 140, h: 32 }, 'YOU MAY GO', { size: 14, pulse: true })) go(Title);
  } };
};

End = () => Below(TheEnd); // but first somebody has to go down upon his knees, and listen: see asked.js

// ---------- the hidden list: every moment, to be looked at by itself ----------
// in the copy for the public there is no list; only what it has been told, and may be told again
function keptPanel() {
  let sure = false; // it is asked once more: everything goes
  return { draw() {
    rect(0, 0, W, H, '#050403', .96); box(20, 84, W - 40, 210); txt(KNOWN.name || 'Nobody', W / 2, 116, { align: 'center', size: 22, italic: true, color: INK }); txt(sure ? 'Your name, and your place, and your things.' : 'It has been written down.', W / 2, 134, { align: 'center', size: 12.5, italic: true, color: '#d0c2a4' });
    if (button({ x: 34, y: 148, w: W - 68, h: 30 }, KNOWN.soft ? 'WITHOUT THE SHOCKS' : 'WITH THE SHOCKS', { size: 12 })) { KNOWN.soft = !KNOWN.soft; KNOWN.save(); }
    if (button({ x: 34, y: 183, w: W - 68, h: 30 }, 'ANOTHER NAME', { size: 12 })) { over(null); go(Announce); }
    if (button({ x: 34, y: 218, w: W - 68, h: 30 }, sure ? 'YES. ALL OF IT' : 'FORGET ME', { size: 12, pulse: sure })) { if (!sure) { sure = true; return; } for (const k of ['known', 'tnso_save', 'tnso_max', 'tnso_best', 'tnso_drawer']) STORE.removeItem(k); KNOWN.save = () => { }; location.reload(); }
    if (button({ x: 34, y: 253, w: W - 68, h: 30 }, 'BACK', { size: 12, color: '#d0c2a4' }) || inp.hit.Escape) over(null);
  } };
}
let momentsPage = 0;
function showMoment(m) {
  const loose = LOOSE.includes(m), at = m.at || (m.where.includes('cut') ? { cut: 'c1a', line: 'c1a_05' } : { game: 'tableau' }); HA.trial = loose ? { m } : null; HA.D.pending = null; HA.D.wait = Math.max(HA.D.wait, 60); FREE = true; over(null);
  
  go(() => { if (at.cut) return stepMode(FLOW.findIndex(s => s.cut === at.cut), at.line); if (at.lawn) return Lawn(() => Title()); if (at.supper) return Supper(() => Title()); if (at.below) return Below(() => Title()); if (at.card !== undefined) return stepMode(cardStep(at.card)); FREE = true; return GAMES[at.game](() => go(() => Title())); });
}
function momentsPanel() {
  const ALL = FIXED.list.concat(LOOSE), N = 9, pages = Math.ceil(ALL.length / N); let sure = false; const P = { draw() {
    rect(0, 0, W, H, '#050403', .96); txt('Every Moment', W / 2, 20, { align: 'center', size: 15, sc: true, color: GOLD }); txt(momentsPage * N < FIXED.list.length ? 'Those with their own place in the story' : 'Those that come when they like', W / 2, 34, { align: 'center', size: 11, italic: true, color: '#d0c2a4' });
    ALL.slice(momentsPage * N, momentsPage * N + N).forEach((m, i) => { const r = { x: 8, y: 41 + i * 28.5, w: W - 16, h: 26 }, f = { size: 12 }, s = m.name, has = KNOWN.ever.includes(m.id), hit = button(r, '', {}), z = Math.min(12, 12 * (W - 48) / measure(s, f)); txt(s, 15, r.y + (m.tip ? 12 : 17), { size: m.tip ? Math.min(11.5, z) : z, color: m.level === 3 ? '#ffb09a' : INK }); if (m.tip) txt(m.tip, 15, r.y + 22.5, { size: 10.5, italic: true, color: '#b8aa8c' }); if (has) txt('\u2713', W - 17, r.y + 17, { align: 'center', size: 11, color: GOLD }); if (hit) { AU.unlock(); showMoment(m); } });
    const b = (x, w, y, s, o) => button({ x, y, w, h: 24 }, s, { size: 10.5, ...o });
    if (b(8, 64, 300, KNOWN.soft ? 'GENTLER' : 'SHOCKS')) { KNOWN.soft = !KNOWN.soft; KNOWN.save(); } if (b(76, 64, 300, 'ALL AGAIN')) { KNOWN.used = []; KNOWN.save(); HA.D.plan = {}; HA.D.prog = {}; } if (b(144, 64, 300, 'NEW NAME', { size: 9.5 })) { over(null); go(Announce); }
    if (b(8, 200, 327, sure ? 'YES. ALL OF IT' : 'FORGET EVERYTHING ABOUT ME', { color: '#d0c2a4' })) { if (!sure) { sure = true; return; } for (const k of ['known', 'tnso_save', 'tnso_max', 'tnso_best', 'tnso_drawer']) STORE.removeItem(k); KNOWN.save = () => { }; location.reload(); }
    if (b(8, 98, 354, 'BACK') || inp.hit.Escape) over(null); else if (b(110, 98, 354, `MORE (${momentsPage + 1} OF ${pages})`)) momentsPage = (momentsPage + 1) % pages;
  } }; return P;
}

// flow.js: title, chapter cards, story order, saving, the end
'use strict';
let MODE = null;
function setMode(m) { MODE = m; OVER = null; inp.grace = .3; clearPops(); }
// fade out, switch, fade in. need: the step it goes to, so that no more is waited for than that step wants (stock.js); true: wait for nothing
function go(make, need) {
  if (FX.fadeCb) return;
  if (FX.fade >= 1) FX.fade = .99; // it is black already: there must still be something left to darken, or what comes after would never be reached
  FX.fadeTo = 1; FX.fadeSpd = 2.2;
  FX.fadeCb = () => { AU.stopVoice(); setMode((typeof Stock !== 'undefined' && need !== true && make !== Title && Stock.wait(make, need)) || make()); FX.fadeTo = 0; FX.fadeSpd = 1.6; };
}

const CHAPTERS = [
  { n: 'Chapter the First', title: 'Three Little Strokes', line: 'In which a knock is answered with a question.' },
  { n: 'Chapter the Second', title: 'Tolerable', line: 'In which Elizabeth keeps her seat.' },
  { n: 'Chapter the Third', title: 'The North Parlour', line: 'In which Sir William opens a door.' },
  { n: 'Chapter the Fourth', title: 'The Lower Meadows', line: 'In which Elizabeth does not stop.' },
  { n: 'Chapter the Fifth', title: "The Patron's Place", line: 'In which a place is laid for one who never comes.' },
  { n: 'Chapter the Sixth', title: 'At This Distance', line: 'In which Mr. Wickham puts his foot down.' },
  { n: 'Chapter the Seventh', title: 'The Northern Reel', line: 'In which Elizabeth is told where to look.' },
  { n: 'Chapter the Eighth', title: 'The Disposal of the Key', line: 'In which Charlotte says yes.' },
  { n: 'Chapter the Ninth', title: 'Thirteen Minutes', line: 'In which Jane makes an acquaintance.', vol: 'Volume the Second' },
  { n: 'Chapter the Tenth', title: 'A Lamp for Miss\u00a0de\u00a0Bourgh', line: 'In which somebody sits up.', vol: 'Volume the Second' },
];
const FLOW = [
  { card: 0 }, { cut: 'c1a' }, { game: 'teacoffee' }, { cut: 'c1b' }, { game: 'yesmama' },
  { card: 1 }, { cut: 'c2a' }, { game: 'matchmaking' }, { cut: 'c2m' }, { cut: 'c2b' }, { game: 'tableau' }, { cut: 'c2t' }, { ask: 'everybody' },
  { card: 2 }, { cut: 'c3a' }, { game: 'parlour' }, { cut: 'c3b' }, { ask: 'lucas' },
  { card: 3 }, { cut: 'c4a' }, { game: 'meadow' }, { cut: 'c4b' }, { game: 'sash' }, { cut: 'c4c' },
  { card: 4 }, { cut: 'c5a' }, { game: 'devotions' }, { cut: 'c5b' }, { ask: 'soup' },
  { card: 5 }, { cut: 'c6a' }, { game: 'needle' }, { cut: 'c6b' }, { ask: 'ceremonies' },
  { card: 6 }, { cut: 'c7a' }, { game: 'reel' }, { cut: 'c7b' }, { cut: 'c7c', since: 1 }, { game: 'carriage', since: 1 },
  { card: 7 }, { cut: 'c8a' }, { game: 'sitting' }, { cut: 'c8b' },
  { card: 8 }, { cut: 'c9a' }, { game: 'corner' }, { cut: 'c9b' },
  { card: 9 }, { cut: 'c10a' }, { game: 'lamp' }, { cut: 'c10b' },
  { end: true },
];
const stepKey = s => s.card !== undefined ? 'card' + s.card : s.cut || s.game || (s.ask ? 'ask_' + s.ask : '');
const SAVE = {
  // the place, by name, so that it is still right if steps are added to the story: 'card3', 'meadow', or a scene and its line, 'c4b c4b_07'.
  // Older saves hold the number of a chapter card.
  read() {
    const s = STORE.getItem('tnso_save') || '', [k, line] = s.split(' ');
    if (/^\d+$/.test(s)) { const f = FLOW.filter(q => !q.ask && !q.since)[+s]; return { step: f && f.card !== undefined ? FLOW.indexOf(f) : -1 }; } // counted before there were invitations, or a last carriage
    return { step: k ? FLOW.findIndex(f => stepKey(f) === k) : -1, line };
  },
  get step() { return SAVE.read().step; },
  put(i, line) { STORE.setItem('tnso_save', stepKey(FLOW[i]) + (line ? ' ' + line : '')); },
  get max() { return Math.min(+(STORE.getItem('tnso_max') || -1) || 0, CHAPTERS.length - 1); },
  set max(v) { STORE.setItem('tnso_max', Math.max(v, SAVE.max)); },
};

function stepMode(i, from) {
  const s = FLOW[i]; const next = () => go(() => stepMode(i + 1), i + 1);
  if (!s.end) SAVE.put(i, s.cut && from);
  if (s.card !== undefined) { SAVE.max = s.card; return Card(s.card, next); }
  if (s.cut) return Cut(s.cut, next, { step: i, from, onLine: id => SAVE.put(i, id) });
  if (s.game) { FREE = false; return GAMES[s.game](next); }
  // an invitation: not made again to somebody who has already won it
  if (s.ask) return BEST.get(s.ask) ? stepMode(i + 1) : Invite(s.ask, () => go(() => { FREE = false; return GAMES[s.ask](next); }), next);
  STORE.removeItem('tnso_save'); STORE.setItem('tnso_done', '1'); // the picture behind the title is as it was meant to be
  return End();
}
function startAt(i) { go(() => stepMode(i), i); }
const chapterOf = i => { while (FLOW[i].card === undefined) i--; return FLOW[i].card; };
// going anywhere else gives up the saved place: ask first
function startAsk(i) {
  const at = SAVE.step; if (at < 0 || at === i) return startAt(i);
  over(askPanel({ head: i ? `Go to Chapter ${ROMAN[chapterOf(i)]}?` : 'Begin again?', body: [`Your place in Chapter\u00a0${ROMAN[chapterOf(at)]} will be lost.`, 'Your chapters and candles are kept.'], no: 'KEEP MY PLACE', yes: i ? 'GO TO CHAPTER ' + ROMAN[chapterOf(i)] : 'BEGIN AGAIN', onYes: () => startAt(i) }));
}
function cardStep(c) { return FLOW.findIndex(s => s.card === c); }

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
function Card(c, onDone) {
  const ch = CHAPTERS[c]; let t = 0, out = false;
  AU.music('none', 1.2); AU.ambience('none'); AU.sfx('page', .7);
  const M = {};
  M.update = dt => { t += dt; if (!out && (t > (ch.note || ch.of ? 8.5 : 5.2) || (t > 1 && tapped()))) { out = true; onDone(); } };
  M.draw = () => {
    rect(0, 0, W, H, '#0b0907');
    const a = clamp(t * .8, 0, 1);
    ctx.save(); ctx.globalAlpha = a * .25; drawScene('title', TIME * .5, { at: TIME }); ctx.restore();
    rect(0, 0, W, H, '#0b0907', .5);
    txt(ch.vol || 'Volume the First', W / 2, 112, { align: 'center', size: 12, sc: true, color: DIM, a });
    txt(ch.n, W / 2, 144, { align: 'center', size: 14, sc: true, color: GOLD, a });
    rect(W / 2 - 26, 156, 52, .6, GOLD, a * .7);
    const TS = { size: 25, italic: true }, LS = { size: 13, italic: true }, lines = even(ch.title, 200, TS), sub = even(ch.line, 190, LS);
    lines.forEach((l, i) => txt(l, W / 2, 190 + i * 28, { align: 'center', ...TS, color: INK, a: clamp(t * .8 - .3, 0, 1) }));
    if (ch.note) even(ch.note, 180, { size: 12, italic: true }).forEach((l, i) => txt(l, W / 2, 326 + i * 15, { align: 'center', size: 12, italic: true, color: '#d0c2a4', a: clamp(t * .8 - 1.2, 0, 1) }));
    let oy = 294; if (ch.of) ch.of.forEach((s, k) => {   // what each of them thinks of the other just now: opinions.js
      const S = { size: 12.5, italic: true }, ls = even(s, 192, S), y = oy, b = clamp(t * 1.2 - 2 - k * 1.5, 0, 1);
      txt(k ? 'Mr. Darcy, of Elizabeth' : 'Elizabeth, of Mr. Darcy', W / 2, y, { align: 'center', size: 10.5, sc: true, color: GOLD, a: b * .85 }); ls.forEach((l, i) => txt(l, W / 2, y + 14 + i * 13.5, { align: 'center', ...S, color: '#e4d6b8', a: b })); oy += 27 + ls.length * 13.5; });
    sub.forEach((l, i) => txt(l, W / 2, 192 + lines.length * 28 + i * 16, { align: 'center', ...LS, color: '#c8b896', a: clamp(t * .8 - .9, 0, 1) }));
    drawPost();
  };
  return M;
}

// every mini-game, playable on its own from the title screen
const GAME_LIST = [
  ['teacoffee', 'I', 'Tea or Coffee'], ['yesmama', 'I', 'Yes, Mama'],
  ['matchmaking', 'II', 'Matchmaking'], ['tableau', 'II', "Elizabeth's Account"],
  ['parlour', 'III', 'The Repeating Rooms'], ['meadow', 'IV', 'The Lower Meadows'],
  ['sash', 'IV', 'The Sash'], ['devotions', 'V', 'Original Readings'],
  ['needle', 'VI', 'The Needle'], ['reel', 'VII', 'The Northern Reel'], ['carriage', 'VII', 'The Last Carriage'], ['sitting', 'VIII', 'Sitting Up'],
  ['corner', 'IX', 'The Person in the Corner'], ['lamp', 'X', 'A Lamp for Miss de Bourgh'],
  null, // bonus games, not in the story
  ['everybody', '\u2766', 'Where Is Everybody?'], ['lucas', '\u2766', 'Lady Lucas Deals'],
  ['soup', '\u2766', 'A Little Soup, a Little Fish'], ['ceremonies', '\u2766', 'The Master of Ceremonies'],
];
const GAME_IDS = GAME_LIST.filter(Boolean).map(g => g[0]);
const playFree = id => go(() => { FREE = true; gamesPage = Math.max(0, GAMES_PER.findIndex(p => p.some(g => g && g[0] === id))); return GAMES[id](() => go(() => Title(PUBLIC ? 'drawer' : 'games'))); });
// has the story come as far as this game?
const reached = id => { const i = FLOW.findIndex(s => s.game === id || s.ask === id), c = i < 0 ? 0 : chapterOf(i); return !!BEST.get(id) || !!STORE.getItem('tnso_done') || c < SAVE.max || SAVE.step > i; };
let gamesPage = 0; // the page of the list last looked at
const GAMES_PER = [GAME_LIST.slice(0, 8), GAME_LIST.slice(8)];
function nextGame(id) { playFree(GAME_IDS[(GAME_IDS.indexOf(id) + 1) % GAME_IDS.length]); }
// what the neighbourhood says of her, by candles lit
function esteem(n) {
  const of = GAME_IDS.length * 3; return n >= of * .94 ? 'Truly accomplished. Lady Catherine has been told.' : n >= of * .74 ? 'Greatly accomplished, for Hertfordshire.' : n >= of * .47 ? 'Very agreeable. Mrs. Long says so.'
    : n >= 10 ? 'Tolerable, I suppose.' : n > 0 ? 'Not yet much spoken of.' : 'Win a game to light a candle.';
}
const vols = () => [...new Set(CHAPTERS.map(c => c.vol))];
// one of a row of pages: the one that is open is lit, and does nothing
function tabButton(r, s, on) { const z = Math.min(11, 11 * (r.w - 7) / measure(s, { size: 11, sc: true })); if (!on) return button(r, s, { size: z }); rect(r.x, r.y, r.w, r.h, GOLD, .9); txt(s, r.x + r.w / 2, r.y + r.h / 2 + 4, { align: 'center', size: z, sc: true, color: '#1a130c', shadow: false }); return false; }
function Title(open) {
  let t = open ? 1.2 : 0, sub = open || null, volume = 0;
  // the picture is as far gone as the story is: see titlepic.js. While it is still daylight there, the words are dark upon it
  const tp = TitlePic.set(), day = tp.day;
  const C = day ? { top: '#5e2a3c', and: '#8d6670', ink: '#7d1f3f', rule: '#b5536e', sub: '#6b2136', small: '#fffaf0', name: '#6a4050' } : { top: '#d8c8a8', and: DIM, ink: INK, rule: GOLD, sub: GOLD, small: '#c8b896', name: '#d8c8a8' };
  const B = day ? { fill: 'rgba(255,251,243,.88)', border: '#a9606f', color: '#4a1f2e', shadow: false } : {}, HL = day ? { halo: true, haloColor: 'rgba(255,252,246,.95)', shadow: false } : {};
  // what kind of book it says it is. It says a romance for as long as it can; and at the very end it says so again
  const under = (tp.s < 10 ? 'A Romance' : tp.s < 17 ? 'A History' : tp.s < 23 ? 'A Warning' : 'A Romance, notwithstanding') + (tp.s < 23 ? ', in Three Volumes' : '');
  AU.music(tp.s < 14 ? 'longbourn' : 'title'); AU.ambience('wind', lerp(.5, .12, tp.b)); // (main.js makes the same choice of music, to have it ready)
  const M = {}, door = typeof Door !== 'undefined' && Door; if (door) door.begin(); // somebody else is in: door.js
  let struck = 0, due = 0, fl = 0; // lightning, a long way behind the house: the dark lifts for as long as it lasts, and what thunder there is comes late and faint
  M.update = dt => { t += dt; if (door) door.update(dt, !sub); fl = TitlePic.flash(t); if (fl > .3 && !struck) { struck = 1; due = t + 1.7; } else if (struck === 1 && t > due) { struck = 2; if (tp.s >= 19) AU.sfx('thunder', .1, .7); } else if (struck === 2 && !fl && t > due + 1) struck = 0; };
  // title block
  const words = a => {
    const g = ctx.createLinearGradient(0, 40, 0, 200), v = day ? '255,252,246' : '8,6,5', va = day ? .8 : (.22 + .78 * (1 - tp.b)) * (1 - .8 * fl); g.addColorStop(0, `rgba(${v},${.78 * va})`); g.addColorStop(.7, `rgba(${v},${.5 * va})`); g.addColorStop(1, `rgba(${v},0)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 200);
    txt('Pride and Prejudice', W / 2, 50, { align: 'center', size: 14, sc: true, color: C.top, a, spacing: .6, ...HL });
    txt('and', W / 2, 67, { align: 'center', size: 12, italic: true, color: C.and, a, ...HL });
    txt('Things', W / 2, 98, { align: 'center', size: 30, italic: true, color: C.ink, a, ...HL });
    txt('Not Spoken Of', W / 2, 128, { align: 'center', size: 30, italic: true, color: C.ink, a, ...HL });
    rect(W / 2 - 30, 140, 60, .6, C.rule, a * .8);
    txt(under, W / 2, 157, { align: 'center', size: day ? 13 : 12, sc: !day, italic: day, color: C.sub, a, halo: true, ...HL });
  };
  M.draw = () => {
    if (door && door.draw(t, () => words(1))) return;
    drawScene('title_now', t);
    if (tp.sun) { const g = ctx.createRadialGradient(200, 0, 10, 200, 0, 260); g.addColorStop(0, 'rgba(255,240,190,.34)'); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } // the sun, while there is one
    rect(0, 0, W, H, '#0b0907', .25 * (1 - tp.b) * (1 - .8 * fl));
    const a = clamp(t * .6, 0, 1);
    if (door) door.pane(t, !sub);
    words(a);
    drawPost({ vig: 1 - tp.b });
    if (t < 1.2) return;
    if (sub === 'chapters') return drawChapters();
    if (sub === 'games') return drawGames();
    if (sub === 'drawer') return drawDrawer(() => { sub = null; });
    const place = SAVE.read(), has = place.step >= 0, x = 28, w = W - 56; const kept = Keep.count(); let y = kept ? has ? 183 : 214 : has ? 206 : 236;
    if (has) {
      const c = chapterOf(place.step), g = FLOW[place.step].game, name = 'Chapter ' + ROMAN[c] + ': ' + (g ? GAME_LIST.find(q => q && q[0] === g)[2] : CHAPTERS[c].title), f = { size: 11.5, italic: true };
      if (button({ x, y, w, h: 44 }, '', { pulse: true, ...B })) { AU.unlock(); go(() => stepMode(place.step, place.line)); }
      txt('CONTINUE', W / 2, y + 20, { align: 'center', size: 16, sc: true, color: B.color, shadow: !day }); txt(name, W / 2, y + 35, { align: 'center', ...f, size: Math.min(11.5, 11.5 * (w - 12) / measure(name, f)), color: C.name, shadow: !day }); y += 51;
    }
    if (button({ x, y, w, h: 34 }, has ? 'BEGIN AGAIN' : 'BEGIN', { pulse: !has, size: has ? 14 : 16, ...B })) { AU.unlock(); startAsk(0); } y += 41;
    const chs = SAVE.max > 0 || has, half = chs && !PUBLIC ? (w - 7) / 2 : w;
    if (chs && button({ x, y, w: half, h: 32 }, 'CHAPTERS', { size: 11.5, ...B })) { sub = 'chapters'; volume = Math.max(0, vols().indexOf(CHAPTERS[has ? chapterOf(place.step) : SAVE.max].vol)); }
    if (!PUBLIC && button({ x: x + w - half, y, w: half, h: 32 }, 'GAMES', { size: 11.5, ...B })) sub = 'games'; if (!PUBLIC || chs) y += 39;
    if (kept && button({ x, y, w, h: 30 }, 'KEEPSAKES', { size: 12.5, pulse: !STORE.getItem('tnso_drawer'), ...B })) { AU.unlock(); AU.sfx('drawer', .9); STORE.setItem('tnso_drawer', '1'); sub = 'drawer'; }
    if (day ? button({ x: W - 84, y: H - 30, w: 78, h: 22 }, AU.muted ? 'SOUND OFF' : 'SOUND', { pad: 5, size: 11, ...B }) : smallButton({ x: W - 84, y: H - 30, w: 78, h: 22 }, AU.muted ? 'SOUND OFF' : 'SOUND', 11)) over(soundPanel(() => over(null)));
    txt('After Jane Austen', 8, H - 15, { size: 11, italic: true, color: C.small });
  };
  // the list of games, on a few pages, so that every line of it is large enough for a thumb
  function drawGames() {
    rect(0, 0, W, H, '#000', .84);
    box(6, 6, W - 12, H - 12);
    txt('Parlour Games', W / 2, 26, { align: 'center', size: 16, sc: true, color: GOLD });
    const lit = BEST.total(GAME_IDS);
    txt(lit ? `${lit} of ${GAME_IDS.length * 3} candles lit` : esteem(0), W / 2, 41, { align: 'center', size: 11.5, italic: true, color: '#e0d2b4' });
    if (lit) txt(esteem(lit), W / 2, 54, { align: 'center', size: Math.min(11, 11 * 188 / measure(esteem(lit), { size: 11, italic: true })), italic: true, color: DIM });
    let y = 61;
    GAMES_PER[gamesPage].forEach(g => {
      if (!g) { txt('Bonus games', W / 2, y + 11, { align: 'center', size: 12, sc: true, color: GOLD }); y += 16; return; }
      const [id, ch, name] = g, r = { x: 13, y, w: W - 26, h: 26 };
      const hit = button(r, '', {}), best = BEST.get(id), NS = { size: 12.5 };
      txt(ch, r.x + 15, y + 17, { align: 'center', size: Math.min(10, 10 * 23 / measure(ch, { size: 10, sc: true })), sc: true, color: GOLD });
      txt(name, r.x + 30, y + 17, { size: Math.min(12.5, 12.5 * 130 / measure(name, NS)), color: INK });
      candleRow(r.x + r.w - 23, y + 9, best ? best.n : 0, 3);
      if (hit) { AU.unlock(); playFree(id); }
      y += 28.6;
    });
    if (button({ x: 13, y: 345, w: 62, h: 26 }, 'BACK', { size: 12, color: '#d0c2a4' })) sub = null;
    const ps = GAMES_PER.filter(p => p.length), w = (W - 95 - 4 * (ps.length - 1)) / ps.length; if (ps.length < 2) return;
    const span = p => { const s = p.filter(Boolean).filter(g => ROMAN.includes(g[1])); return s[0][1] + '\u2013' + s[s.length - 1][1]; };
    if (ps.length > 3) { // too many pages for a row of them: one name, and a way to either side
      const n = ps.length, arrow = (x, d) => { const r = { x, y: 345, w: 30, h: 26 }, hit = button(r, '', {}); ctx.save(); ctx.fillStyle = '#e8dabc'; ctx.beginPath(); ctx.moveTo(x + 15 + d * 5, 358); ctx.lineTo(x + 15 - d * 4, 352); ctx.lineTo(x + 15 - d * 4, 364); ctx.fill(); ctx.restore(); return hit; };
      if (arrow(82, -1)) gamesPage = (gamesPage + n - 1) % n; if (arrow(W - 43, 1)) gamesPage = (gamesPage + 1) % n;
      txt('Chapters', (82 + 30 + W - 43) / 2, 354, { align: 'center', size: 9.5, sc: true, color: DIM }); txt(span(ps[gamesPage]), (82 + 30 + W - 43) / 2, 367, { align: 'center', size: 12, sc: true, color: GOLD }); return;
    }
    ps.forEach((p, i) => { const s = p.filter(Boolean).filter(g => ROMAN.includes(g[1])), on = i === gamesPage; if (tabButton({ x: 82 + i * (w + 4), y: 345, w, h: 26 }, s[0][1] + '\u2013' + s[s.length - 1][1], on)) gamesPage = i; });
  }
  function drawChapters() {
    rect(0, 0, W, H, '#000', .84);
    box(6, 6, W - 12, H - 12);
    txt('Chapters', W / 2, 27, { align: 'center', size: 16, sc: true, color: GOLD });
    const vs = vols(); let y = 38;
    CHAPTERS.forEach((ch, i) => {
      if (ch.vol !== vs[volume]) return;
      const open = i <= SAVE.max, r = { x: 13, y, w: W - 26, h: 33 }, a = open ? 1 : .4; y += 37.5;
      const hit = button(r, '', { a });
      txt(ROMAN[i], r.x + 18, r.y + 21, { align: 'center', size: Math.min(12, 12 * 28 / measure(ROMAN[i], { size: 12, sc: true })), sc: true, color: GOLD, a }); txt(open ? ch.title : 'Not reached yet', r.x + 37, r.y + 21, { size: open ? Math.min(13.5, 13.5 * 146 / measure(ch.title, { size: 13.5 })) : 12, italic: !open, color: INK, a });
      if (hit && open) { AU.unlock(); startAsk(cardStep(i)); }
    });
    if (vs.length < 2) { if (button({ x: W / 2 - 40, y: 344, w: 80, h: 27 }, 'BACK', { size: 12, color: '#d0c2a4' })) sub = null; return; }
    if (button({ x: 13, y: 344, w: 62, h: 27 }, 'BACK', { size: 12, color: '#d0c2a4' })) sub = null;
    vs.forEach((v, i) => { const w = (W - 95 - 4 * (vs.length - 1)) / vs.length; if (tabButton({ x: 82 + i * (w + 4), y: 344, w, h: 27 }, (vs.length > 2 ? 'Vol. ' : 'Volume ') + ROMAN[i], i === volume)) volume = i; });
  }
  M.sub = () => sub;
  return M;
}

function End() {
  let t = 0;
  AU.music('night'); AU.ambience('none');
  const CRED = ['Adapted from the novella', 'Pride and Prejudice', 'and Things Not Spoken Of,', 'after Jane Austen.', '',
    'Pixel art made with PixelLab.', 'Voices made with ElevenLabs.', 'Type: IM Fell, by Igino Marini.'];
  const M = {};
  M.update = dt => { t += dt; };
  M.draw = () => {
    drawScene(IMG.pemberley ? 'pemberley' : 'longbourn_ext', t * .5, { at: t });
    rect(0, 0, W, H, '#0b0907', .55);
    { const g = ctx.createLinearGradient(0, 40, 0, 330); g.addColorStop(0, 'rgba(11,9,7,0)'); g.addColorStop(.15, 'rgba(11,9,7,.7)'); g.addColorStop(.85, 'rgba(11,9,7,.7)'); g.addColorStop(1, 'rgba(11,9,7,0)'); ctx.fillStyle = g; ctx.fillRect(0, 40, W, 290); }
    const a = clamp(t * .5, 0, 1);
    txt('End of the', W / 2, 78, { align: 'center', size: 15, italic: true, color: INK, a }); txt(CHAPTERS[CHAPTERS.length - 1].n.replace('Chapter the ', '') + ' Chapter', W / 2, 103, { align: 'center', size: 25, italic: true, color: INK, a });
    rect(W / 2 - 26, 115, 52, .6, GOLD, a * .7);
    txt('Volume the Second goes on.', W / 2, 142, { align: 'center', size: 13, italic: true, color: '#d8c8a8', a });
    CRED.forEach((l, i) => txt(l, W / 2, 186 + i * 15, { align: 'center', size: 11, italic: true, color: '#c8b896', a: clamp(t * .5 - .8, 0, 1) }));
    drawPost();
    if (t > 3 && button({ x: W / 2 - 70, y: 316, w: 140, h: 32 }, 'TO THE TITLE', { size: 14, pulse: true })) go(Title);
  };
  return M;
}

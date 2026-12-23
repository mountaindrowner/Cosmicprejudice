// flow.js: title, chapter cards, story order, saving, the end
'use strict';
let MODE = null;
function setMode(m) { MODE = m; inp.grace = .3; clearPops(); }
// fade out, switch, fade in
function go(make) {
  if (FX.fadeCb) return;
  FX.fadeTo = 1; FX.fadeSpd = 2.2;
  FX.fadeCb = () => { AU.stopVoice(); setMode(make()); FX.fadeTo = 0; FX.fadeSpd = 1.6; };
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
  { card: 1 }, { cut: 'c2a' }, { game: 'matchmaking' }, { cut: 'c2m' }, { cut: 'c2b' }, { game: 'tableau' }, { cut: 'c2t' },
  { card: 2 }, { cut: 'c3a' }, { game: 'parlour' }, { cut: 'c3b' },
  { card: 3 }, { cut: 'c4a' }, { game: 'meadow' }, { cut: 'c4b' }, { game: 'sash' }, { cut: 'c4c' },
  { card: 4 }, { cut: 'c5a' }, { game: 'devotions' }, { cut: 'c5b' },
  { card: 5 }, { cut: 'c6a' }, { game: 'needle' }, { cut: 'c6b' },
  { card: 6 }, { cut: 'c7a' }, { game: 'reel' }, { cut: 'c7b' },
  { card: 7 }, { cut: 'c8a' }, { game: 'sitting' }, { cut: 'c8b' },
  { card: 8 }, { cut: 'c9a' }, { game: 'corner' }, { cut: 'c9b' },
  { card: 9 }, { cut: 'c10a' }, { game: 'lamp' }, { cut: 'c10b' },
  { end: true },
];
const SAVE = {
  get step() { const v = +(STORE.getItem('tnso_save') || -1); return FLOW[v] && FLOW[v].card !== undefined ? v : -1; }, // only ever the start of a chapter
  set step(v) { STORE.setItem('tnso_save', v); },
  get max() { return Math.min(+(STORE.getItem('tnso_max') || -1) || 0, CHAPTERS.length - 1); },
  set max(v) { STORE.setItem('tnso_max', Math.max(v, SAVE.max)); },
};

function stepMode(i) {
  const s = FLOW[i]; const next = () => go(() => stepMode(i + 1));
  if (s.card !== undefined) { SAVE.step = i; SAVE.max = s.card; return Card(s.card, next); }
  if (s.cut) return Cut(s.cut, next);
  if (s.game) { FREE = false; return GAMES[s.game](next); }
  STORE.removeItem('tnso_save');
  return End();
}
function startAt(i) { go(() => stepMode(i)); }
function cardStep(c) { return FLOW.findIndex(s => s.card === c); }

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
function Card(c, onDone) {
  const ch = CHAPTERS[c]; let t = 0, out = false;
  AU.music('none', 1.2); AU.ambience('none'); AU.sfx('page', .7);
  const M = {};
  M.update = dt => { t += dt; if (!out && (t > 5.2 || (t > 1 && tapped()))) { out = true; onDone(); } };
  M.draw = () => {
    rect(0, 0, W, H, '#0b0907');
    const a = clamp(t * .8, 0, 1);
    ctx.save(); ctx.globalAlpha = a * .25; drawScene('title', TIME * .5, { at: TIME }); ctx.restore();
    rect(0, 0, W, H, '#0b0907', .5);
    txt(ch.vol || 'Volume the First', W / 2, 120, { align: 'center', size: 7.5, sc: true, color: DIM, a });
    txt(ch.n, W / 2, 152, { align: 'center', size: 10, sc: true, color: GOLD, a });
    rect(W / 2 - 26, 162, 52, .6, GOLD, a * .7);
    const lines = wrap(ch.title, 180, { size: 19, italic: true });
    lines.forEach((l, i) => txt(l, W / 2, 192 + i * 22, { align: 'center', size: 19, italic: true, color: INK, a: clamp(t * .8 - .3, 0, 1) }));
    txt(ch.line, W / 2, 200 + lines.length * 22, { align: 'center', size: 8, italic: true, color: DIM, a: clamp(t * .8 - .9, 0, 1) });
    txt(ROMAN[c], W / 2, 300, { align: 'center', size: 9, sc: true, color: GOLD, a: a * .5 });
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
  ['needle', 'VI', 'The Needle'], ['reel', 'VII', 'The Northern Reel'], ['sitting', 'VIII', 'Sitting Up'],
  ['corner', 'IX', 'The Person in the Corner'], ['lamp', 'X', 'A Lamp for Miss de Bourgh'],
  null, // bonus games, not in the story
  ['everybody', '\u2766', 'Where Is Everybody?'], ['lucas', '\u2766', 'Lady Lucas Deals'],
  ['soup', '\u2766', 'A Little Soup, a Little Fish'], ['ceremonies', '\u2766', 'The Master of Ceremonies'],
];
const GAME_IDS = GAME_LIST.filter(Boolean).map(g => g[0]);
const playFree = id => go(() => { FREE = true; return GAMES[id](() => go(() => Title('games'))); });
function nextGame(id) { playFree(GAME_IDS[(GAME_IDS.indexOf(id) + 1) % GAME_IDS.length]); }
// what the neighbourhood says of her, by candles lit
function esteem(n) {
  return n >= 48 ? 'Truly accomplished. Lady Catherine has been told.' : n >= 38 ? 'Greatly accomplished, for Hertfordshire.' : n >= 24 ? 'Very agreeable. Mrs. Long says so.'
    : n >= 10 ? 'Tolerable, I suppose.' : n > 0 ? 'Not yet much spoken of.' : 'Win a game to light a candle.';
}
function Title(open) {
  let t = open ? 1.2 : 0, sub = open || null;
  AU.music('title'); AU.ambience('wind', .5);
  const M = {};
  M.update = dt => { t += dt; };
  M.draw = () => {
    drawScene('title', t);
    rect(0, 0, W, H, '#0b0907', .25);
    const a = clamp(t * .6, 0, 1);
    // title block
    const g = ctx.createLinearGradient(0, 40, 0, 200); g.addColorStop(0, 'rgba(8,6,5,.78)'); g.addColorStop(.7, 'rgba(8,6,5,.5)'); g.addColorStop(1, 'rgba(8,6,5,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 200);
    txt('Pride and Prejudice', W / 2, 58, { align: 'center', size: 9, sc: true, color: DIM, a, spacing: 1 });
    txt('and', W / 2, 74, { align: 'center', size: 9, italic: true, color: DIM, a });
    txt('Things', W / 2, 102, { align: 'center', size: 25, italic: true, color: INK, a });
    txt('Not Spoken Of', W / 2, 128, { align: 'center', size: 25, italic: true, color: INK, a });
    rect(W / 2 - 30, 138, 60, .6, GOLD, a * .8);
    txt('Chapters I to X', W / 2, 150, { align: 'center', size: 7, sc: true, color: GOLD, a, halo: true });
    drawPost();
    if (t < 1.2) return;
    if (sub === 'chapters') return drawChapters();
    if (sub === 'games') return drawGames();
    const has = SAVE.step >= 0;
    let y = 246;
    if (button({ x: W / 2 - 50, y, w: 100, h: 22 }, has ? 'BEGIN AGAIN' : 'BEGIN', { pulse: !has, size: 10 })) { AU.unlock(); startAt(0); }
    y += 28;
    if (has && button({ x: W / 2 - 50, y, w: 100, h: 22 }, 'CONTINUE', { pulse: true, size: 10 })) { AU.unlock(); startAt(SAVE.step); }
    if (has) y += 28;
    if (SAVE.max >= 0 && button({ x: W / 2 - 50, y, w: 100, h: 18 }, 'CHAPTERS', { size: 8 })) sub = 'chapters';
    if (SAVE.max >= 0) y += 24;
    if (button({ x: W / 2 - 50, y, w: 100, h: 18 }, 'PARLOUR GAMES', { size: 8 })) sub = 'games';
    if (smallButton({ x: W - 54, y: H - 22, w: 48, h: 14 }, AU.muted ? 'SOUND OFF' : 'SOUND ON')) AU.setMuted(!AU.muted);
    txt('Best with sound.', 8, H - 26, { size: 6.5, italic: true, color: DIM });
    txt('After Jane Austen', 8, H - 14, { size: 6.5, italic: true, color: DIM });
  };
  function drawGames() {
    rect(0, 0, W, H, '#000', .6);
    box(12, 8, W - 24, 368);
    txt('Parlour Games', W / 2, 24, { align: 'center', size: 11, sc: true, color: GOLD });
    const lit = BEST.total(GAME_IDS);
    txt(lit ? `${lit} of ${GAME_IDS.length * 3} candles. ${esteem(lit)}` : esteem(0), W / 2, 35, { align: 'center', size: 7, italic: true, color: DIM });
    let y = 41;
    GAME_LIST.forEach(g => {
      if (!g) { txt('Bonus games', W / 2, y + 9, { align: 'center', size: 8, sc: true, color: GOLD }); y += 14; return; }
      const [id, ch, name] = g, r = { x: 20, y, w: W - 40, h: 15.5 };
      const hit = button(r, '', {}), best = BEST.get(id);
      txt(ch, r.x + 14, y + 10.8, { align: 'center', size: 8, sc: true, color: GOLD });
      txt(name, r.x + 26, y + 10.8, { size: 8.5, color: INK });
      candleRow(r.x + r.w - 23, y + 3, best ? best.n : 0, 3);
      if (hit) { AU.unlock(); playFree(id); }
      y += 17.4;
    });
    if (smallButton({ x: W / 2 - 24, y: 352, w: 48, h: 14 }, 'BACK')) sub = null;
  }
  function drawChapters() {
    rect(0, 0, W, H, '#000', .55);
    box(16, 60, W - 32, 306);
    txt('Chapters', W / 2, 80, { align: 'center', size: 11, sc: true, color: GOLD });
    CHAPTERS.forEach((ch, i) => {
      const open = i <= SAVE.max;
      const r = { x: 26, y: 90 + i * 25, w: W - 52, h: 21 };
      if (button(r, open ? `${ROMAN[i]}.  ${ch.title}` : `${ROMAN[i]}.  · · ·`, { size: 9, sc: false, a: open ? 1 : .35 }) && open) { AU.unlock(); startAt(cardStep(i)); }
    });
    if (smallButton({ x: W / 2 - 24, y: 346, w: 48, h: 14 }, 'BACK')) sub = null;
  }
  return M;
}

function End() {
  let t = 0;
  AU.music('night'); AU.ambience('none');
  const CRED = ['Adapted from the novella', 'Pride and Prejudice and Things Not Spoken Of,', 'after Jane Austen.', '',
    'Pixel art made with PixelLab.', 'Voices made with ElevenLabs.', 'Type: IM Fell, by Igino Marini.'];
  const M = {};
  M.update = dt => { t += dt; };
  M.draw = () => {
    drawScene('longbourn_ext', t * .5, { at: t });
    rect(0, 0, W, H, '#0b0907', .55);
    { const g = ctx.createLinearGradient(0, 80, 0, 330); g.addColorStop(0, 'rgba(11,9,7,0)'); g.addColorStop(.15, 'rgba(11,9,7,.7)'); g.addColorStop(.85, 'rgba(11,9,7,.7)'); g.addColorStop(1, 'rgba(11,9,7,0)'); ctx.fillStyle = g; ctx.fillRect(0, 80, W, 250); }
    const a = clamp(t * .5, 0, 1);
    txt('End of the Tenth Chapter', W / 2, 110, { align: 'center', size: 16, italic: true, color: INK, a });
    rect(W / 2 - 26, 122, 52, .6, GOLD, a * .7);
    txt('Volume the Second continues with', W / 2, 142, { align: 'center', size: 7.5, italic: true, color: DIM, a });
    txt('Everything Is Expecting You', W / 2, 155, { align: 'center', size: 7.5, sc: true, color: GOLD, a });
    CRED.forEach((l, i) => txt(l, W / 2, 196 + i * 11, { align: 'center', size: 7.5, italic: true, color: DIM, a: clamp(t * .5 - .8, 0, 1) }));
    drawPost();
    if (t > 3 && button({ x: W / 2 - 50, y: 300, w: 100, h: 20 }, 'TO THE TITLE', { size: 9 })) go(Title);
  };
  return M;
}

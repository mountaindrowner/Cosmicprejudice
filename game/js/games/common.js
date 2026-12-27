// common.js: the shared frame for every mini-game: instructions, play, pause, result, retry, and the best results kept
'use strict';
// speak a mini-game line by its text (the recordings are in DATA.script.game_lines)
function sayLine(text) {
  const gl = DATA.script.game_lines || {}, plain = s => s.replace(/[\u2018\u2019]/g, "'").replace(/\u2026/g, '...').replace(/\s/g, ''); // whichever way the apostrophes and the spaces are written
  for (const k in gl) if (DATA.vo[k] && plain(gl[k][1]) === plain(text)) return AU.say(k);
  return null;
}
const GAMES = {};
const FAILS = {};
let FREE = false; // true when a game is played from the Parlour Games list, not in the story
// the copy for the public has no list of games and no way to skip about: tools/make_zip.py says so in its page. There, a game that has been reached is played again out of the drawer
const PUBLIC = !!window.TNSO_PUBLIC, BACK_TO = PUBLIC ? 'THE DRAWER' : 'THE LIST';

// ---------- results ----------
// Every win is worth one to three candles. The best for each game is kept.
const RANKS = ['', 'Tolerable', 'Very Agreeable', 'Truly Accomplished'];
const BEST = {
  all() { // whatever is in the store, only proper results come out of it
    try { return Object.fromEntries(Object.entries(JSON.parse(STORE.getItem('tnso_best') || '{}') || {}).filter(([, r]) => r && r.n >= 1 && r.n <= 3 && typeof r.text === 'string')); } catch (e) { return {}; }
  },
  get(id) { return BEST.all()[id] || null; },            // {n: candles, v: value, text}
  put(id, r) { const a = BEST.all(); a[id] = r; STORE.setItem('tnso_best', JSON.stringify(a)); },
  total(ids) { const a = BEST.all(); return ids.reduce((s, id) => s + (a[id] ? a[id].n : 0), 0); },
};

/* cfg: { id, title, tips: [], music, amb, winText,
     init(G), start(G), update(G, dt), draw(G),
     composureBar: false to hide it, composureFail: text,
     pauseAt: [x, y] of the pause button,
     near(G): a line for the lose card, how close it was,
     how: { goal, rows: [[picture(x, y, t), text], ...] }: the instructions, each with its picture (in place of tips),
     hint: what to do better, said plainly when the game is lost,
     score: { hi: is a bigger value better, marks: [for two candles, for three], get(G) -> { v, text }, how: how to do better } } */
function MiniGame(cfg, onWin) {
  const G = { state: 'intro', t: 0, st: 0, composure: 1, cfg, msg: '', paused: false, result: null };
  const timers = [];
  G.kind = 1 + .2 * Math.min(3, FAILS[cfg.id] || 0);     // each time it is lost, it is a little gentler the next
  G.teach = !BEST.get(cfg.id) && !FAILS[cfg.id];         // show the pointing hand until the player has done the thing once
  G.learned = () => { G.teach = false; };
  G.after = (sec, fn) => timers.push({ t: sec, fn });    // game-time timer: stops when the game is paused
  const clear = () => { timers.length = 0; };
  function judge() {
    const s = cfg.score; if (!s) return null;
    const { v, text } = s.get(G), ok = m => s.hi ? v >= m : v <= m;
    const n = ok(s.marks[1]) ? 3 : ok(s.marks[0]) ? 2 : 1;
    const old = BEST.get(cfg.id), better = !old || n > old.n || (n === old.n && (s.hi ? v > old.v : v < old.v));
    if (better) BEST.put(cfg.id, { n, v, text });
    if (G.keep !== 'new') G.keep = Keep.since(cfg.id, old, n) || G.keep; // something for the drawer
    return { n, text, isBest: better && !!old, old, how: n < 3 ? s.how : '' };
  }
  G.win = text => {
    if (G.state !== 'play') return;
    clear(); G.state = 'win'; G.st = 0; G.msg = text || cfg.winText || ''; G.result = judge(); G.lit = 0; AU.sfx('flourish', .9);
  };
  G.fail = text => {
    if (G.state !== 'play') return;
    clear(); G.state = 'lose'; G.lost = true; G.st = 0; G.msg = text || 'She looked.'; G.near = cfg.near ? cfg.near(G) : '';
    FAILS[cfg.id] = (FAILS[cfg.id] || 0) + 1; AU.sfx('sting', .8); AU.stopVoice();
  };
  G.resume = () => { G.state = 'play'; G.st = 0; settle(); }; // carry on after a win (Matchmaking)
  // the press that worked a button is over: its release must not count as a move in the game
  const settle = () => { inp.grace = .4; inp.down = false; };
  const begin = () => { G.state = 'play'; G.st = 0; settle(); if (cfg.start) cfg.start(G); };
  const again = () => setMode(GAMES[cfg.id](onWin));
  const leave = () => { if (G.state === 'out') return; G.state = 'out'; onWin(); };
  const pause = () => { if (G.state === 'play' && !G.paused) { G.paused = true; G.said = AU.hold(); AU.sfx('page', .5); } }, unpause = () => { G.paused = false; settle(); AU.release(G.said); G.said = null; // whoever was speaking goes on from the same word
  };

  cfg.init(G); window.__G = G; // for test bots
  if (cfg.music) AU.music(cfg.music);
  if (cfg.amb !== undefined) AU.ambience(cfg.amb);

  const [px, py] = cfg.pauseAt || [W - 16, H - 16];
  const PAUSE = { x: px > W - 24 ? W - 19 : px - 2, y: py > H - 24 ? H - 19 : Math.max(2, py - 2), w: 17, h: 17 }, PAUSE_HIT = { x: PAUSE.x - 6, y: PAUSE.y - 6, w: 29, h: 29 };
  const M = { pause };
  M.update = dt => {
    if (G.paused) { if (inp.hit.Escape || inp.hit.KeyP) unpause(); return; }
    G.st += dt;
    if (G.state === 'play') {
      if (inp.hit.Escape || inp.hit.KeyP || tapIn(PAUSE_HIT)) { inp.tap = false; inp.hit = {}; pause(); return; }
      G.t += dt;
      for (let i = timers.length - 1; i >= 0; i--) { const q = timers[i]; q.t -= dt; if (q.t <= 0) { timers.splice(i, 1); q.fn(); } }
      if (G.state === 'play') cfg.update(G, dt);
      if (G.composure <= 0) G.fail(cfg.composureFail);
    } else if (G.state === 'win' && G.result && G.lit < G.result.n && G.st > .9 + G.lit * .38) {
      G.lit++; AU.sfx('candle', .5, .9 + G.lit * .12); AU.sfx('clink', .35, .8 + G.lit * .2);
      burst(MARK_X(G.lit - 1), G.markY - 6, 9, '#ffd890');
    }
  };
  M.draw = dt => {
    // while paused, the game underneath may be drawn but not touched
    const tap = inp.tap, down = inp.down; if (G.paused) inp.tap = inp.down = false;
    cfg.draw(G);
    inp.tap = tap; inp.down = down;
    drawPost();
    if (!G.paused && G.state === 'play') { drawPops(dt); drawCheer(dt); }
    if (G.state === 'play' && cfg.composureBar !== false) meter(8, 12, 70, G.composure, 'Composure', { labelColor: '#e0d2b4', back: true, size: 9 });
    if (G.paused) drawPause();
    else if (G.state === 'play') drawPauseButton();
    else if (G.state === 'intro') drawIntro();
    else if (G.state === 'win' || (G.state === 'out' && G.result)) { drawWin(); drawPops(dt); }
    else if (G.state === 'lose' || (G.state === 'out' && G.lost)) drawLose();
  };

  function drawPauseButton() {
    rect(PAUSE.x, PAUSE.y, 17, 17, '#0b0907', .65);
    rect(PAUSE.x + 4.75, PAUSE.y + 4, 2.5, 9, '#e8dabc', .9); rect(PAUSE.x + 9.75, PAUSE.y + 4, 2.5, 9, '#e8dabc', .9);
  }
  function drawPause() {
    rect(0, 0, W, H, '#060403', .78);
    box(24, 106, W - 48, FREE ? 164 : 198);
    txt(cfg.title, W / 2, 127, { align: 'center', size: 13, sc: true, color: GOLD });
    const b = (y, label, o) => button({ x: 38, y, w: W - 76, h: 27 }, label, { size: 12, ...o });
    if (b(139, 'RESUME', { pulse: true })) unpause();
    else if (b(171, 'START OVER')) again();
    else if (b(203, FREE ? 'TO ' + BACK_TO : 'SKIP THIS GAME')) { G.paused = false; leave(); }
    else if (FREE) { if (b(235, 'SOUND')) over(soundPanel(() => over(null))); }
    else if (button({ x: 38, y: 235, w: 80, h: 27 }, 'LOOK BACK', { size: 11 })) over(lookPanel(FLOW.findIndex(s => s.game === cfg.id || s.ask === cfg.id), null, () => over(null)));
    else if (button({ x: 123, y: 235, w: W - 161, h: 27 }, 'SOUND', { size: 11 })) over(soundPanel(() => over(null)));
    else if (b(267, 'TO THE TITLE')) go(Title);
  }
  function drawIntro() {
    rect(0, 0, W, H, '#000', .55);
    const best = BEST.get(cfg.id), how = cfg.how, f = { size: 11 }, LH = 13.5, blocks = how ? [] : cfg.tips.map(s => even(s, 178, f)), goal = how ? even(how.goal, 176, { size: 11.5, italic: true }) : [];
    const ROW = 50, body = how ? goal.length * 14 + 6 + how.rows.length * ROW : blocks.reduce((s, b) => s + b.length * LH + 7, 0), h = 36 + body + (best ? 18 : 0) + 42, y = Math.max(3, Math.round(H / 2 - h / 2)); let at = y + 38;
    box(8, y, W - 16, h);
    txt(cfg.title, W / 2, y + 22, { align: 'center', size: Math.min(15, 15 * 184 / measure(cfg.title, { size: 15, sc: true })), sc: true, color: GOLD });
    if (how) {
      goal.forEach(l => { txt(l, W / 2, at, { align: 'center', size: 11.5, italic: true, color: '#d8c8a8' }); at += 14; }); at -= 2;
      how.rows.forEach(([draw, s]) => { // the picture, and what to do about it
        ctx.save(); rect(15, at, 50, 44, '#241b14'); ctx.beginPath(); ctx.rect(15, at, 50, 44); ctx.clip(); draw(40, at + 22, G.st); ctx.restore();
        ctx.save(); ctx.strokeStyle = 'rgba(201,164,106,.45)'; ctx.lineWidth = .75; ctx.strokeRect(15.5, at + .5, 49, 43); ctx.restore();
        const l = even(s, 129, { size: 11.5 }); l.forEach((q, i) => rich(q, 72, at + 22 - l.length * 7 + 10.5 + i * 14, { size: 11.5 })); at += ROW;
      }); at += 10;
    } else blocks.forEach(b => { b.forEach(l => { rich(l, W / 2, at + 2, { ...f, align: 'center' }); at += LH; }); at += 7; });
    if (best) {
      const g = { size: Math.min(9.5, 9.5 * 160 / measure('Best: ' + best.text, { size: 9.5, italic: true })), italic: true }, s = 'Best: ' + best.text, w = measure(s, g);
      txt(s, W / 2 - 13, at + 3, { align: 'center', ...g, color: DIM }); candleRow(W / 2 - 8 + w / 2, at - 5, best.n, 3);
    }
    const B = { x: W / 2 - 52, y: y + h - 36, w: 104, h: 28 }; G.beginAt = [W / 2, B.y + 14];
    if (button(B, 'BEGIN', { pulse: true, size: 14 }) && G.st > .3) begin();
  }
  const MARK_X = i => W / 2 - 26 + i * 26;
  function drawWin() {
    const a = clamp(G.st * 2, 0, 1), r = G.result;
    rect(0, 0, W, H, '#060403', .94 * a);
    const wl = even(G.msg, 190, { size: 13, italic: true });
    const y0 = 152 - wl.length * 16;
    wl.forEach((l, i) => txt(l, W / 2, y0 + i * 16, { align: 'center', size: 13, italic: true, color: INK, a }));
    G.markY = 176;
    if (r) {
      const b = clamp(G.st * 2 - 1.2, 0, 1);
      for (let i = 0; i < 3; i++) drawCandle(MARK_X(i), G.markY, i < G.lit, TIME, b * (i < G.lit ? 1 : .45));
      const c = clamp((G.st - 1 - r.n * .38) * 3, 0, 1);
      txt(RANKS[r.n], W / 2, 222, { align: 'center', size: 15, italic: true, color: GOLD, a: c });
      txt(r.text, W / 2, 238, { align: 'center', size: Math.min(11, 11 * 204 / measure(r.text, { size: 11, italic: true })), italic: true, color: INK, a: c });
      const sub = r.isBest ? 'Her best yet.' : r.old ? 'Best: ' + r.old.text : '';
      txt(sub, W / 2, 252, { align: 'center', size: Math.min(9.5, 9.5 * 204 / measure(sub || ' ', { size: 9.5, sc: true })), sc: true, color: r.isBest ? GOLD : DIM, a: c });
      if (r.how) even('For three candles: ' + r.how, 196, { size: 10.5, italic: true }).forEach((l, i) => txt(l, W / 2, 268 + i * 12, { align: 'center', size: 10.5, italic: true, color: '#c8b896', a: c }));
    }
    if (G.state !== 'win' || G.st < 1.1 + (r ? r.n * .38 : 0)) return;
    const L = { x: 10, y: 290, w: 94, h: 28 }, R = { x: W / 2 + 4, y: 290, w: 94, h: 28 };
    const then = fn => { const why = G.keep; G.keep = null; if (why) putAway(cfg.id, why, fn); else fn(); };
    if (button(L, 'AGAIN', { size: 12 })) then(again);
    else if (FREE && !PUBLIC ? button(R, 'NEXT GAME', { size: 12, pulse: true }) : button(R, FREE ? BACK_TO : 'GO ON', { size: 12, pulse: true })) then(FREE && !PUBLIC ? () => nextGame(cfg.id) : leave);
    else if (cfg.playOn && !G.extra && button({ x: 10, y: 323, w: W - 20, h: 24 }, cfg.playOn, { size: 10.5, sc: false })) { G.extra = true; G.resume(); }
    else if (FREE && !PUBLIC && smallButton({ x: W / 2 - 34, y: 354, w: 68, h: 20 }, BACK_TO, 10)) then(leave);
  }
  function drawLose() {
    const a = clamp(G.st * 1.2, 0, 1);
    rect(0, 0, W, H, '#060403', .94 * a);
    const ml = even(G.msg, 190, { size: 13, italic: true });
    ml.forEach((l, i) => txt(l, W / 2, H / 2 - 26 - (ml.length - 1 - i) * 16, { align: 'center', size: 13, italic: true, color: '#e8d9bd', a }));
    if (G.near) txt(G.near, W / 2, H / 2 - 7, { align: 'center', size: Math.min(10.5, 10.5 * 204 / measure(G.near, { size: 10.5, italic: true })), italic: true, color: GOLD, a: clamp(G.st * 2 - 1, 0, 1) });
    if (cfg.hint) { const b = clamp(G.st * 2 - 1.4, 0, 1), l = even(cfg.hint, 184, { size: 12 }); l.forEach((q, i) => rich(q, W / 2, H / 2 + 56 + i * 15, { align: 'center', size: 12, a: b })); txt('It will be a little easier this time.', W / 2, H / 2 + 62 + l.length * 15, { align: 'center', size: 10.5, italic: true, color: DIM, a: b }); }
    if (G.st < .8 || G.state !== 'lose') return;
    // fail softly: the story can always go on
    if (button({ x: 10, y: H / 2 + 8, w: 94, h: 28 }, 'TRY AGAIN', { size: 12, pulse: (FAILS[cfg.id] || 0) < 3 })) again();
    else if (button({ x: W / 2 + 4, y: H / 2 + 8, w: 94, h: 28 }, FREE ? BACK_TO : 'GO ON', { size: 12, pulse: (FAILS[cfg.id] || 0) >= 3 })) leave();
  }
  return M;
}

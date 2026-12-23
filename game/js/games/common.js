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
     score: { hi: is a bigger value better, marks: [for two candles, for three], get(G) -> { v, text }, how: how to do better } } */
function MiniGame(cfg, onWin) {
  const G = { state: 'intro', t: 0, st: 0, composure: 1, cfg, msg: '', paused: false, result: null };
  const timers = [];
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
  const pause = () => { if (G.state === 'play' && !G.paused) { G.paused = true; AU.stopVoice(); AU.sfx('page', .5); } };

  cfg.init(G); window.__G = G; // for test bots
  if (cfg.music) AU.music(cfg.music);
  if (cfg.amb !== undefined) AU.ambience(cfg.amb);

  const [px, py] = cfg.pauseAt || [W - 16, H - 16];
  const PAUSE = { x: px, y: py, w: 12, h: 12 }, PAUSE_HIT = { x: px - 5, y: py - 5, w: 22, h: 22 };
  const M = { pause };
  M.update = dt => {
    if (G.paused) { if (inp.hit.Escape || inp.hit.KeyP) { G.paused = false; settle(); } return; }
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
    if (G.state === 'play' && cfg.composureBar !== false) meter(8, 12, 70, G.composure, 'Composure', { labelColor: '#e0d2b4', back: true });
    if (G.paused) drawPause();
    else if (G.state === 'play') drawPauseButton();
    else if (G.state === 'intro') drawIntro();
    else if (G.state === 'win' || (G.state === 'out' && G.result)) { drawWin(); drawPops(dt); }
    else if (G.state === 'lose' || (G.state === 'out' && G.lost)) drawLose();
  };

  function drawPauseButton() {
    rect(PAUSE.x, PAUSE.y, 12, 12, '#0b0907', .55);
    rect(PAUSE.x + 3.5, PAUSE.y + 3, 1.75, 6, '#d8c8a8', .8); rect(PAUSE.x + 6.75, PAUSE.y + 3, 1.75, 6, '#d8c8a8', .8);
  }
  function drawPause() {
    rect(0, 0, W, H, '#060403', .78);
    box(38, 112, W - 76, 156);
    txt(cfg.title, W / 2, 132, { align: 'center', size: 11, sc: true, color: GOLD });
    const b = (y, label, o) => button({ x: 52, y, w: W - 104, h: 22 }, label, { size: 9, ...o });
    if (b(144, 'RESUME', { pulse: true })) { G.paused = false; settle(); }
    else if (b(172, 'START OVER')) again();
    else if (b(200, FREE ? 'TO THE LIST' : 'SKIP THIS GAME')) { G.paused = false; leave(); }
    if (smallButton({ x: W / 2 - 28, y: 236, w: 56, h: 16 }, AU.muted ? 'SOUND OFF' : 'SOUND ON')) AU.setMuted(!AU.muted);
  }
  function drawIntro() {
    rect(0, 0, W, H, '#000', .45);
    const lines = cfg.tips.flatMap(s => wrap(s, 168, { size: 9, italic: true }).concat(['']));
    const best = BEST.get(cfg.id), h = 46 + lines.length * 11 + 30 + (best ? 22 : 0), y = Math.round(H / 2 - h / 2);
    box(14, y, W - 28, h);
    txt(cfg.title, W / 2, y + 20, { align: 'center', size: 12, sc: true, color: GOLD });
    lines.forEach((l, i) => txt(l, W / 2, y + 40 + i * 11, { align: 'center', size: 9, italic: true }));
    if (best) {
      const by = y + 40 + lines.length * 11 + 4, s = 'Best: ' + best.text, w = measure(s, { size: 7.5, italic: true });
      txt(s, W / 2 - 14, by, { align: 'center', size: 7.5, italic: true, color: DIM });
      candleRow(W / 2 - 8 + w / 2, by - 8, best.n, 3);
    }
    if (button({ x: W / 2 - 36, y: y + h - 30, w: 72, h: 20 }, 'BEGIN', { pulse: true, size: 10 }) && G.st > .3) begin();
  }
  const MARK_X = i => W / 2 - 26 + i * 26;
  function drawWin() {
    const a = clamp(G.st * 2, 0, 1), r = G.result;
    rect(0, 0, W, H, '#060403', .9 * a);
    const wl = wrap(G.msg, 180, { size: 12, italic: true });
    const y0 = 150 - wl.length * 15;
    wl.forEach((l, i) => txt(l, W / 2, y0 + i * 15, { align: 'center', size: 12, italic: true, color: INK, a }));
    G.markY = 176;
    if (r) {
      const b = clamp(G.st * 2 - 1.2, 0, 1);
      for (let i = 0; i < 3; i++) drawCandle(MARK_X(i), G.markY, i < G.lit, TIME, b * (i < G.lit ? 1 : .45));
      const c = clamp((G.st - 1 - r.n * .38) * 3, 0, 1);
      txt(RANKS[r.n], W / 2, 222, { align: 'center', size: 15, italic: true, color: GOLD, a: c });
      txt(r.text, W / 2, 236, { align: 'center', size: 8.5, italic: true, color: INK, a: c });
      const sub = r.isBest ? 'Her best yet.' : r.old ? 'Best: ' + r.old.text : '';
      txt(sub, W / 2, 248, { align: 'center', size: 7.5, sc: true, color: r.isBest ? GOLD : DIM, a: c });
      if (r.how) wrap('For three candles: ' + r.how, 180, { size: 8, italic: true }).forEach((l, i) => txt(l, W / 2, 263 + i * 10, { align: 'center', size: 8, italic: true, color: '#c8b896', a: c }));
    }
    if (G.state !== 'win' || G.st < 1.1 + (r ? r.n * .38 : 0)) return;
    const L = { x: W / 2 - 88, y: 292, w: 84, h: 22 }, R = { x: W / 2 + 4, y: 292, w: 84, h: 22 };
    if (button(L, 'AGAIN', { size: 9 })) again();
    else if (FREE ? button(R, 'NEXT GAME', { size: 9, pulse: true }) : button(R, 'GO ON', { size: 9, pulse: true })) { if (FREE) nextGame(cfg.id); else leave(); }
    else if (cfg.playOn && !G.extra && button({ x: W / 2 - 88, y: 320, w: 176, h: 20 }, cfg.playOn, { size: 8.5, sc: false })) { G.extra = true; G.resume(); }
    else if (FREE && smallButton({ x: W / 2 - 24, y: 348, w: 48, h: 14 }, 'THE LIST')) leave();
  }
  function drawLose() {
    const a = clamp(G.st * 1.2, 0, 1);
    rect(0, 0, W, H, '#060403', .86 * a);
    const ml = wrap(G.msg, 180, { size: 12, italic: true });
    ml.forEach((l, i) => txt(l, W / 2, H / 2 - 24 - (ml.length - 1 - i) * 15, { align: 'center', size: 12, italic: true, color: '#e8d9bd', a }));
    if (G.near) txt(G.near, W / 2, H / 2 - 6, { align: 'center', size: 8.5, italic: true, color: GOLD, a: clamp(G.st * 2 - 1, 0, 1) });
    if (G.st < .8 || G.state !== 'lose') return;
    // fail softly: the story can always go on
    if (button({ x: W / 2 - 88, y: H / 2 + 8, w: 84, h: 22 }, 'TRY AGAIN', { size: 9, pulse: (FAILS[cfg.id] || 0) < 3 })) again();
    else if (button({ x: W / 2 + 4, y: H / 2 + 8, w: 84, h: 22 }, FREE ? 'THE LIST' : 'GO ON', { size: 9, pulse: (FAILS[cfg.id] || 0) >= 3 })) leave();
  }
  return M;
}

// fixed.js: the moments that belong to the story, and come in every telling, each in its own place
'use strict';
const wordTime = (id, word) => { const v = DATA.vo[id], k = word.toLowerCase(); if (v) for (const w of v.w) if (w[0].toLowerCase().replace(/[^a-z'-]/g, '').startsWith(k)) return w[1]; else if (w[0].toLowerCase().includes('\u2014' + k)) return Math.max(w[1], w[2] - .45); return 1; };
// what it says. It has no voice: these are other people's words, put together
const SAYINGS = {
  mayI: [['c8a_20', 0, 2], ['c10a_08', wordAtIndex('c10a_08', 'up')]], // May I come ... up
  there: [['c6a_13', 0, -1]], kind: [['g_ditch', 3, 4]], thanks: [['g_mary_thanks', 0, 1]], tea: [['g_jane_tea', 0, -1]], see: [['c2b_02', 0, -1]], did: [['c2b_03', 0, -1]], dear: [['g_rl_here', 0, -1]], goon: [['g_tab_mrb', { from: 1.78, to: 2.84 }]], who: [['g_gos_5', 0, -1]], look: [['c7a_17', 4, 6]], yes: [['c8a_13', 0, 0]],
};
function wordAtIndex(id, word) { const v = DATA.vo[id]; return v ? Math.max(0, v.w.findIndex(w => w[0].toLowerCase().replace(/[^a-z]/g, '') === word)) : 0; }
const LOW = { rate: .74, low: 1500, wet: .5, vol: .9 }; // how it sounds when it is under something

const FIXED = { line: {}, game: {}, list: [] };
const fixed = (id, name, at, o = {}) => FIXED.list.push({ id, name, at, ...o });

// ---------- the pictures it uses ----------
// the room is another room, for a moment, and nobody in it has noticed
HA.slip = (scene, pic, sec, o = {}) => HA.act({ dur: sec, name: 'slip', start() { HA.swap[scene] = pic; HA.silence(sec); HA.sfx('nb_dead', { vol: 1, to: sec, from: 1, fade: .02 }); if (o.stare) HA.faces.speaker = HA.faces.listener = o.stare; }, undo() { delete HA.swap[scene]; if (o.stare) delete HA.faces.speaker, delete HA.faces.listener; } });
// the tall gentleman. how: '' upright, 'hat' with his hat before him, 'bow', 'hand' held out to show one to a chair. x, y: where he stands; h: how tall he is when he is upright
const gent = (how, x, y, h, o = {}) => { const im = IMG[how ? 'n_edge_' + how : 'n_edge']; if (!im) return; const w = h * im.width / im.height; ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; if (o.filter) ctx.filter = o.filter; ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); };
// somebody at the edge of the screen: the edge your finger is not at
// (he leans in as far as his face and one hand, stands long enough to be seen, and draws back; at once, if the screen is touched)
HA.edge = (sec = .28, o = {}) => {
  const left = o.left !== undefined ? o.left : inp.x > W / 2, im = IMG.n_edge, h = o.h || 268, w = im ? h * im.width / im.height : 0, y = o.y || 88; sec = Math.max(sec, .7);
  return HA.act({ dur: sec + .3, name: 'edge', behind: 1, draw(a) { if (!im) return; if (a.t > .35 && HA.struck && !a.gone) a.gone = Math.min(a.t, sec); const u = Math.min(easeOut(clamp(a.t / .16, 0, 1)), a.gone || a.t > sec ? clamp(1 - (a.t - (a.gone || sec)) / .22, 0, 1) : 1), x = lerp(-w * .55, w * .4, u); ctx.globalAlpha = o.a || 1; gent(HA.chapter() > 15 ? 'hat' : '', left ? x : W - x, y + h, h, { flip: left, filter: `brightness(${o.b || .95})` }); } });
};
// a full page, at once. Not in the gentler setting; and never twice in a chapter from the pool
HA.shock = (pic, sec = .5, o = {}) => HA.act({ dur: sec + (o.dark === undefined ? .9 : o.dark), name: 'shock', freeze: true, any: true,
  start() { HA.D.shocks[Math.max(1, HA.chapter())] = true; HA.silence(sec + 1.2); HA.D.bigT = HA.t; HA.sfx('nb_shock', { vol: 1 }); shake(4, .45); if (HA.buzz) HA.buzz([170, 40, 90]); },
  draw(a) { rect(-9, -9, W + 18, H + 18, '#000'); const im = IMG[pic]; if (a.t < sec && im) { const z = 1.04 + a.t * .3, j = a.t < .3 ? Math.sin(a.t * 60) * 2 : 0; ctx.drawImage(im, (W - W * z) / 2 + j, (H - H * z) / 2, W * z, H * z); } },
  after() { if (o.say) HA.remark(o.say); } });
// and nobody remarks upon it: which is to say, somebody does
HA.remark = (s, sec = 2.8, y = 60) => HA.act({ dur: sec, name: 'remark', any: true, draw(a) { const k = clamp(Math.min(a.t * 4, (sec - a.t) * 2), 0, 1), f = { size: 12.5, italic: true }, ls = even(s, 178, f); rect(12, y - 15, W - 24, ls.length * 16 + 9, '#0b0806', .84 * k); ls.forEach((l, i) => txt(l, W / 2, y + i * 16, { align: 'center', ...f, color: '#e8dcc0', a: k })); } });
HA.black = (sec, o = {}) => HA.act({ dur: sec, name: 'black', freeze: o.freeze !== false, start() { HA.silence(sec); }, draw(a) { rect(-9, -9, W + 18, H + 18, '#000', o.slow ? clamp(a.t / o.slow, 0, 1) : 1); } });
// a head comes up from under the bottom of the screen as far as the eyes, looks, and goes down again
HA.peep = (sec = 2.6, o = {}) => HA.act({ dur: sec, name: 'peep', behind: 2, x: HA.mode === 'cut' ? W / 2 : o.x || (inp.x > W / 2 ? 52 : W - 52), draw(a) {
  const im = IMG[o.img || 'n_peep']; if (!im) return; const cut = HA.mode === 'cut', s = cut ? .94 : 1.15, eyes = (cut ? 71 : 64) * s, foot = cut ? 280 : H, up = eyes * (a.gone ? clamp(1 - (a.t - a.gone) * 7, 0, 1) : easeOut(clamp(a.t / (sec * .45), 0, 1))); if (!a.gone && (a.t > sec - .2 || inp.tap && a.t > .5)) { a.gone = a.t; HA.sfx('rustle', { vol: .5, rate: .7 }); }
  ctx.filter = 'brightness(.8)'; ctx.drawImage(im, a.x - 64 * s, foot - up, 128 * s, 128 * s); } });
// fingers over the top of the box where the words are; and the words draw down out of their way
HA.shy = 0; { const t0 = txt; txt = (s, x, y, o) => t0(s, x, HA.shy > .01 && HA.mode === 'cut' && y > 288 && y < H - 14 ? y + 20 * HA.shy : y, o); }
HA.fingers = (x, sec = 3.2, top = 280) => HA.act({ dur: sec, name: 'fingers', x: clamp(x, 40, W - 40), start() { HA.sfx('rustle', { vol: .8, rate: .6, low: 2500 }); },
  draw(a) { const up = Math.min(easeOut(clamp(a.t / .5, 0, 1)), clamp((sec - a.t) / .22, 0, 1)), L = IMG.n_grip_l, R = IMG.n_grip_r; HA.shy = L && top === 280 ? up : 0; if (!L) return; if (up < .1) return;
    const over = up > .85 ? 1 : 0; ctx.save(); if (!over) { ctx.beginPath(); ctx.rect(0, 0, W, top + 1); ctx.clip(); } const y = top - 22 + (1 - up) * 34 + (over ? Math.sin(a.t * 14) * .35 : 0); [[L, -1], [R, 1]].forEach(([im, d]) => { if (d < 0 || a.t > .35) ctx.drawImage(im, a.x + (d < 0 ? -im.width - 3 : 3), y); }); ctx.restore(); },
  after() { HA.shy = 0; HA.sfx('rustle', { vol: .6, rate: .8 }); } });

// ---------- Chapter I ----------
{ // she knocks; and it is answered, from within, and one more window is lit than there are daughters
  const d = TOUCH.c1a_02, was = d.draw; d.dur = 5; d.fx = d.fx.concat([['candle', 3.7, .35, .55]]);
  d.draw = t => { was(t); if (t > 2.9 && !d.back) { d.back = true; HA.silence(1.6); HA.sfx('knock1', { vol: 1, rate: .62, wet: .6, low: 900 }); } if (t < .1) d.back = false;
    const a = clamp((t - 3.7) * 4, 0, 1); if (!a) return; const c = cutout('win_n', 'longbourn_ext', [136, 154, 10, 12], (r, g, b) => r > 120 ? [Math.min(255, r * .9 + 60), r * .75 + 20, 60] : null); if (c) img(c, 136, 154, { a: a * .9 }); glowAt(141, 160, 12, .24 * a); };
}
fixed('knock', 'I. The knock is answered', { cut: 'c1a', line: 'c1a_02' });
FIXED.line.c1a_10 = () => { // up stairs she goes, and somebody goes after her
  const t = wordTime('c1a_10', 'stairs'); for (let i = 0; i < 5; i++) HA.sfx('creakstep', { at: t + .2 + i * .52, vol: .5 - i * .05, rate: 1.1, pan: -.1 - i * .15 }); for (let i = 0; i < 6; i++) HA.sfx('creakstep', { at: t + 1.9 + i * .84, vol: .85 - i * .07, rate: .62, low: 1300, pan: -.1 - i * .15 });
};
fixed('stairs', 'I. Second footsteps on the stairs', { cut: 'c1a', line: 'c1a_10' });
FIXED.line.c1a_15c = () => { HA.held(60); const t = wordTime('c1a_15c', 'hush'); HA.wait(t + .28, () => { if (HA.line === 'c1a_15c') HA.slip('longbourn_breakfast', 'n_breakfast', 1.5, { stare: 'blank' }); }); };
fixed('breakfast', 'I. Hush! (the room changes)', { cut: 'c1a', line: 'c1a_15c' });

FIXED.game.teacoffee = cfg => {
  let ghost = null, done = false, given = 0, china = 0, looked = false; const get = cfg.score.get, KEEP = {}; cfg.score.get = G => { const r = get(G); return given ? { ...r, text: r.text.replace('served', 'served, and one below') } : r; };
  const swap = on => { for (const [k, n] of [['sugarbowl', 'n_sugarbowl'], ['creamjug', 'n_creamjug'], ['teapot', 'n_teapot'], ['coffeepot', 'n_coffeepot']]) { if (on && IMG[n] && !KEEP[k]) { KEEP[k] = IMG[k]; IMG[k] = IMG[n]; } else if (!on && KEEP[k]) { IMG[k] = KEEP[k]; delete KEEP[k]; } } };
  return {
    guard(dt, G) {
      if (G.state === 'lose' && !looked && /^She looked under/.test(G.msg)) { looked = true; KNOWN.under++; KNOWN.save(); if (HA.soft()) HA.act({ dur: 1.6, freeze: true, draw(a) { if (IMG.n_under) { ctx.globalAlpha = clamp(Math.min(a.t * 2, (1.6 - a.t) * 2), 0, 1); ctx.drawImage(IMG.n_under, 0, 0, W, H); } } }); else HA.shock('n_under', 1.1, { dark: .5 }); return true; }
      if (G.state !== 'play' || G.paused) { if (G.state !== 'play') swap(false); return false; }
      const d = G.dbg();
      // the tray, after somebody has rearranged it. Nobody is so ill-bred as to mention it
      if (!china && G.t > 24) { china = 1; HA.act({ dur: 1.7, name: 'china', start() { swap(true); HA.sfx('nb_tooth', { vol: 1, at: .1 }); }, undo() { swap(false); } }); }
      // a request, and nobody's mouth has moved
      if (!done && !ghost && G.t > 26 && G.t < 31 && !d.knock && !d.asks.includes('tea')) { done = true; ghost = { t: 0 }; HA.held(70); HA.stitch(SAYINGS.tea, LOW); }
      if (ghost) {
        ghost.t += dt; const r = d.tray.find(q => q[0] === 'tea')[1];
        if (!ghost.end && tapIn(r) && !d.asks.includes('tea')) { inp.tap = false; ghost.end = ghost.t; given = 1; AU.sfx('pour', .8, .7); HA.wait(1, () => { HA.stitch(SAYINGS.thanks, LOW); HA.sfx('clink', { vol: .8, rate: .6, at: .7, low: 1800 }); pop('Thank you.', 76, 300, '#b8b4a4'); }); }
        if (ghost.t > (ghost.end ? ghost.end + .5 : 6.5) || d.knock) ghost = null;
      }
      return false;
    },
    over(dt, G) { if (ghost && G.state === 'play') bubble('NOBODY', DATA.script.game_lines.g_jane_tea[1], 6, 240, { w: 168, size: 11.5, a: clamp(Math.min(ghost.t * 3, ((ghost.end ? ghost.end + .5 : 6.5) - ghost.t) * 3), 0, 1), vis: 'rest' }); },
  };
};
fixed('request', 'I. Tea or Coffee: the ninth request', { game: 'teacoffee' }, { tip: 'About 25 seconds in' });

FIXED.game.yesmama = cfg => {
  let done = false, ask = null, seen = 0;
  return {
    guard(dt, G) {
      if (G.state !== 'play' || G.paused) return false; const d = G.dbg();
      if (ask) {
        ask.t += dt; if (ask.t > .35 && !ask.a) { ask.a = 1; HA.sfx('page', { vol: .8, rate: .7 }); } if (ask.t > 1 && !ask.b) { ask.b = 1; HA.stitch(SAYINGS.yes, { ...LOW, rate: .8 }); } if (ask.t > 2.1 && !ask.c) { ask.c = 1; HA.stitch(SAYINGS.kind, LOW); HA.sfx('nb_door', { vol: .7, at: 1, pan: -.6, wet: .4 }); }
        if (ask.t > 4.2) { ask = null; done = true; KNOWN.invited = 1; KNOWN.save(); HA.hush = 0; } return ask !== null;
      }
      if (!done && d.n === 8 && d.fly === 0 && d.card[0] !== 'NOBODY') { HA.held(80); seen = 0; d.card.splice(0, 4, 'NOBODY', KNOWN.name ? `May I come up, ${KNOWN.name}?` : 'May I come up?', ['No', [0, 0, 0, 0], ''], ['Certainly not', [0, 0, 0, 0], '']); HA.silence(30); HA.wait(.5, () => HA.stitch(SAYINGS.mayI, LOW)); }
      if (!done && d.card && d.card[0] === 'NOBODY' && d.fly > 0) { seen += dt; if (d.fly > .7) { ask = { t: 0, dir: inp.x > W / 2 ? 1 : -1 }; return true; } }
      return false;
    },
    over() { // the card comes back, and it has changed its mind
      if (!ask) return; const k = easeOut(clamp((ask.t - .35) / .9, 0, 1)), w = W - 40, h = 206, off = ask.dir * (1 - k) * 260; ctx.save(); ctx.translate(20 + w / 2 + off, 76 + h / 2); ctx.rotate(off / 600); ctx.translate(-w / 2, -h / 2); paper(0, 0, w, h); ctx.save(); ctx.strokeStyle = 'rgba(90,60,30,.5)'; ctx.strokeRect(5.5, 5.5, w - 11, h - 11); ctx.restore();
      portrait('NOBODY', w / 2 - 40, 15, { s: 80 / 128 }); txt(KNOWN.name ? `May I come up, ${KNOWN.name}?` : 'May I come up?', w / 2, 122, { align: 'center', size: 11.5, italic: true, color: '#24160a', shadow: false });
      if (ask.t > 1) txt('YES', w / 2, 160, { align: 'center', size: 32, sc: true, color: '#7a1a10', shadow: false }); if (ask.t > 2.1) txt('So kind.', w / 2, 184, { align: 'center', size: 13, italic: true, color: '#24160a', shadow: false }); ctx.restore();
    },
  };
};
fixed('mayI', 'I. Yes, Mama: may I come up?', { game: 'yesmama' }, { tip: 'The ninth card' });

// ---------- Chapter II ----------
FIXED.line.c2m_09j = () => { HA.held(50); const x = HA.touch ? HA.touch.x : W / 2; HA.wait(1.1, () => HA.fingers(x)); };
fixed('fingers', 'II. The hand comes over the edge', { cut: 'c2m', line: 'c2a_08' });

FIXED.game.matchmaking = cfg => {
  let sent = 0, mark = null, child = 0, had = new Set();
  return {
    guard(dt, G) {
      if (G.state !== 'play' || G.paused) return false; const { balls } = G.dbg();
      for (const b of balls) if (b.stranger && b.sink > 0 && !b.told) { b.told = 1; sent++; KNOWN.sent++; if (sent === 1) HA.wait(6.5, () => { if (HA.where() === 'play') { HA.silence(.9); HA.edge(.6, { b: .8, h: 280, y: 70 }); HA.sfx('knock1', { vol: .7, rate: .7, pan: inp.x > W / 2 ? -.95 : .95 }); } }); }
      if (mark) { mark.t += dt; if (mark.b.sink > 0) mark.b.sink = 0; if (mark.t > 1.9 || !balls.includes(mark.b)) { mark.b.stranger = false; mark = null; } }
      for (const b of balls) if (b.tier && !had.has(b)) { had.add(b); if (sent && !child && b.tier < 4 && !mark) { child = 1; b.stranger = true; mark = { b, t: 0 }; HA.sfx('whisper', { vol: .6, pan: [-.8, .8] }); HA.wait(.7, () => pop('He has his father\u2019s looks.', b.x, b.y - 58, INK)); } }
      return false;
    },
  };
};
fixed('father', 'II. Matchmaking: the one you sent away', { game: 'matchmaking' }, { tip: 'Send the faceless gentleman away, and go on' });

FIXED.game.tableau = cfg => {
  let write = 0, wrote = false, over = 0, played = false; const NEW = ['the', 'floor', 'put', 'its', 'hand', 'through', 'Mr.', 'Harrington.'];
  let i0 = -1;
  const flow = toks => { const o = { size: 11, italic: true }, maxX = W - 17; let x = 17, line = 0; for (const k of toks) { if (k.end) { k.x = x - measure(' ', o) + .5; k.line = line; x += 3; continue; } if (x + k.w + 3 > maxX && x > 17) { x = 17; line++; } k.x = x; k.line = line; x += k.w + measure(' ', o); } };
  return {
    guard(dt, G) {
      if (G.paused) return false; const d = G.dbg();
      if (G.state === 'play' && d.phase === 'tell' && !wrote && d.cur >= d.blanks.length) {
        write += dt; const toks = d.toks; if (i0 < 0) { i0 = toks.findIndex(k => k.word === 'Mr.'); HA.held(80); HA.silence(4); HA.sfx('nb_scratch', { vol: .9, to: 2.4 }); for (const k of toks) if (/^[.,]$/.test(k.word)) k.end = true; }
        // Mr. Harrington put his [foot] through the floor.  ->  the floor put its hand through Mr. Harrington.
        const n = Math.min(NEW.length, Math.floor((write - .5) / .24)); for (let i = 0; i < n; i++) { const k = toks[i0 + i]; if (k && k.word !== NEW[i]) { k.word = NEW[i]; k.blank = k.filled = true; k.t = TIME; HA.sfx('quill', { vol: .8, rate: .8 }); k.w = measure(NEW[i], { size: 11, italic: true }); flow(toks); } }
        if (write > 3.4) { wrote = true; HA.hush = 0; sayLine('I like it better that way. Pray go on.'); HA.remark('Mr. Bennet: \u201cI like it better that way. Pray go on.\u201d', 3.2, 300); HA.wait(2.6, () => { over = 1; }); }
        return true;
      }
      if (wrote && !over && G.state === 'play') return true; // while he says so
      if (G.state === 'win' && !played && G.result && G.lit >= G.result.n && G.st > 2.4) {
        if (!HA.deadOn) { HA.dead = 1; HA.deadOn = ['GO ON', 'NEXT GAME', 'AGAIN']; HA.onDead = () => { played = true; HA.deadOn = null; let n = G.lit; const N = n; HA.held(100); HA.silence(3.4);
          HA.act({ dur: 1.6, freeze: true, name: 'gutter', update(dt, a) { while (n > 0 && a.t > .35 + (N - n) * .3) { n--; G.lit = n; HA.sfx('nb_snuff', { vol: .8 }); } }, draw(a) { rect(0, 0, W, H, '#000', clamp((a.t - .3) * .75, 0, .96)); }, after() { if (HA.soft()) HA.black(.9); else HA.shock('n_hole', .75, { dark: .7 }); HA.wait(.8, () => { G.lit = N; }); } }); }; }
      }
      return false;
    },
  };
};
fixed('account', 'II. The account rewrites itself', { game: 'tableau' }, { tip: 'Finish the story, then press GO ON' });

FIXED.game.everybody = cfg => {
  let st = 0, t = 0; const them = { from: /^Find .+/, to: '' };
  return {
    guard(dt, G) {
      if (G.state !== 'play' || G.paused) return false; const d = G.dbg(), n = Object.keys(d.found).length;
      if (st === 0 && n >= 4 && n < 7) { st = 1; t = 0; HA.held(80); them.to = 'Find ' + (KNOWN.name || 'yourself'); HA.words.push(them); }
      if (st === 1 && (t += dt) > 3.2) { st = 2; t = 0; HA.stare = true; HA.silence(2.6); HA.wait(.7, () => HA.stitch(SAYINGS.there, { vol: 1, rate: .92, pan: 0 })); }
      if (st === 2) { t += dt; if (t > 2.5) { st = 3; HA.stare = false; HA.words = HA.words.filter(w => w !== them); pop('Nobody was looking.', W / 2, 150, INK); } return true; }
      return false;
    },
  };
};
fixed('crowd', 'II. Where Is Everybody: find yourself', { game: 'everybody' }, { tip: 'After four are found' });

// ---------- Chapter III ----------
// it comes one room nearer every time you touch the glass. Leave it alone, and Sir William shuts the door
let rooms = null; FIXED.begin = () => { rooms = null; };
NAMES.NOBODY = '\u00a0';
FIXED.guard = dt => {
  if (HA.line === 'c3b_02' && !rooms && (!AU.voice && HA.lineT > 4.4 || HA.lineT > 9)) { rooms = { n: 0, t: 0, idle: 0, at: 0 }; HA.held(60); HA.silence(60); HA.sfx('nb_heart', { vol: .6 }); inp.tap = false; }
  if (!rooms || rooms.over) return false; const R = rooms; R.t += dt; R.idle += dt; R.at += dt;
  const out = () => { R.over = true; HA.hush = 0; inp.tap = true; inp.grace = 0; inp.x = W / 2; inp.y = 200; };
  if (R.shut) { if (R.t > R.shut) { out(); return false; } return true; }
  if (R.idle > (R.n ? 3 : 4.2)) { out(); return false; } // left alone
  if (tapped() && R.at > .35 && !inRect(inp.x, inp.y, BTNS)) { inp.tap = false; R.n++; R.idle = R.at = 0; HA.sfx('nb_wet', { vol: 1, to: .9, rate: 1.05 - R.n * .12 }); HA.sfx('nb_heart', { vol: .7 + R.n * .1, rate: 1 + R.n * .25 }); shake(1 + R.n, .2); if (R.n >= 3) { R.shut = R.t + .05; if (HA.soft()) HA.black(.9); else HA.shock('n_face', .45, { dark: .6 }); } }
  return true;
};
FIXED.line.c3b_01 = () => { rooms = null; HA.held(40); };
FIXED.line.c3b_03 = () => { HA.hush = 0; };
FIXED.over = () => {
  const R = rooms; if (!R || R.over || HA.line !== 'c3b_02') return; const im = IMG[['g_rooms', 'n_rooms1', 'n_rooms2', 'n_rooms2'][R.n]]; if (!im) return; const z = 1.02 + R.at * .006; ctx.drawImage(im, (W - W * z) / 2, (H - H * z) * .4, W * z, H * z); if (R.at < .07 && R.n) rect(0, 0, W, H, '#000');
  box(4, 280, W - 8, H - 286, { fill: 'rgba(12,9,7,.9)' }); const S = { size: 13, italic: true }; even(R.n ? 'Something was coming up the rooms, stooping a little at each touch.' : 'Something was coming up the rooms, stooping a little at each door.', W - 34, S).forEach((l, i) => txt(l, W / 2, 302 + i * 16, { align: 'center', ...S, color: '#eee4cc' }));
  const a = clamp((R.t - .8) * 1.5, 0, 1); txt(R.n ? 'It stops when you do.' : 'Pray do not touch the glass.', W / 2, 356, { align: 'center', size: 13.5, italic: true, color: GOLD, a });
  const tap = inp.tap; inp.tap = false; smallButton(BTN_SKIP, 'SKIP', 10.5); smallButton(BTN_MENU, 'MENU', 10.5); inp.tap = tap; // they are still there, and still work
};
fixed('rooms', 'III. One room nearer at each touch', { cut: 'c3b', line: 'c3b_02' }, { tip: 'Tap when it asks you not to' });

// in the second room there is one more at table than there was, and he has not been given any cards. He is in the picture, like the other two: what is asked for can always be found by looking
FIXED.game.parlour = cfg => {
  let st = 0, up = 0, won = false, here = 0; const P0 = 34, P1 = 198, at = { r: { x: 81, y: 33, w: 27, h: 62 }, say: 'One more at table. Nobody has dealt to him.' };
  ONEMORE.draw = y => { const G = window.__G; if (st !== 1 || !gameIs('parlour') || !G.dbg || !G.dbg().diffs.includes('nacht')) return; if (y > 180) oneMore(P1, 1); else if (here > 0) oneMore(P0, clamp(here * 5, 0, 1)); };
  return {
    guard(dt, G) {
      if (G.paused) return false; if (G.state === 'win' && !won) { won = true; HA.silence(2.2); HA.sfx('knock3', { vol: 1, at: .7, wet: .15 }); HA.wait(1.9, () => HA.remark('The knocking was on this side of the door.', 2.6, 40)); }
      if (G.state !== 'play') return false; const d = G.dbg(); if (d.phase !== 'spot') return false;
      if (st === 0 && d.round === 1 && d.turning <= 0) { st = 1; HA.held(60); d.KINDS.nacht = at; d.diffs[2] = 'nacht'; }
      here = Math.max(0, here - dt); if (st === 1 && d.found.nacht && !at.seen) { at.seen = true; here = 1.1; HA.sfx('nb_heart', { vol: .8 }); HA.sfx('nb_breath', { vol: .5, at: .2 }); } // and for a moment he is in this one
      if (d.round === 2 && d.turning <= 0) { up += dt; if (up > 7 && up - dt <= 7) HA.sfx('creakstep', { vol: .7, rate: .7, pan: .5 }); }
      return false;
    },
    over(dt, G) {
      if (G.state !== 'play' || G.paused || G.dbg().phase !== 'spot' || G.dbg().turning > 0) return; // not when the last thing has been found: he would stay as he was, upon whatever came next
      if (up > 7 && up < 8.1) { const im = IMG.pr_stoop; if (im) { const h = 82, w = h * im.width / im.height; ctx.save(); ctx.beginPath(); ctx.rect(136, 34, 33, 97); ctx.clip(); ctx.filter = 'brightness(.9)'; ctx.drawImage(im, 152 - w / 2, 131 - h, w, h); ctx.restore(); } }
    },
  };
};
// he stands behind the table, between the chair and the candle; and is drawn before the people in front of it
const ONEMORE = { draw: null }, oneMore = (py, a) => { ctx.save(); ctx.beginPath(); [[80, 0], [130, 0], [130, 90], [110, 90], [103, 91], [96, 93], [90, 95], [85, 96], [80, 97]].forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, py + y)); ctx.closePath(); ctx.clip(); ctx.globalAlpha *= a; Guests.draw('nobody', 94.5, py + 114, { tall: 80, dir: 'S', filter: 'brightness(.85) saturate(.7)' }); ctx.restore(); };
{ const i0 = img; img = (n, x, y, ...o) => { if (n === 'lady_lucas' && ONEMORE.draw) ONEMORE.draw(y); return i0(n, x, y, ...o); }; }
fixed('pause', 'III. The rooms: one more at table', { game: 'parlour' }, { tip: 'The second room' });

FIXED.game.lucas = cfg => {
  cfg.score.marks = [9, 12]; let st = 0, T = 0, cover = 0, told = 0; const SP = { x: 2, y: 162, w: 48, h: 62 };
  return {
    guard(dt, G) {
      if (G.state !== 'play' || G.paused) return false; const d = G.dbg(); T += dt; cover = Math.max(0, cover - dt);
      if (st === 0 && d.room === 2 && d.phase === 'news') { st = 1; HA.held(120); const mix = a => a.map(v => [HA.rand(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]); mix([2, 4, 6]).forEach((v, i) => { d.hand[i].v = v; }); mix([5, 8, 9]).forEach((v, i) => { d.hers[i].v = v; }); }
      if (!st || st > 2 || d.room !== 2) { if (d.room > 2) st = 3; return false; }
      if (d.phase === 'you' && d.shown) {
        const hit = tapped() && d.handAt.findIndex(([x, y], i) => !d.hand[i].used && Math.abs(inp.x - x) < 28 && Math.abs(inp.y - y) < 36);
        if (st === 1 && hit !== false && hit >= 0) { const v = d.hand[hit].v; if (d.shown.v > v) { d.shown.v = v - 1; HA.sfx('cardturn', { vol: 1, rate: .7 }); HA.sfx('whisper', { vol: .5 }); } st = 2; T = 0; HA.silence(1.5); return false; }
        if (st === 2) {
          if (inp.pts.some(q => inRect(q.x, q.y, SP)) || tapIn(SP)) { if (cover <= 0) HA.sfx('nb_snuff', { vol: .5 }); cover = 5; }
          if (hit !== false && hit >= 0 && cover <= 0) { inp.tap = false; HA.sfx('whisper', { vol: .7, pan: -.7 }); shake(.6, .2); told = 3; pop('She saw that.', W / 2, 270, '#ffb09a'); return false; }
        }
      }
      return false;
    },
    over(dt, G) {
      if (st !== 2 || G.state !== 'play' || G.paused) return; const d = G.dbg(); if (d.room !== 2 || d.phase === 'news' || d.phase === 'go' || d.phase === 'again' || d.phase === 'done') return; const im = IMG.n_spoon; if (im) ctx.drawImage(im, 5, 166, 41, 160); rect(3, 226, 48, 28, '#0b0907', .85); txt(cover > 0 ? 'She' : 'She can', 27, 238, { align: 'center', size: 11, italic: true, color: '#ffe8c0' }); txt(cover > 0 ? 'cannot see' : 'see you', 27, 250, { align: 'center', size: 11, italic: true, color: '#ffe8c0' });
      if (cover > 0) { rect(3, 160, 46, 62, '#050403', .86 * clamp(cover * 2, 0, 1)); }
      if (d.phase === 'you') { rect(0, 278, W, 18, '#0b0907', .96); const s = cover > 0 ? 'Now, while she cannot see' : 'Put your thumb over the SPOON'; txt(s, W / 2, 291, { align: 'center', size: 12, color: cover > 0 ? '#c8dca8' : '#ffd27a' }); if (cover <= 0) coach('tap', 26, 196); }
    },
  };
};
fixed('spoon', 'III. Lady Lucas watches your thumb', { game: 'lucas' }, { tip: 'The third room' });

// panels.js: what opens on top of the story or a game while it waits: the story menu, looking back, the sound levels, a question
'use strict';
let OVER = null; // the panel in front. While there is one, main.js draws what is behind it but neither moves it nor lets it be touched
function over(p) { OVER = p; inp.tap = false; inp.grace = p ? .2 : .4; if (!p) inp.down = false; }
const panelBack = (y, back, label = 'BACK') => { if (button({ x: W / 2 - 46, y, w: 92, h: 28 }, label, { size: 13 }) || inp.hit.Escape) back(); };

// a plain question with two answers; the safe one is first, and glows
function askPanel({ head, body, yes, no, onYes }) {
  const HS = { size: 17, italic: true }, BS = { size: 12.5 }, hl = even(head, 170, HS), bl = body.map(s => even(s, 172, BS));
  const h = 36 + hl.length * 20 + bl.reduce((s, b) => s + b.length * 15.5 + 7, 0) + 78, y = Math.round((H - h) / 2);
  return { draw() {
    rect(0, 0, W, H, '#060403', .82); box(14, y, W - 28, h); let at = y + 30;
    hl.forEach(l => { txt(l, W / 2, at, { align: 'center', ...HS, color: GOLD }); at += 20; }); at += 4;
    bl.forEach(b => { b.forEach(l => { txt(l, W / 2, at, { align: 'center', ...BS, color: INK }); at += 15.5; }); at += 7; });
    if (button({ x: 26, y: y + h - 74, w: W - 52, h: 30 }, no, { size: 13, pulse: true }) || inp.hit.Escape) over(null);
    else if (button({ x: 26, y: y + h - 38, w: W - 52, h: 28 }, yes, { size: 12, color: '#d0c2a4' })) { over(null); onYes(); }
  } };
}

// voices, music and effects, each on its own
function soundPanel(back) {
  AU.preload([AU.voUrl('c8a_13')]);
  const ROWS = [['voice', 'Voices', () => AU.say('c8a_13')], ['music', 'Music', () => { }], ['sfx', 'Effects', () => AU.sfx('clink', .9)]]; // each is tried as it is set
  return { draw() {
    rect(0, 0, W, H, '#060403', .86); box(12, 70, W - 24, 248);
    txt('Sound', W / 2, 94, { align: 'center', size: 17, sc: true, color: GOLD });
    ROWS.forEach(([id, name, test], i) => {
      const y = 107 + i * 44, v = AU.level(id), off = AU.muted, a = off ? .6 : 1;
      txt(name, W / 2, y + 11, { align: 'center', size: 13, color: INK, a });
      const set = d => { const n = clamp(v + d, 0, 5); if (n !== v || d > 0) { AU.setLevel(id, n); if (!AU.muted && n) test(); } };
      if (button({ x: 22, y: y - 1, w: 34, h: 32 }, '\u2212', { size: 20, sc: false, a })) set(-1);
      if (button({ x: W - 56, y: y - 1, w: 34, h: 32 }, '+', { size: 20, sc: false, a })) set(1);
      for (let k = 0; k < 5; k++) { const h = 5 + k * 2, x = W / 2 - 34 + k * 14.5; rect(x, y + 30 - h, 10, h, k < v ? GOLD : '#3a3024', a); }
    });
    if (button({ x: 22, y: 242, w: W - 44, h: 28 }, AU.muted ? 'ALL SOUND IS OFF' : 'ALL SOUND IS ON', { size: 12 })) AU.setMuted(!AU.muted);
    panelBack(280, () => { AU.stopVoice(); back(); });
  } };
}

// every line of this chapter and the one before it, up to here, whether it was heard or skipped
function linesSoFar(step, upTo) {
  let from = step; for (let n = 0; from > 0; from--) if (FLOW[from].card !== undefined && ++n === 2) break;
  const out = [];
  for (let i = from; i <= step; i++) {
    const s = FLOW[i]; if (s.card !== undefined) out.push({ head: 'Chapter ' + ROMAN[s.card] });
    if (!s.cut || i === step && !upTo) continue;
    for (const p of DATA.script.cuts[s.cut]) for (const l0 of p.lines) { const l = typeof Says !== 'undefined' ? Says.line(l0) : l0; out.push({ id: l[0], who: l[1], text: l[2] }); if (i === step && l0[0] === upTo) return out; }
  }
  return out;
}
function lookPanel(step, upTo, back) {
  const TOP = 48, BOT = H - 46, TS = { size: 13 }, NS = { size: 13, italic: true };
  let y = 0; const rows = linesSoFar(step, upTo).map(r => {
    const narr = r.who === 'N' || r.who === 'VOICE', ls = r.head ? [] : wrap(r.text, W - 50, narr ? NS : TS), h = r.head ? 26 : ls.length * 15.5 + (narr ? 0 : 14) + 12;
    const q = { ...r, narr, ls, y, h }; y += h; return q;
  });
  const max = Math.max(0, y - (BOT - TOP)); let at = max, speed = 0, held = null, now = null, wheel = 0;
  const onWheel = e => { wheel += e.deltaY; }; addEventListener('wheel', onWheel, { passive: true });
  const shut = () => { removeEventListener('wheel', onWheel); AU.stopVoice(); back(); };
  const hear = r => { now = r.id; AU.stopVoice(); AU.preload([AU.voUrl(r.id)]).then(() => { if (now === r.id && OVER === P) AU.say(r.id); }); };
  const P = { update(dt) {
    if (inp.tap && inp.grace <= 0 && inp.y > TOP && inp.y < BOT) held = { y: inp.y, at, x: inp.x, moved: false };
    if (held && inp.down) { const d = held.y - inp.y; if (Math.abs(d) > 5) held.moved = true; if (held.moved) { const n = clamp(held.at + d, 0, max); speed = lerp(speed, (n - at) / Math.max(dt, .008), .4); at = n; } else speed = 0; }
    else if (held) { if (!held.moved) { const r = rows.find(r => r.id && held.y - TOP + at >= r.y && held.y - TOP + at < r.y + r.h); if (r) { if (now === r.id && AU.voice) { now = null; AU.stopVoice(); } else hear(r); } } held = null; }
    else { at = clamp(at + speed * dt, 0, max); speed *= Math.exp(-dt * 3.2); }
    if (inp.keys.ArrowUp) at = clamp(at - 260 * dt, 0, max); if (inp.keys.ArrowDown) at = clamp(at + 260 * dt, 0, max);
    if (wheel) { at = clamp(at + wheel * .5, 0, max); wheel = 0; }
  }, draw() {
    rect(0, 0, W, H, '#0a0705', .985);
    ctx.save(); ctx.beginPath(); ctx.rect(0, TOP, W, BOT - TOP); ctx.clip();
    for (const r of rows) {
      const ry = TOP + r.y - at; if (ry > BOT || ry + r.h < TOP) continue;
      if (r.head) { txt(r.head, W / 2, ry + 18, { align: 'center', size: 13, sc: true, color: GOLD }); continue; }
      const on = now === r.id; if (on) rect(4, ry - 1, W - 12, r.h - 3, '#4a3418', .55);
      let ty = ry + 13; txt('\u25B8', 8, ty, { size: 12, color: GOLD, a: on && AU.voice ? .5 + .5 * Math.sin(TIME * 6) : .55 });
      if (!r.narr) { txt(NAMES[r.who] || r.who, 22, ty, { size: 11, sc: true, color: GOLD }); ty += 14; }
      r.ls.forEach((l, i) => txt(l, 22, ty + i * 15.5, { color: r.narr ? '#e4d9c0' : INK, ...(r.narr ? NS : TS) }));
    }
    ctx.restore();
    if (max > 0) { const L = BOT - TOP, h = Math.max(18, L * L / (L + max)); rect(W - 5, TOP, 2, L, '#fff', .06); rect(W - 5, TOP + (L - h) * at / max, 2, h, GOLD, .8); }
    txt('Look Back', W / 2, 23, { align: 'center', size: 17, sc: true, color: GOLD });
    txt(rows.some(r => r.id) ? 'Touch a line to hear it again' : 'Nothing has been said yet', W / 2, 39, { align: 'center', size: 12, italic: true, color: '#d0c2a4' });
    panelBack(H - 36, shut);
  } };
  P.dbg = () => ({ rows: rows.length, at, max, now, first: rows.find(r => r.id), last: rows[rows.length - 1] });
  return P;
}

// the story, waiting. resume(): it goes on from the very word it stopped at
function storyMenu({ step, line, resume }) {
  const M = { draw() {
    rect(0, 0, W, H, '#060403', .8); box(20, 82, W - 40, 222);
    txt('The story is waiting', W / 2, 106, { align: 'center', size: 15, italic: true, color: GOLD });
    const b = (i, label, o) => button({ x: 32, y: 118 + i * 33, w: W - 64, h: 28 }, label, { size: 12.5, ...o }), here = () => over(M);
    if (b(0, 'GO ON', { pulse: true }) || inp.hit.Escape) { over(null); resume(); }
    else if (b(1, 'LOOK BACK')) over(lookPanel(step, line, here));
    else if (b(2, 'SOUND')) over(soundPanel(here));
    else if (b(3, AUTO ? 'AUTO IS ON' : 'AUTO IS OFF')) { AUTO = !AUTO; STORE.setItem('tnso_auto', AUTO ? '1' : '0'); }
    else if (button({ x: 32, y: 267, w: W - 64, h: 28 }, 'TO THE TITLE', { size: 12.5 })) go(Title);
    txt(AUTO ? 'The story goes on by itself.' : 'The story waits for your touch.', W / 2, 258, { align: 'center', size: 11, italic: true, color: '#c8b896' });
    } };
  return M;
}

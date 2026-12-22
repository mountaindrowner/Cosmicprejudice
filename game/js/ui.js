// ui.js: boxes, buttons, portraits with lip-sync, meters, tips
'use strict';
const GOLD = '#c9a46a', INK = '#efe4cc', DIM = '#a89a80';

function box(x, y, w, h, o = {}) {
  ctx.save();
  if (o.a !== undefined) ctx.globalAlpha *= o.a;
  ctx.fillStyle = o.fill || 'rgba(13,10,8,.9)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = o.border || GOLD; ctx.lineWidth = .75; ctx.globalAlpha *= .9;
  ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
  ctx.globalAlpha *= .35; ctx.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5);
  ctx.restore();
}
// paper panel (for letters, the Devotions, title cards)
function paper(x, y, w, h, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#e8dcc0'); g.addColorStop(1, '#d6c49e');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(90,60,30,.5)'; ctx.lineWidth = .75; ctx.strokeRect(x + .5, y + .5, w - 1, h - 1);
  ctx.restore();
}

// Buttons. Returns true when tapped this frame.
function button(r, label, o = {}) {
  const hot = inp.down && inRect(inp.x, inp.y, r);
  const pulse = o.pulse ? (.5 + .5 * Math.sin(TIME * 6)) : 0;
  ctx.save();
  if (o.a !== undefined) ctx.globalAlpha *= o.a;
  ctx.fillStyle = hot ? 'rgba(70,50,28,.95)' : (o.fill || 'rgba(16,12,9,.88)'); ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = o.border || GOLD; ctx.lineWidth = .75 + pulse * .75; ctx.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1);
  if (o.pulse) { ctx.globalAlpha *= .25 * pulse; ctx.strokeRect(r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3); }
  ctx.restore();
  txt(label, r.x + r.w / 2, r.y + r.h / 2 + (o.size || 9) * .36, { align: 'center', size: o.size || 9, sc: o.sc !== false, color: o.color || INK, a: o.a });
  if (o.a !== undefined && o.a < .5) return false;
  if (tapIn(o.pad ? { x: r.x, y: r.y - o.pad, w: r.w, h: r.h + o.pad * 2 } : r)) { AU.sfx('ui_tap', .5); return true; }
  return false;
}
function smallButton(r, label) { return button(r, label, { pad: 4, size: 7, fill: 'rgba(10,8,6,.6)', border: 'rgba(201,164,106,.6)', color: DIM }); }

// ---------- portraits ----------
const VIS_ORDER = ['rest', 'open', 'round', 'teeth', 'smile'];
function charViseme(c) {
  c = c.toLowerCase();
  if ('aeh'.includes(c)) return 'open';
  if ('iy'.includes(c)) return 'smile';
  if ('ouwq'.includes(c)) return 'round';
  if ('mbp'.includes(c)) return 'rest';
  if ('fvsztdcxjgkln'.includes(c)) return 'teeth';
  return 'rest';
}
// viseme for voice line `id` at time t (seconds)
function visemeAt(id, t) {
  const v = DATA.vo[id]; if (!v) return 'rest';
  for (const w of v.w) {
    if (t >= w[1] && t < w[2]) {
      const letters = w[0].replace(/[^a-zA-Z]/g, ''); if (!letters) return 'rest';
      const k = Math.floor((t - w[1]) / Math.max(.01, w[2] - w[1]) * letters.length);
      return charViseme(letters[clamp(k, 0, letters.length - 1)]);
    }
  }
  return 'rest';
}
function portrait(ch, x, y, o = {}) {
  const key = 'port/' + ch;
  const vis = o.vis || 'rest';
  const im = IMG[key + '_' + vis] || IMG[key + '_rest'] || IMG[key];
  if (!im) return;
  const s = o.s || .75;
  ctx.save();
  if (o.a !== undefined) ctx.globalAlpha *= o.a;
  if (o.dim) ctx.filter = 'brightness(.55) saturate(.7)';
  const w = im.width * s, h = im.height * s;
  const bob = o.talking ? Math.sin(TIME * 9) * .25 : 0;
  if (o.flip) { ctx.translate(x + w, y + bob); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); }
  else ctx.drawImage(im, x, y + bob, w, h);
  ctx.restore();
}
// small head crop for speech bubbles
function headIcon(ch, x, y, size = 26, vis = 'rest') {
  const im = IMG['port/' + ch + '_' + vis] || IMG['port/' + ch + '_rest'] || IMG['port/' + ch]; if (!im) return;
  ctx.save(); ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); ctx.clip();
  rect(x, y, size, size, '#2a2018');
  ctx.drawImage(im, 24, 8, 80, 80, x, y, size, size);
  ctx.restore();
  ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.beginPath(); ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}

// ---------- meters ----------
function meter(x, y, w, v, label, o = {}) {
  if (o.back) rect(x - 5, y - 10, w + 10, 17, '#0b0806', .72); // over a pale picture
  txt(label, x, y - 2, { size: 6.5, sc: true, color: o.labelColor || DIM, halo: true });
  rect(x, y, w, 3, 'rgba(0,0,0,.6)');
  const c = o.color || (v < .3 ? '#b04a3a' : GOLD);
  rect(x, y, w * clamp(v, 0, 1), 3, c);
  ctx.save(); ctx.strokeStyle = 'rgba(201,164,106,.5)'; ctx.lineWidth = .5; ctx.strokeRect(x - .5, y - .5, w + 1, 4); ctx.restore();
}

// speech bubble with a head icon (used in mini-games)
function bubble(ch, text, x, y, o = {}) {
  const lines = wrap(text, o.w || 120, { size: 8, italic: true });
  const w = (o.w || 120) + 36, h = Math.max(30, lines.length * 10 + 12);
  const a = o.a === undefined ? 1 : o.a;
  box(x, y, w, h, { a });
  headIcon(ch, x + 4, y + (h - 26) / 2, 26, o.vis);
  lines.forEach((l, i) => txt(l, x + 34, y + 13 + i * 10, { size: 8, italic: true, a }));
  if (o.timer !== undefined) rect(x + 2, y + h - 3, (w - 4) * clamp(o.timer, 0, 1), 1.5, o.timer < .35 ? '#c0503c' : GOLD, a);
  return { x, y, w, h };
}

// ---------- feedback: floating words, sparks, and the gloved hand that shows what to do ----------
const POPS = [], SPARKS = [];
function pop(text, x, y, color) {
  for (const p of POPS) if (Math.abs(p.y - y) < 40) p.y -= 13; // older words make room
  POPS.push({ text, x, y, t: 0, color: color || INK });
}
// a line of small italic on its own dark slip, readable over anything
function tag(text, x, y, o = {}) {
  const f = { size: o.size || 8.5, italic: !o.sc, sc: o.sc }, w = measure(text, f) + 10, cx = clamp(x, w / 2 + 2, Math.max(w / 2 + 2, W - w / 2 - 2)), h = f.size + 4;
  rect(cx - w / 2, y - f.size + .5, w, h, '#0b0806', .72 * (o.a === undefined ? 1 : o.a));
  txt(text, cx, y, { ...f, align: 'center', color: o.color || INK, a: o.a });
}
function burst(x, y, n = 10, color = GOLD) {
  for (let i = 0; i < n; i++) { const a = rnd(Math.PI * 2), v = rnd(14, 46); SPARKS.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 12, t: 0, life: rnd(.35, .8), color, s: rnd(.8, 1.8) }); }
}
function clearPops() { POPS.length = SPARKS.length = 0; }
function drawPops(dt) {
  for (let i = SPARKS.length - 1; i >= 0; i--) {
    const p = SPARKS[i]; p.t += dt; p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.t > p.life) { SPARKS.splice(i, 1); continue; }
    rect(p.x, p.y, p.s, p.s, p.color, 1 - p.t / p.life);
  }
  for (let i = POPS.length - 1; i >= 0; i--) {
    const p = POPS[i]; p.t += dt;
    tag(p.text, p.x, p.y - easeOut(clamp(p.t / 1.7, 0, 1)) * 14, { color: p.color, a: clamp(Math.min(p.t * 10, (1.7 - p.t) * 2.5), 0, 1) });
    if (p.t > 1.7) POPS.splice(i, 1);
  }
}
// a lady's white glove, pointing
const GLOVE = ['..##.....', '.#ww#....', '.#ww#....', '.#ww###..', '.#ww#w##.', '.#ww#w#w#', '##wwwwww#', '#w#wwwww#', '#wwwwwww#', '.#wwwwww#', '.#wwwww#.', '..#####..'];
function glove(x, y, a = 1, press = 0) {
  ctx.save(); ctx.globalAlpha *= a;
  if (press > 0) { ctx.strokeStyle = '#fff4d8'; ctx.lineWidth = .8; ctx.globalAlpha *= press; ctx.beginPath(); ctx.ellipse(x, y, 5 + (1 - press) * 9, 5 + (1 - press) * 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = a; }
  const s = 1.5, ox = x - 3 * s, oy = y - 1;
  GLOVE.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { ctx.fillStyle = row[i] === '#' ? '#2a1c12' : j > 8 ? '#d8ccb4' : '#f8f0e0'; ctx.fillRect(ox + i * s, oy + j * s, s + .1, s + .1); } });
  ctx.restore();
}
// kind: 'tap' at (x, y); 'drag' from (x, y) to (x2, y2); 'circle' round (x, y) with radius x2; 'rub' between the two points
function coach(kind, x, y, x2 = 0, y2 = 0) {
  if (inp.down) return; // out of the way of the real finger
  const p = (TIME % 1.9) / 1.9;
  if (kind === 'tap') { const d = Math.abs(p - .4) < .1 ? 0 : 3; return glove(x, y + d, .95, p > .4 && p < .9 ? 1 - (p - .4) * 2 : 0); }
  if (kind === 'circle') { const a = TIME * 2.6; return glove(x + Math.cos(a) * x2, y + Math.sin(a) * x2, .95); }
  if (kind === 'rub') { const k = .5 + .5 * Math.sin(TIME * 7); return glove(lerp(x, x2, k), lerp(y, y2, k), .95); }
  const k = ease(clamp((p - .12) / .6, 0, 1));
  glove(lerp(x, x2, k), lerp(y, y2, k), .95 * clamp(Math.min(p * 8, (1 - p) * 6), 0, 1), p < .12 ? .8 : 0);
}

// ---------- candles: a mark of merit, and Lady Lucas's lives ----------
function drawCandle(x, y, lit, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  rect(x - 3, y, 6, 22, '#e8dcc0'); rect(x + 1, y, 2, 22, '#c8b894'); rect(x - 6, y + 22, 12, 3, '#a8884a');
  if (lit) {
    const f = 1 + Math.sin(t * 13 + x) * .15;
    const g = ctx.createRadialGradient(x, y - 4, 0, x, y - 4, 22); g.addColorStop(0, 'rgba(255,200,120,.35)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 24, y - 26, 48, 48);
    ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.ellipse(x, y - 4, 2.2, 4.5 * f, 0, 0, Math.PI * 2); ctx.fill();
  } else rect(x - .5, y - 3, 1, 3, '#222');
  ctx.restore();
}
// a row of tiny ones, for lists
function candleRow(x, y, n, of) {
  for (let i = 0; i < of; i++) {
    const on = i < n, cx = x + i * 7;
    rect(cx, y + 3, 2.5, 6, on ? '#e8dcc0' : 'rgba(232,220,192,.22)');
    if (on) { rect(cx + .5, y, 1.5, 2.5, '#ffd080'); rect(cx - 1, y - 1.5, 4.5, 5, '#ffc060', .22); }
  }
}

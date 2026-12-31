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
  txt(label, r.x + r.w / 2, r.y + r.h / 2 + (o.size || 9) * .36, { align: 'center', size: o.size || 9, sc: o.sc !== false, color: o.color || INK, a: o.a, shadow: o.shadow });
  if (o.a !== undefined && o.a < .5) return false;
  if (tapIn(o.pad ? { x: r.x, y: r.y - o.pad, w: r.w, h: r.h + o.pad * 2 } : r)) { AU.sfx('ui_tap', .5); return true; }
  return false;
}
function smallButton(r, label, size = 7) { return button(r, label, { pad: 5, size, fill: 'rgba(10,8,6,.6)', border: 'rgba(201,164,106,.6)', color: DIM }); }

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
  if (o.back) rect(x - 5, y - 11, w + 10, 19, '#0b0806', .72); // over a pale picture
  txt(label, x, y - 2, { size: o.size || 9.5, sc: true, color: o.labelColor || '#d8c8a8', halo: true });
  rect(x, y, w, 3, 'rgba(0,0,0,.6)');
  const c = o.color || (v < .3 ? '#b04a3a' : GOLD);
  rect(x, y, w * clamp(v, 0, 1), 3, c);
  ctx.save(); ctx.strokeStyle = 'rgba(201,164,106,.5)'; ctx.lineWidth = .5; ctx.strokeRect(x - .5, y - .5, w + 1, 4); ctx.restore();
}

// speech bubble with a head icon (used in mini-games)
// is this person speaking at this moment, and what is the mouth doing?  (null when silent)
// the mouth of whoever is speaking. Mr. Darcy and Lady Catherine do not smile for the sake of a vowel
const mouth = (ch, id, t) => { const v = visemeAt(id, t); return v === 'smile' && (ch === 'DARCY' || ch === 'LADYC') ? 'rest' : v; };
function speaking(ch) {
  const v = AU.voice; if (!v) return null; const l = (DATA.script.game_lines || {})[v.id];
  return l && l[0] === ch ? mouth(ch, v.id, v.time()) : null;
}
// rings of sound going out from somebody who is speaking
function speakRings(x, y, r) {
  ctx.save(); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 1;
  for (let i = 0; i < 2; i++) { const k = (TIME * 1.3 + i / 2) % 1; ctx.globalAlpha = (1 - k) * .75; ctx.beginPath(); ctx.arc(x, y, r + k * 6, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}
function bubble(ch, text, x, y, o = {}) {
  const size = o.size || 9.5, lh = size + 2, lines = wrap(text, o.w || 120, { size, italic: true });
  const w = (o.w || 120) + 36, h = Math.max(30, lines.length * lh + 12);
  const a = o.a === undefined ? 1 : o.a;
  box(x, y, w, h, { a });
  const sp = o.vis ? null : speaking(ch); if (sp) speakRings(x + 17, y + h / 2, 13);
  ctx.save(); ctx.globalAlpha *= a; headIcon(ch, x + 4, y + (h - 26) / 2 + (sp ? Math.sin(TIME * 11) * .5 : 0), 26, o.vis || sp || 'rest'); ctx.restore();
  lines.forEach((l, i) => txt(l, x + 34, y + h / 2 - lines.length * lh / 2 + lh * .78 + i * lh, { size, italic: true, a }));
  if (o.timer !== undefined) rect(x + 2, y + h - 3, (w - 4) * clamp(o.timer, 0, 1), 1.5, o.timer < .35 ? '#c0503c' : GOLD, a);
  return { x, y, w, h };
}

// ---------- feedback: floating words, sparks, and the gloved hand that shows what to do ----------
const POPS = [], SPARKS = [];
function pop(text, x, y, color, big = 1) {
  const same = POPS.findIndex(p => p.text === text && p.t < 1 && Math.abs(p.y - y) < 60); if (text && same >= 0) POPS.splice(same, 1); // said twice running is said once
  for (const p of POPS) if (Math.abs(p.y - y) < 40) p.y -= 9 + 9 * big; // older words make room
  POPS.push({ text, x, y, t: 0, color: color || INK, big });
}
// a line of small italic on its own dark slip, readable over anything
function tag(text, x, y, o = {}) {
  const f = { size: o.size || 9.5, italic: !o.sc, sc: o.sc }, w0 = measure(text, f); if (w0 > W - 16) f.size *= (W - 16) / w0; // never wider than the picture
  const w = Math.min(w0, W - 16) + 10, cx = o.free ? x : clamp(x, w / 2 + 2, Math.max(w / 2 + 2, W - w / 2 - 2)), h = f.size + 4;
  rect(cx - w / 2, y - f.size + .5, w, h, '#0b0806', .72 * (o.a === undefined ? 1 : o.a));
  txt(text, cx, y, { ...f, align: 'center', color: o.color || INK, a: o.a });
}
// wrapped so that the lines are of a length, and no word is left by itself
const EVEN = new Map();
function even(s, maxW, o) {
  s = s.replace(/\b(Mr|Mrs|Dr|St)\. /g, '$1.\u00a0').replace(/LET GO/g, 'LET\u00a0GO'); // never parted at the end of a line
  const k = [s, maxW, o.size, o.italic].join('|'); if (EVEN.has(k)) return EVEN.get(k); const two = s.match(/^([^.!?]*[.!?]) ([^.!?]*[.!?])$/); if (two && measure(s, o) > maxW && [two[1], two[2]].every(q => measure(q, o) <= maxW)) return [two[1], two[2]]; // a sentence to a line, where it will go
  const n = wrap(s, maxW, o).length; let w = maxW; while (n > 1 && w > 40 && wrap(s, w - 4, o).length === n) w -= 4;
  const l = wrap(s, w, o); if (EVEN.size > 200) EVEN.clear(); if (document.fonts.status === 'loaded') EVEN.set(k, l); return l;
}
// plain instructions: upright, and the words that matter (in CAPITALS) in gold
function rich(line, x, y, o = {}) {
  const f = { ...o, align: 'left' }, sp = measure(' ', f), parts = line.split(' '), w = parts.reduce((s, p) => s + measure(p, f), 0) + sp * (parts.length - 1); let at = o.align === 'center' ? x - w / 2 : x;
  for (const p of parts) { txt(p, at, y, { ...f, color: /^[^a-z]*[A-Z]{2,}[^a-z]*$/.test(p) ? '#ffd27a' : o.color || INK }); at += measure(p, f) + sp; }
}
// a heading and one plain sentence, across the top of a game
function notice(head, body, y, a = 1) {
  const f = { size: 12 }, lines = even(body, W - 30, f), h = 24 + lines.length * 14; box(8, y, W - 16, h, { a });
  txt(head, W / 2, y + 16, { align: 'center', size: 13.5, italic: true, color: GOLD, a }); lines.forEach((l, i) => rich(l, W / 2, y + 30 + i * 14, { ...f, align: 'center', a }));
}
// something that must be done this moment
function alarm(text, y, o = {}) { const b = .5 + .5 * Math.sin(TIME * 9), size = Math.min(16, 16 * (W - 20) / measure(text, { size: 16 })); rect(0, y, W, 28, o.fill || '#6a160c', .86 + .12 * b); txt(text, W / 2, y + 14 + size * .34, { align: 'center', size, color: o.color || '#fff0e0' }); }
// how far along: beside the meter
function count(text, x) { const f = { size: 10.5 }, w = measure(text, f); rect(x - 4, 1, w + 8, 19, '#0b0806', .72); txt(text, x, 14, { ...f, color: '#e0d2b4' }); }
function burst(x, y, n = 10, color = GOLD) {
  for (let i = 0; i < n; i++) { const a = rnd(Math.PI * 2), v = rnd(14, 46); SPARKS.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 12, t: 0, life: rnd(.35, .8), color, s: rnd(.8, 1.8) }); }
}
// ---------- well done ----------
// something done right: the word in gold, a ring, sparks, and two notes that climb each time running (n)
const RINGS = [], CLIMB = [0, 2, 4, 7, 9, 12, 14, 16];
function cheer(text, x, y, n = 0) {
  AU.sfx('good', .75, Math.pow(2, CLIMB[Math.min(CLIMB.length - 1, Math.max(0, n))] / 12)); if (text) pop(text, x, y - 12, GOLD, 1.35);
  burst(x, y, 14, '#ffe6a8'); RINGS.push({ x, y, t: 0 });
}
// a whole part of the game done: a banner across the room
let BANNER = null;
function grand(text, sub = '', y = H / 2 - 34) { AU.sfx('grand', .8); BANNER = { text, sub, y, t: 0, good: true }; for (let i = POPS.length - 1; i >= 0; i--) if (Math.abs(POPS[i].y - y) < 46) POPS.splice(i, 1); // no small words behind the large
  for (let i = 0; i < 5; i++) burst(W / 2 + rnd(-70, 70), y + 4 + rnd(-14, 14), 8, pick(['#ffe6a8', '#ffd070', '#fff6e0'])); }
// not that one: said plainly, and not unkindly
function oops(text, x, y) { AU.sfx('wrong', .7); shake(.8, .18); if (text) pop(text, x, y - 12, '#ffb09a', 1.15); }
function drawCheer(dt) {
  for (let i = RINGS.length - 1; i >= 0; i--) { const r = RINGS[i]; r.t += dt * 2.2; if (r.t > 1) { RINGS.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - r.t; ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 2.2 * (1 - r.t) + .4; ctx.beginPath(); ctx.arc(r.x, r.y, 6 + easeOut(r.t) * 24, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  if (BANNER) {
    const b = BANNER; b.t += dt; if (b.t > 1.9) { BANNER = null; return; }
    const a = clamp(Math.min(b.t * 6, (1.9 - b.t) * 3), 0, 1), k = 1 + .35 * Math.pow(1 - clamp(b.t * 4, 0, 1), 2), y = b.y, h = b.sub ? 46 : 34;
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(14,9,6,0)'); g.addColorStop(.2, 'rgba(14,9,6,.88)'); g.addColorStop(.8, 'rgba(14,9,6,.88)'); g.addColorStop(1, 'rgba(14,9,6,0)');
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0, y - 23, W, h); ctx.fillStyle = 'rgba(224,184,110,.8)'; ctx.fillRect(24, y - 23, W - 48, .8); ctx.fillRect(24, y - 23 + h, W - 48, .8);
    ctx.translate(W / 2, y); ctx.scale(k, k); txt(b.text, 0, 0, { align: 'center', size: 17, italic: true, color: '#ffe0a0' }); ctx.restore();
    if (b.sub) txt(b.sub, W / 2, y + 15, { align: 'center', size: 10.5, italic: true, color: INK, a });
  }
}
function clearPops() { RINGS.length = 0; BANNER = null; POPS.length = SPARKS.length = 0; }
function drawPops(dt) {
  for (let i = SPARKS.length - 1; i >= 0; i--) {
    const p = SPARKS[i]; p.t += dt; p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.t > p.life) { SPARKS.splice(i, 1); continue; }
    rect(p.x, p.y, p.s, p.s, p.color, 1 - p.t / p.life);
  }
  for (let i = POPS.length - 1; i >= 0; i--) {
    const p = POPS[i]; p.t += dt;
    tag(p.text, p.x, p.y - easeOut(clamp(p.t / 1.7, 0, 1)) * 14, { size: 9.5 * p.big * (1 + .3 * Math.pow(1 - clamp(p.t * 5, 0, 1), 2)), color: p.color, a: clamp(Math.min(p.t * 10, (1.7 - p.t) * 2.5), 0, 1) });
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

// the glove, pressing and lifting: for the pictures on an instructions card
function tapping(x, y, t) { const p = (t % 1.3) / 1.3; glove(x, y + (p < .45 ? 4 : 0), 1, p >= .45 ? 1 - (p - .45) / .55 : 0); }

DATA.scenes.push('cnd_on', 'cnd_off');
// ---------- candles: a mark of merit, and Lady Lucas's lives ----------
function drawCandle(x, y, lit, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a;
  if (IMG.cnd_on && IMG.cnd_off) { // the painted one: its wax stands where the plain one stood
    const S = .86, f = .85 + .15 * Math.sin(t * 13 + x) * Math.sin(t * 7.1 + x * 2);
    if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 3, 0, x, y - 3, 22); g.addColorStop(0, `rgba(255,200,120,${.42 * f})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - 24, y - 26, 48, 48); ctx.restore(); }
    img(lit ? 'cnd_on' : 'cnd_off', x - 12.5 * S, y - 7 * S, { s: S }); ctx.restore(); return;
  }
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
  const on = IMG.cnd_on, off = IMG.cnd_off;
  for (let i = 0; i < of; i++) {
    const lit = i < n, cx = x + i * 7;
    if (on && off) { if (lit) { const g = ctx.createRadialGradient(cx + 1.2, y - .8, 0, cx + 1.2, y - .8, 5); g.addColorStop(0, 'rgba(255,196,110,.38)'); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 4, y - 6, 10.5, 10.5); } img(lit ? on : off, cx - 1.7, y - 1.6, { s: .235, a: lit ? 1 : .5 }); continue; } // a painted one, very small
    rect(cx, y + 3, 2.5, 6, lit ? '#e8dcc0' : 'rgba(232,220,192,.22)');
    if (lit) { rect(cx + .5, y, 1.5, 2.5, '#ffd080'); rect(cx - 1, y - 1.5, 4.5, 5, '#ffc060', .22); }
  }
}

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
  if (tapIn(r)) { AU.sfx('ui_tap', .5); return true; }
  return false;
}
function smallButton(r, label) { return button(r, label, { size: 7, fill: 'rgba(10,8,6,.6)', border: 'rgba(201,164,106,.6)', color: DIM }); }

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

// floating feedback text
const POPS = [];
function pop(text, x, y, color) { POPS.push({ text, x, y, t: 0, color: color || INK }); }
function drawPops(dt) {
  for (let i = POPS.length - 1; i >= 0; i--) {
    const p = POPS[i]; p.t += dt;
    txt(p.text, p.x, p.y - p.t * 14, { align: 'center', size: 8, italic: true, color: p.color, a: clamp(1.4 - p.t, 0, 1) });
    if (p.t > 1.4) POPS.splice(i, 1);
  }
}

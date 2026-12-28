// volume2.js: what the games of Chapters XI to XV have in common: people talking while one plays, still water, a swipe, and Lady Catherine's table
'use strict';
// Talk in the middle of a game: one speech after another, each heard if it has been recorded, and up for as long as it takes to read if it has not
function Chat() {
  const q = []; let now = null;
  const C = {
    say(who, text, o = {}) { if (o.now) { q.length = 0; now = null; } q.push({ who, text, ...o }); },
    busy: () => !!now || q.length > 0, get now() { return now; },
    clear() { q.length = 0; now = null; AU.stopVoice(); },
    update(dt) {
      if (now) { now.t += dt; if (now.t > now.dur) { const f = now.then; now = null; if (f) f(); } }
      if (!now && q.length) { now = q.shift(); now.t = 0; const v = now.id && DATA.vo[now.id] ? AU.say(now.id) : sayLine(now.text); now.dur = (v ? v.dur + .25 : readFor(now.text)) + (now.wait || 0); }
    },
    draw(x, y, w, o = {}) { if (now) bubble(now.who, now.text, x, y, { w: w - 36, size: 11.5, a: clamp(Math.min(now.t * 6, (now.dur - now.t) * 6), 0, 1), ...o }); },
  };
  return C;
}
const readFor = s => Math.max(1.7, s.length / 15 + .7);
// one swipe to a touch: which way, as soon as it is long enough to be sure of
function Swipe() {
  let used = false;
  const f = () => {
    if (inp.tap) used = false; const k = inp.hit; if (k.ArrowUp) return 'up'; if (k.ArrowDown) return 'down'; if (k.ArrowLeft) return 'left'; if (k.ArrowRight) return 'right';
    if (used || !(inp.down || inp.rel) || inp.grace > 0) return null; const dx = inp.x - inp.sx, dy = inp.y - inp.sy; if (Math.hypot(dx, dy) < 22) return null;
    used = true; return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  };
  f.fresh = () => { used = false; inp.sx = inp.x; inp.sy = inp.y; }; return f; // wherever the finger is now, it begins from there
}
// a painting of land with water under it: the water is the same painting upside down, and never quite still.
// sh: where the water begins. near: how much closer the farther shore has come (1 is where it ought to be). rings: [x, y, how old]
function water(name, sh, t, o = {}) {
  const im = IMG[name]; if (!im) return; const near = o.near || 1, cx = o.cx === undefined ? 108 : o.cx, w = W * near, h = im.height * near, x0 = 108 - cx * near, bot = o.bot || H, dip = o.dip || 0;
  rect(0, 0, W, sh, o.sky || '#5d6660'); ctx.drawImage(im, x0, sh - h, w, h);
  const D = bot - sh, step = 1.5; ctx.save(); ctx.beginPath(); ctx.rect(0, sh, W, D); ctx.clip(); rect(0, sh, W, D, '#39443f');
  for (let j = 0; j < D; j += step) { // nearer rows are taken from farther up, and wander more
    const u = j / D, sy = im.height - 1 - (im.height - 2) * u / near;
    let dx = Math.sin(j * .42 - t * 2.1) * (.5 + u * 2.6) + Math.sin(j * .17 + t * 1.3) * (.4 + u * 2);
    for (const [rx, ry, ra] of o.rings || []) { const d = Math.abs(sh + j - ry) - ra * 34; if (Math.abs(d) < 7) dx += Math.cos(d * .6) * 4 * Math.max(0, 1 - ra / 2.4) * (Math.abs(rx - 108) < 200 ? 1 : 0); }
    ctx.drawImage(im, 0, clamp(sy, 0, im.height - 1), im.width, 1, x0 + dx - 4, sh + j + dip * u, w + 8, step + .4);
  }
  const g = ctx.createLinearGradient(0, sh, 0, bot); g.addColorStop(0, 'rgba(30,44,42,.18)'); g.addColorStop(1, 'rgba(12,24,26,.72)'); ctx.fillStyle = g; ctx.fillRect(0, sh, W, D);
  for (let i = 0; i < 26; i++) { const u = ((i * .137 + .03) % 1), y = sh + 4 + u * u * D, x = ((i * 61.7 + t * (3 + u * 7)) % 250) - 20, l = 5 + u * 16; rect(x, y, l, .7 + u * .5, '#dfe8dc', (.10 + .16 * Math.max(0, Math.sin(t * 1.4 + i))) * (1 - u * .4)); }
  for (const [rx, ry, ra] of o.rings || []) for (let k = 0; k < 3; k++) { const r = (ra - k * .22) * 30; if (r < 1) continue; ctx.strokeStyle = `rgba(232,240,228,${.5 * Math.max(0, 1 - (ra - k * .22) / 2)})`; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(rx, ry, r, r * .32, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore(); rect(0, sh - .6, W, 1.2, '#1d2822', .5);
}
// the table at Rosings from above. at: how far down it one is looking; z: how near. The middle of it is as long as it is wanted to be
const TABLE = { a: 185, b: 219, top: 128 };
function longTable(at, z = 1, cx = 108) {
  const im = IMG.mn_table; if (!im) return; const P = TABLE.b - TABLE.a, y0 = ((-at % P) + P) % P - P;
  ctx.save(); ctx.translate(108, 0); ctx.scale(z, z); ctx.translate(-cx, 0);
  for (let y = y0; y < H / z; y += P) ctx.drawImage(im, 0, TABLE.a, W, P + .5, 0, y, W, P + .5); ctx.restore();
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,5,3,.8)'); g.addColorStop(.35, 'rgba(8,5,3,.15)'); g.addColorStop(1, 'rgba(8,5,3,.25)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
// a figure or a thing turned about a point of its own (ax, ay from 0 to 1)
function turned(name, x, y, o = {}) {
  const im = typeof name === 'string' ? IMG[name] : name; if (!im) return; const s = o.s || 1, ax = o.ax === undefined ? .5 : o.ax, ay = o.ay === undefined ? .5 : o.ay;
  ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; if (o.filter) ctx.filter = o.filter; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * s * (o.kx || 1), s * (o.ky || 1)); ctx.drawImage(im, -im.width * ax, -im.height * ay); ctx.restore();
}
// A fish, alive: cut across into slips, each a little behind the one before it, so that the bend runs down him from the head to the tail.
// flip: his head to the right. amp: how hard he swims. dark: how far he is only a shape. long: drawn out. up: seen from above, narrower
const SHAPES = {};
function shape(name, c, a) { const key = name + c + a; if (SHAPES[key]) return SHAPES[key]; const im = IMG[name]; if (!im) return null; const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const g = k.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, k.width, k.height); return SHAPES[key] = k; }
function swim(name, x, y, o = {}) {
  const im = o.dark ? shape(name, o.tone || '#0c1c1e', o.dark) : IMG[name]; if (!im) return; const s = o.s || 1, N = 24, w = im.width / N, amp = (o.amp === undefined ? 1 : o.amp) * im.height * .13, t = (o.t || 0) * 5, kx = (o.long || 1), bend = o.bend || 0;
  ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * s * kx * (o.kx || 1), s * (o.ky || 1));
  for (let i = 0; i < N; i++) { const u = i / N, wag = (.12 + u * u * 1.5) * amp, dy = Math.sin(t - u * 4.2) * wag + bend * u * u * im.height * .9; ctx.drawImage(im, i * w, 0, w, im.height, -im.width / 2 + i * w, -im.height / 2 + dy, w + .7, im.height); }
  ctx.restore();
}
const face128 = (ch, name) => { if (!IMG['port/' + ch] && IMG[name]) IMG['port/' + ch] = IMG[name]; }; // a new person, till there is a mouth that moves
const softly = (x, y, w, h, c, a) => { ctx.save(); ctx.translate(x, y); ctx.scale(w, h); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = q; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); };
const easeIn = t => t * t * t; let shuffled = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

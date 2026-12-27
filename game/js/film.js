// film.js: the one line of the story that is told by moving pictures. Chapter XV, by the lake at Pemberley:
//   "He raised his hand to take off his hat. The whole of the opposite shore moved. 'I hope that your father and mother are well.'"
// He takes off his hat, and the shore returns the courtesy. The hill with the house upon it is the hat.
// Everything is in layers of one size of pixel (assets/art30_manifest.json, tools/make_film.py), and nothing is said that the book does not say.
'use strict';
const FILMS = {};
DATA.scenes.push('co_head', 'co_hat', 'co_hand', 'co_party', 'co_party2', 'co_eye', 'co_house', 'co_lift', 'co_eliz', 'co_sky', 'co_birds');

{ // ---------- what moves in the paintings ----------
  const M = Live.MAKE, noise = Live.noise, L = v => (v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11;
  // falling water: its own painted pixels, brightened and dimmed by something that comes down through them
  M.falls = (P, o) => { const px = []; for (let i = 0; i < P.src.length; i++) { const v = P.src[i]; if (!(v >>> 24)) continue; const r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; if (L(v) > (o.lum || 128) && b >= r + (o.blue === undefined ? 4 : o.blue) && g >= r - 4) px.push(i); }
    return (out, t) => { const T = Math.floor(t * (o.sp || 46)); for (const i of px) { const x = i % P.w, y = (i / P.w) | 0, n = noise(x * 23, y * 3 - T * 3), k = n > .56 ? 1.28 : n < .4 ? .66 : 1; if (k === 1) continue; const v = P.src[i]; out[i] = (v & 0xff000000 | Math.min(255, (v >> 16 & 255) * k) << 16 | Math.min(255, (v >> 8 & 255) * k) << 8 | Math.min(255, (v & 255) * k)) >>> 0; } }; };
  // rings going out in an eye which is a lake
  M.iris = (P, o) => { const [cx, cy, r0, r1] = o.at, px = []; for (let y = Math.ceil(cy - r1); y < cy + r1; y++) for (let x = Math.ceil(cx - r1); x < cx + r1; x++) { const d = Math.hypot(x - cx, y - cy); if (d > r0 && d < r1 && L(P.src[y * P.w + x]) < 165 && Math.hypot(x - 160, y - 311) > 15) px.push([y * P.w + x, x - cx, y - cy, d]); }
    return (out, t) => { for (const [i, dx, dy, d] of px) { const k = 1 + Math.round(Math.sin(d * .55 - t * 2.4) * 1.6 * Math.min(1, (r1 - d) / 8, (d - r0) / 5)) / d; out[i] = P.src[Math.round(cy + dy * k) * P.w + Math.round(cx + dx * k)]; } }; };
  // cloud, turning over on itself very slowly
  M.billow = (P, o) => (out, t) => { const A = o.a || 5, T = t * (o.sp || 1.6), end = o.y1 || P.h, w = P.w, h = P.h, src = P.src; // the same step for every four by two of its pixels
    for (let y = o.y0 || 0; y < end; y += 2) { const f = Math.min(1, (end - y) / 40), v = y >> 1; for (let x = 0; x < w; x += 4) { const u = x >> 2, nx = Math.round((noise(u + T, v + 40) - .5) * A * 2 * f), ny = Math.round((noise(u + 90, v - T) - .5) * A * f); if (!nx && !ny) continue; for (let j = y; j < y + 2 && j < end; j++) { const from = clamp(j + ny, 0, h - 1) * w, to = j * w; for (let i = x; i < x + 4 && i < w; i++) out[to + i] = src[from + (i + nx < 0 ? 0 : i + nx >= w ? w - 1 : i + nx)]; } } } };
  const falls = (blue, lum, sp) => ({ fx: 'falls', blue, lum, sp }), sway = (poly, amp, sp, ex) => ({ fx: 'sway', poly, amp, sp, ...ex });
  Object.assign(LIVE, {
    co_head: [falls(6, 132), sway([[80, 380], [190, 370], [190, 424], [80, 440]], 1.4, 1.2), sway([[318, 370], [430, 370], [430, 440], [318, 424]], 1.4, 1.1, { ph: 1 })],
    co_hat: [falls(4, 128), sway([[0, 40], [110, 20], [110, 60], [80, 110], [0, 96]], 1.1, 1.3), sway([[180, 20], [300, 40], [300, 100], [170, 124]], 1.1, 1.2, { ph: 1 })],
    co_hand: [falls(8, 128)],
    co_eye: [falls(6, 140), { fx: 'iris', at: [190, 338, 38, 74] }, sway([[90, 190], [310, 190], [310, 232], [90, 240]], 1.4, 1.2, { fix: 'bottom' })],
    co_house: [falls(6, 120), { fx: 'glow', at: [[130, 390, 26], [150, 480, 30], [100, 470, 26], [190, 495, 26], [250, 510, 26], [90, 370, 24], [200, 395, 24]], a: .3 }, { fx: 'billow', a: 3, y1: 90 }],
    co_lift: [sway([[280, 236], [336, 250], [330, 330], [290, 320], [250, 262]], 1.8, 3.2, { loose: 0, fix: 'left' }), sway([[0, 480], [90, 500], [120, 610], [384, 600], [384, 688], [0, 688]], 2, 1.9, { fix: 'bottom' }), sway([[290, 480], [384, 430], [384, 600], [330, 610]], 1.4, 2.2)],
    co_eliz: [sway([[0, 430], [130, 420], [150, 450], [0, 500]], 3, 3.4, { loose: 0 }), sway([[296, 260], [384, 310], [384, 400], [300, 350]], 3, 3, { loose: 0 }), sway([[30, 250], [100, 230], [120, 380], [50, 390]], 1.6, 3.6, { loose: 0 }), sway([[100, 0], [384, 0], [384, 200], [340, 190], [250, 120], [100, 130]], 2, 1.6), { fx: 'leaves', n: 10 }],
    co_party: [sway([[0, 100], [40, 100], [40, 372], [0, 372]], 1.8, 1.8, { fix: 'bottom' }), sway([[330, 110], [384, 110], [384, 372], [330, 372]], 1.8, 1.7, { fix: 'bottom', ph: 1 }), sway([[40, 270], [330, 280], [330, 372], [40, 372]], 1.6, 1.6, { fix: 'bottom', ph: 2 })],
    co_sky: [{ fx: 'billow', a: 7, y0: 60, y1: 640 }],
  });
  LIVE.co_party2 = LIVE.co_party;
}

FILMS.c15a_23 = () => {
  const F = { done: false, t: 0 }, P = 216 / 384, AC = AU.AC, D = AC && AU.bus, noise = Live.noise;
  const hash = i => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); }, seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1)), lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const pic = n => Live.get(n, F.t + n.charCodeAt(4) * .013 + n.length * .021) || IMG[n]; // not all redrawn in the same moment

  // ---------- sound that is too low to be in a box of samples ----------
  let nodes = [];
  const node = (n, end) => { nodes.push(n); n.onended = () => { nodes = nodes.filter(q => q !== n); }; n.start(); n.stop(AC.currentTime + end); };
  let hall = null; const room = () => { if (hall) return hall; const n = AC.sampleRate * 3 | 0, b = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } hall = AC.createConvolver(); hall.buffer = b; const g = AC.createGain(); g.gain.value = .5; hall.connect(g); g.connect(D.music); return hall; };
  const VOL = { earth: .3, swell: .6, sfx: .62 }; // measured: with these the loudest moment stays under what a telephone can give
  function earth(dur, v) { v *= VOL.earth; // the ground, which is noise with everything taken away but the bottom of it
    if (!D) return; try { const n = AC.sampleRate * 2, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q = q * .985 + (Math.random() * 2 - 1) * .12; d[i] = q; }
      const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(60, t); f.frequency.linearRampToValueAtTime(330, t + dur * .5); f.frequency.linearRampToValueAtTime(50, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .35); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f); f.connect(g); g.connect(D.sfx); node(s, dur + .1); } catch (e) { } }
  function swell(notes, dur, v, bright = 900) { v *= VOL.swell; // strings and an organ, a long way off
    if (!D) return; try { const t = AC.currentTime, f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.Q.value = .4; f.frequency.setValueAtTime(220, t); f.frequency.linearRampToValueAtTime(bright, t + dur * .55); f.frequency.linearRampToValueAtTime(240, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .5); g.gain.setValueAtTime(v, t + dur * .65); g.gain.linearRampToValueAtTime(0, t + dur); f.connect(g); g.connect(D.music); g.connect(room());
      for (const n of notes) for (const [det, type, a] of [[-6, 'sawtooth', .5], [5, 'sawtooth', .5], [0, 'triangle', .9]]) { const o = AC.createOscillator(), k = AC.createGain(); o.type = type; o.frequency.value = 440 * Math.pow(2, (n - 69) / 12); o.detune.value = det; k.gain.value = a / notes.length; o.connect(k); k.connect(f); node(o, dur + .1); } } catch (e) { } }
  const silence = () => { for (const n of nodes) try { n.stop(); } catch (e) { } nodes = []; };

  // ---------- the camera ----------
  let quake = 0; const jolt = (a) => { quake = Math.max(quake, a); };
  const rock = () => { const a = quake; return a < .05 ? [0, 0] : [(noise(F.t * 61, 7) - .5) * a * 2.4, (noise(90, F.t * 67) - .5) * a * 2.4]; };
  // a painting that fills the picture: the point (cx, cy) of it in the middle, z times as large as it need be
  function fill(name, cx, cy, z, rot = 0, more) { const im = pic(name); if (!im) return; const k = P * z, [qx, qy] = rock(), hw = 108 / k, hh = 192 / k; if (!rot) { cx = clamp(cx, hw + 5, 384 - hw - 5); cy = clamp(cy, hh + 5, 688 - hh - 5); if (hw + 5 > 192) cx = 192; if (hh + 5 > 344) cy = 344; }
    ctx.save(); ctx.translate(108 + qx, 192 + qy); if (rot) ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-cx, -cy); ctx.drawImage(im, 0, 0); if (more) more(); ctx.restore(); }
  // an eyelid: the ledge of it comes down, and what is above it stretches
  function lid(im, x0, x1, top, bot, k, ledge, above, step = 2) { if (k <= .01) return; for (let x = x0; x < x1; x += step) { const a = top(x), d = (bot(x) - a) * k; if (d < .3) continue; ctx.drawImage(im, x, a - ledge - above, step, above, x, a - ledge - above, step + .4, above + d + .5); ctx.drawImage(im, x, a - ledge, step, ledge, x, a - ledge + d, step + .4, ledge); } }

  // ---------- mist, birds, stars ----------
  const sheet = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = fn(x, y); if (q) { const i = (y * w + x) * 4; [d.data[i], d.data[i + 1], d.data[i + 2]] = q; d.data[i + 3] = q[3] * 255; } } g.putImageData(d, 0, 0); return c; };
  const MIST = [0, 1, 2].map(k => sheet(256, 80, (x, y) => { const v = clamp((noise(x, y * 2 + k * 71) * .7 + noise(x * 2, y * 4 + k * 37) * .3 - .4) * 3.4, 0, 1) * Math.sin(Math.PI * y / 79), a = Math.floor(v * 6 + (BAYER4[(y & 3) << 2 | x & 3] / 16)) / 6; return a > 0 ? [226, 226, 208, Math.min(1, a) * .8] : null; }));
  const DUST = sheet(216, 384, (x, y) => { const band = Math.exp(-((((x - 108) * .5 + (y - 150)) / 58) ** 2)), n = noise(x, y) * .7 + noise(x * 3, y * 3) * .3, v = band * clamp((n - .36) * 2.6, 0, 1), a = Math.floor(v * 6 + BAYER4[(y & 3) << 2 | x & 3] / 16) / 6, s = hash(x * 7.3 + y * 131.7); if (s > .9925 - band * .012) return [230, 236, 255, .5 + hash(x + y) * .5]; return a > 0 ? [96 + 60 * n, 110 + 40 * n, 190, a * .5] : null; });
  const mist = (k, y, h, a, sp, z = 1, g = ctx) => { if (a <= .01) return; const w = 256 * z, o = ((F.t * sp) % w + w) % w; g.save(); g.globalAlpha *= a; for (let x = -o; x < W; x += w) g.drawImage(MIST[k], x, y, w, h); g.restore(); };
  function bird(x, y, s, f, left, g = ctx) { const im = IMG.co_birds; if (!im) return; const w = 64 * s; g.save(); g.translate(x, y); if (!left) g.scale(-1, 1); g.drawImage(im, (f % 6) * 64, 0, 64, 64, -w / 2, -w / 2, w, w); g.restore(); }
  const FLOCK = Array.from({ length: 92 }, (_, i) => ({ x: (hash(i) - .5) * 190, y: hash(i + 50) * -34, vx: (hash(i + 9) - .5) * 58, vy: 24 + hash(i + 20) * 44, s: .1 + hash(i + 31) ** 2 * .3, d: hash(i + 77) * 1.5, p: hash(i + 5) * 6, w: 5 + hash(i + 3) * 12 }));
  function flock(t, x, y, g = ctx) { for (const b of FLOCK) { const u = t - b.d; if (u < 0) continue; const X = x + b.x * .8 + b.vx * u + Math.sin(u * 1.5 + b.p) * b.w, Y = y + b.y - b.vy * u * (1.1 - Math.min(.55, u * .05)) + Math.cos(u * 1.9 + b.p) * b.w * .6; if (X > -20 && X < 236 && Y > -20) bird(X, Y, b.s * (1 + u * .06), Math.floor(u * 11 + b.p), b.vx + Math.cos(u * 1.5 + b.p) * b.w * 1.5 < 0, g); } }
  const STARS = Array.from({ length: 230 }, (_, i) => ({ a: hash(i) * 7, r: Math.sqrt(hash(i + 4)), e: hash(i + 8) * 7, v: .5 + hash(i + 13) * .9, x: hash(i + 21) * 216, y: hash(i + 34) * 230 - 10, c: ['#ffffff', '#dfe8ff', '#fff0c8', '#bcd0ff'][i & 3], z: hash(i + 55) > .86 ? 1.7 : hash(i + 55) > .5 ? 1.1 : .7 }));
  // they come up out of the crown of the head, turning, and find their places
  function stars(t, x, y, rx, g = ctx) { for (const s of STARS) { const u = (t - s.e * .8) * s.v; if (u < 0) continue; const k = easeOut(clamp(u / 5, 0, 1)), q = ease(clamp((u - .8) / 4.5, 0, 1)), A = s.a + u * 1.5 * (1 - q * .9), R = rx * s.r * (1 + k * 2.2), X = lerp(x + Math.cos(A) * R, s.x, q), Y = lerp(y + Math.sin(A) * R * .24 - k * 120, s.y, q), tw = .55 + .45 * Math.sin(F.t * (2 + s.v * 3) + s.a * 9); g.globalAlpha = clamp(u * 3, 0, 1) * tw; g.fillStyle = s.c; g.fillRect(X, Y, s.z, s.z); if (s.z > 1.5) { g.globalAlpha *= .5; g.fillRect(X - 1.2, Y + s.z / 2 - .3, s.z + 2.4, .6); g.fillRect(X + s.z / 2 - .3, Y - 1.2, .6, s.z + 2.4); } } g.globalAlpha = 1; }

  // ---------- him, in all his parts. (ox, oy): where the middle of the water's edge is; base: which row of him is at it ----------
  const TOP = 185, FULL = 530; // only the woods and the house; as far as he comes up
  function him(g, ox, oy, z, { base = FULL, lift = 0, hand = 0, bow = 0, tilt = 0 } = {}) {
    g.save(); g.translate(ox, oy); g.scale(z, z); g.translate(-256, -base); if (tilt) { g.translate(256, 530); g.rotate(tilt); g.translate(-256, -530); }
    if (base > 215) { g.save(); if (bow) { g.translate(256, 420); g.scale(1, 1 - bow * .05); g.translate(-256, -420 + bow * 9); } g.drawImage(pic('co_head'), 0, 0); g.restore(); }
    const up = lift * 128, px = 154, py = 179; g.save(); g.translate(px - lift * 10, py - up + bow * 9 * (1 - lift)); g.rotate(lift * .15); g.translate(-px, -py); g.drawImage(pic('co_hat'), 106, 67); g.restore();
    if (hand > 0) g.drawImage(pic('co_hand'), px - lift * 10 - 165, py - up - 72 + (1 - hand) * 440);
    g.restore();
  }

  // ---------- the lake, with all of it seen from the near bank ----------
  const mir = document.createElement('canvas'), mg = mir.getContext('2d'); mir.width = 216; mir.height = 300; let odd = false, mirOf = -1; // the reflection: drawn anew at every second drawing
  function above(g, s, low) { // everything over the water
    const sky = pic('co_sky'); if (sky) { const k = P * (1.12 + (s.sky || 0) * .1), sy = (s.wy - 268) * .35; g.drawImage(sky, 108 - 192 * k + Math.sin(F.t * .05) * 4, s.wy - 688 * k + 46 + sy, 384 * k, 688 * k); }
    if (s.night > 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = s.night * .86; g.fillStyle = '#16244e'; g.fillRect(0, 0, W, H); g.restore(); g.save(); g.globalAlpha = s.night; g.drawImage(DUST, 0, s.wy - 300); g.restore(); }
    if (!low) mist(0, s.wy - 74, 86, .42 * (1 - s.night * .5), 3, 1.2, g);
    if (s.stars) stars(s.stars, s.x, s.wy - 330 * s.z, 62 * s.z, g); // behind him
    g.save(); g.beginPath(); g.rect(-20, -400, 260, 400 + s.wy); g.clip(); him(g, s.x || 108, s.wy, s.z, s); g.restore();
    if (s.stars) { const cy = s.wy - (530 - 205) * s.z; g.save(); g.globalCompositeOperation = 'lighter'; const r = g.createRadialGradient(s.x, cy, 2, s.x, cy, 92 * s.z * 1.7); r.addColorStop(0, `rgba(170,200,255,${.5 * s.night})`); r.addColorStop(1, 'rgba(90,130,230,0)'); g.fillStyle = r; g.fillRect(0, 0, W, s.wy); g.restore();  }
    if (s.birds && !low) flock(s.birds, s.x || 108, s.wy - 30, g);
  }
  function lake(s) {
    const wy = Math.round(s.wy), [qx, qy] = rock(); if (mirOf !== i || (odd = !odd)) { mirOf = i; mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, 216, 300); above(mg, s, true); }
    ctx.save(); ctx.translate(qx, qy); above(ctx, s);
    const calm = s.calm || 0, st = 1.5; for (let y = wy; y < 330; y += st) { const d = y - wy, q = d / 110, src = wy - 1 - d * 1.05 - Math.sin(d * .5 - F.t * 3) * q * 2 * (1 - calm), dx = (Math.sin(d * .42 - F.t * 2.6) * (.6 + q * 4) + Math.sin(d * .13 + F.t * 1.1) * q * 4) * (1 - calm * .85); if (src > 1) ctx.drawImage(mir, 0, clamp(src, 0, 298), 216, 1, dx - 6, y, 228, st + .3); }
    const g = ctx.createLinearGradient(0, wy, 0, 320); g.addColorStop(0, 'rgba(18,48,52,.22)'); g.addColorStop(1, 'rgba(8,26,32,.72)'); ctx.fillStyle = g; ctx.fillRect(-10, wy, 236, 330 - wy);
    for (let i = 0; i < 46; i++) { const y = wy + 2 + hash(i) * 84, x = (hash(i + 7) * 236 + F.t * (2 + i % 3) * (1 - calm)) % 236 - 10, a = Math.sin(F.t * 1.7 + i * 2.1); if (a > .2) rect(x, y, 3 + (y - wy) * .09, .7, '#ffe6b0', (a - .2) * .5); } // the low sun on it
    if (s.foam > 0) { // where he comes out of it
      const w = 256 * s.z * (.45 + .55 * lin(s.base, 215, 470)); for (let i = 0; i < 420; i++) { // spray, thrown up and falling back, each drop on its own arc; and froth lying on the water
        const u = hash(i) * 2 - 1, q = (F.t * (.7 + hash(i + 2) * .8) + hash(i + 5)) % 1, up = (6 + hash(i + 9) * 34) * s.foam * (1 - u * u * .5), x = s.x + u * w + (hash(i + 12) - .5) * 14 * q, y = wy + hash(i + 17) * 5 - up * 4 * q * (1 - q), r = .6 + hash(i + 23) * 1.3; rect(x, y, r, r, i % 3 ? '#eef4ee' : '#b9d0cd', .85 * s.foam * (1 - q * q)); }
      for (let i = 0; i < 90; i++) { const u = hash(i + 60) * 2 - 1, d = hash(i + 71), n = noise(i * 17, F.t * 14 + i * 5); if (n < .42) continue; rect(s.x + u * w * 1.12 - 4, wy + d * d * 16, 4 + n * 12, .8 + d * .6, '#e6efe9', s.foam * (n - .3) * 1.5 * (1 - d * .6)); }
      mist(1, wy - 40, 62, s.foam * .95, 14, 1, ctx); mist(2, wy - 22, 40, s.foam * .8, -22, .8, ctx); }
    for (const r of s.waves || []) { if (r <= 0 || r >= 1) continue; const y = wy + 4 + r * r * 84, h = 2 + r * 9, a = Math.sin(r * Math.PI) ** .5; for (let x = -8; x < 226; x += 1.5) { const n = noise(x * 5 + r * 60, r * 160), m = noise(x * 2, 40 + F.t * 9), b = Math.sin((x - s.x) * .013) ** 2 * -12 * r + (m - .5) * 5 * r; rect(x, y + b, 1.6, .7 + h * .16 * m, '#cfe2dc', a * .5); if (n > .47) rect(x, y + b - (n - .47) * h * .9, 1.6, .8 + (n - .47) * h * 1.3, '#f2f7f1', a * .8); rect(x, y + b + 1 + h * .2, 1.6, h * .7, '#12333a', a * .28); } }
    ctx.restore();
    const im = pic(s.curtsey ? 'co_party2' : 'co_party'); if (im) { const k = P * (s.pz || 1), pw = 384 * k; ctx.drawImage(im, 108 - pw / 2 + qx * .5, H - 372 * k + 3 + (s.py || 0) + qy * .5, pw, 372 * k); }
    mist(2, 292 + (s.py || 0), 70, (s.foam || 0) * .3, 9, 1.4, ctx);
  }
  const BASE = { wy: 236, z: .74, x: 112, base: TOP, night: 0, foam: 0 };

  // ---------- the shots ----------
  const EYE = { top: x => 345 - 68 * Math.sqrt(Math.max(0, 1 - ((x - 190) / 131) ** 2)), bot: x => 345 + 70 * Math.sqrt(Math.max(0, 1 - ((x - 190) / 131) ** 2)) };
  const eyeOf = (cx, w, top, bot) => ({ top: x => (top + bot) / 2 - (bot - top) / 2 * Math.pow(Math.max(0, 1 - ((x - cx) / w) ** 2), .4), bot: x => (top + bot) / 2 + (bot - top) / 2 * Math.pow(Math.max(0, 1 - ((x - cx) / w) ** 2), .5) }), EL = eyeOf(131, 15, 290, 309), ER = eyeOf(193, 17, 289, 309);
  let asked = 0, bowed = -1, voice = null, said = 0;
  const shade = (c, a) => rect(0, 0, W, H, c, a), warm = (a, how = 'soft-light', c = '#ffb24a') => { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = how; rect(0, 0, W, H, c, a); ctx.restore(); };
  const play = (n, v = 1, r = 1) => AU.sfx(n, v * VOL.sfx, r);
  const s = (n, v = 1, r = 1) => () => play(n, v, r);
  const SHOTS = [
    { d: 5.6, cues: [[0, () => { AU.music('none', 1.2); AU.ambience('none'); }], [1.6, s('hush', .5, .7)], [3.2, s('deep', .5, .7)]], // the water stops
      draw(t) { const u = seg(t, 0, 5.6), z = 1 + u * .5, k = Math.min(t, 1.2 + (1 - Math.exp(-(t - 1.2) * .9)) * .8); ctx.save(); ctx.translate(108, 192); ctx.scale(z, z); ctx.translate(-lerp(108, 106, u), -lerp(192, 268, u)); SHORE = 3 + k; drawScene('pem_water', t, { at: F.t0 + (t < 1.2 ? t : k) }); ctx.restore(); warm(u * .75); shade('#241008', u * .16); } },
    { d: 7.4, fade: 1.1, cues: [[.1, s('wind', .5, .8)], [.6, s('rustle', .5, .8)], [1.4, () => swell([38, 50, 57], 7, .16, 500)], [3.4, s('plop', .3, 1.5)], [4.6, s('plop', .25, 1.8)]], // he takes off his hat
      draw(t) { const u = seg(t, 0, 6.6), z = lerp(2.05, 1.05, u); fill('co_lift', lerp(212, 192, u), lerp(212, 344, u) - Math.sin(t * .5) * 3, z, 0, () => {
        const a = .5 + .5 * Math.sin(t * .9); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .1 + a * .1; const lg = ctx.createLinearGradient(130, 100, 60, 430); lg.addColorStop(0, 'rgba(255,223,144,0)'); lg.addColorStop(.4, 'rgba(255,223,144,1)'); lg.addColorStop(1, 'rgba(255,223,144,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(118, 96); ctx.lineTo(156, 96); ctx.lineTo(64, 480); ctx.lineTo(0, 480); ctx.fill(); ctx.restore();
        for (let i = 0; i < 13; i++) { const q = (t * (.5 + hash(i) * .5) + hash(i + 3)) % 1, x = 196 + hash(i + 8) * 84; rect(x, 236 - (x - 196) * .42 + q * q * 260, 1.4, 3 + q * 4, '#f6fbf4', .8 * (1 - q)); } }); } },
    { d: 12.4, fade: .5, cues: [[1.3, () => { voice = AU.say('c15a_23'); said = 1; }], [4.5, () => { jolt(3); earth(9, 1.5); play('rumble', 1, .6); play('crack', .5, .5); }], [4.7, s('grand', .55, .5)], [5.2, s('sheep', .16, .7)], [5.6, () => { play('wind', .8, 1.2); play('run1', .3, 1.7); }], [6.2, () => { play('splash2', .8, .55); swell([26, 38, 45, 50], 8, .3, 700); }], [7.6, s('rumble', .9, .5)], [8.6, () => { jolt(2.6); play('splash2', .9, .45); }], [10, s('rumble', .8, .7)]], // the whole of the opposite shore
      draw(t) { const r = lin(t, 4.5, 12.4), up = t < 4.5 ? 0 : 6 * seg(t, 4.5, 4.9) + 132 * Math.pow(r, 1.7); if (t > 4.5) quake = Math.max(quake, .9 + r); lake({ ...BASE, z: lerp(.92, .8, r), wy: lerp(238, 250, r), py: r * 12, base: TOP + up, foam: seg(t, 4.6, 6), calm: 1 - seg(t, 4.5, 5), birds: t > 4.6 ? t - 4.6 : 0, waves: [lin(t, 5, 8.4), lin(t, 6.8, 10), lin(t, 8.9, 12)] }); } },
    { d: 5, fade: .25, cues: [[0, s('wind', .7, .9)], [.4, s('rumble', .5, .8)], [2.6, s('hush', .3)]], // she sees it
      draw(t) { const u = seg(t, 0, 5), im = pic('co_eliz'), b = Math.max(0, 1 - Math.abs(t - 2.3) / .13); quake = Math.max(quake, .7); fill('co_eliz', lerp(190, 168, u), lerp(330, 316, u), lerp(1.08, 1.42, u), 0, () => { lid(im, 116, 147, EL.top, EL.bot, b, 3, 9, 1); lid(im, 176, 211, ER.top, ER.bot, b, 3, 9, 1); });
        const x = lerp(250, 84, seg(t, .8, 4.6)), g = ctx.createLinearGradient(x - 60, 0, x + 70, 20); g.addColorStop(0, 'rgba(6,26,34,0)'); g.addColorStop(1, 'rgba(6,26,34,.62)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); warm(.25 * (1 - u)); } },
    { d: 9.4, fade: .3, cues: [[0, () => { earth(10, 1.7); jolt(2.4); swell([26, 38, 45, 50, 57, 62], 10, .42, 1300); }], [.1, s('splash2', 1, .5)], [.8, s('rumble', 1, .5)], [2.4, () => { play('splash2', .9, .4); play('thunder', .5, .6); }], [4.2, s('rumble', 1, .45)], [5.6, s('splash2', .8, .5)], [7.6, s('deep', .9, .5)]], // and he goes on getting up
      draw(t) { const r = seg(t, 0, 7.4); quake = Math.max(quake, 2 * (1 - lin(t, 6, 8.4))); lake({ ...BASE, base: lerp(300, FULL, r), z: lerp(.8, .5, seg(t, .6, 8.6)), wy: lerp(250, 262, r), py: 12 + r * 22, foam: 1 - .7 * seg(t, 6.6, 9.2), birds: 5 + t, waves: [lin(t, 0, 3), lin(t, 1.8, 4.8), lin(t, 3.8, 6.8), lin(t, 5.8, 9)] }); } },
    { d: 11.5, fade: .7, cues: [[0, () => { AU.music('moon', 3); earth(11, .7); }], [1, s('splash1', .5, .6)], [3.4, s('glasswater', .4, .7)], [5.4, s('wind', .5, .7)], [6.6, s('deep', .7, .6)], [9.4, s('wind', .4, 1)]], // the length of him
      draw(t) { const u = seg(t, .3, 10.9), row = lerp(388, 150, u), z = lerp(1.34, .98, seg(t, 6, 11)), [qx, qy] = rock(), y = 192 + (530 - row) * z; quake = Math.max(quake, .35);
        const sky = pic('co_sky'); if (sky) { const k = P * 1.5; ctx.drawImage(sky, 108 - 192 * k + 10, lerp(384 - 688 * k, -40, u), 384 * k, 688 * k); }
        mist(0, 170 + u * 130, 120, .55, 4, 2); ctx.save(); ctx.translate(qx, qy); him(ctx, 108 + Math.sin(t * .35) * 7, y, z, {}); ctx.restore();
        for (const [i, a, h] of [[0, 1.6, 250], [1, 2.1, 262], [2, 5.4, 96], [3, 5.9, 120], [4, 6.2, 84], [5, 8.6, 210]]) { const q = (t - a) / 2.1; if (q > 0 && q < 1) bird(lerp(250, -40, q), h - q * 46 + Math.sin(q * 9 + i) * 7, .5 + hash(i) * .45, Math.floor(t * 10 + i * 2), true); }
        mist(1, 40 + u * 330, 90, .8, 13, 1.7); mist(2, -170 + u * 330, 110, .7, -17, 2.1); mist(1, 290 + u * 200, 120, .9, 22, 1.5); } },
    { d: 6.6, fade: .5, cues: [[.2, () => { jolt(1.6); earth(6, 1.2); play('splash2', 1, .45); }], [1.4, s('rumble', .8, .6)], [3.7, () => { jolt(1.4); play('stamp', .7, .5); play('creakstep', .5, .5); }], [4.4, s('rustle', .6, .5)]], // a hand
      draw(t) { const h = easeOut(lin(t, .2, 3.8)); quake = Math.max(quake, .8 * (1 - h)); lake({ ...BASE, base: FULL, z: .5, wy: 262, py: 34, foam: .3 + .6 * (1 - lin(t, 1, 4.4)), hand: .02 + .98 * h, waves: [lin(t, .4, 3.2), lin(t, 1.8, 5)], sky: .2 }); } },
    { d: 6.6, fade: .2, cues: [[0, () => { jolt(1.4); play('chairscrape', .7, .6); play('creakstep', .6, .5); }], [.5, s('clink', .7, .8)], [1.1, s('clink', .6, 1.1)], [1.7, s('glasswater', .5, .9)], [2.5, s('clink', .5, .7)], [3.8, s('teabell', .22, .8)]], // the housekeeper has known him from four years old
      draw(t) { const lean = seg(t, .1, 1.7) + Math.sin(clamp(t - 1.7, 0, 9) * 3) * .1 * Math.exp(-clamp(t - 1.7, 0, 9)), u = seg(t, 2.6, 6.4); quake = Math.max(quake, .6 * (1 - lin(t, 1, 3))); fill('co_house', lerp(140, 196, u), lerp(486, 318, u), lerp(2.5, 1.32, u), lerp(-.23, 0, lean)); const im = 0; for (let i = 0; i < 6; i++) { const q = (t * .3 + hash(i)) % 1; bird(lerp(230, -20, q), 60 + hash(i + 4) * 80 - u * 20 + (1 - u) * -200, .22, Math.floor(t * 10 + i), true); } } },
    { d: 10.4, fade: .5, cues: [[.2, () => { swell([38, 45, 50, 57, 62, 66, 69], 11, .5, 2100); earth(8, .9); play('creakstep', .6, .4); }], [.9, s('splash2', .6, .6)], [2.6, s('flourish', .5, .6)], [3.2, s('glasswater', .4, 1.4)], [5, s('hush', .5, .6)]], // and he raises it
      draw(t) { const l = seg(t, .5, 5.2), n = seg(t, 1.6, 6); quake = Math.max(quake, .7 * (1 - lin(t, 2, 5))); lake({ ...BASE, base: FULL, z: lerp(.5, .43, l), wy: lerp(262, 281, l), x: lerp(112, 109, l), py: 34 + l * 16, foam: .3, hand: 1, lift: l, night: n, stars: Math.max(.01, t - 1.5), sky: .2 + n * .4, calm: n * .6 }); } },
    { d: 10.6, fade: .8, cues: [[0, () => { earth(10, .6); }], [1.6, s('deep', 1, .45)], [2, s('creakstep', .5, .35)], [2.4, s('splash1', .6, .5)], [5, s('bootstep', .35, .4)], [7, s('creakstep', .3, .4)], [8.4, s('deep', .6, .6)]], // he looks
      draw(t) { const k = 1 - seg(t, 1.7, 4.6) * .86 - seg(t, 5.2, 6.2) * .14 + Math.max(0, 1 - Math.abs(t - 7.3) / .5) * .8, u = seg(t, .5, 10.2), im = pic('co_eye'); quake = Math.max(quake, .25); fill('co_eye', lerp(192, 190, u), lerp(330, 339, u), lerp(1.04, 2.7, u * u), 0, () => { lid(im, 60, 321, EYE.top, EYE.bot, clamp(k, 0, 1), 36, 70); });
        warm(.4, 'soft-light', '#6f9cff'); for (let i = 0; i < 5; i++) { const q = (t * .16 + hash(i + 2)) % 1; bird(lerp(-20, 236, q), 300 + hash(i) * 50 + Math.sin(q * 12 + i) * 8, .2, Math.floor(t * 9 + i), false); } } },
    { d: 1e9, fade: .6, ask: true, cues: [[.1, s('wind', .4, .6)]], // what is one to do? What one was told to
      draw(t) { const b = bowed < 0 ? 0 : seg(t - bowed, .5, 2.6); lake({ ...BASE, base: FULL, z: .43, wy: 281, x: 109, py: 50 - 44 * seg(t, .2, 2), pz: 1, foam: .25, hand: 1, lift: 1, night: 1, stars: 20 + t, sky: .6, calm: .6, bow: b, curtsey: bowed >= 0 && t - bowed > .12 && t - bowed < 3.2 }); } },
    { d: 10.4, fade: .4, cues: [[0, () => { AU.music('none', 4); earth(9, 1.1); }], [.3, s('creakstep', .5, .4)], [2.2, () => { jolt(1.6); play('stamp', .7, .45); play('clink', .4, .8); }], [3, () => { play('splash2', 1, .45); play('rumble', .9, .5); swell([26, 38, 45, 50], 7, .25, 500); }], [5.2, s('splash2', .9, .5)], [7.3, s('splash1', .8, .7)], [8.6, s('plop', .5, .8)], [9.3, s('dog', .4, 1)]], // he puts it on again, and sits down
      draw(t) { const l = 1 - seg(t, .1, 2.2), dn = Math.pow(lin(t, 2.8, 8.2), 1.6), n = 1 - seg(t, .6, 5); quake = Math.max(quake, t > 2.8 ? 1.7 * (1 - lin(t, 6, 8.6)) : .3); lake({ ...BASE, base: lerp(FULL, TOP, dn), z: lerp(lerp(.43, .5, 1 - l), .92, seg(t, 3, 9)), wy: lerp(281, 238, seg(t, 3, 9)), x: lerp(112, 109, l), py: 6 - 6 * dn, hand: t < 2.3 ? 1 : 1 - Math.pow(lin(t, 2.3, 4.6), 1.5), lift: l, night: n, stars: n > .02 ? 20 + t : 0, foam: Math.max(.25, seg(t, 2.8, 4)) * (1 - lin(t, 7.6, 9.4)), calm: seg(t, 8.4, 10), waves: [lin(t, 3.2, 5.8), lin(t, 4.6, 7.2), lin(t, 6, 8.6), lin(t, 7.4, 10.2)] }); } },
    { d: 4.4, fade: 1.8, cues: [[.6, s('plop', .4, 1.3)], [2, s('hush', .3, 1.2)]], // an ordinary afternoon
      draw(t) { SHORE = 1.6 + t * .8; drawScene('pem_water', t, { at: F.t0 + 8 + t }); warm(.7 * (1 - lin(t, 0, 3.4))); } },
  ];
  let i = 0, st = 0, cue = 0, prev = -1; F.t0 = TIME;
  const go = () => { keep(); prev = i; i++; st = 0; cue = 0; if (i >= SHOTS.length) { i = SHOTS.length - 1; F.done = true; } };
  F.hush = silence; // when the menu is opened
  F.skip = () => { silence(); AU.stopVoice(); AU.sfx('ui_tap', .4); F.done = true; };
  F.shot = (n, t) => { if (n !== undefined) { i = n; st = t || 0; cue = SHOTS[i].cues.filter(q => q[0] < st).length; prev = -1; bowed = -1; said = 0; quake = 0; } return { i, st, n: SHOTS.length, ask: !!SHOTS[i].ask && bowed < 0 && st > 1.4, len: SHOTS.map(q => q.d) }; };
  let lit = 5; F.buttons = () => clamp(lit, 0, 1); // the buttons leave the picture alone until it is touched
  F.dbgBow = q => { bowed = q; };
  F.update = dt => {
    lit = inp.tap ? 4.5 : lit - dt; F.t += dt; st += dt; quake = Math.max(0, quake - dt * quake * 2.2); const S = SHOTS[i];
    while (cue < S.cues.length && S.cues[cue][0] <= st) S.cues[cue++][1]();
    if (S.ask) {
      if (bowed < 0) { if (st > 1.4) { asked += dt; if (inp.hit.Space || inp.hit.Enter || tapped() && !inRect(inp.x, inp.y, BTNS) || asked > 12) { bowed = st; AU.sfx('curtsey', .9); AU.sfx('rustle', .5, .8); swell([50, 57, 62, 66, 69, 74], 6, .34, 1500); } } }
      else if (st - bowed > 4.2) go();
    } else if (st >= S.d) go();
  };
  F.draw = () => {
    const S = SHOTS[i]; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.imageSmoothingEnabled = false;
    S.draw(st); if (S.fade && st < S.fade && prev >= 0) { const a = 1 - ease(st / S.fade); ctx.save(); if (a > .02) { fadeOver(a); } ctx.restore(); }
    // the shape of the picture: dark at the corners, and a bar above and below, as at the play
    const v = ctx.createRadialGradient(108, 180, 110, 108, 190, 250); v.addColorStop(0, 'rgba(4,6,10,0)'); v.addColorStop(1, 'rgba(4,6,10,.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    const b = 17 * Math.min(ease(clamp(F.t / 1.6, 0, 1)), i === SHOTS.length - 1 ? 1 - ease(clamp((st - 2.4) / 1.6, 0, 1)) : 1); rect(0, 0, W, b, '#060504'); rect(0, H - b, W, b, '#060504');
    if (said && voice && i === 2) { const L0 = 'The whole of the opposite shore moved.', T = voice.time(), a = clamp(T * 3, 0, 1) * clamp((5.2 - T) * 1.2, 0, 1), ls = even(L0, W - 40, { size: 15, italic: true }); ls.forEach((l, k) => txt(l, W / 2, H - 46 + k * 18 - (ls.length - 1) * 9, { align: 'center', size: 15, italic: true, color: '#f6edd6', halo: true, a })); }
    if (S.ask && bowed < 0 && st > 1.4) { const a = clamp((st - 1.4) * 2, 0, 1); txt('Curtsey to the lake', W / 2, H - 52, { align: 'center', size: 21, italic: true, color: '#ffe2a0', halo: true, a }); txt('One touch will do', W / 2, H - 32, { align: 'center', size: 12.5, italic: true, color: '#f1e6cc', halo: true, a: a * .9 }); ctx.save(); ctx.globalAlpha = a; tapping(152, 262, st); ctx.restore(); }
    ctx.restore();
  };
  // the last picture goes out over the next: kept as it was, so that two lakes are never drawn at once
  let snap = null; function keep() { try { snap = snap || document.createElement('canvas'); snap.width = Math.min(1080, Math.round(W * K)); snap.height = Math.round(snap.width * H / W); snap.getContext('2d').drawImage(cv, OX, OY, W * K, H * K, 0, 0, snap.width, snap.height); } catch (e) { snap = null; } }
  function fadeOver(a) { if (!snap) return; ctx.globalAlpha = a; ctx.drawImage(snap, 0, 0, W, H); }
  return F;
};

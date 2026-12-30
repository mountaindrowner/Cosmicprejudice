// live.js: the paintings, moving. Every effect here rewrites pixels of the painting itself, on the painting's own grid, before the
// camera is applied: a flame is its own painted pixels leaning; smoke is dithered as the skies are, and goes behind the trees.
// Nothing is laid over the picture. What moves in each picture is listed in LIVE, in the picture's own coordinates.
'use strict';
const Live = (() => {
  const TPS = 12, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const SINE = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 1024 * Math.PI * 2)); // looked up, not worked out: there are twenty thousand leaves
  const bay = (x, y) => BAYER[(y & 3) << 2 | x & 3];
  // smooth noise, 256 by 256, that repeats: scrolled by whole pixels, it is mist, cloud and gusts
  const NOISE = (() => {
    let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, out = new Float32Array(65536);
    for (const [cell, amp] of [[32, .55], [16, .28], [8, .17]]) {
      const n = 256 / cell, g = Float32Array.from({ length: n * n }, r), s = v => v * v * (3 - 2 * v);
      for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
        const X = Math.floor(x / cell), Y = Math.floor(y / cell), u = s(x / cell - X), v = s(y / cell - Y), a = (i, j) => g[(j % n) * n + i % n];
        out[y * 256 + x] += amp * lerp(lerp(a(X, Y), a(X + 1, Y), u), lerp(a(X, Y + 1), a(X + 1, Y + 1), u), v);
      }
    }
    return out;
  })();
  const noise = (x, y) => NOISE[(y & 255) << 8 | x & 255];
  const hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  // how high a candle stands just now, -1 to 1: mostly quiet, with a dip now and then
  const flick = (t, s) => { const n = noise(Math.floor(t * 34 + s * 91), Math.floor(s * 53)) * 2.4 - 1.2, d = noise(Math.floor(t * 9 + s * 37), 100 + Math.floor(s * 29)); return clamp(n - (d > .66 ? (d - .66) * 7 : 0), -1, 1); };
  const lumOf = v => (v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11;

  // each maker is given the picture and its settings, and returns what to do at time t
  const MAKE = {
    // painted flames. at: [left, top, right, bottom] of the flame alone; the bottom row stays on its wick. rest: [every, for] seconds it is out
    flame: (P, o) => {
      const fs = o.at.map((b, n) => {
        const [x0, y0, x1, y1] = b, m = 1 + Math.ceil((x1 - x0) / 6), up = 1 + Math.ceil((y1 - y0) / 5), px = [], hot = i => { const v = P.src[i], r = v & 255; return o.fire ? r > 165 && r - (v >> 16 & 255) > 45 || lumOf(v) > 175 : lumOf(v) > (o.lum || 150); };
        for (let y = y0 - up; y <= y1; y++) for (let x = x0 - m; x <= x1 + m; x++) {
          if (x < 0 || y < 0 || x >= P.w || y >= P.h) continue; const i = y * P.w + x, own = x >= x0 && x <= x1 && y >= y0 && hot(i); let bg = P.src[i];
          if (own) for (let d = 1; d < 9; d++) { const a = i - d, c = i + d; if (!(x - d >= x0 && hot(a))) { bg = P.src[a]; break; } if (!(x + d <= x1 && hot(c))) { bg = P.src[c]; break; } }
          px.push([x, y, i, own, bg]);
        }
        const mask = new Set(px.filter(q => q[3]).map(q => q[2])); return { x0, x1, y1, H: y1 - y0 + 1, px, mask, s: hash(n + x0) };
      });
      return (out, t) => { for (const f of fs) {
        const gone = o.rest && (t + f.s * o.rest[0]) % o.rest[0] < o.rest[1], T = Math.floor(t * 9) / 9;
        for (const [x, y, i, own, bg] of f.px) {
          const h = f.y1 - y, c = o.fire ? x : f.x0, st = 1 + (o.fire ? .34 : .3) * flick(T, f.s + c * .137), lean = (noise(Math.floor(T * 26 + f.s * 200), (o.fire ? Math.floor(x / 3) * 7 : 0) + Math.floor(f.s * 90)) - .5) * (o.fire ? 5 : f.H > 6 ? 4 : 3) * Math.pow(h / f.H, 1.6);
          const sx = Math.round(x - lean), sy = f.y1 - Math.round(h / st), k = sy * P.w + sx;
          if (!gone && f.mask.has(k)) out[i] = P.src[k]; else if (own) out[i] = bg;
        }
      } };
    },
    // the light a flame throws on the paint round it. at: [x, y, radius]
    glow: (P, o) => {
      const gs = o.at.map(([x, y, r], n) => { const px = []; const ry = r / (o.flat || 1); for (let j = Math.max(0, Math.floor(y - ry)); j < Math.min(P.h, y + ry); j++) for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(P.w, x + r); i++) { const d = Math.hypot(i - x, (j - y) * (o.flat || 1)) / r; if (d < 1) px.push(j * P.w + i, Math.pow(1 - d, 1.2), bay(i, j)); } return { px: Float32Array.from(px), s: hash(n + x) }; });
      const a = o.a || .16;
      return (out, t) => { for (const g of gs) {
        const gone = o.rest && (t + g.s * o.rest[0]) % o.rest[0] < o.rest[1], f = gone ? -3.2 : flick(Math.floor(t * 9) / 9, g.s);
        for (let q = 0; q < g.px.length; q += 3) {
          const lev = Math.floor(Math.abs(f) * g.px[q + 1] * a * 20 + g.px[q + 2]) / 20 * Math.sign(f); if (!lev) continue; // in steps, dithered, as the painted halos are
          const i = g.px[q], v = out[i], up = lev > 0; out[i] = (v & 0xff000000 | Math.min(255, (v >> 16 & 255) * (1 + lev * (up ? .5 : 1.1))) << 16 | Math.min(255, (v >> 8 & 255) * (1 + lev * (up ? .8 : 1))) << 8 | Math.min(255, (v & 255) * (1 + lev * (up ? 1 : .8)))) >>> 0; // dimmer is redder, never bluer
        }
      } };
    },
    // leaves (or petals) coming down across the whole of the picture, turning as they come. n: how many; col: their colours
    leaves: (P, o) => { const C = (o.col || ['#e8b04a', '#c9782e', '#f0cf74', '#a8602a']).map(h => { const v = parseInt(h.slice(1), 16); return (0xff000000 | (v & 255) << 16 | v & 0xff00 | v >> 16) >>> 0; }), n = o.n || 10;
      return (out, t) => { for (let i = 0; i < n; i++) { const L = 7 + hash(i) * 7, c = t / L + hash(i + 40), a = c % 1, k = hash(Math.floor(c) * 11 + i), x = Math.round(k * (P.w + 40) - 20 + Math.sin(t * (.7 + hash(i + 5) * .6) + i) * 11 + a * 22), y = Math.round(a * (P.h + 10) - 5), turn = Math.sin(t * 3 + i * 2), w = turn > .3 ? 3 : turn > -.4 ? 2 : 1, h = w === 1 ? 2 : w === 3 ? 1 : 2;
        for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const X = x + u, Y = y + v; if (X >= 0 && Y >= 0 && X < P.w && Y < P.h && !(w === 2 && u === 1 && v === 1)) out[Y * P.w + X] = C[i % C.length]; } } }; },
    // sparks. box: [x0, x1, bottom, how high]
    sparks: (P, o) => (out, t) => { const [x0, x1, y0, h] = o.box, n = o.n || 5; for (let i = 0; i < n; i++) { const L = 1.6 + hash(i) * 1.8, c = t / L + hash(i + 9), a = c % 1, k = hash(Math.floor(c) * 7 + i); if (k < .35) continue; const x = Math.round(lerp(x0, x1, k) + Math.sin(a * 9 + i) * 2.2 * a), y = Math.round(y0 - a * h * (.5 + k * .5)); if (a < .85 && x >= 0 && y >= 0 && x < P.w) mix(P, out, y * P.w + x, a < .35 ? 0x7ad0ff : a < .6 ? 0x3c86f0 : 0x2c4aa8, a < .6 ? 1 : .7); } },
    // cloth, leaves, grass, dancers: the paint inside a shape shifts by whole pixels. fix: which end is held ('top', 'bottom', 'ends', none)
    sway: (P, o) => {
      const px = inside(P, o.poly), ys = o.poly.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), n = px.length, X = new Int16Array(n), Y = new Int16Array(n), A = new Float32Array(n), N = new Float32Array(n), mask = new Uint8Array(P.w * P.h);
      px.forEach((i, q) => { X[q] = i % P.w; Y[q] = Math.floor(i / P.w); mask[i] = 1; });
      const feather = o.feather === undefined ? 5 : o.feather;
      for (let q = 0; q < n; q++) {
        const u = (Y[q] - y0) / Math.max(1, y1 - y0); let a = o.fix === 'top' ? Math.pow(u, .8) : o.fix === 'bottom' ? Math.pow(1 - u, .8) : o.fix === 'ends' ? Math.sin(Math.PI * u) : 1;
        if (feather) { let d = 0; while (d < feather && [[d, 0], [-d, 0], [0, d], [0, -d]].every(([p, r]) => { const xx = X[q] + p, yy = Y[q] + r; return xx < 0 || yy < 0 || xx >= P.w || yy >= P.h || mask[yy * P.w + xx]; })) d++; a *= d / feather; }
        A[q] = a * o.amp; N[q] = noise(X[q] * 3, Y[q] * 3) * (o.loose === undefined ? 7 : o.loose);
      }
      const kx = o.kx === undefined ? .06 : o.kx, ky = o.ky === undefined ? .05 : o.ky; for (let q = 0; q < n; q++) N[q] = (N[q] + X[q] * kx + Y[q] * ky) * 162.975; // where in its swing each pixel is
      const sp = o.sp || 1.2, ph = o.ph || 0, up = o.up || 0;
      return (out, t) => { const g = o.steady ? 1 : .45 + 1.1 * noise(Math.floor(t * 7 + ph * 9), 40);
        const at = (t * sp + ph) * 162.975; for (let q = 0; q < n; q++) { if (A[q] * g < .5) continue; const s = SINE[at + N[q] & 1023] * A[q] * g, dx = Math.round(s), dy = up ? Math.round(s * up) : 0; if (!dx && !dy) continue; const sx = X[q] - (o.only === 'y' ? 0 : dx), sy = Y[q] - dy; if (sx < 0 || sy < 0 || sx >= P.w || sy >= P.h) continue; const k = sy * P.w + sx; if (o.keep && !mask[k]) continue; out[Y[q] * P.w + X[q]] = P.src[k]; } };
    },
    // a figure that shifts its weight, or keeps time: everything above y1 comes down by one pixel. at: [x0, y0, x1, y1, start]
    // cut: [when, top, rows] instead of a box, for something with an outline of its own: each row is pairs of left and right, two letters each (tools/make_riders.py)
    bob: (P, o) => { const cuts = (o.cut || []).map(([ph, y0, rows]) => { const px = []; rows.split(',').forEach((r, n) => { for (let q = 0; q < r.length; q += 4) for (let x = parseInt(r.substr(q, 2), 36), e = parseInt(r.substr(q + 2, 2), 36); x <= e; x++) px.push((y0 + n) * P.w + x); }); return [ph, px.sort((a, b) => a - b)]; });
      return (out, t) => { for (const [ph, px] of cuts) if ((t * (o.sp || 1) + ph) % 1 <= (o.share || .5)) for (const i of px) out[i] = P.src[i - P.w];
        for (const [x0, y0, x1, y1, ph = 0] of o.at || []) { const c = (t * (o.sp || 1) + ph) % 1; if (c > (o.share || .5)) continue; for (let y = y1; y > y0; y--) for (let x = x0; x <= x1; x++) { const i = y * P.w + x; if (o.dark && lumOf(P.src[i]) > o.dark && lumOf(P.src[i - P.w]) > o.dark) continue; out[i] = P.src[i - P.w]; } } }; },
    // mist, and cloud behind glass, dithered. on: test of the paint underneath
    fog: (P, o) => {
      const px = inside(P, o.poly).filter(i => !o.on || o.on(P.src[i], lumOf(P.src[i]))), ys = o.poly.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), xs = o.poly.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), n = px.length, d = new Float32Array(n * 4), col = bgr(o.col);
      px.forEach((i, q) => { const x = i % P.w, y = Math.floor(i / P.w), u = (y - y0) / Math.max(1, y1 - y0); const side = o.even ? 1 : Math.min(1, x0 > 0 ? (x - x0) / 24 : 1, x1 < P.w ? (x1 - x) / 24 : 1); d.set([x, y, o.hard ? .5 : bay(x, y), o.even ? 1 : side * Math.min(1, Math.sin(Math.PI * u) * 1.6)], q * 4); });
      const sx = o.sx || .5, sy = o.sy || 2, a = o.a || .3, gate = o.gate === undefined ? .47 : o.gate;
      return (out, t) => { const s1 = Math.floor(t * (o.sp || 3)), s2 = Math.floor(t * (o.sp || 3) * -.6);
        for (let q = 0; q < n; q++) { const x = d[q * 4], y = d[q * 4 + 1], v = ((noise((x - s1) * sx | 0, y * sy | 0) + noise((x - s2) * sx * .7 + 90 | 0, y * sy * .8 + 60 | 0)) / 2 - gate) * 4.5 * d[q * 4 + 3], b = d[q * 4 + 2]; if (v > b) mix(P, out, px[q], col, v - .6 > b ? a * 1.7 : a); } };
    },
    // the clouds going slowly round, about something that is not quite there. k(): how strongly; lid(): how far open the middle of it is
    swirl: (P, o) => { const [cx, cy, R] = o.at, sq = o.sq || .62, d = []; for (const i of inside(P, o.poly)) { if (!o.on(P.src[i], lumOf(P.src[i]))) continue; const x = i % P.w, y = Math.floor(i / P.w), r = Math.hypot(x - cx, (y - cy) / sq); if (r < R) d.push(i, r, Math.atan2((y - cy) / sq, x - cx), bay(x, y)); }
      const q = Float32Array.from(d); return (out, t) => { const k = o.k(), lid = o.lid(); if (k < .02) return;
        for (let n = 0; n < q.length; n += 4) { const r = q[n + 1], s = Math.sin(q[n + 2] * 2 + 6.4 * Math.log(r + 3) - t * .5), f = k * Math.pow(1 - r / R, .55), y = r * Math.sin(q[n + 2]), core = Math.abs(y) < 6.5 * lid && r < 7.5, lev = Math.floor((core ? .95 * k : Math.max(0, s + .25) * .62 * f) * 7 + q[n + 3]) / 7;
          if (lev > 0) mix(P, out, q[n], core ? 0x2c3230 : 0x5a6660, Math.min(.92, lev)); else if (s < -.55 && f * (-s - .4) > q[n + 3]) mix(P, out, q[n], 0xe8f0ea, .5); } }; },
    // from a chimney. at: [x, y, start]
    smoke: (P, o) => { const col = bgr(o.col), N = o.n || 11; return (out, t) => { for (const [x, y, ph = 0] of o.at) for (let i = 0; i < N; i++) {
      const a = (t / (o.life || 9) + i / N + ph) % 1, cx = x + o.wind * Math.pow(a, 1.4) + Math.sin(a * 6 - t * .5) * 3 * a, cy = y - (o.h || 40) * a, r = 1.7 + Math.sqrt(a) * (o.r || 5), al = Math.min(1, .5 + a * 6) * Math.pow(1 - a, 1.4) * 1.1;
      for (let yy = Math.floor(cy - r); yy <= cy + r; yy++) for (let xx = Math.floor(cx - r); xx <= cx + r; xx++) { if (xx < 0 || yy < 0 || xx >= P.w || yy >= P.h) continue; const d = Math.hypot(xx - cx, yy - cy) / r, k = yy * P.w + xx; if (d < 1 && al * (1.4 - d) > bay(xx, yy) && (!o.on || o.on(P.src[k], lumOf(P.src[k])))) mix(P, out, k, col, o.a || .4); }
    } }; },
    // from a cup, a pot, a tureen. at: [x, y, height, start]
    steam: (P, o) => { const col = bgr(o.col || [236, 232, 218]); return (out, t) => { for (const [x, y, h, ph = 0] of o.at) for (let w = 0; w < (h > 14 ? 2 : 1); w++) { const life = .6 + .4 * Math.sin(t * .7 + ph * 5 + w * 2.4); for (let j = 1; j < h; j++) { const a = Math.sin(Math.PI * Math.pow(j / h, .7)) * life, xx = x + w * 3 - (h > 14 ? 1 : 0) + Math.round(Math.sin(j * .42 - t * 2.6 + ph * 7 + w * 2) * (.4 + j * .09)), yy = y - j; if (a > bay(xx + (Math.floor(t * 6) & 1), yy) && xx >= 0 && yy >= 0 && xx < P.w) mix(P, out, yy * P.w + xx, col, o.a || .34); } } }; },
    // dust, which is only seen where the light falls; and the light, which comes and goes a little as clouds pass
    dust: (P, o) => {
      const px = inside(P, o.poly), mask = new Uint8Array(P.w * P.h); px.forEach(i => { mask[i] = 1; }); const lit = [], lw = []; if (o.beam) P.src.forEach((v, i) => { const l = lumOf(v) - (o.lit || 108); if (l > 0) { lit.push(i); lw.push(Math.min(1, l / 70)); } });
      const li = Int32Array.from(lit), la = Float32Array.from(lw), col = bgr(o.col || [250, 238, 200]), n = o.n || 26, xs = o.poly.map(p => p[0]), ys = o.poly.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      return (out, t) => {
        if (o.beam) { const f = o.beam * clamp((noise(Math.floor(t * 5), 70) - .3) * 3, 0, 1.4); if (f > .01) for (let q = 0; q < li.length; q++) { const i = li[q], b = bay(i % P.w, Math.floor(i / P.w)), lev = Math.floor(f * la[q] * 40 + b) / 40; if (lev > 0) mix(P, out, i, col, lev); } }
        for (let i = 0; i < n; i++) { const z = hash(i + 3), W1 = x1 - x0, H1 = y1 - y0, x = Math.floor(x0 + (hash(i) * W1 + t * (1 + z * 2.2) + Math.sin(t * .5 + i) * 4 + W1 * 4) % W1), y = Math.floor(y0 + ((hash(i + 50) * H1 - t * (.6 + z * 1.6) + Math.sin(t * .37 + i * 2) * 3) % H1 + H1) % H1), k = y * P.w + x, a = .5 + .5 * Math.sin(t * (.8 + z) + i * 2.3); if (mask[k] && a > .3) mix(P, out, k, col, a > .75 ? .75 : .4); }
      };
    },
    // part of the picture dims and clears, like moonlight on a floor when a cloud goes over
    shade: (P, o) => { const px = inside(P, o.poly).filter(i => !o.on || o.on(P.src[i], lumOf(P.src[i]))); return (out, t) => { const f = clamp((noise(Math.floor(t * (o.sp || 6)), 150) - .5) * 5, 0, 1) * o.a; if (f < .02) return; for (const i of px) { const lev = Math.floor(f * 12 + bay(i % P.w, Math.floor(i / P.w))) / 12; if (lev) mix(P, out, i, 0x20140c, lev); } }; },
    // rooks, a long way off, and only against the sky
    birds: (P, o) => (out, t) => { const c = t / o.every + (o.ph || .3), a = c % 1, k = Math.floor(c), go = a * o.every / o.takes; if (go > 1) return; for (let i = 0; i < (o.n || 4); i++) {
      const dir = k % 2 ? -1 : 1, x = Math.round((dir > 0 ? -14 + go * (P.w + 30) : P.w + 14 - go * (P.w + 30)) - dir * (i * 7 + hash(i) * 5)), y = Math.round(lerp(o.y[0], o.y[1], hash(k * 3 + 1)) + hash(i + 4) * 9 + Math.sin(t * .9 + i) * 2), f = Math.floor(t * 5 + i * 1.7) % 4;
      for (const [dx, dy] of f === 0 ? [[0, 0], [-1, -1], [1, -1]] : f === 2 ? [[0, 0], [-1, 1], [1, 1]] : [[0, 0], [-1, 0], [1, 0]]) { const xx = x + dx, yy = y + dy, q = yy * P.w + xx; if (xx >= 0 && xx < P.w && yy >= 0 && o.on(P.src[q], lumOf(P.src[q]))) mix(P, out, q, bgr(o.col), .8); } } },
    // somebody crosses a lit window
    passer: (P, o) => { const px = inside(P, rectPoly(o.box)).filter(i => lumOf(P.src[i]) > (o.lum || 110)); return (out, t) => { const a = (t + (o.ph || 0)) % o.every, x = lerp(o.box[0] - 3, o.box[2] + 3, a / o.takes); if (a > o.takes) return; for (const i of px) { const X = i % P.w, Y = Math.floor(i / P.w), half = Y < o.box[1] + 5 ? 1 : Y < o.box[1] + 6 ? .6 : 1.9; if (Y > o.box[1] + 1 && Math.abs(X - x) <= half) mix(P, out, i, 0x141c28, .8); } }; },
    // the lady in the portrait is only paint. every so often she blinks. px: her eyes; from: paint to close them with
    blink: (P, o) => (out, t) => { const a = (t + (o.ph || 0)) % o.every; if (a > .26 && !(a > .42 && a < .6)) return; o.px.forEach(([x, y]) => { out[y * P.w + x] = P.src[(y + (o.from || 2)) * P.w + x]; }); },
    // snow, on the far side of the glass. on: which paint is the outdoors
    snow: (P, o) => { const px = inside(P, o.poly), mask = new Uint8Array(P.w * P.h); px.forEach(i => { if (!o.on || o.on(P.src[i], lumOf(P.src[i]))) mask[i] = 1; }); const xs = o.poly.map(p => p[0]), ys = o.poly.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), W1 = Math.max(...xs) - x0, H1 = Math.max(...ys) - y0;
      return (out, t) => { for (let i = 0; i < (o.n || 40); i++) { const z = hash(i + 7), x = Math.floor(x0 + ((hash(i) * W1 + t * (o.wind || 2) * (1 + z) + Math.sin(t * .8 + i) * 2.5) % W1 + W1) % W1), y = Math.floor(y0 + (hash(i + 60) * H1 + t * (7 + z * 9)) % H1), k = y * P.w + x; if (!mask[k]) continue; mix(P, out, k, 0xf0ece6, .55 + z * .4); if (z > .8 && mask[k + 1]) mix(P, out, k + 1, 0xf0ece6, .5); } }; },
    // a drop gathers, falls, and is not remarked upon. at: [x, from, to, start]
    drip: (P, o) => (out, t) => { for (const [x, y0, y1, ph = 0] of o.at) { const a = (t + ph) % o.every, f = a - .9, col = o.col ? bgr(o.col) : 0xd8dcc8; if (a < .9) { mix(P, out, y0 * P.w + x, col, a * .9); continue; } const y = y0 + 90 * f * f; if (y < y1) for (let d = 0; d < 3; d++) mix(P, out, Math.round(y - d) * P.w + x, col, .85 - d * .25); else { const r = (f - Math.sqrt((y1 - y0) / 90)) * 9; if (r < 7) for (const [s, u] of [[-1, 0], [1, 0], [-.7, -.35], [.7, -.35], [-.7, .35], [.7, .35]]) mix(P, out, Math.round(y1 + u * r) * P.w + Math.round(x + s * r), col, .7 * (1 - r / 7)); } } },
    // a brass pendulum, or the hand of a watch
    pendulum: (P, o) => (out, t) => { const [x, y] = o.at, k = Math.round(Math.sin(t * Math.PI) * 1.4); for (let d = -2; d <= 2; d++) mix(P, out, y * P.w + x + d, d === k ? 0x6aa8d0 : 0x141826, d === k ? 1 : .75); },
    watch: (P, o) => (out, t) => { const [x, y, r] = o.at, a = Math.floor(t) * Math.PI / 30 - Math.PI / 2; for (let d = 0; d < r; d++) mix(P, out, Math.round(y + Math.sin(a) * d) * P.w + Math.round(x + Math.cos(a) * d), 0x1c2840, .85); },
    // cut glass catches the light, a pixel at a time
    glint: (P, o) => { const [x0, y0, x1, y1] = o.box, px = inside(P, rectPoly(o.box)).filter(i => lumOf(P.src[i]) > (o.lum || 170)); return (out, t) => { for (let n = 0; n < (o.n || 4); n++) { const c = t * (o.sp || 1.6) + n * .37, k = Math.floor(c), a = c % 1, i = px[Math.floor(hash(k * 5 + n * 31) * px.length)]; if (!px.length || a > .4) continue; mix(P, out, i, 0xffffff, .95); if (a > .1 && a < .3) for (const d of [-1, 1, -P.w, P.w]) mix(P, out, i + d, 0xe8f4ff, .45); } }; },
    // a moth, going round a candle: in front of it, and then behind
    moth: (P, o) => (out, t) => { const [x, y, r] = o.at, a = t * 2.1 + Math.sin(t * .7) * 1.6, R = r * (.75 + .35 * Math.sin(t * 1.3)), X = Math.round(x + Math.cos(a) * R + Math.sin(t * 7) * .9), Y = Math.round(y + Math.sin(a) * R * .45 + Math.sin(t * 5.3) * 1.6), i = Y * P.w + X; if (Math.sin(a) < -.2 && Math.abs(X - x) < 3) return; mix(P, out, i, 0x6c8aa4, 1); mix(P, out, i + (Math.floor(t * 12) & 1 ? 1 : -P.w), 0x9cbcd0, .9); },
  };
  const bgr = c => c[2] << 16 | c[1] << 8 | c[0];
  function mix(P, out, i, c, a) { if (i < 0 || i >= out.length) return; const v = out[i]; if (!(v >>> 24)) { out[i] = (Math.round(a * 255) << 24 | c) >>> 0; return; } if (a > 1) a = 1; const b = 1 - a; out[i] = (v & 0xff000000 | (v >> 16 & 255) * b + (c >> 16 & 255) * a << 16 | (v >> 8 & 255) * b + (c >> 8 & 255) * a << 8 | (v & 255) * b + (c & 255) * a) >>> 0; }
  const rectPoly = ([x0, y0, x1, y1]) => [[x0, y0], [x1 + 1, y0], [x1 + 1, y1 + 1], [x0, y1 + 1]];
  function inside(P, poly) { // the pixels in a shape
    const out = [], ys = poly.map(p => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(P.h, Math.max(...ys)); y++) {
      const xs = []; for (let i = 0; i < poly.length; i++) { const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length], Y = y + .5; if (ay > Y !== by > Y) xs.push(ax + (Y - ay) / (by - ay) * (bx - ax)); }
      xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - .5)); x < Math.min(P.w, xs[k + 1] - .5); x++) out.push(y * P.w + x);
    }
    return out;
  }

  const made = {};
  function make(im, list) {
    const w = im.width, h = im.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: false }), P = { w, h };
    g.drawImage(im, 0, 0);
    try { const d = g.getImageData(0, 0, w, h); P.data = d; P.out = new Uint32Array(d.data.buffer); P.src = P.out.slice(); }
    catch (e) { return { bad: true }; } // a frame that will not let pictures be read: they stay as they were painted
    return { cv: c, g, P, k: null, cost: 0, n: 0, tps: TPS, fx: [...list].sort((a, b) => (b.fx === 'glow') - (a.fx === 'glow')).map(o => MAKE[o.fx](P, o)) }; // light first, so that the flames themselves are never dimmed
  }
  // the picture as it is at time t; a plain picture if nothing in it moves
  function get(name, t) {
    const im = IMG[name], list = LIVE[name]; if (!im || !list || still || Live.off) return im;
    const L = made[name] || (made[name] = make(im, list)); if (L.bad) return im;
    const k = Math.floor(t * L.tps);
    if (k !== L.k) {
      const t0 = performance.now(); L.k = k; L.P.out.set(L.P.src); for (const f of L.fx) f(L.P.out, k / L.tps); L.g.putImageData(L.P.data, 0, 0);
      L.cost += (performance.now() - t0 - L.cost) * .1; if (++L.n > 24 && L.cost > 15 && L.tps > 6) L.tps = 6; // a slow telephone moves on fewer drawings
    }
    return L.cv;
  }
  return { get, noise, made, MAKE, has: n => !!LIVE[n] && !still && !Live.off && !(made[n] && made[n].bad), off: false };
})();

// ---------- what moves in each picture ----------
const lumOfPaint = v => (v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11;
const sky = (v, l) => l > 62, paleSky = (v, l) => l > 168;
const HER_EYES = { fx: 'blink', px: [[198, 53], [199, 53], [201, 53], [202, 53]], every: 19 };
const CLOCK = { fx: 'pendulum', at: [194, 127] };
// the long window that all the Longbourn rooms share: curtain, the shrubbery beyond the panes, and the light that comes through
const PANES = [[5, 94, 13, 118], [16, 94, 28, 118], [31, 94, 42, 118], [4, 122, 13, 144], [16, 122, 28, 144], [31, 122, 42, 144]].map(([a, b, c, d], i) => ({ fx: 'sway', poly: [[a, b], [c, b], [c, d], [a, d]], amp: 1.3, sp: 1.5, ph: i * .4, keep: true, feather: 0 }));
const CURTAIN = { fx: 'sway', poly: [[46, 30], [70, 30], [70, 128], [60, 132], [54, 130], [46, 84]], amp: 1.5, sp: .8, kx: .05, ky: .035, loose: 0, fix: 'ends', feather: 2 };
const CURTAIN_LOW = { fx: 'sway', poly: [[56, 140], [70, 140], [70, 186], [54, 186]], amp: 1.2, sp: .8, kx: .05, ky: .04, loose: 0, fix: 'top', feather: 2 };
const SUN = { fx: 'dust', poly: [[12, 40], [43, 40], [150, 250], [150, 384], [40, 384], [8, 150]], n: 40, beam: .1 };
const LIVE = {
  title: [
    { fx: 'smoke', at: [[129, 104], [180, 100, .4]], wind: 20, h: 40, col: [70, 72, 78], a: .5, r: 6, n: 18, life: 11, on: (v, l) => l > 76 },
    { fx: 'birds', y: [58, 84], every: 21, takes: 13, n: 5, col: [24, 28, 34], on: (v, l) => l > 78 },
    { fx: 'sway', poly: [[0, 12], [44, 22], [66, 46], [74, 84], [68, 130], [40, 150], [0, 150]], amp: 1.35, sp: .9, up: .4 },
    { fx: 'sway', poly: [[216, 74], [200, 86], [194, 108], [200, 130], [194, 190], [198, 236], [216, 240]], amp: 1.25, sp: .8, up: .4, ph: 2 },
    { fx: 'fog', poly: [[0, 222], [216, 226], [216, 330], [0, 330]], col: [146, 166, 156], sp: 3, a: .22, sx: .45, sy: 2.2, gate: .46, on: (v, l) => l > 40 },
    { fx: 'fog', poly: [[36, 200], [92, 196], [130, 214], [216, 214], [216, 236], [36, 236]], col: [128, 146, 142], sp: 2, a: .2, sx: .5, sy: 2.5, gate: .45, on: (v, l) => l > 26 },
    { fx: 'sway', poly: [[0, 338], [216, 330], [216, 384], [0, 384]], amp: 1.3, sp: 1.3, kx: .09, ky: 0, loose: 2, fix: 'bottom', feather: 0 },
    { fx: 'glow', at: [[150, 158, 24]], a: .3 }, { fx: 'passer', box: [147, 149, 153, 165], every: 23, takes: 3.4, ph: 14 },
  ],
  longbourn_ext: [
    { fx: 'smoke', at: [[115, 132], [154, 133, .5]], wind: 20, h: 40, col: [116, 124, 128], a: .58, r: 6, n: 18, life: 11, on: (v, l) => l > 172 },
    { fx: 'birds', y: [30, 58], every: 17, takes: 11, n: 5, col: [70, 76, 74], on: paleSky, ph: .85 },
    { fx: 'sway', poly: [[0, 72], [20, 60], [44, 56], [78, 62], [100, 82], [100, 110], [84, 146], [54, 152], [30, 180], [0, 186]], amp: 1.1, sp: .8, up: .4 },
    { fx: 'sway', poly: [[110, 0], [196, 0], [196, 60], [190, 100], [152, 134], [116, 126], [96, 74], [94, 40]], amp: 1.5, sp: 1.05, up: .5, ph: 1 },
    { fx: 'sway', poly: [[178, 110], [204, 118], [202, 150], [184, 150]], amp: 1.3, sp: 1.2, up: .4 },
    { fx: 'sway', poly: [[0, 156], [22, 176], [22, 216], [0, 220]], amp: 1.2, sp: 1.1, ph: 2 },
    { fx: 'sway', poly: [[184, 282], [216, 276], [216, 328], [184, 322]], amp: 1.3, sp: 1.2, ph: 3 },
    { fx: 'sway', poly: [[0, 314], [16, 312], [60, 330], [84, 384], [0, 384]], amp: 1.6, sp: 1.3, ph: 1, fix: 'bottom', feather: 2 },
    { fx: 'fog', poly: [[0, 186], [52, 196], [52, 222], [0, 224]], col: [226, 226, 212], sp: 2, a: .3, sx: .5, sy: 2, on: (v, l) => l > 118 },
    { fx: 'fog', poly: [[184, 176], [216, 172], [216, 232], [188, 232]], col: [214, 224, 220], sp: 2, a: .3, sx: .5, sy: 2, on: (v, l) => l > 118 },
    { fx: 'shade', poly: [[0, 236], [216, 236], [216, 384], [0, 384]], a: .3, sp: 5, on: (v, l) => l > 96 },
  ],
  longbourn_drawing: [...PANES, { fx: 'flame', fire: true, at: [[197, 177, 212, 196]] }, { fx: 'glow', at: [[204, 192, 58]], a: .24 }, { fx: 'sparks', box: [200, 210, 186, 22], n: 6 },
    { ...CURTAIN, poly: [[46, 56], [70, 56], [70, 128], [60, 132], [54, 130], [46, 84]] }, SUN, CLOCK, HER_EYES, { fx: 'steam', at: [[25, 207, 13], [13, 209, 10, .5]] }],
  longbourn_breakfast: [...PANES, CURTAIN, SUN, CLOCK, HER_EYES, { fx: 'steam', at: [[92, 193, 20], [117, 191, 18, .4], [59, 195, 9, .2], [84, 215, 9, .7], [135, 209, 9, .1], [126, 239, 9, .6], [159, 226, 9, .9]] }],
  lucas_room: [...PANES, CURTAIN, CURTAIN_LOW, SUN,
    { fx: 'sway', poly: [[88, 228], [97, 228], [97, 264], [88, 264]], amp: 1.6, sp: 1.6, kx: 0, ky: .05, loose: 0, fix: 'top', feather: 1 }, { fx: 'sway', poly: [[82, 230], [88, 230], [89, 256], [83, 256]], amp: 1.4, sp: 1.4, kx: 0, ky: .05, loose: 0, fix: 'top', ph: 1, feather: 1 }],
  chaise: [{ fx: 'sway', poly: [[5, 28], [24, 28], [19, 90], [19, 192], [2, 192], [4, 110]], amp: 2, sp: .9, kx: .06, ky: .03, loose: 0, fix: 'top', feather: 1 }, { fx: 'sway', poly: [[34, 28], [48, 28], [56, 120], [58, 190], [36, 190], [36, 90]], amp: 2.2, sp: .9, kx: .06, ky: .03, loose: 0, fix: 'top', ph: .8, feather: 1 },
    { fx: 'sway', poly: [[94, 100], [124, 100], [122, 129], [96, 129]], amp: 1.2, sp: 1.3, fix: 'bottom', feather: 0 }, { ...SUN, beam: .1 }],
  assembly: [
    { fx: 'flame', at: [[98, 25, 99, 28], [116, 24, 117, 27], [90, 28, 91, 30], [127, 29, 128, 31], [82, 41, 83, 43], [135, 41, 136, 43]] },
    { fx: 'glow', at: [[98, 27, 8], [116, 26, 8], [91, 30, 8], [127, 31, 8], [83, 42, 7], [135, 42, 7], [103, 69, 7], [120, 69, 7], [111, 67, 9], [7, 130, 16], [44, 122, 12], [203, 129, 16]], a: .34 }, { fx: 'glow', at: [[109, 44, 74]], a: .1 },
    { fx: 'glint', box: [84, 34, 136, 80], n: 4 },
    // the reel: the couples in time, each a little after the one before
    { fx: 'bob', at: [[43, 262, 61, 322, 0], [78, 257, 97, 322, .5], [126, 259, 147, 322, 0], [165, 265, 182, 322, .5], [56, 208, 72, 246, .3], [85, 208, 98, 246, .8], [128, 211, 140, 246, .3], [158, 230, 172, 262, .8], [68, 184, 80, 216, .1], [90, 185, 102, 214, .6], [120, 188, 134, 216, .1], [150, 192, 160, 216, .6], [76, 170, 84, 190, .4], [96, 170, 104, 190, .9], [122, 170, 133, 192, .4], [143, 170, 151, 192, .9]], sp: 1.5 },
    // the musicians
    { fx: 'bob', at: [[90, 90, 97, 100, 0], [101, 88, 109, 100, .3], [118, 86, 125, 100, .6], [130, 89, 137, 100, .15]], sp: 2.2 },
    { fx: 'bob', at: [[28, 180, 42, 198, .2], [12, 179, 21, 196, .6], [186, 178, 194, 194, .4], [203, 181, 213, 196, .8]], sp: .27, share: .4 },
    { fx: 'dust', poly: [[60, 20], [156, 20], [190, 200], [30, 200]], n: 26, col: [255, 214, 150] }],
  assembly_carpet: [
    { fx: 'flame', at: [[136, 75, 138, 78], [171, 61, 173, 64], [4, 35, 5, 37], [17, 36, 18, 38], [24, 42, 25, 44]] }, { fx: 'glow', at: [[138, 78, 26], [173, 66, 30], [5, 38, 12], [17, 39, 12], [24, 45, 12], [37, 72, 18], [19, 94, 12], [50, 94, 12]], a: .28 },
    { fx: 'glint', box: [26, 68, 48, 90], n: 2, lum: 110 },
    { fx: 'bob', at: [[24, 107, 39, 148, 0], [43, 105, 57, 148, .5]], sp: .8 }, { fx: 'bob', at: [[74, 112, 90, 140, .3], [4, 112, 18, 140, .7]], sp: .8 },
    // the carpet breathes. nobody has remarked on it
    { fx: 'sway', poly: [[52, 312], [64, 298], [76, 262], [132, 260], [172, 256], [176, 276], [130, 322], [70, 352], [44, 356]], amp: 1.45, sp: 1.15, kx: .012, ky: 0, loose: 0, up: 1, only: 'y', steady: true, feather: 6 },
    { fx: 'dust', poly: [[110, 70], [200, 60], [216, 250], [120, 260]], n: 20, col: [255, 206, 140] }],
  lucas_party: [
    { fx: 'flame', at: [[167, 96, 168, 99], [213, 102, 214, 104], [161, 101, 162, 103], [173, 101, 174, 103]] }, { fx: 'glow', at: [[167, 102, 30], [213, 106, 22]], a: .26 }, { fx: 'glow', at: [[204, 200, 40]], a: .14 },
    HER_EYES, CLOCK, { ...CURTAIN, amp: 1.1 },
    { fx: 'bob', at: [[60, 150, 76, 168, 0], [80, 128, 92, 150, .35], [168, 140, 178, 158, .6], [104, 115, 116, 134, .8], [18, 142, 28, 158, .5], [35, 120, 45, 138, .15], [116, 159, 127, 176, .25], [154, 174, 170, 196, .7], [80, 207, 95, 228, .45], [172, 219, 188, 238, .05]], sp: .23, share: .42 },
    { fx: 'steam', at: [[92, 187, 10], [77, 200, 9, .5], [135, 208, 9, .8], [158, 226, 9, .3], [118, 194, 16, .6]] }, { fx: 'dust', poly: [[130, 90], [216, 80], [216, 200], [110, 200]], n: 16, col: [255, 214, 150] }],
  north_parlour2: [
    { fx: 'flame', at: [[166, 99, 168, 102], [65, 181, 67, 185], [138, 219, 140, 223]] }, { fx: 'glow', at: [[167, 101, 28], [66, 185, 30], [139, 224, 52]], a: .26 },
    // in the next room, one of the candles goes out, and is lit again
    { fx: 'flame', at: [[77, 145, 78, 147]], rest: [17, 5] }, { fx: 'glow', at: [[77, 147, 13]], a: .28, rest: [17, 5] }, { fx: 'flame', at: [[137, 149, 138, 151]], rest: [29, 4] }, { fx: 'glow', at: [[137, 151, 13]], a: .28, rest: [29, 4] },
    { fx: 'passer', box: [104, 120, 114, 139], lum: -1, every: 26, takes: 7, ph: 8, tint: true }, HER_EYES, CLOCK, { fx: 'dust', poly: [[90, 120], [190, 80], [216, 260], [60, 260]], n: 20, col: [255, 220, 160] }],
  netherfield_drawing: [
    { fx: 'flame', fire: true, at: [[196, 175, 212, 196]] }, { fx: 'glow', at: [[204, 192, 62]], a: .26 }, { fx: 'sparks', box: [200, 210, 186, 22], n: 6 },
    { fx: 'flame', at: [[167, 100, 168, 102], [160, 103, 161, 106], [173, 103, 174, 106], [94, 122, 95, 124], [89, 126, 90, 129], [101, 128, 102, 131], [131, 152, 132, 154], [126, 154, 127, 156], [137, 156, 138, 158], [203, 236, 204, 239], [210, 233, 211, 236]] },
    { fx: 'glow', at: [[167, 104, 24], [94, 126, 30], [131, 156, 24], [206, 238, 26]], a: .24 },
    { fx: 'sway', poly: [[48, 54], [72, 54], [70, 128], [58, 132], [48, 90]], amp: 1.4, sp: .8, kx: .05, ky: .035, loose: 0, fix: 'ends', feather: 2 }, ...PANES, { fx: 'steam', at: [[119, 212, 16], [134, 211, 13, .5]] }, CLOCK,
    { fx: 'dust', poly: [[90, 100], [216, 90], [216, 260], [90, 260]], n: 22, col: [255, 220, 160] }],
  netherfield_window: [
    { fx: 'fog', poly: [[87, 61], [129, 61], [129, 118], [87, 118]], col: [122, 158, 184], sp: 5, a: .3, sx: 1.1, sy: 3.2, gate: .5, even: true, hard: true, on: v => (v >> 16 & 255) - (v & 255) > 18 },
    { fx: 'shade', poly: [[72, 226], [150, 226], [150, 384], [0, 384], [0, 340]], a: .5, sp: 6, on: (v, l) => l > 62 }, { fx: 'shade', poly: [[76, 50], [140, 50], [140, 190], [76, 190]], a: .3, sp: 6, on: (v, l) => l > 90 },
    { fx: 'dust', poly: [[88, 62], [128, 62], [132, 250], [92, 350], [20, 350], [60, 230]], n: 30, col: [176, 206, 226], beam: .035 }],
  moon_room: [{ fx: 'sway', poly: [[16, 36], [58, 36], [48, 160], [44, 232], [22, 232]], amp: 1.5, sp: .7, kx: .04, ky: .03, loose: 0, fix: 'ends', feather: 2 }, { fx: 'sway', poly: [[20, 244], [44, 244], [48, 362], [18, 362]], amp: 1.5, sp: .7, kx: .04, ky: .03, loose: 0, fix: 'top', feather: 2 },
    { fx: 'sway', poly: [[178, 24], [216, 20], [216, 236], [202, 238], [190, 160]], amp: 1.5, sp: .7, kx: .04, ky: .03, loose: 0, fix: 'ends', feather: 2, ph: 2 },
    { fx: 'dust', poly: [[46, 120], [80, 120], [80, 280], [172, 280], [200, 384], [40, 384]], n: 24, col: [176, 206, 226] }],
  lawn_piece: [{ fx: 'sway', poly: [[52, 30], [90, 8], [140, 4], [216, 12], [216, 240], [168, 234], [140, 214], [90, 240], [22, 270], [10, 164], [30, 110]], amp: 1.5, sp: 1, up: .5 }, { fx: 'sway', poly: [[156, 232], [196, 232], [200, 262], [150, 262]], amp: 1.2, sp: 1.2, fix: 'bottom' }],
  longbourn_dining: [
    { fx: 'flame', fire: true, at: [[199, 186, 208, 196]] }, { fx: 'glow', at: [[204, 192, 44]], a: .26 }, { fx: 'sparks', box: [201, 208, 188, 16], n: 4 },
    { fx: 'flame', at: [[166, 97, 168, 102], [143, 115, 145, 119], [82, 162, 83, 165], [74, 168, 75, 171], [90, 166, 91, 169], [134, 187, 135, 190], [125, 194, 126, 197], [143, 194, 144, 197]] },
    { fx: 'glow', at: [[167, 100, 30], [144, 118, 22], [82, 168, 34], [134, 194, 30]], a: .28 }, { ...CURTAIN, amp: 1.2 }, HER_EYES, CLOCK, { fx: 'steam', at: [[97, 188, 20]] }, ...PANES,
    { fx: 'dust', poly: [[60, 150], [190, 90], [200, 250], [50, 250]], n: 18, col: [255, 214, 150] }],
  mary_desk: [{ fx: 'flame', at: [[41, 178, 45, 186]] }, { fx: 'glow', at: [[43, 184, 74]], a: .24 },
    { fx: 'sway', poly: [[46, 24], [76, 24], [76, 140], [66, 158], [58, 156], [48, 100], [44, 60]], amp: 1.6, sp: .75, kx: .04, ky: .03, loose: 0, fix: 'ends', feather: 2 }, { fx: 'sway', poly: [[0, 20], [24, 20], [22, 90], [10, 170], [0, 172]], amp: 1.4, sp: .75, kx: .04, ky: .03, loose: 0, fix: 'ends', ph: 1, feather: 2 },
    { fx: 'moth', at: [43, 176, 11] }, { fx: 'dust', poly: [[14, 150], [110, 160], [120, 220], [20, 220]], n: 14, col: [255, 200, 120] }],
  // the moment the floor gave way is held still: only the dust has not been told
  ballroom_top: [{ fx: 'dust', poly: [[24, 80], [120, 80], [150, 210], [120, 300], [40, 300]], n: 40, beam: .06 }, { fx: 'dust', poly: [[96, 170], [136, 170], [140, 256], [96, 256]], n: 22, col: [222, 200, 160] }],
  dollhouse: [{ fx: 'glint', box: [86, 160, 128, 216], n: 6, lum: 185 }, { fx: 'dust', poly: [[204, 150], [208, 330], [60, 360], [90, 230]], n: 34, beam: .06 }, { fx: 'sway', poly: [[173, 276], [184, 276], [184, 292], [173, 292]], amp: 1, sp: 1.4, fix: 'bottom', feather: 0 }],
  g_rooms: [{ fx: 'flame', at: [[124, 221, 126, 227], [126, 160, 127, 165], [120, 139, 121, 142], [118, 129, 119, 132]] }, { fx: 'glow', at: [[125, 226, 34], [127, 164, 20]], a: .26 }],
  cardroom: [{ fx: 'flame', at: [[117, 84, 119, 88], [37, 63, 39, 66], [13, 60, 14, 63]] }, { fx: 'glow', at: [[38, 66, 20], [13, 63, 16]], a: .26 }],
  assembly_wide: [
    { fx: 'flame', at: [[193, 149, 194, 151], [146, 150, 147, 152], [205, 155, 207, 158], [199, 156, 201, 160], [143, 158, 144, 162], [163, 157, 165, 162], [182, 158, 185, 162], [281, 116, 282, 119], [307, 116, 308, 119], [274, 119, 275, 121], [314, 119, 315, 121], [26, 231, 27, 234], [36, 227, 37, 230], [117, 197, 118, 199], [123, 196, 124, 198]], lum: 130 },
    { fx: 'glow', at: [[170, 160, 56], [294, 120, 40], [31, 232, 26], [120, 198, 22], [436, 250, 22]], a: .16 }, { fx: 'glint', box: [140, 104, 206, 216], n: 5, lum: 190 }, { fx: 'glint', box: [276, 90, 314, 154], n: 3, lum: 170 },
    { fx: 'sway', poly: [[384, 236], [428, 232], [428, 306], [386, 306]], amp: 1.3, sp: 1.1, fix: 'bottom', feather: 0 }, { fx: 'sway', poly: [[84, 176], [102, 176], [100, 292], [90, 280]], amp: 1.6, sp: .8, kx: .04, ky: .03, loose: 0, fix: 'ends', feather: 2 },
    { fx: 'dust', poly: [[60, 180], [100, 160], [300, 400], [240, 600], [100, 600]], n: 60, beam: .05 }],
  mc_desk: [{ fx: 'flame', at: [[125, 251, 129, 258]] }, { fx: 'glow', at: [[127, 256, 46]], a: .24 }, { fx: 'flame', at: [[31, 107, 32, 109], [41, 107, 42, 110], [124, 112, 125, 115], [132, 114, 133, 117]] }, { fx: 'glow', at: [[36, 110, 28], [128, 116, 26]], a: .26 }, { fx: 'glow', at: [[62, 142, 18], [86, 142, 18]], a: .16 },
    // the dance goes on without her
    { fx: 'bob', at: [[60, 150, 74, 186, 0], [74, 152, 86, 176, .5], [87, 150, 92, 190, .25]], sp: 1.5 }],
  desk_top: [{ fx: 'flame', at: [[46, 51, 54, 62]] }, { fx: 'glow', at: [[50, 60, 84]], a: .2 }, { fx: 'watch', at: [159, 109, 6] }],
  baize_plain: [{ fx: 'glow', at: [[108, 10, 150]], a: .16 }],
  kitchen_close: [{ fx: 'glow', at: [[214, 80, 120]], a: .2, flat: .5 }],
  sash_sky: [{ fx: 'fog', poly: [[0, 0], [216, 0], [216, 140], [0, 140]], col: [96, 124, 150], sp: 4, a: .3, sx: .8, sy: 2.6, gate: .52, even: true, hard: true }, { fx: 'fog', poly: [[0, 270], [216, 270], [216, 384], [0, 384]], col: [104, 134, 158], sp: 3, a: .26, sx: .5, sy: 2.4 }, { fx: 'glow', at: [[62, 61, 60]], a: .1 }],
  sash_elm: [{ fx: 'sway', poly: [[0, 30], [216, 30], [216, 190], [150, 190], [130, 160], [90, 160], [60, 220], [0, 220]], amp: 1.6, sp: 1, up: .5, feather: 0 }],
  sash_lawn: [{ fx: 'sway', poly: [[122, 120], [216, 130], [216, 152], [122, 150]], amp: 1.3, sp: 1.5, fix: 'bottom', feather: 0, loose: 3 }, { fx: 'sway', poly: [[0, 124], [30, 120], [30, 146], [0, 150]], amp: 1.3, sp: 1.5, fix: 'bottom', feather: 0, loose: 3 }],
  // ---------- chapters V to X ----------
  meryton: [
    { fx: 'fog', poly: [[60, 0], [200, 0], [196, 30], [168, 56], [150, 74], [80, 72], [60, 20]], col: [226, 230, 222], sp: 3, a: .34, sx: .5, sy: 2, gate: .47, even: true, hard: true, on: (v, l) => l > 135 },
    { fx: 'swirl', at: [112, 45, 64], poly: [[60, 0], [200, 0], [196, 30], [168, 56], [150, 76], [80, 76], [60, 20]], on: (v, l) => l > 128, k: () => typeof AFTER === 'undefined' ? 0 : AFTER.sky, lid: () => typeof AFTER === 'undefined' ? 1 : AFTER.lid }, // after.js: when it has been seen
    { fx: 'birds', y: [22, 48], every: 19, takes: 12, n: 5, col: [70, 76, 74], on: (v, l) => l > 150, ph: .8 },
    { fx: 'smoke', at: [[107, 94]], wind: 16, h: 34, col: [120, 124, 120], a: .5, r: 5, n: 14, life: 10, on: (v, l) => l > 60 },
    { fx: 'sway', poly: [[78, 192], [98, 190], [123, 208], [122, 218], [80, 212]], amp: 1.3, sp: 1.5, kx: .06, ky: .03, loose: 0, fix: 'top', feather: 1 }, // the awnings
    { fx: 'sway', poly: [[182, 222], [216, 206], [216, 250], [200, 258], [190, 248]], amp: 1.6, sp: 1.3, kx: .05, ky: .03, loose: 0, fix: 'top', feather: 2, ph: 1 },
    { fx: 'sway', poly: [[143, 164], [168, 158], [170, 164], [150, 174], [143, 174]], amp: 1.1, sp: 1.5, kx: .06, ky: .03, loose: 0, fix: 'top', feather: 1, ph: 2 },
    { fx: 'sway', poly: [[68, 185], [97, 185], [97, 200], [68, 200]], amp: 1.1, sp: .9, kx: 0, ky: 0, loose: 0, fix: 'top', feather: 0, steady: true }, // the mercer's sign
    { fx: 'fog', poly: [[66, 66], [216, 62], [216, 90], [66, 92]], col: [150, 164, 154], sp: 2, a: .24, sx: .5, sy: 2.2, on: (v, l) => l < 90 },
    { fx: 'shade', poly: [[84, 200], [190, 200], [190, 384], [20, 384]], a: .26, sp: 5, on: (v, l) => l > 80 }],
  phillips_party: [
    { fx: 'flame', at: [[166, 98, 168, 101], [29, 122, 30, 125], [22, 127, 23, 129], [36, 126, 37, 128], [131, 170, 132, 174], [122, 175, 123, 179], [139, 173, 140, 176]] },
    { fx: 'glow', at: [[167, 100, 30], [30, 127, 32], [131, 176, 40]], a: .26 }, { fx: 'flame', fire: true, at: [[199, 182, 210, 196]] }, { fx: 'glow', at: [[204, 192, 50]], a: .26 }, { fx: 'sparks', box: [200, 209, 184, 22], n: 6 },
    { ...CURTAIN, poly: [[44, 32], [66, 32], [68, 128], [58, 134], [52, 120], [46, 84]] }, { fx: 'sway', poly: [[0, 26], [19, 26], [18, 60], [10, 112], [0, 116]], amp: 1.3, sp: .7, kx: .05, ky: .035, loose: 0, fix: 'ends', feather: 2, ph: 2 },
    HER_EYES, CLOCK, { fx: 'steam', at: [[132, 208, 10], [120, 200, 9, .5]] }, { fx: 'glint', box: [58, 188, 170, 236], n: 3, lum: 185 },
    { fx: 'dust', poly: [[70, 90], [190, 90], [200, 250], [40, 250]], n: 20, col: [255, 214, 150] }],
  nf_ball: [
    { fx: 'glint', box: [134, 46, 192, 120], n: 9, sp: 2 }, { fx: 'glint', box: [82, 84, 124, 132], n: 5 }, { fx: 'glint', box: [30, 104, 80, 146], n: 4, lum: 150 },
    { fx: 'flame', at: [[150, 69, 150, 72], [145, 72, 146, 75], [171, 69, 172, 72], [179, 72, 180, 74], [183, 75, 184, 78], [189, 80, 190, 83], [135, 81, 136, 83], [141, 76, 142, 78]] },
    { fx: 'glow', at: [[163, 86, 60], [103, 112, 36], [66, 124, 28], [42, 134, 22]], a: .15 },
    { fx: 'bob', at: [[100, 243, 119, 330, 0], [120, 236, 138, 326, .5], [155, 260, 176, 350, .5], [178, 248, 199, 340, 0], [55, 213, 72, 270, 0], [74, 222, 88, 296, .5], [89, 230, 101, 294, .5], [112, 203, 126, 248, .25], [139, 210, 150, 278, .75], [151, 218, 166, 274, .25]], sp: 1.17 },
    { fx: 'bob', at: [[36, 170, 50, 194, .1], [52, 172, 66, 194, .6], [72, 170, 86, 194, .3], [88, 170, 102, 194, .8]], sp: 1.17 }, // the same, in the glass (and see after.js)
    { fx: 'bob', at: [[24, 303, 58, 372, .2], [164, 312, 192, 372, .7], [4, 190, 15, 214, .4], [19, 205, 36, 224, .1], [198, 204, 214, 226, .55], [141, 188, 150, 212, .8], [165, 186, 175, 212, .35], [205, 190, 214, 206, .15]], sp: .25, share: .42 },
    { fx: 'dust', poly: [[60, 40], [200, 40], [210, 230], [40, 230]], n: 34, col: [255, 220, 156] }],
  library: [...PANES, CURTAIN, { ...CURTAIN_LOW, poly: [[54, 134], [68, 134], [68, 176], [54, 176]] }, SUN, { fx: 'pendulum', at: [194, 127] }, { fx: 'flame', fire: true, at: [[199, 182, 210, 197]] }, { fx: 'glow', at: [[205, 193, 44]], a: .24 }, { fx: 'sparks', box: [201, 209, 184, 16], n: 4 }],
  char_room: [
    { fx: 'flame', at: [[28, 173, 30, 178]] }, { fx: 'glow', at: [[29, 178, 92]], a: .26 }, { fx: 'moth', at: [29, 170, 12] },
    { fx: 'sway', poly: [[172, 130], [198, 130], [210, 228], [200, 246], [172, 246], [163, 222]], amp: 1.4, sp: .55, kx: .02, ky: .03, loose: 0, fix: 'top', feather: 2 }, // the gown, in the draught from under the door
    { fx: 'dust', poly: [[6, 130], [120, 120], [140, 230], [10, 230]], n: 16, col: [255, 200, 120] }],
  gracechurch: [
    { fx: 'snow', poly: [[4, 38], [42, 38], [44, 146], [0, 146]], n: 60, on: v => (v >> 16 & 255) - (v & 255) > 6 && lumOfPaint(v) < 135 },
    { fx: 'flame', at: [[166, 98, 168, 101], [101, 198, 103, 208]], lum: 135 }, { fx: 'glow', at: [[167, 100, 28], [102, 204, 30]], a: .24 }, { fx: 'flame', fire: true, at: [[197, 178, 214, 196]] }, { fx: 'glow', at: [[205, 190, 66]], a: .28 }, { fx: 'sparks', box: [199, 212, 182, 24], n: 8 },
    HER_EYES, CLOCK, { ...CURTAIN, amp: 1.1 }, { fx: 'dust', poly: [[90, 90], [200, 90], [210, 260], [60, 260]], n: 18, col: [255, 220, 160] }],
  grosvenor: [...PANES, { ...CURTAIN, poly: [[46, 58], [62, 58], [66, 128], [60, 132], [54, 128], [48, 90]] }, SUN, { fx: 'glint', box: [70, 34, 108, 68], n: 2, lum: 130 }, { fx: 'flame', fire: true, at: [[199, 186, 212, 200]] }, { fx: 'glow', at: [[205, 194, 36]], a: .2 }, HER_EYES, { fx: 'pendulum', at: [195, 128] }, { fx: 'steam', at: [[132, 232, 10], [149, 218, 11, .5]] }],
  hunsford: [
    { fx: 'fog', poly: [[0, 38], [26, 42], [14, 96], [0, 100]], col: [206, 216, 208], sp: 2.4, a: .35, sx: .5, sy: 2, even: true, on: paleSky },
    { fx: 'dust', poly: [[10, 60], [66, 50], [170, 270], [180, 384], [40, 384], [8, 200]], n: 42, beam: .1 }, { fx: 'glint', box: [44, 138, 56, 174], n: 2, lum: 150 }],
  phaeton: [
    { fx: 'sway', poly: [[0, 0], [60, 0], [68, 40], [50, 84], [0, 92]], amp: 1.3, sp: .8, up: .4 }, { fx: 'sway', poly: [[60, 0], [132, 0], [130, 60], [110, 90], [62, 90]], amp: 1.4, sp: .95, up: .4, ph: 1 }, { fx: 'sway', poly: [[132, 0], [216, 0], [216, 60], [196, 84], [140, 72]], amp: 1.5, sp: .85, up: .4, ph: 2 },
    { fx: 'birds', y: [24, 56], every: 16, takes: 11, n: 6, col: [80, 86, 82], on: (v, l) => l > 160, ph: .85 }, { fx: 'smoke', at: [[147, 74], [185, 74, .5]], wind: 18, h: 30, col: [130, 134, 130], a: .5, r: 5, n: 14, life: 10, on: (v, l) => l > 120 },
    { fx: 'fog', poly: [[0, 92], [216, 92], [216, 128], [0, 126]], col: [196, 200, 180], sp: 2.4, a: .3, sx: .45, sy: 2.4, on: (v, l) => l > 60 },
    { fx: 'bob', at: [[148, 192, 166, 206, 0], [132, 194, 146, 206, .4], [70, 178, 108, 204, .2]], sp: .5, share: .4 }, // the ponies would like to be going
    { fx: 'steam', at: [[165, 204, 12], [150, 202, 10, .5]], col: [214, 216, 206] },
    { fx: 'sway', poly: [[0, 140], [110, 138], [110, 176], [0, 170]], amp: 1.1, sp: 1.1, ph: 3 }, { fx: 'sway', poly: [[112, 150], [216, 150], [216, 200], [150, 190], [112, 178]], amp: 1.1, sp: 1.15, ph: 1 }, { fx: 'sway', poly: [[188, 260], [216, 256], [216, 384], [188, 372]], amp: 1.2, sp: 1.2, ph: 2 }],
  // the glimpses: they are seen for two seconds, and something in each of them has not finished moving
  g_eye: [{ fx: 'fog', poly: [[0, 0], [216, 0], [216, 60], [190, 60], [130, 46], [40, 60], [20, 110], [0, 120]], col: [150, 150, 136], sp: 9, a: .4, sx: .4, sy: 1.4, on: (v, l) => l > 44 }, { fx: 'fog', poly: [[0, 180], [216, 180], [216, 300], [0, 300]], col: [176, 180, 160], sp: 9, a: .34, sx: .4, sy: 2.2, on: (v, l) => l > 70 },
    { fx: 'bob', at: [[84, 118, 132, 158, 0]], sp: .8, share: .4 }, { fx: 'sway', poly: [[130, 250], [216, 240], [216, 330], [130, 330]], amp: 1.5, sp: 1.3, up: .4 }],
  g_glass: [{ fx: 'flame', at: [[15, 90, 17, 100], [18, 242, 20, 252], [207, 100, 209, 110]] }, { fx: 'glow', at: [[16, 100, 30], [19, 252, 34], [208, 110, 30]], a: .3 }],
  g_sill: [{ fx: 'sway', poly: [[56, 170], [170, 160], [170, 200], [58, 212]], amp: 1.3, sp: 1.1, kx: .1, ky: 0, loose: 0, only: 'y', up: 1, feather: 0 }, { fx: 'glint', box: [50, 256, 180, 282], n: 5, lum: 100 }, { fx: 'glow', at: [[50, 330, 120]], a: .24 }],
  g_aunt: [{ fx: 'drip', at: [[121, 288, 322], [124, 290, 326, .7]], every: 1.6 }, { fx: 'glint', box: [80, 318, 172, 344], n: 5, lum: 100 }, { fx: 'sway', poly: [[186, 60], [204, 60], [206, 236], [190, 230]], amp: 1.2, sp: .8, kx: .05, ky: .03, loose: 0, fix: 'ends' }],
  g_lane: [{ fx: 'glow', at: [[112, 137, 40]], a: .34 }, { fx: 'bob', at: [[34, 226, 54, 276, .1], [66, 224, 100, 290, .5], [116, 232, 150, 290, .3], [160, 226, 184, 276, .7], [54, 220, 72, 240, .9], [96, 220, 112, 236, .2]], sp: .5, share: .4 }],
  // where the games are played
  nd_street: [{ fx: 'shade', poly: [[30, 100], [186, 100], [200, 384], [8, 384]], a: .24, sp: 6, on: (v, l) => l > 70 }, { fx: 'fog', poly: [[90, 0], [130, 0], [150, 90], [70, 90]], col: [190, 196, 180], sp: 2, a: .22, sx: .5, sy: 2.4 }],
  rl_glass: [{ fx: 'flame', at: [[15, 123, 16, 127], [5, 130, 6, 134], [26, 130, 27, 134], [200, 123, 201, 127], [189, 130, 190, 134], [210, 130, 211, 134]] }, { fx: 'glow', at: [[15, 130, 44], [200, 130, 44]], a: .3 }, { fx: 'dust', poly: [[10, 100], [206, 100], [206, 300], [10, 300]], n: 24, col: [255, 214, 150] }],
  st_room: [{ fx: 'flame', at: [[173, 187, 177, 200]] }, { fx: 'glow', at: [[175, 196, 100]], a: .2 }, { fx: 'moth', at: [175, 186, 14] }],
  gr_corner: [...PANES, { ...CURTAIN, poly: [[46, 40], [58, 40], [66, 128], [60, 134], [54, 120], [48, 84]] }, CLOCK, HER_EYES, { fx: 'dust', poly: [[12, 40], [43, 40], [90, 220], [30, 260], [8, 150]], n: 26, beam: .08 },
    { fx: 'sway', poly: [[60, 160], [160, 160], [160, 214], [60, 214]], amp: .9, sp: .5, kx: .01, ky: .02, loose: 0, up: 1, only: 'y', feather: 8, steady: true }, // she breathes; or the shawls do
    { fx: 'drip', at: [[52, 324, 366], [170, 322, 368, 2.4], [116, 350, 374, 4]], every: 5.6 }],
  lm_lane: [{ fx: 'sway', poly: [[126, 176], [190, 168], [196, 280], [130, 272]], amp: 1.4, sp: .8, up: .4 }, { fx: 'sway', poly: [[60, 178], [92, 180], [92, 240], [60, 240]], amp: 1.3, sp: .9, up: .4, ph: 1 }, { fx: 'glow', at: [[113, 82, 40]], a: .26 }, { fx: 'fog', poly: [[24, 250], [196, 250], [196, 340], [24, 330]], col: [120, 138, 170], sp: 3, a: .24, sx: .45, sy: 2.2 }],
  hs_hall: [{ fx: 'flame', at: [[21, 263, 23, 267], [19, 281, 21, 285], [167, 129, 169, 132]] }, { fx: 'glow', at: [[22, 268, 34], [20, 286, 34], [168, 134, 40], [73, 105, 36]], a: .3 }],
  hs_drawing: [{ fx: 'glow', at: [[110, 70, 58]], a: .4 }, { fx: 'sparks', box: [100, 122, 72, 18], n: 7 }, { fx: 'sway', poly: [[186, 40], [200, 20], [212, 20], [204, 104], [186, 100]], amp: 1.2, sp: .8, kx: .05, ky: .03, loose: 0, fix: 'ends' }, { fx: 'sway', poly: [[194, 140], [212, 134], [212, 240], [198, 240]], amp: 1.2, sp: .8, kx: .05, ky: .03, loose: 0, fix: 'ends', ph: 1 }],
  hs_dining: [{ fx: 'shade', poly: [[130, 40], [216, 10], [216, 140], [196, 160], [130, 160]], a: .4, sp: 7, on: (v, l) => l > 70 }, { fx: 'glint', box: [70, 10, 154, 54], n: 2, lum: 110 }],
  hs_library: [{ fx: 'flame', at: [[129, 122, 130, 125], [183, 134, 184, 138]] }, { fx: 'glow', at: [[130, 128, 50], [184, 140, 26]], a: .28 }],
  // the close-ups
  i_letter: [{ fx: 'steam', at: [[184, 108, 20], [190, 106, 14, .5]] }, { fx: 'dust', poly: [[40, 20], [200, 10], [200, 200], [20, 220]], n: 22 }],
  i_book: [{ fx: 'flame', at: [[182, 16, 188, 30]] }, { fx: 'glow', at: [[185, 26, 96]], a: .24 }, { fx: 'moth', at: [185, 14, 14] }],
  i_fire: [{ fx: 'flame', fire: true, at: [[170, 206, 200, 236]] }, { fx: 'glow', at: [[184, 220, 100]], a: .28 }, { fx: 'sparks', box: [168, 200, 208, 60], n: 16 }],
  i_shop: [{ fx: 'dust', poly: [[6, 80], [60, 80], [190, 250], [190, 340], [60, 330]], n: 26, beam: .08 }],
  i_compass: [{ fx: 'glint', box: [58, 92, 142, 186], n: 2, lum: 150 }],
  i_riders: [{ fx: 'bob', cut: [[0, 109, '232b,202c,1y2c,1y2c,1z2c,1z2c,1z2c,1z2d,202d,202d,202d,202d,202d2g2h,1y2i,1x2i,1w2i,1v2h,1u2g,1u2f,1u2g,1u2g,1u2f,1v2e,1w2e,1x2e,1x2e,1x2e,1y2d,1y2e,1y2e,1y2f,1x2f,1x2g,1w2g,1w2h,1u2j,1s2l,1q2n,1p2o,1o2p,1o2p,1o2p,1o2q,1n2q,1n2q,1n2q,1m2r,1b1c1m2r,1b1d1m2r,1b1d1l2r,1b1e1l2r,1c1e1l2r,1c1f1l2s,1c1g1k2s,1c1g1i2s,1c2s,1d2s,1e2s,1d2s,1d2t,1d2t,1c2t,1c2t,1c2t,1b2t,1b2t,1b2t,1b2s,1b2r,1a2q,192p,192o,192n,192m,1a2m,1b2n,1b2n,1b2o,1b2o,1b2p,1b2p,1b2q,1b2q,1b2r,1b2s,1c2s,1c2t,1c2t,1c2u,1c2v,1c2w,1c2x,1c2x,1c2y,1b2y,1b2z,1c2z,1b2z,1a2z,1a30,1a30,1830,1830,1830,1830,1730,1730,1730,1730,1730,1730,1730,1730,1730,1730,1730,1830,1830,1830,1830,1830,182z,182z,182z,182z,182z,182y,182y,162y,152y,142x,132y,122z,1230,0z30,0z30,0z30,0z31,1031,1131,111e1g31,121e1g31,151e1i30,191d1j30,1l2t'], [.5, 105, '3z48,3x4b,3w4c,3w4c,3w4c,3w4c,3x4c,3x4c,3x4b,3x4b,3x4b,3x4b,3x4b,3x4b,3s3u3x4b4d4e,3s3v3x4f,3s4g,3s4g,3t4g,3u4g,3v4f,3v4e,3w4d,3x4c,3x4c,3x4c,3x4b,3y4a,3y4b,3x4b,3w4c,3w4c,3v4d,3v4d,3v4d,3u4e,3s4g,3q4i,3o4k,3m4m,3l4n,3k4n,3k4n,3k4o,3j4o,3j4o,3j4o,3j4o,3i4p,3i4p,3i4p,3i4q,3i4q,3h4q,3h4q,3h4q,3h4q,3h4r,3g4r,3g4r,3g4s,3g4s,3g4s,3f4t,3f4t,3f4t,3f4t,3f4t,3g4t,3g4t,3g4s,3h4r,3i4r,3j4q,3k4r,3m4r,3n4r,3n4q,3n4q,3m4p,3m4p,3l4p,3l4p,3k4p,3j4q,3j4q,3i4r,3i4s,3h4s,3h4t,3g4u,3g4q4s4u,3g4r,3f4r,3f4s,3e4s,3e4t,3e4u,3e4u,3d4v,3d4v,3c4w,3c4x,3c4x,3b4y,3b4y,3b4z,3b4z,3b51,3a52,3a52,3a52,3a52,3a52,3a52,3a52,3a52,3a52,3a52,3a52,3a52,3b51,3b51,3b51,3b51,3b51,3b51,3b51,3b51,3b51,3c51,3c51,3c51,3c51,3c52,3c53,3b54,3a4s4u54,394s4u55,384s4u55,374s4u57,374s4u58,374r4u58,374r4u58,374r4u57,374r4u56,3a4r4u56,3f4q4v54,3f4q']], sp: 1.5 }, { fx: 'steam', at: [[60, 226, 14], [150, 226, 14, .5]], col: [214, 214, 206] }, { fx: 'fog', poly: [[32, 0], [180, 0], [170, 70], [81, 72], [73, 15], [36, 14]], col: [236, 232, 220], sp: 3, a: .34, sx: .5, sy: 2, even: true, hard: true, on: paleSky }],
  i_watch: [{ fx: 'flame', at: [[199, 114, 208, 140]] }, { fx: 'glow', at: [[204, 132, 70]], a: .24 }, { fx: 'glint', box: [72, 100, 160, 236], n: 3, lum: 150 }],
  i_mary: [{ fx: 'flame', at: [[39, 169, 42, 178], [85, 143, 88, 152]] }, { fx: 'glow', at: [[40, 176, 34], [86, 150, 34], [150, 40, 44]], a: .26 }, { fx: 'glint', box: [126, 12, 176, 60], n: 5 }, { fx: 'bob', at: [[12, 100, 30, 170, 0], [32, 100, 50, 170, .5], [78, 100, 98, 150, .25]], sp: 1.17 }],
  i_jane: [{ fx: 'glint', box: [134, 40, 176, 92], n: 5 }, { fx: 'glow', at: [[153, 70, 44], [28, 100, 26], [110, 98, 22]], a: .22 }, { fx: 'bob', at: [[122, 106, 134, 156, 0], [136, 106, 150, 156, .5]], sp: 1.17 }, { fx: 'bob', at: [[50, 116, 76, 160, .2], [156, 110, 190, 160, .7]], sp: .4, share: .4 }],
  i_jletter: [{ fx: 'snow', poly: [[0, 0], [110, 0], [110, 220], [0, 240]], n: 44, on: (v, l) => l > 150 && l < 226 }],
  i_lamp: [{ fx: 'glint', box: [54, 106, 104, 300], n: 3, lum: 170 }, { fx: 'dust', poly: [[60, 20], [200, 20], [160, 330], [10, 330]], n: 24 }],
  i_anne: [{ fx: 'snow', poly: [[0, 0], [216, 0], [216, 384], [0, 384]], n: 60, wind: 3 }, { fx: 'steam', at: [[20, 292, 16], [54, 300, 16, .5]], col: [210, 214, 212] }, { fx: 'sway', poly: [[0, 0], [100, 0], [90, 120], [0, 170]], amp: 1.3, sp: .8, up: .4 }, { fx: 'sway', poly: [[110, 0], [216, 0], [216, 170], [130, 110]], amp: 1.4, sp: .9, up: .4, ph: 1 }],
};

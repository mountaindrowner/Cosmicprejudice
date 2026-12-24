// titlepic.js: the picture behind the title. It is spring there until something has happened;
// for every chapter that has been read, one small thing in it is no longer as it was, and at the end it is the picture we began with.
'use strict';
DATA.scenes.push(...['sky', 'tree', 'house', 'win', 'lawn', 'bloom1', 'bloom2', 'flow1', 'flow2', 'flow3', 'pair', 'lady', 'flash', 'fig'].map(n => 'tt_' + n));
const TitlePic = (() => {
  const WINS = [[97, 149, 104, 167], [111, 149, 117, 167], [127, 149, 136, 167], [146, 149, 155, 167], [166, 149, 175, 167], [192, 149, 199, 167], [97, 182, 105, 200], [111, 182, 117, 200], [127, 182, 136, 200], [166, 182, 175, 200], [192, 182, 199, 200]];
  const SHUT = [11, 17, 21, 21, 21, 17, 4, 17, 21, 11, 21]; // the chapter after which the daylight is gone from each window
  const from = (s, v, ...l) => { for (let i = 0; i < l.length; i += 2) if (s >= l[i]) v = l[i + 1]; return v; };
  // how things stand when s chapters have been read: how much daylight is left in each part, and what is still there
  const state = s => ({ s,
    sky: from(s, 1, 5, .85, 9, .68, 14, .5, 18, .3, 21, .12, 23, 0), tree: from(s, 1, 10, .75, 16, .5, 19, .25, 22, 0),
    house: from(s, 1, 15, .7, 19, .4, 22, .12, 23, 0), lawn: from(s, 1, 12, .8, 17, .55, 20, .3, 22, .12, 23, 0),
    flies: s < 1, bloom2: s < 2, flow2: s < 3, bloom1: s < 6, petals: s < 6, pair: s < 7, lady: s >= 7 && s < 12, flow3: s < 8, sun: s < 9 ? 1 : 0, flow1: s < 13,
    mist: from(s, 0, 13, .3, 17, .5, 20, .75, 22, .9, 23, 1), lit: s >= 21,
    // and what is not quite there, once it is dark enough not to be sure of it: lightning a long way behind the house, somebody at a window, somebody under the great tree
    flash: from(s, 0, 14, .3, 17, .5, 20, .7, 22, .85), figure: s >= 10, second: s >= 18, under: s >= 16, every: s >= 20 });
  const h = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, rgb = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  // petals coming down from the great tree, and three butterflies over the grass: a pixel or two each
  Live.MAKE.petal = (P, o) => (out, t) => { for (let i = 0; i < o.n; i++) {
    const x = Math.floor(((h(i) * 170 + t * (3 + 3 * h(i + 9)) + Math.sin(t * .7 + i) * 7) % 170 + 170) % 170), y = Math.floor(40 + (h(i + 30) * 330 + t * (6 + 5 * h(i + 5))) % 330);
    out[y * P.w + x] = h(i + 2) > .4 ? rgb(250, 196, 214) : rgb(255, 240, 245); } };
  Live.MAKE.flutter = (P, o) => (out, t) => o.at.forEach(([bx, by], i) => {
    const x = Math.round(bx + Math.sin(t * .45 + i * 2) * 24 + Math.sin(t * 1.3 + i) * 6), y = Math.round(by + Math.cos(t * .38 + i) * 12 + Math.sin(t * 2.3 + i * 3) * 3), k = y * P.w + x, c = [rgb(255, 255, 255), rgb(255, 226, 90), rgb(150, 170, 250)][i % 3];
    if (x < 1 || x > P.w - 2 || y < 1 || y > P.h - 1) return;
    if (Math.floor(t * 7 + i) & 1) { out[k - 1] = out[k + 1] = c; out[k] = rgb(60, 50, 50); } else { out[k - P.w] = c; out[k] = rgb(60, 50, 50); } });
  // another picture's pixels, read once (a frame that will not let them be read has none of this)
  const pix = name => { const im = IMG[name]; if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    try { return { w: im.width, h: im.height, d: new Uint32Array(g.getImageData(0, 0, im.width, im.height).data.buffer) }; } catch (e) { return null; } };
  // the lightning: the first comes soon, the rest when they like. Twice over, quickly, and then it is dark again
  const SLOT = 7, struck = k => k === 1 || k > 2 && h(k * 3.1 + 8) < .45 ? k * SLOT + 1 + h(k + .5) * 4 : -1;
  const shape = t => { const u = t - struck(Math.floor(t / SLOT)); return u < 0 || u > 1.1 || struck(Math.floor(t / SLOT)) < 0 ? 0 : u < .12 ? u / .12 : u < .3 ? 1 - (u - .12) / .18 * .65 : u < .42 ? .35 + (u - .3) / .12 * .65 : Math.max(0, 1 - (u - .42) / .68); };
  // it lights only the sky (tt_flash says how much of it reaches each place): so that what hangs out of the cloud is seen as the part that did not light up
  Live.MAKE.skyflash = (P, o) => { const F = pix('tt_flash'), S = pix('tt_sky'), px = [];
    if (F && S) for (let y = 0; y < Math.min(P.h, F.h); y++) for (let x = 0; x < Math.min(P.w, F.w); x++) { const l = F.d[y * F.w + x] & 255; if (l > 6 && S.d[y * S.w + x] >>> 24 > 128) px.push(y * P.w + x, l / 255); }
    return (out, t) => { const a = shape(t) * o.a; if (a < .02) return;
      for (let i = 0; i < px.length; i += 2) { const v = out[px[i]], k = px[i + 1] * a, r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; out[px[i]] = (255 << 24 | b + (255 - b) * k << 16 | g + (234 - g) * k << 8 | r + (226 - r) * k) >>> 0; } }; };
  // somebody pale, who comes slowly and goes slowly and is never more than half there; and who is there for as long as the lightning, if o.lit
  Live.MAKE.ghost = (P, o) => { const S = pix(o.img); return (out, t) => { if (!S) return; const c = (t + (o.ph || 0)) % (o.every || 1), a = Math.min(.6, o.a * Math.max(o.stay ? clamp(Math.min(c / 3, (o.stay - c) / 3), 0, 1) : 0, o.lit ? shape(t) * 1.5 : 0)); if (a < .02) return;
      for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) { const q = S.d[y * S.w + x]; if (q >>> 24 < 128) continue; const k = (o.at[1] + y) * P.w + o.at[0] + x, v = out[k], r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255, R = 126 + (q & 255) * .42, G = 138 + (q >> 8 & 255) * .42, B = 134 + (q >> 16 & 255) * .42;
        out[k] = (255 << 24 | b + (B - b) * a << 16 | g + (G - g) * a << 8 | r + (R - r) * a) >>> 0; } }; };
  let cv = null, now = null;
  function moving(q) {
    const day = q.sky > .5, was = LIVE.title, L = [
      { fx: 'smoke', at: [[129, 104], [180, 100, .4]], wind: 20, h: 40, col: day ? [232, 234, 238] : [70, 72, 78], a: day ? .4 : .5, r: 6, n: 18, life: 11, on: (v, l) => l > 76 },
      { fx: 'birds', y: [58, 84], every: day ? 13 : 21, takes: day ? 9 : 13, n: day ? 4 : 5, col: day ? [74, 64, 60] : [24, 28, 34], on: (v, l) => l > 78 },
      ...was.filter(o => o.fx === 'sway')];
    if (q.mist > 0) L.push(...was.filter(o => o.fx === 'fog').map(o => ({ ...o, a: o.a * q.mist })));
    if (q.lit) L.push(...was.filter(o => o.fx === 'glow' || o.fx === 'passer'));
    if (q.petals) L.push({ fx: 'petal', n: 14 });
    if (q.flies) L.push({ fx: 'flutter', at: [[58, 300], [150, 276], [112, 332]] });
    if (q.lawn > .7) L.push({ fx: 'glint', box: [8, 209, 76, 215], lum: 150, n: 2, sp: 1.1 });
    if (q.flash) L.push({ fx: 'skyflash', a: q.flash });
    const win = (i, o) => ({ fx: 'ghost', img: 'tt_fig', at: [WINS[i][0] + Math.max(0, (WINS[i][2] - WINS[i][0] - 5) >> 1), WINS[i][1] + 3], a: .42, ...o });
    if (q.figure) L.push(win(9, { every: 43, stay: 11, ph: 37, lit: q.every }));
    if (q.second) L.push(win(1, { every: 61, stay: 9, ph: 35, lit: q.every }));
    if (q.every) L.push(...[0, 2, 4, 5, 6, 7, 8, 10].map(i => win(i, { lit: true })));
    if (q.under) L.push({ fx: 'ghost', img: 'tt_lady', at: [7, 214], a: .34, every: 53, stay: 13, ph: 39 });
    return L;
  }
  // how far the story has got, and how the picture stands for it (known before any picture has come)
  function look(s) {
    if (s === undefined) { const u = new URLSearchParams(location.search); s = u.has('stage') ? clamp(+u.get('stage') || 0, 0, 23) : window.TITLE_STAGE !== undefined ? window.TITLE_STAGE : STORE.getItem('tnso_done') ? 23 : SAVE.max; }
    const q = state(clamp(s, 0, 23)); q.b = (q.sky + q.lawn) / 2; q.day = q.b > .5; return q; // (nothing read at all is kept as -1)
  }
  function set(n) {
    const q = now = look(n), s = q.s;
    if (!IMG.title || !IMG.tt_sky || !IMG.tt_lawn) { IMG.title_now = IMG.title; LIVE.title_now = LIVE.title; SCN.title_now = SCN.title; q.b = 0; q.day = false; q.sun = 0; return q; }
    const c = cv || (cv = document.createElement('canvas')); c.width = IMG.title.width; c.height = IMG.title.height;
    const g = c.getContext('2d'), put = (n, a, x = 0, y = 0) => { if (a > 0 && IMG['tt_' + n]) { g.globalAlpha = a; g.drawImage(IMG['tt_' + n], x, y); } };
    g.globalAlpha = 1; g.drawImage(IMG.title, 0, 0);
    put('sky', q.sky); put('lawn', q.lawn); put('tree', q.tree); put('house', q.house);
    WINS.forEach(([x0, y0, x1, y1], i) => { if (s < SHUT[i] && q.house > 0) { g.globalAlpha = q.house; g.drawImage(IMG.tt_win, x0, y0, x1 - x0 + 1, y1 - y0 + 1, x0, y0, x1 - x0 + 1, y1 - y0 + 1); } });
    put('bloom1', q.bloom1 && q.tree); put('bloom2', q.bloom2 && q.tree); put('flow3', q.flow3 && q.lawn); put('flow1', q.flow1 && q.lawn); put('flow2', q.flow2 && q.lawn);
    if (q.pair) put('pair', 1, 7, 214); else if (q.lady) put('lady', 1, 7, 214); // under the great tree, where no button comes
    g.globalAlpha = 1;
    IMG.title_now = c; LIVE.title_now = moving(q); delete Live.made.title_now; SCN.title_now = { mist: q.mist > .5 };
    return q;
  }
  return { set, look, state, flash: t => now && now.flash && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) && !Live.off ? shape(t) * now.flash : 0, get now() { return now; } };
})();

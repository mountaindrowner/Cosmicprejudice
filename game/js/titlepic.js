// titlepic.js: the picture behind the title. It is spring there until something has happened;
// for every chapter that has been read, one small thing in it is no longer as it was, and at the end it is the picture we began with.
'use strict';
DATA.scenes.push(...['sky', 'tree', 'house', 'win', 'lawn', 'bloom1', 'bloom2', 'flow1', 'flow2', 'flow3', 'pair', 'lady'].map(n => 'tt_' + n));
const TitlePic = (() => {
  const WINS = [[97, 149, 104, 167], [111, 149, 117, 167], [127, 149, 136, 167], [146, 149, 155, 167], [166, 149, 175, 167], [192, 149, 199, 167], [97, 182, 105, 200], [111, 182, 117, 200], [127, 182, 136, 200], [166, 182, 175, 200], [192, 182, 199, 200]];
  const SHUT = [11, 17, 21, 21, 21, 17, 4, 17, 21, 11, 21]; // the chapter after which the daylight is gone from each window
  const from = (s, v, ...l) => { for (let i = 0; i < l.length; i += 2) if (s >= l[i]) v = l[i + 1]; return v; };
  // how things stand when s chapters have been read: how much daylight is left in each part, and what is still there
  const state = s => ({ s,
    sky: from(s, 1, 5, .85, 9, .68, 14, .5, 18, .3, 21, .12, 23, 0), tree: from(s, 1, 10, .75, 16, .5, 19, .25, 22, 0),
    house: from(s, 1, 15, .7, 19, .4, 22, .12, 23, 0), lawn: from(s, 1, 12, .8, 17, .55, 20, .3, 22, .12, 23, 0),
    flies: s < 1, bloom2: s < 2, flow2: s < 3, bloom1: s < 6, petals: s < 6, pair: s < 7, lady: s >= 7 && s < 12, flow3: s < 8, sun: s < 9 ? 1 : 0, flow1: s < 13,
    mist: from(s, 0, 13, .3, 17, .5, 20, .75, 22, .9, 23, 1), lit: s >= 21 });
  const h = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, rgb = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
  // petals coming down from the great tree, and three butterflies over the grass: a pixel or two each
  Live.MAKE.petal = (P, o) => (out, t) => { for (let i = 0; i < o.n; i++) {
    const x = Math.floor(((h(i) * 170 + t * (3 + 3 * h(i + 9)) + Math.sin(t * .7 + i) * 7) % 170 + 170) % 170), y = Math.floor(40 + (h(i + 30) * 330 + t * (6 + 5 * h(i + 5))) % 330);
    out[y * P.w + x] = h(i + 2) > .4 ? rgb(250, 196, 214) : rgb(255, 240, 245); } };
  Live.MAKE.flutter = (P, o) => (out, t) => o.at.forEach(([bx, by], i) => {
    const x = Math.round(bx + Math.sin(t * .45 + i * 2) * 24 + Math.sin(t * 1.3 + i) * 6), y = Math.round(by + Math.cos(t * .38 + i) * 12 + Math.sin(t * 2.3 + i * 3) * 3), k = y * P.w + x, c = [rgb(255, 255, 255), rgb(255, 226, 90), rgb(150, 170, 250)][i % 3];
    if (x < 1 || x > P.w - 2 || y < 1 || y > P.h - 1) return;
    if (Math.floor(t * 7 + i) & 1) { out[k - 1] = out[k + 1] = c; out[k] = rgb(60, 50, 50); } else { out[k - P.w] = c; out[k] = rgb(60, 50, 50); } });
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
  return { set, look, state, get now() { return now; } };
})();

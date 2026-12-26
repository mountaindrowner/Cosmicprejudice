// guests.js: the company. Everybody in every room comes out of one set of drawings (tools/make_cast.py), so they are all of a size,
// the gentlemen a little taller than the ladies, and all of them can turn round and walk.
'use strict';
const Guests = (() => {
  const D = CAST_DATA, DIRS = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'], ROW = {}; D.ids.forEach((id, i) => ROW[id] = i);
  // which way is that, in eighths of a turn; and in quarters, for walking
  const eighth = (dx, dy) => DIRS[(Math.round(Math.atan2(dx, dy) / (Math.PI / 4)) + 8) % 8];
  const quarter = (dx, dy) => Math.abs(dx) > Math.abs(dy) * .8 ? (dx < 0 ? 'W' : 'E') : (dy < 0 ? 'N' : 'S');
  // Somebody in another light is painted once and kept: to do it afresh in every picture is slow on a telephone. halo: a colour, for a light behind them
  const KEPT = new Map(), PAD = 6;
  function tinted(im, k, f, r, cw, ch, o) {
    const filter = (o.filter || 'none').replace(/\d*\.\d+/g, n => (Math.round(n * 20) / 20).toFixed(2)), key = (o.sheet || '') + k + '|' + f + '|' + r + '|' + filter + '|' + (o.halo || ''); let c = KEPT.get(key); if (c) return c;
    if (KEPT.size > 500) KEPT.clear(); c = document.createElement('canvas'); c.width = cw + PAD * 2; c.height = ch + PAD * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.filter = filter;
    if (o.halo) { g.shadowColor = o.halo; g.shadowBlur = 5; } g.drawImage(im, f * cw, r * ch, cw, ch, PAD, PAD, cw, ch); KEPT.set(key, c); return c;
  }
  // feet at x, y. tall: how tall a gentleman would be there. walk: how far along in the step (0-1, over and over), or nothing to stand still
  function draw(id, x, y, o = {}) {
    const r = o.row === undefined ? ROW[id] : o.row; if (r === undefined) return; const tall = o.tall || 60;
    let k = D.sizes.findIndex(s => s >= tall - .5); if (k < 0) k = D.sizes.length - 1;
    if (o.sheet && !k) k = 1; const im = IMG[(o.sheet || 'cast_') + D.sizes[k]]; if (!im) return; // another sheet, cut the same way, with rows of its own
    const [cw, ch] = D.cells[k], s = tall / D.sizes[k], d = o.dir || 'S';
    let f = DIRS.indexOf(d), flip = false;
    if (o.walk !== undefined) { const w = d[0] === 'S' ? 8 : d[0] === 'N' ? 20 : 14; flip = d === 'W'; f = w + (Math.floor((((o.walk % 1) + 1) % 1) * 6)) % 6; }
    if (o.shadow !== false) { ctx.save(); ctx.globalAlpha *= .34 * (o.a === undefined ? 1 : o.a); ctx.fillStyle = '#0a0503'; ctx.beginPath(); ctx.ellipse(x, y - tall * .012, tall * .2, tall * .062, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    if (o.filter || o.halo) { const c = tinted(im, k, f, r, cw, ch, o), P = PAD; img(c, x - (cw / 2 + P) * s, y - (ch - 2 + P) * s, { w: (cw + P * 2) * s, h: (ch + P * 2) * s, flip, a: o.a }); return; }
    img(im, x - cw * s / 2, y - (ch - 2) * s, { s, w: cw, h: ch, sx: f * cw, sy: r * ch, sw: cw, sh: ch, flip, a: o.a });
  }
  const height = (id, tall) => tall * (D.tall[id] || 1);
  return { draw, eighth, quarter, height, ids: D.ids, DIRS };
})();

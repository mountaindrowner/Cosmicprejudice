// touches.js: the small things to be touched inside the scenes. One touch each: nothing to win, nothing to get wrong.
// Each belongs to a line, by its id: when that line has been said, the scene waits for the touch, does the thing, and goes on.
//   say: what to do, in plain words      at: where, in the picture's own coordinates (or face: whose portrait)     r: how near is near enough
//   dur: how long it takes               fx: sounds, [name, when, volume, rate]                                      push: how far the camera goes in
//   tip: where the glove points, if not at the middle of the thing, so as not to hide it
//   hold: lines after it for which the camera stays in      draw(t): what is seen, in the picture's coordinates; t < 0 before the touch
//   stays: it goes on being drawn until the people move to another room
'use strict';
const CUTOUT = {}; // pieces of the paintings, cut out once: only the pixels that pass the test, and changed by it if it likes
function cutout(key, name, [x, y, w, h], test) {
  if (CUTOUT[key]) return CUTOUT[key]; const im = IMG[name]; if (!im) return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, -x, -y); const d = g.getImageData(0, 0, w, h), p = d.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 4, q = test(p[k], p[k + 1], p[k + 2], i + x, j + y); if (!q) p[k + 3] = 0; else if (q !== true) [p[k], p[k + 1], p[k + 2]] = q; }
  g.putImageData(d, 0, 0); return CUTOUT[key] = c;
}
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const glowAt = (x, y, r, a, c = '255,170,80') => { const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };

const TOUCH = {
  c1a_02: { // five windows up stairs, and five daughters
    say: 'Knock at the door', at: [105, 224], r: 34, dur: 2.7, fx: [['knock1', 0, 1], ['knock1', .32, .9], ['candle', .95, .5], ['candle', 1.15, .5, 1.1], ['candle', 1.35, .5, .95], ['candle', 1.5, .5, 1.15], ['candle', 1.65, .5, 1.05]],
    draw(t) { [[68, 9], [83, 9], [101, 10], [120, 10], [138, 10]].forEach(([x, w], i) => {
      const a = clamp((t - [1.35, .95, 1.5, 1.15, 1.65][i]) * 6, 0, 1); if (!a) return;
      const c = cutout('win' + i, 'longbourn_ext', [x, 181, w, 18], (r, g, b) => { const l = r * .3 + g * .59 + b * .11; return l < 150 ? [Math.min(255, 150 + l), Math.min(225, 95 + l * .85), 40 + l * .4] : null; });
      if (c) img(c, x, 181, { a: a * .9 }); glowAt(x + w / 2, 190, 13, .22 * a); }); },
  },
  c1a_09: { say: 'Put a log on the fire', at: [197, 192], tip: [-1, 3], r: 40, dur: 1.8, fx: [['fire', 0, 1], ['fire', .1, .8, .7]], draw(t) { flare('longbourn_drawing', [196, 176, 18, 24], t); } },
  c2a_07: { say: 'Look under the carpet', at: [128, 266], r: 46, dur: 1.5, push: 1.9, hold: ['c2a_08'], fx: [['rustle', 0, .9, .8]] },
  c3a_05r: { // the silk spots with the least drop of water
    say: 'Let fall one drop of water', pic: 'i_silk', at: [126, 152], r: 46, dur: 2, fx: [['plop', 0, .9, 1.3]],
    draw(t) { if (t < 0) return; const c = SPOT(); if (!c) return; const R = 3 + 10 * easeOut(clamp(t / 1.3, 0, 1)), [cx, cy] = TOUCH.c3a_05r.at;
      for (const [x, y, col] of c) { const d = Math.hypot(x - cx, (y - cy) * 1.25) + BAYER4[(y & 3) << 2 | x & 3] / 5; if (d < R) rect(x, y, 1.08, 1.08, col); } },
  },
  c3a_16: { say: 'Look into the room', at: [126, 104], r: 40, dur: 1.5, push: 3, fx: [['creakstep', 0, .8], ['sash', .15, .35, .6]] },
  c4b_08r: { // the bell on the tea-table
    say: 'Ring for tea', at: [126, 233], tip: [8, 9], r: 34, dur: 2.2, stays: true, fx: [['teabell', 0, .8]],
    draw(t) { const s = IMG.s_teabell; if (!s) return; const a = t < 0 || t > .9 ? 0 : Math.sin(t * 38) * .3, up = t < 0 || t > 1.05 ? 0 : 6 * Math.sin(Math.PI * clamp(t / 1.05, 0, 1)); // taken up by the handle, shaken, and put back
      ctx.save(); ctx.translate(126, 241); if (up < 1) rect(-4, -1, 8, 1.5, '#3a2a22', .35); ctx.translate(0, -up); ctx.rotate(a); img(s, -s.width / 2, -s.height); ctx.restore(); },
  },
  c3b_06: { say: 'See who is looking at you', face: 'DARCY', vis: 'rest', dur: 1.6, fx: [['rustle', .2, .3]] },
  c4b_16: { say: 'Go to the window', at: [110, 120], r: 54, dur: 1.6, push: 2.1, fx: [['creakstep', 0, .6], ['creakstep', .6, .5, 1.1]] },
  c5a_06: { // where there is no chair, and nobody
    say: 'Lay one more place', at: [113, 257], r: 40, dur: 1.4, stays: true, fx: [['clink', .1, .7, .8], ['clink', .32, .4, 1.4]],
    draw(t) { if (t < 0) return; const c = cutout('plate', 'longbourn_dining', [95, 235, 20, 12], (r, g, b, x, y) => ((x - 104.5) / 9.6) ** 2 + ((y - 240.6) / 5.7) ** 2 <= 1); if (!c) return; const y = 252 - 5 * (1 - clamp(t / .1, 0, 1)); rect(105, 262, 17, 1, '#000', .35); img(c, 103, y); },
  },
  c6a_05: { say: 'Look up', at: [138, 62], r: 60, dur: 1.5, push: 1.7, dark: .45, hold: ['c6a_06'], fx: [['rumble', 0, .6]] },
  c6b_09: { say: 'Ask Mr. Wickham about Mr. Darcy', face: 'WICK', vis: 'smile', dur: 1.4, fx: [['clink', 0, .5, 1.2]] },
  c6b_23: { // it is wound, and it goes, and it stops
    say: 'Wind the watch', at: [111, 128], r: 60, dur: 2.7, hush: 1.45, fx: [0, .13, .26, .39, .6, .73, .86].map(t => ['cardturn', t, .5, 2.2]).concat([['clink', 1.4, .5, .6]]),
    draw(t) { if (t < 0 || t > 1.05) return; const c = cutout('crown', 'i_watch', [102, 114, 18, 11], () => true); if (c) img(c, 102 + (Math.floor(t * 15) % 2 ? 1 : 0), 114); },
  },
  c7a_06: { say: 'Say something about the dance', face: 'DARCY', vis: 'smile', dur: 1.5, fx: [['curtsey', 0, .6]] },
  c7a_12: { say: 'Look in the great glass', at: [84, 120], r: 56, dur: 1.6, push: 2, dark: .25, hold: ['c7a_13', 'c7a_14'], fx: [['hush', .2, .6]] },
  c7b_05: { say: 'Look at him', face: 'DARCY', vis: 'rest', dur: 1.7, fx: [['rustle', 0, .3]] },
  c7b_09: { // Mary's music: the right-hand leaf goes over
    say: 'Turn the page for Mary', at: [66, 166], r: 44, dur: 1.3, fx: [['page', 0, .9]],
    draw(t) { if (t < 0 || t > .62) return; const im = cutout('leaf', 'i_mary', [58, 144, 30, 44], () => true); if (!im) return; const th = ease(clamp(t / .55, 0, 1)) * Math.PI, c = Math.cos(th), s = Math.sin(th);
      if (!TOUCH.leaf) { const d = im.getContext('2d').getImageData(0, 0, 30, 44).data; TOUCH.leaf = (x, y) => { const k = (clamp(Math.round(y) - 144, 0, 43) * 30 + clamp(Math.round(x) - 58, 0, 29)) * 4; return `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`; }; }
      for (let u = 0; u <= 12; u += .8) for (let v = 1; v <= 28; v++) { const f = v / 29, sx = 60.5 + 12.5 * f, sy = 155.5 + 27.5 * f, k = u / 12; // along the spine; then out along the leaf
        rect(Math.round(sx + (c > 0 ? 11 : 15.5) * c * k), Math.round(sy + (c > 0 ? -6.5 : -3.5) * c * k - 8 * s * k), 1.3, 1.3, TOUCH.leaf(sx + 9.4 * k, sy - 5.5 * k)); } },
  },
  c8a_03: { say: 'Decline Mr. Collins once more', face: 'COLLINS', vis: 'smile', dur: 1.6, fx: [['ui_bad', 0, .5]] },
  c8a_18: { // it is not to come off till she is married
    say: 'Untie the ribbon', at: [112, 86], r: 60, dur: 1.5, fx: [['rustle', 0, 1], ['rustle', .5, .6, 1.3]],
    draw(t) { if (t < 0) return; const e = Math.sin(clamp(t / .5, 0, 1) * Math.PI) - .35 * Math.sin(clamp((t - .5) / .35, 0, 1) * Math.PI); const c = cutout('bow', 'i_ribbon', [78, 58, 68, 92], (r, g, b, x, y) => y < 132 && r < 200 && r - b < 46 && (y < 84 || x > 84 && x < 128)); if (c && e) ctx.drawImage(c, 78 - e * 3, 58 - e * 2, 68 + e * 6, 92 + e * 5); },
  },
  c9a_05: { say: 'Look at the clock', at: [195, 118], r: 40, dur: 2, push: 2.6, fx: [['clock', 0, 1]] },
  c9b_03: { say: 'Lay down the letter', at: [112, 150], tip: [8, 14], r: 70, dur: .35, fx: [['page', 0, .9]] },
  c10a_07: { say: 'Look across the lane', at: [34, 118], r: 50, dur: 1.7, push: 2.4, fx: [['creakstep', 0, .5]] },
  c10a_15: { say: 'Open the parcel', at: [108, 120], r: 60, dur: .35, fx: [['rustle', 0, 1]] },
};
// a picture held after the last word, with nothing said about it
const STILL = { c10b_02: { pic: 'x_hens', then: 'x_hens_b', turn: 4.2, dur: 7 } };

function flare(name, [x, y, w, h], t) { // the painted flames, drawn up; and sparks
  if (t < 0) return; const e = t < .25 ? t / .25 : Math.exp(-(t - .25) * 1.7), c = cutout('fire' + name, name, [x, y, w, h], (r, g, b) => r > 165 && r - b > 45 || r > 190 && g > 160);
  if (c) { const k = 1 + e * (.75 + .2 * Math.sin(TIME * 23)); ctx.save(); ctx.globalAlpha *= clamp(e * 2, 0, 1); ctx.drawImage(c, x, y + h - h * k, w, h * k); ctx.restore(); } glowAt(x + w / 2, y + h * .7, 90, .5 * e);
  for (let i = 0; i < 16; i++) { const a = t * (.7 + (i * 37 % 10) / 14) - (i % 5) * .05; if (a < 0 || a > 1) continue; rect(Math.round(x + w / 2 + Math.sin(i * 2.4 + a * 5) * (3 + a * 12)), Math.round(y + h - 8 - a * (34 + i * 23 % 30)), 1, 1, a < .5 ? '#ffe2a0' : '#ff9a40', 1 - a); }
}
let SPOTS = null; // the pixels of the grey silk near the drop, each with the colour it has when it is wet
function SPOT() {
  if (SPOTS || !IMG.i_silk) return SPOTS; const [cx, cy] = TOUCH.c3a_05r.at, c = document.createElement('canvas'); c.width = 40; c.height = 40; const g = c.getContext('2d'); g.drawImage(IMG.i_silk, -(cx - 20), -(cy - 20)); const d = g.getImageData(0, 0, 40, 40).data; SPOTS = [];
  for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { const k = (j * 40 + i) * 4, [r, q, b] = [d[k], d[k + 1], d[k + 2]]; if (Math.max(r, q, b) - Math.min(r, q, b) < 34 && r < 190 && r > 40) SPOTS.push([cx - 20 + i, cy - 20 + j, `rgb(${r * .56 | 0},${q * .57 | 0},${b * .64 | 0})`]); }
  return SPOTS;
}

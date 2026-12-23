// scenes.js: background presentation (camera drift, light, dust, mist) and special scenes
'use strict';
const SCN = {
  title: { mist: true }, longbourn_ext: { motes: true, mist: true }, longbourn_drawing: { motes: true },
  longbourn_breakfast: { motes: true }, assembly: { candle: true }, assembly_carpet: { candle: true },
  lucas_room: { motes: true }, lucas_party: { candle: true },
  north_parlour: { img: 'north_parlour2', candle: true, push: true },
  netherfield_drawing: { candle: true }, netherfield_window: { moonlight: true },
  longbourn_dining: { candle: true }, mary_desk: { candle: true },
  meryton: { mist: true }, phillips_party: { candle: true }, nf_ball: { candle: true }, library: { motes: true }, char_room: { candle: true },
  gracechurch: { motes: true }, grosvenor: { motes: true, push: true }, hunsford: { motes: true }, phaeton: { mist: true },
  moon_window: { special: 'moon' }, moon_window_low: { special: 'moon', low: true },
  // close-ups whose people would sit behind the words: up they go
  i_anne: { up: 84 }, i_shop: { up: 62 }, i_riders: { up: 44 }, i_lamp: { up: 34 }, i_fire: { up: 30 },
};
const MOTES = Array.from({ length: 34 }, () => ({ x: rnd(W), y: rnd(H), s: rnd(.15, .5), p: rnd(6.28), z: rnd(.4, 1) }));
const MIST = Array.from({ length: 7 }, (_, i) => ({ x: rnd(W), y: rnd(250, 360), r: rnd(50, 110), s: rnd(2, 6) * (i % 2 ? 1 : -1) }));


// draws a scene; t = time on this panel, o = extra (lt = line time, li = line index, z = extra zoom)
const CAM = { x: 0, y: 0, z: 1 }; // where the last picture was put: a point (px, py) of it is on the screen at (x + px * z, y + py * z)
function drawScene(name, t, o = {}) {
  const c = SCN[name] || {};
  if (c.special === 'moon') return drawMoonWindow(t, o, c.low);
  const pic = c.img || name, im = Live.get(pic, o.at === undefined ? t : o.at), live = Live.has(pic); // o.at: a clock for what moves in the picture, if not the camera's
  if (!im) { rect(0, 0, W, H, '#0b0907'); return; }
  // slow camera: gentle zoom + drift, never still
  let z = 1.045 + .02 * Math.sin(t * .07) + (o.z || 0);
  if (c.push) z += Math.min(t * .006, .35);
  let w = W * z, h = H * z;
  const dx = Math.sin(t * .11) * 2.5, dy = Math.cos(t * .09) * 2;
  const cx = c.push ? W * .5 : W / 2, cy = c.push ? H * .36 : H / 2;
  let x = cx - w * (cx / W) + dx, y = cy - h * (cy / H) + dy - (c.up || 0);
  if (o.push && o.push.u > .001) { // going in to look at something: it comes to the middle of the space above the words
    const { at: [fx, fy], z: Z, u } = o.push, k = 1 + (Z - 1) * u, px = x + fx * z, py = y + fy * z; w *= k; h *= k;
    x = clamp(lerp(px, W / 2, u) - fx * z * k, W - w, 0); y = clamp(lerp(py, 140, u) - fy * z * k, H - h, 0);
  }
  CAM.x = x; CAM.y = y; CAM.z = w / W;
  if (c.up) rect(0, H - c.up - 8, W, c.up + 8, '#0b0907');
  ctx.drawImage(im, x, y, w, h);
  if (c.up) { const e = H - c.up - 12, g = ctx.createLinearGradient(0, e - 46, 0, e); g.addColorStop(0, 'rgba(11,9,7,0)'); g.addColorStop(1, '#0b0907'); ctx.fillStyle = g; ctx.fillRect(0, e - 46, W, H - e + 46); } // no hard edge where the picture stops, behind the words
  if (c.candle) candleLight(live ? null : t);
  if (live) return; // dust and mist are in the picture itself
  if (c.motes) drawMotes(t, 'rgba(255,240,200,');
  if (c.moonlight) drawMotes(t, 'rgba(190,210,255,');
  if (c.mist) drawMist(t);
}
function candleLight(t) { // null: the warmth without the flicker, where each flame in the picture has its own
  const f = t === null ? .045 : .045 + .025 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1) + .015 * Math.sin(t * 17);
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; rect(0, 0, W, H, '#ffb060', .35 + f * 3); ctx.restore();
  rect(0, 0, W, H, '#000', clamp(.06 - f, 0, .1));
}
function drawMotes(t, col) {
  for (const m of MOTES) {
    const x = (m.x + t * m.s * 4 + Math.sin(t * .3 + m.p) * 6) % W, y = (m.y - t * m.s * 2 + H) % H;
    const a = (.25 + .25 * Math.sin(t * 1.3 + m.p)) * m.z;
    ctx.fillStyle = col + a + ')'; ctx.fillRect(x, y, m.z > .8 ? 1 : .6, m.z > .8 ? 1 : .6);
  }
}
function drawMist(t) {
  ctx.save();
  for (const m of MIST) {
    const x = ((m.x + t * m.s) % (W + 200) + W + 200) % (W + 200) - 100;
    const g = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r); g.addColorStop(0, 'rgba(200,210,215,.10)'); g.addColorStop(1, 'rgba(200,210,215,0)');
    ctx.fillStyle = g; ctx.fillRect(x - m.r, m.y - m.r, m.r * 2, m.r * 2);
  }
  ctx.restore();
}

// ---------- Netherfield window: sky, a rising lawn behind the glass, the sash in front ----------
const CROWN = 64; // how much of the elm stands above the lawn picture's old top edge
const WIN = { x: 80, y: 55, w: 92, h: 220, rail: 158, mx: [116, 153], my: [109, 215] };
const CLOUD = { tick: null, runs: [] };
function drawMoonWindow(t, o, low) {
  const at = o.at === undefined ? t : o.at;
  // rise: 0 = lawn at rest, 1 = lawn at the top of the window
  let rise = o.rise !== undefined ? o.rise : (low ? clamp(.55 - t * .12, 0, .55) : clamp(.15 + t * .018, 0, .6));
  const sash = o.sash || 0; // 0 closed, 1 fully raised
  const z = 1.02, w = W * z, h = H * z, dx = Math.sin(t * .1) * 1.5;
  ctx.save(); ctx.translate(-(w - W) / 2 + dx, -(h - H) / 2); ctx.scale(z, z);
  img(Live.get('moon_lawn', at), 0, 0);
  // behind the glass
  ctx.save(); ctx.beginPath(); ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h); ctx.clip();
  const g = ctx.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h); g.addColorStop(0, '#141c2a'); g.addColorStop(1, '#3b4a57');
  ctx.fillStyle = g; ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  const mg = ctx.createRadialGradient(140, 78, 2, 140, 78, 30); mg.addColorStop(0, 'rgba(230,235,220,.9)'); mg.addColorStop(.2, 'rgba(200,210,210,.25)'); mg.addColorStop(1, 'rgba(200,210,210,0)');
  ctx.fillStyle = mg; ctx.fillRect(WIN.x, WIN.y, WIN.w, 80);
  rect(135, 73, 10, 10, '#e8ead8'); rect(134, 75, 12, 6, '#e8ead8'); rect(137, 72, 6, 12, '#e8ead8');
  // cloud going over, in the flat shapes the rest of it is painted in
  const tick = Math.floor(at * 6); if (CLOUD.tick !== tick) { CLOUD.tick = tick; CLOUD.runs = []; for (let y = 58; y < 106; y++) for (let x = 0, from = -1; x <= WIN.w; x++) { const on = x < WIN.w && (Live.noise(Math.floor((x - Math.floor(at * 3)) * .9), y * 3) + Live.noise(Math.floor((x - Math.floor(at * 1.7)) * .5) + 120, y * 2)) / 2 > .53; if (on && from < 0) from = x; if (!on && from >= 0) { CLOUD.runs.push([WIN.x + from, y, x - from]); from = -1; } } }
  for (const [x, y, w] of CLOUD.runs) rect(x, y, w, 1, '#46566a', .55);
  const ly = lerp(205, 70, rise) + Math.sin(t * .8) * .4 * rise;
  img(Live.get('lawn_piece', at), WIN.x - 12, ly - CROWN * .54, { s: .54 });
  rect(WIN.x, ly + 125, WIN.w, 200, '#1d2a22');
  ctx.restore();
  // glass sheen
  rect(WIN.x, WIN.y, WIN.w, WIN.h, '#9ab', .05);
  // upper sash (fixed)
  sashFrame(WIN.y, WIN.rail, WIN.my[0]);
  // lower sash (moves up)
  const off = -sash * (WIN.rail - WIN.y - 4);
  sashFrame(WIN.rail + 4 + off, WIN.y + WIN.h + off, WIN.my[1] + off, true);
  rect(WIN.x - 3, WIN.y + WIN.h, WIN.w + 6, 4, '#33322d');
  ctx.restore();
  if (!Live.has('moon_lawn')) drawMotes(t, 'rgba(190,210,255,');
}
function sashFrame(y0, y1, my, lower) {
  const L = '#676d66', D = '#33322d';
  rect(WIN.x, y0, WIN.w, 2, L); rect(WIN.x, y1 - 3, WIN.w, 3, lower ? L : D);
  rect(WIN.x, y0, 2, y1 - y0, D); rect(WIN.x + WIN.w - 2, y0, 2, y1 - y0, D);
  for (const mx of WIN.mx) { rect(mx - 1, y0, 2, y1 - y0, D); rect(mx - 1, y0, 1, y1 - y0, L); }
  rect(WIN.x, my - 1, WIN.w, 2, D); rect(WIN.x, my - 1, WIN.w, 1, L);
}

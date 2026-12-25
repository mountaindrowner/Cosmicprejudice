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

// ---------- Netherfield window, in layers from the back: the sky, the lawn, the lower sash, and the room with its curtains (tools/moon_frame.py) ----------
const CROWN = 64; // how much of the elm stands above the lawn picture's old top edge
const WIN = { x: 74, y: 46, w: 122, h: 240, s: .62 }; // where there is glass, and the size of the lawn behind it
const CLOUD = { tick: null, runs: [] };
function drawMoonWindow(t, o, low) {
  const at = o.at === undefined ? t : o.at;
  // sash: 0 shut, 1 as high as it goes. rise: how far up the glass the lawn has come. With the window open it goes down again to where a lawn should be
  const sash = o.sash !== undefined ? o.sash : low ? ease(clamp((t - .5) / 1.7, 0, 1)) : 0;
  const rise = o.rise !== undefined ? o.rise : low ? lerp(.86, .34, ease(clamp((t - 4.6) / 6.6, 0, 1))) : clamp(.4 + t * .024, 0, .86);
  const z = 1.02, w = W * z, h = H * z, dx = Math.sin(t * .1) * 1.5;
  ctx.save(); ctx.translate(-(w - W) / 2 + dx, -(h - H) / 2); ctx.scale(z, z);
  ctx.save(); ctx.beginPath(); ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h); ctx.clip();
  img(Live.get('sash_sky', at), 69, 14); // its moon where the painter had the moon
  const ly = Math.round(lerp(196, 66, rise) + Math.sin(t * .8) * .8 * rise);
  const lp = Live.get('lawn_piece', at), foot = ly + 256 * WIN.s; // the painter stopped at the foot of the hill: below it, the grass again, the other way up
  if (lp) { ctx.save(); ctx.translate(WIN.x - 4, 2 * foot - 1); ctx.scale(1, -1); ctx.beginPath(); ctx.rect(0, 0, W, foot); ctx.clip(); ctx.drawImage(lp, 0, 230, 216, 90, 0, foot - 90 * WIN.s, 216 * WIN.s, 90 * WIN.s); ctx.restore(); }
  img(lp, WIN.x - 4, ly - CROWN * WIN.s, { s: WIN.s });
  ctx.restore();
  // the sash slides in its frame, and the frame is seen from one side: every column of it goes from its own place to its own place
  const im = IMG.moon_sash; if (im) { if (!sash) img(im, 0, 0); else for (let x = 75; x < 196; x++) { const y1 = Math.round(273.5 + (x - 81) * .115) + 1, a = lerp(160, 63 - (x - 83) * .125, sash), b = lerp(y1, 171 + (x - 81) * .02, sash); ctx.drawImage(im, x, 160, 1, y1 - 160, x, Math.round(a), 1, Math.round(b) - Math.round(a)); } }
  img(Live.get('moon_room', at), 0, 0);
  ctx.restore();
}

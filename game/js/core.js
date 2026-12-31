// core.js: canvas, scaling, images, input, text, effects
'use strict';
const W = 216, H = 384;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let K = 1, OX = 0, OY = 0, DPR = 1;
// Safari, and so every iPhone, does not know ctx.filter. Whatever is darkened, greyed or blurred by it is there done by hand, on a sheet of its own.
if (!('filter' in CanvasRenderingContext2D.prototype)) {
  const P = CanvasRenderingContext2D.prototype, { save, restore, drawImage } = P, F = new WeakMap(), state = c => { let q = F.get(c); if (!q) F.set(c, q = { f: 'none', was: [] }); return q; };
  Object.defineProperty(P, 'filter', { configurable: true, get() { return state(this).f; }, set(v) { state(this).f = v || 'none'; } });
  P.save = function () { const q = state(this); q.was.push(q.f); save.call(this); }; P.restore = function () { const q = state(this); if (q.was.length) q.f = q.was.pop(); restore.call(this); };
  const sheet = document.createElement('canvas'), g = sheet.getContext('2d'), turned = new WeakMap();
  const hue = (im, f) => { // only the slippers change their colour: each is done once and kept
    let m = turned.get(im); if (!m) turned.set(im, m = {}); if (m[f]) return m[f]; const c = m[f] = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); drawImage.call(x, im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (const [, n, v] of f.matchAll(/([a-z-]+)\(([\d.-]+)/g)) { const a = +v; let M; if (n === 'hue-rotate') { const t = a * Math.PI / 180, C = Math.cos(t), S = Math.sin(t); M = [.213 + C * .787 - S * .213, .715 - C * .715 - S * .715, .072 - C * .072 + S * .928, .213 - C * .213 + S * .143, .715 + C * .285 + S * .14, .072 - C * .072 - S * .283, .213 - C * .213 - S * .787, .715 - C * .715 + S * .715, .072 + C * .928 + S * .072]; } else if (n === 'saturate') M = [.213 + .787 * a, .715 - .715 * a, .072 - .072 * a, .213 - .213 * a, .715 + .285 * a, .072 - .072 * a, .213 - .213 * a, .715 - .715 * a, .072 + .928 * a]; else if (n === 'sepia') { const q = 1 - a; M = [.393 + .607 * q, .769 - .769 * q, .189 - .189 * q, .349 - .349 * q, .686 + .314 * q, .168 - .168 * q, .272 - .272 * q, .534 - .534 * q, .131 + .869 * q]; } else if (n === 'brightness') M = [a, 0, 0, 0, a, 0, 0, 0, a]; else continue;
      for (let i = 0; i < p.length; i += 4) { const [r, k, b] = [p[i], p[i + 1], p[i + 2]]; p[i] = M[0] * r + M[1] * k + M[2] * b; p[i + 1] = M[3] * r + M[4] * k + M[5] * b; p[i + 2] = M[6] * r + M[7] * k + M[8] * b; } }
    x.putImageData(d, 0, 0); return c;
  };
  P.drawImage = function (im, ...a) {
    const f = state(this).f; if (f === 'none' || this === g) return drawImage.call(this, im, ...a);
    if (/hue-rotate\((?!12deg)/.test(f)) { state(this).f = 'none'; this.drawImage(hue(im, f), ...a); state(this).f = f; return; }
    const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 8 ? a : [0, 0, im.width, im.height, a[0], a[1], a.length > 2 ? a[2] : im.width, a.length > 2 ? a[3] : im.height], w = Math.max(1, Math.ceil(sw)), h = Math.max(1, Math.ceil(sh)); if (!(sw > 0 && sh > 0)) return;
    if (sheet.width < w || sheet.height < h) { sheet.width = Math.max(sheet.width, w); sheet.height = Math.max(sheet.height, h); } else g.clearRect(0, 0, w, h);
    const over = (how, c, al) => { g.globalCompositeOperation = how; g.globalAlpha = al; g.fillStyle = c; g.fillRect(0, 0, w, h); }, again = (how, al) => { g.globalCompositeOperation = how; g.globalAlpha = al; drawImage.call(g, im, sx, sy, sw, sh, 0, 0, w, h); };
    g.imageSmoothingEnabled = false; again('source-over', 1);
    for (const [, n, v] of f.matchAll(/([a-z-]+)\(([\d.-]+)/g)) { const q = +v; if (n === 'brightness' && q < 1) over('source-atop', '#000', 1 - q); else if (n === 'brightness' && q > 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, q - 1); drawImage.call(g, sheet, 0, 0, w, h, 0, 0, w, h); again('destination-in', 1); } else if (n === 'saturate' && q < 1) { over('saturation', '#808080', 1 - q); again('destination-in', 1); } else if (n === 'contrast' && q < 1) over('source-atop', '#808080', 1 - q); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; drawImage.call(this, sheet, 0, 0, w, h, dx, dy, dw, dh);
  };
}
const IMG = {};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
let TIME = 0;
// storage that never throws (sandboxed frames may refuse localStorage)
let STORE;
try { STORE = window.localStorage; STORE.setItem('tnso_probe', '1'); } catch (e) {
  const m = {}; STORE = { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  cv.width = Math.round(innerWidth * DPR); cv.height = Math.round(innerHeight * DPR);
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; // not 100vh: that reckons with the room under a phone's address bar, and every touch would land beside its button
  K = Math.min(cv.width / W, cv.height / H);
  OX = (cv.width - W * K) / 2; OY = (cv.height - H * K) / 2;
}
addEventListener('resize', resize); resize();
addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // brought back by the browser's own Back button, as it was left: in the dark

function loadFile(src) {
  return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
}
// small pictures lie together in one file, where the page has it (IMGPACK: name -> the picture in base64); otherwise each is its own file
function loadImage(src) {
  const p = typeof IMGPACK !== 'undefined' && IMGPACK[src]; if (!p) return loadFile(src);
  try { const s = atob(p), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const blob = new Blob([u], { type: 'image/png' });
    return createImageBitmap(blob).catch(() => new Promise((res, no) => { const im = new Image(); im.onload = () => res(im); im.onerror = no; im.src = URL.createObjectURL(blob); })).catch(() => loadFile(src));
  } catch (e) { return loadFile(src); }
}

// a painting that will be moved must be readable, wherever the game is served from: fetched as data, not as a picture from elsewhere
function loadPainting(src) {
  if (typeof IMGPACK !== 'undefined' && IMGPACK[src]) return loadImage(src);
  return fetch(src).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => createImageBitmap(b)).catch(() => loadFile(src));
}

// ---------- input ----------
const inp = { down: false, x: W / 2, y: H / 2, tap: false, rel: false, held: 0, sx: 0, sy: 0, keys: {}, hit: {}, grace: 0, any: false, pts: [] }; // pts: every finger on the glass, for the one game that wants two thumbs
function toL(e) { return [((e.clientX * DPR) - OX) / K, ((e.clientY * DPR) - OY) / K]; }
let finger = null; // only the newest finger counts: another one resting or moving on the glass is ignored
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); finger = e.pointerId; const [x, y] = toL(e);
  inp.x = x; inp.y = y; inp.sx = x; inp.sy = y; inp.down = true; inp.tap = true; inp.held = 0; inp.any = true; inp.pts.push({ id: e.pointerId, x, y, tap: true });
  if (window.AU) AU.unlock();
});
cv.addEventListener('pointermove', e => { const q = inp.pts.find(q => q.id === e.pointerId && !q.up); if (q) [q.x, q.y] = toL(e); if (finger !== null && e.pointerId !== finger) return; const [x, y] = toL(e); inp.x = x; inp.y = y; });
const lift = e => { for (const q of inp.pts) if (q.id === e.pointerId) q.up = true; };
addEventListener('pointerup', e => { lift(e); if (finger !== null && e.pointerId !== finger) return; finger = null; if (inp.down) { inp.down = false; inp.rel = true; } });
addEventListener('pointercancel', e => { lift(e); if (finger !== null && e.pointerId !== finger) return; finger = null; inp.down = false; }); // the phone took the touch away: that is not a tap
addEventListener('keydown', e => {
  if (e.repeat) { inp.keys[e.code] = true; return; }
  inp.keys[e.code] = inp.hit[e.code] = true; // hit: pressed since the last frame, however briefly
  if (e.code === 'Space' || e.code === 'Enter') { inp.down = true; inp.tap = true; inp.held = 0; inp.kb = true; inp.any = true; if (window.AU) AU.unlock(); }
});
addEventListener('keyup', e => {
  inp.keys[e.code] = false;
  if ((e.code === 'Space' || e.code === 'Enter') && inp.kb) { inp.down = false; inp.rel = true; inp.kb = false; }
});
addEventListener('blur', () => { inp.keys = {}; inp.pts = []; if (inp.kb) { inp.kb = false; inp.down = false; } }); // a key let go elsewhere is still let go
function inputEndFrame(dt) {
  inp.pts = inp.pts.filter(q => !q.up); for (const q of inp.pts) q.tap = false;
  inp.tap = false; inp.rel = false; inp.hit = {}; if (inp.down) inp.held += dt; inp.grace = Math.max(0, inp.grace - dt);
}
// a tap that is allowed to count (not within grace period)
// phones allow sound only once a finger has been lifted
for (const ev of ['pointerup', 'touchend', 'click']) addEventListener(ev, () => { if (window.AU) AU.unlock(); });
function tapped() { return inp.tap && inp.grace <= 0; }
function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
const grow = (r, d) => ({ x: r.x - d, y: r.y - d, w: r.w + d * 2, h: r.h + d * 2 });
function tapIn(r) { return tapped() && inRect(inp.x, inp.y, r); }

// ---------- drawing ----------
function beginFrame() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(K, 0, 0, K, OX + FX.sx * K, OY + FX.sy * K);
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
}
function clipFrame() { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); }
function img(name, x, y, o = {}) {
  const im = typeof name === 'string' ? IMG[name] : name; if (!im) return;
  const s = o.s || 1, w = (o.w || im.width) * s, h = (o.h || im.height) * s;
  ctx.save();
  if (o.a !== undefined) ctx.globalAlpha *= o.a;
  if (o.flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); x = 0; y = 0; }
  if (o.sx !== undefined) ctx.drawImage(im, o.sx, o.sy, o.sw, o.sh, x, y, w, h);
  else ctx.drawImage(im, x, y, w, h);
  ctx.restore();
}
function rect(x, y, w, h, c, a) { ctx.save(); if (a !== undefined) ctx.globalAlpha *= a; ctx.fillStyle = c; ctx.fillRect(x, y, w, h); ctx.restore(); }

function font(o) { return `${o.italic ? 'italic ' : ''}${o.size || 10}px ${o.sc ? 'FellSC' : 'Fell'}`; }
function txt(s, x, y, o = {}) {
  ctx.save();
  ctx.font = font(o);
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.a !== undefined) ctx.globalAlpha *= o.a;
  if (o.spacing) ctx.letterSpacing = o.spacing + 'px';
  if (o.halo) { ctx.save(); ctx.shadowColor = o.haloColor || 'rgba(8,6,4,.95)'; ctx.shadowBlur = 3 * K; ctx.fillStyle = o.haloColor ? o.haloColor.replace(/[\d.]+\)$/, '.6)') : 'rgba(8,6,4,.6)'; ctx.fillText(s, x, y); ctx.fillText(s, x, y); ctx.restore(); }
  if (o.shadow !== false) { ctx.fillStyle = o.shadowColor || 'rgba(0,0,0,.6)'; ctx.fillText(s, x + .5, y + .5); }
  ctx.fillStyle = o.color || '#efe4cc'; ctx.fillText(s, x, y);
  ctx.restore();
}
function measure(s, o) { ctx.save(); ctx.font = font(o); const w = ctx.measureText(s).width; ctx.restore(); return w; }
function wrap(s, maxW, o) {
  const words = s.split(' '); const lines = []; let cur = '';
  ctx.save(); ctx.font = font(o);
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur); ctx.restore(); return lines;
}

// ---------- effects ----------
const FX = { sx: 0, sy: 0, shakeT: 0, shakeA: 0, flashT: 0, flashC: '#fff', flashD: 1, fade: 0, fadeTo: 0, fadeSpd: 3, fadeCb: null, dark: 0 };
function shake(a, t) { FX.shakeA = Math.max(FX.shakeA, a); FX.shakeT = Math.max(FX.shakeT, t); }
function flash(c, t, a = .7) { FX.flashC = c; FX.flashT = t; FX.flashD = t; FX.flashA = a; }
function fxUpdate(dt) {
  if (FX.shakeT > 0) { FX.shakeT -= dt; const a = FX.shakeA * clamp(FX.shakeT * 3, 0, 1); FX.sx = rnd(-a, a); FX.sy = rnd(-a, a); }
  else { FX.sx = FX.sy = 0; FX.shakeA = 0; }
  if (FX.flashT > 0) FX.flashT -= dt;
  if (FX.fade !== FX.fadeTo) {
    const d = FX.fadeSpd * dt;
    FX.fade = FX.fade < FX.fadeTo ? Math.min(FX.fadeTo, FX.fade + d) : Math.max(FX.fadeTo, FX.fade - d);
    if (FX.fade === FX.fadeTo && FX.fadeCb) { const cb = FX.fadeCb; FX.fadeCb = null; cb(); }
  }
}
// grain + vignette textures
const grainCv = document.createElement('canvas'); grainCv.width = grainCv.height = 128;
(() => { const g = grainCv.getContext('2d'), d = g.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = Math.random() < .5 ? 18 : 0; }
  g.putImageData(d, 0, 0); })();
let vignette = null;
function drawPost(o = {}) {
  // vignette
  if (!vignette) { vignette = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .45, H * .75); vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(1, 'rgba(0,0,0,.55)'); }
  if (o.vig === undefined || o.vig > 0) { ctx.save(); if (o.vig !== undefined) ctx.globalAlpha *= o.vig; ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H); ctx.restore(); } // (the title, by daylight, has less of it)
  // grain
  ctx.save(); ctx.globalAlpha = .5; ctx.imageSmoothingEnabled = false;
  const gx = -rint(0, 127), gy = -rint(0, 127);
  for (let y = gy; y < H; y += 128) for (let x = gx; x < W; x += 128) ctx.drawImage(grainCv, x, y);
  ctx.restore();
  if (FX.dark > 0) rect(0, 0, W, H, '#000', FX.dark);
  if (FX.flashT > 0) rect(0, 0, W, H, FX.flashC, FX.flashT / FX.flashD * FX.flashA);
  if (FX.fade > 0) rect(0, 0, W, H, '#0b0907', FX.fade);
}

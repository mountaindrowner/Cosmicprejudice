// chapters3.js: Chapters XVI to XXIII, the last volume. The words are in data3.js; here is where they are said, what is seen, and what is to be touched.
'use strict';
Object.assign(DATA.script.cuts, DATA3); Object.assign(DATA.script.game_lines, LINES3);
Object.assign(NAMES, { MISSH: 'Miss Harrington', HOST: 'The Landlady' });

// ---------- the stars over the lawn, on the Wednesday. They are all there when she looks up; then some are not; and those that are left come nearer ----------
Live.MAKE.stars = (P, o) => {
  const h = n => { const x = Math.sin(n * 91.7 + 1.3) * 43758.5453; return x - Math.floor(x); }, S = [];
  for (let i = 0; S.length < o.n && i < 4000; i++) { const x = 2 + Math.floor(h(i) * (P.w - 4)), y = 2 + Math.floor(h(i + .5) * 150), v = P.src[y * P.w + x], r = v & 255, b = v >> 16 & 255;
    if (b - r > 14 && b > 70 && !S.some(q => Math.abs(q.x - x) + Math.abs(q.y - y) < 5)) S.push({ x, y, big: h(i + .25) > .8, goes: clamp(.55 * (.5 + .5 * Math.sin(x * .045 + 1) * Math.cos(y * .06)) + .45 * h(i + .75), 0, .999), ph: h(i + .1) * 9 }); } // they go a patch at a time, which is what leaves the spaces unequal
  const put = (out, k, a) => { const v = out[k], q = 1 - a; out[k] = (255 << 24 | (v >> 16 & 255) * q + 236 * a << 16 | (v >> 8 & 255) * q + 244 * a << 8 | (v & 255) * q + 255 * a) >>> 0; };
  let gone = 0, near = 0, last = 0;
  return (out, t) => { const dt = clamp(t - last, 0, .2), L = window.CUT_LINE || ''; last = t;
    const want = L === 'c17b_21' ? .5 : L === 'c17b_22' || L === 'c17b_23' ? .78 : L === 'c17b_24' || L === 'c17b_25' ? .86 : 0, close = L === 'c17b_22' || L === 'c17b_23' || L === 'c17b_24' || L === 'c17b_25' ? 1 : 0;
    gone = want > gone ? Math.min(want, gone + dt * .11) : want; near = close > near ? Math.min(1, near + dt * .16) : close;
    for (const s of S) { if (s.goes < gone) continue; const a = .72 + .28 * Math.sin(t * 2.2 + s.ph), k = s.y * P.w + s.x; put(out, k, clamp(a + near * .4, 0, 1));
      if (s.big || near > .3) for (const d of [-1, 1, -P.w, P.w]) put(out, k + d, (s.big ? .32 : 0) + near * .45);
      if (near > .7 && s.big) for (const d of [-P.w - 1, -P.w + 1, P.w - 1, P.w + 1, -2, 2, -2 * P.w, 2 * P.w]) put(out, k + d, (near - .7) * 1.1); } };
};
LIVE.lawn_night = [{ fx: 'stars', n: 90 }, { fx: 'fog', poly: [[0, 250], [216, 240], [216, 384], [0, 384]], col: [150, 158, 176], sp: 3, a: .2, sx: .45, sy: 2.2, gate: .46 }];

// ---------- lines nobody has recorded yet: up for as long as they take to read ----------
{
  const quiet = {};
  for (const c of Object.values(DATA3)) for (const p of c) for (const l of p.lines) if (!DATA.vo[l[0]]) {
    const ws = l[2].split(' '), dur = l[2].length / 16.5 + .3, cost = ws.map(w => w.length + 1 + (/[.!?;]$/.test(w) ? 7 : /,$/.test(w) ? 3 : 0)), all = cost.reduce((a, b) => a + b, 0); let t = 0;
    DATA.vo[l[0]] = quiet[l[0]] = { d: dur, w: ws.map((w, i) => { const a = t, len = (w.length + 1) / all * dur * .9; t += cost[i] / all * dur * .9; return [w, a, a + len]; }) };
  }
  const say = AU.say, urls = cutAudioUrls, load = AU.preload, none = u => !!quiet[u.replace(/.*\/|\.mp3$/g, '')];
  AU.preload = us => load(us.filter(u => !none(u)));
  AU.say = id => { const q = quiet[id]; if (!q) return say(id); delete DATA.vo[id]; const h = say(id); DATA.vo[id] = q; h.dur = q.d; return h; };
  cutAudioUrls = id => urls(id).filter(u => !none(u));
}

// ---------- the rooms ----------
// Several are rooms the story has been in before, under another name; some are standing in for pictures not yet made (marked so)
Object.assign(LOC, {
  lt_jane: '', lt_terms: '', lt_gard: '', // a letter is read wherever its reader happens to be
  lambton: 'The inn at Lambton', mrsb_room: 'Mrs. Bennet\u2019s dressing-room', linen: 'The linen-press, Longbourn', lawn_night: 'The lawn at Longbourn', shrubbery: 'The shrubbery, Longbourn', stubble: 'Mr. Bennet\u2019s stubble',
  wilderness: 'The little wilderness, Longbourn', lane: 'The lane to Lucas Lodge', bridge: 'The little wooden bridge', pem_ball: 'The ball-room at Pemberley', pem_window: 'Pemberley: the long windows', pem_after: 'The ball-room at Pemberley', library_night: LOC.library, longbourn_spring: LOC.longbourn_drawing,
  pem_library: 'The library at Pemberley', pem_small: 'The little breakfast-room', pem_gate: 'Pemberley', harringtons: 'The Harringtons\u2019, Meryton', i_listen: 'The Harringtons\u2019, Meryton', pem_lady: 'Pemberley', pem_boy: 'Pemberley', i_stairs: '', i_yellow: '', wd_two: 'Longbourn church', nf_day: 'Netherfield',
});
Object.assign(SCN, {
  lambton: { img: 'lambton_inn', motes: true }, lucas_room: { img: 'lucas_lodge', motes: true }, library_night: { img: 'lib_night' }, longbourn_spring: { img: 'lb_spring', motes: true }, pem_after: { moonlight: true }, lt_jane: { motes: true }, lt_terms: {}, lt_gard: { motes: true }, mrsb_room: { motes: true }, linen: { candle: true }, lawn_night: { mist: true }, shrubbery: { motes: true }, stubble: { img: 'sg_field', motes: true },
  wilderness: { img: 'lc_wild', motes: true }, lane: { mist: true }, bridge: { mist: true }, pem_ball: { candle: true }, pem_window: { moonlight: true },
  dn_chair: { candle: true }, dn_chair2: { candle: true }, en_jane: { motes: true }, lc_chaise: { motes: true }, lc_shade: { motes: true }, pr_stop: { motes: true }, pr_yes: { motes: true }, br_bride: { motes: true }, wd_two: {}, nf_day: { motes: true }, pc_guard: { candle: true }, pc_kneel: { candle: true }, pc_bow: { candle: true },
  pem_library: { img: 'hs_library', candle: true }, pem_small: { img: 'pc_small', candle: true }, pem_gate: { img: 'gt_key', candle: true }, harringtons: { candle: true, push: true }, i_listen: { candle: true }, pem_lady: {}, pem_boy: { candle: true }, i_stairs: { candle: true },
});
{ const have = n => DATA.scenes.includes(n) || DATA.sprites.includes(n);
  for (const n of ['pem_ball', 'pem_ball2', 'ld_hand', 'ld_fingers', 'ld_out', 'dn_chair', 'dn_chair2', 'en_jane', 'lc_chaise', 'lc_shade', 'lc_shadow', 'pr_stop', 'pr_yes', 'br_bride', 'wd_two', 'nf_day', 'pc_guard', 'pc_kneel', 'pc_bow', 'pc_small', 'pem_after', 'lt_jane', 'lt_terms', 'lt_gard', 'mrsb_room', 'shrubbery', 'lane', 'harringtons', 'lawn_night', 'pem_small', 'bridge', 'linen', 'pem_window', 'k_pails', 'k_below', 'k_quarter', 'k_shoot', 'k_shadow', 'k_inattentive', 'k_room', 'i_letter', 'i_book', 'i_watch', 'i_ribbon', 'i_lamp', 'i_listen', 'pem_lady', 'mrsb_bed', 'pem_boy', 'i_stairs', 'i_yellow', 'g_rooms', ...Object.values(SCN).map(c => c.img).filter(Boolean)]) if (!have(n)) DATA.scenes.push(n); }
{ // what moves in them: as in the rooms they were made from, the other way about
  const X = 215, turn = f => { const g = { ...f }, box = b => b.length === 4 ? [X - b[2], b[1], X - b[0], b[3]] : [X - b[0], ...b.slice(1)]; if (f.poly) g.poly = f.poly.map(([x, y]) => [X - x, y]); if (f.box) g.box = f.fx === 'sparks' ? [X - f.box[1], X - f.box[0], f.box[2], f.box[3]] : box(f.box); if (f.at) g.at = Array.isArray(f.at[0]) ? f.at.map(a => f.fx === 'flame' ? box(a) : [X - a[0], ...a.slice(1)]) : [X - f.at[0], ...f.at.slice(1)]; return g; };
  const still = f => !['fog', 'snow', 'bob', 'birds'].includes(f.fx);
  if (LIVE.chaise) LIVE.mrsb_room = LIVE.chaise.filter(still).map(turn);
  const leaves = n => ({ fx: 'leaves', n }), fire = (x0, y0, x1, y1, R) => [{ fx: 'flame', fire: true, at: [[x0, y0, x1, y1]] }, { fx: 'glow', at: [[(x0 + x1) / 2, (y0 + y1) / 2, R]], a: .26 }, { fx: 'sparks', box: [x0 + 2, x1 - 2, y0, 20], n: 5 }], glow = (a, ...at) => ({ fx: 'glow', at, a });
  // the rooms and letters painted later, so that no place has to stand in for another
  LIVE.lambton_inn = [{ fx: 'dust', poly: [[150, 120], [216, 118], [216, 250], [90, 384], [30, 384]], n: 34, col: [255, 244, 210], beam: .05 }]; LIVE.lucas_lodge = [{ fx: 'dust', poly: [[4, 40], [66, 40], [150, 300], [120, 384], [10, 384]], n: 30, col: [255, 252, 226], beam: .04 }, { fx: 'sway', poly: [[2, 92], [68, 88], [68, 150], [2, 152]], amp: 1, sp: .8, fix: 'top', loose: 0 }];
  LIVE.lib_night = [{ fx: 'flame', at: [[142, 230, 146, 242]] }, glow(.3, [144, 236, 70]), { fx: 'moth', at: [144, 228, 14] }]; LIVE.pem_after = [glow(.26, [109, 90, 20], [78, 86, 16]), { fx: 'glint', box: [150, 316, 190, 340], n: 4, lum: 90 }, { fx: 'shade', poly: [[0, 160], [216, 160], [216, 290], [0, 290]], a: .3, sp: 6, on: (v, l) => l > 60 }];
  LIVE.lb_spring = [{ fx: 'sway', poly: [[94, 32], [120, 32], [146, 172], [126, 178], [106, 130]], amp: 2.4, sp: 1, kx: .06, ky: .03, loose: 0, fix: 'top', feather: 1 }, { fx: 'sway', poly: [[40, 34], [58, 34], [56, 160], [40, 160]], amp: 1.4, sp: .9, loose: 0, fix: 'top', ph: 1, feather: 1 }, { fx: 'dust', poly: [[58, 60], [98, 60], [170, 340], [90, 340]], n: 26, col: [255, 250, 220], beam: .04 }];
  LIVE.lt_jane = [{ fx: 'dust', poly: [[120, 0], [216, 0], [216, 200], [40, 260]], n: 18, col: [255, 240, 206] }]; LIVE.lt_gard = [{ fx: 'shade', poly: [[0, 0], [216, 0], [216, 384], [0, 384]], a: .2, sp: 3.4, on: (v, l) => l > 100 }, { fx: 'sway', poly: [[146, 0], [216, 0], [216, 92], [170, 84]], amp: 1.3, sp: 1.1, up: .5 }, { fx: 'sway', poly: [[0, 262], [60, 250], [76, 384], [0, 384]], amp: 1.3, sp: 1, ph: 1 }];
  LIVE.pem_ball = LIVE.pem_ball2 = [glow(.22, [109, 95, 34], [78, 86, 22], [203, 112, 26], [168, 108, 20]), { fx: 'dust', poly: [[96, 70], [120, 70], [150, 220], [120, 300], [40, 300], [60, 90]], n: 22, col: [255, 214, 150] }];
  LIVE.pc_guard = [glow(.24, [18, 62, 40], [208, 118, 22])]; LIVE.pc_kneel = [glow(.24, [132, 52, 50], [72, 126, 20], [204, 90, 22])]; LIVE.pc_bow = [glow(.24, [70, 72, 38], [200, 52, 40], [125, 110, 14], [170, 106, 14])]; LIVE.pc_small = [glow(.3, [108, 250, 60])];
  LIVE.dn_chair = LIVE.dn_chair2 = [glow(.26, [88, 165, 34], [140, 204, 26], [168, 104, 18])]; LIVE.en_jane = [...fire(196, 176, 212, 196, 54), { fx: 'dust', poly: [[20, 40], [60, 40], [110, 330], [20, 330]], n: 18, col: [226, 236, 240] }];
  LIVE.pr_stop = [leaves(9)]; LIVE.pr_yes = [leaves(18), { fx: 'dust', poly: [[60, 60], [170, 60], [190, 330], [20, 330]], n: 22, col: [255, 226, 150] }]; LIVE.lc_wild = [leaves(7)]; LIVE.lc_shade = [leaves(6)]; LIVE.lane = [leaves(10)];
  LIVE.wd_two = [{ fx: 'leaves', n: 26, col: ['#ffffff', '#f6dfe4', '#fff4d8'] }]; LIVE.gt_key = [glow(.3, [123, 222, 44])]; LIVE.br_bride = [{ fx: 'dust', poly: [[4, 40], [50, 40], [110, 330], [10, 330]], n: 20, col: [255, 246, 214] }]; LIVE.rosings_table = [glow(.24, [108, 188, 34], [108, 146, 20], [108, 126, 13], [22, 92, 18], [196, 92, 18])];
  LIVE.harringtons = [{ fx: 'glow', at: [[150, 180, 34], [175, 178, 34]], a: .26 }, { fx: 'dust', poly: [[40, 60], [190, 60], [200, 330], [30, 330]], n: 18, col: [255, 214, 150] }];
}

// ---------- the arm of the lady at the window ----------
// Laid down a slice at a time from the shoulder, so that it can bend, and be as long as it likes: only the silk above the elbow is ever pulled out. In the story and in the game it is the same arm
const longArm = (() => { let dark = null;
  return (AX, AY, ang, len, T, LMAX = 198) => {
    const im = IMG.rm_arm; if (!im || len < 2) return; if (!dark) { dark = document.createElement('canvas'); dark.width = im.width; dark.height = im.height; const g = dark.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0608'; g.fillRect(0, 0, im.width, im.height); }
    const bend = clamp(len / LMAX, 0, 1), dx = Math.cos(ang), dy = Math.sin(ang), lay = (pic, ox, oy) => { ctx.save(); ctx.translate(AX + ox, AY + oy); ctx.rotate(ang - Math.PI / 2);
      for (let d = 0; d < len; d += 2) { const u = d / len, own = 242 - (len - d) / .56, row = own > 84 ? own : 84 - (84 - own) * .22, k = .56 * lerp(.5, 1, clamp(d / 125, 0, 1));
        const off = Math.sin(u * Math.PI) * (Math.sin(T * .9) * 5 + Math.sin(u * 7 - T * 2.1) * 2.2) * bend; ctx.drawImage(pic, 0, clamp(Math.floor(row), 2, 252), 64, 3, off - 32 * k, d, 64 * k, 2.7); }
      ctx.restore(); };
    ctx.save(); ctx.globalAlpha *= .3; lay(dark, 5, 7); ctx.restore(); lay(im, 0, 0);
    { const g = ctx.createRadialGradient(AX, AY - 8, 4, AX, AY - 8, 34); g.addColorStop(0, 'rgba(18,58,62,.95)'); g.addColorStop(.45, 'rgba(26,84,88,.6)'); g.addColorStop(1, 'rgba(26,84,88,0)'); ctx.fillStyle = g; ctx.fillRect(AX - 34, AY - 42, 68, 68); } // it comes out of the dark of the water
    for (let i = 0; i < 6; i++) { const q = (T * .7 + i * .37) % 1, d = len * (.2 + .13 * i); if (d < len - 20 && len > 60) rect(AX + dx * d + 6, AY + dy * d + 8 + q * 16, 1, 2.4, '#bfe6e4', .7 * (1 - q)); } // and drips
  }; })();

// ---------- the company at the ball ----------
// The room is the one the game is played in, and the company does in it what the story says of them: they talk, and stand up for the Reel; they stop;
// they give way to the window, a little more at every line; and two of them stand up again
const Ball = (() => {
  const WX = 73, WY = 140, CX = 121, CY = 204; // the window at which she stands, and the middle of the floor
  // who, where he stands to talk, whom he talks to, and where his couple goes round in the Reel
  const P = [['bingley', 126, 162, 'jane', 92, 170], ['jane', 144, 168, 'bingley'], ['goulding', 92, 228, 'lady3', 80, 204], ['lady3', 74, 226, 'goulding'], ['gent2', 72, 162, 'kitty', 136, 170], ['kitty', 90, 160, 'gent2'],
    ['mrslong', 54, 194, 'gent1', 66, 182], ['gent1', 72, 192, 'mrslong'], ['lady1', 150, 218, 'harrington', 160, 200], ['harrington', 170, 216, 'lady1'], ['jones', 82, 256, 'lady2', 86, 244], ['lady2', 101, 258, 'jones'],
    ['gent3', 140, 250, 'hurst', 158, 236], ['hurst', 158, 248, 'gent3'], ['collins', 113, 280, 'char', 122, 268], ['char', 132, 278, 'collins'], ['darcy', 114, 206, 'eliz', CX, CY], ['eliz', 130, 208, 'darcy']]
    .map(([id, x, y, mate, rx, ry]) => ({ id, x, y, mate, rx, ry, px: x, py: y, w: 0, bow: 0 }));
  const by = id => P.find(p => p.id === id); for (const p of P) if (p.rx === undefined) { const m = by(p.mate); p.rx = m.rx; p.ry = m.ry; p.half = Math.PI; } else p.half = 0;
  // what they are about, at which line: the first that begins at or before it
  const WHEN = [['c22a_07', 'talk'], ['c22a_17', 'reel'], ['c22a_19', 'stop'], ['c22a_31', 'way', .05], ['c22a_32', 'way', .15], ['c22a_33', 'way', .3], ['c22a_34', 'way', .6], ['c22a_35', 'way', .85], ['c22a_36', 'way', 1], ['c22a_43', 'way', .9], ['c22a_44', 'space', .8], ['c22a_46', 'space', .8], ['c22a_52', 'two', .8], ['c22a_55', 'pair', .7],
    ['c22q_01', 'pair', .6], ['c22q_02', 'some', .45, 2], ['c22q_03', 'some', .4, 2], ['c22q_07', 'some', .3, 4], ['c22q_08', 'some', .1, 9], ['c22b_01', 'after']];
  // and those whom the story sends about the room by name: where each of them is to be found at that line, and which way she looks. Nobody, where she is not spoken of yet
  const WHERE = { ladyc: L => L < 'c22a_10' ? null : L < 'c22a_31' ? [190, 220, 'W'] : L < 'c22b_01' ? [52, 160, 'NE', .5] : L < 'c22b_07' ? [76, 158, 'N'] : [140, 160, 'E'],
    anne: L => L < 'c22a_10' ? null : L < 'c22a_36' ? [203, 229, 'W'] : L < 'c22a_38' ? [122, 212, 'NW'] : L < 'c22b_01' ? [152, 282, 'NW'] : [150, 278, 'W'],
    georg: L => L < 'c22a_31' ? [184, 240, 'NW'] : L < 'c22a_52' ? [104, 180, 'NW'] : L < 'c22b_01' ? [66, 178, 'E'] : L < 'c22b_03' ? [126, 176, 'W'] : L < 'c22b_07' ? [92, 162, 'W'] : [150, 166, 'E'],
    footman: L => L === 'c22b_01' ? spoken > 10.6 ? [98, 178, 'S', 1] : null : L === 'c22b_02' ? [98, 178, 'S', 1] : L.startsWith('c22b') ? [146, 158, 'E'] : null };
  const X = Object.keys(WHERE).map(id => ({ id, px: 0, py: 0, w: 0, bow: 0, dir: 'S', on: false }));
  const NEAR = { way: .16, space: .24, two: .55, pair: .5 }; // how far in the picture goes
  let last = -9, now = '', zoom = 0, wet = 0, ph = 0, reach = 0, ribbonAt = 0, spoken = 0, lineWas = '';
  const of = L => { const c = L.slice(0, 4); let b = null; for (const w of WHEN) if (w[0].slice(0, 4) === c && w[0] <= L) b = w; return b || (c === 'c22b' ? WHEN[WHEN.length - 1] : ['', 'talk']); };
  const back = (p, k) => { const dx = p.x - CX, dy = (p.y - CY) * 1.3, l = Math.hypot(dx, dy) || 1, tx = clamp(CX + dx / l * 92, 44, 192), ty = clamp(CY + dy / l * 62, 158, 284); return [lerp(p.x, tx, k * .62), lerp(p.y, ty, k * .62)]; };
  const GOES = [['bingley', 'jane'], ['goulding', 'lady3'], ['gent2', 'kitty'], ['mrslong', 'gent1'], ['lady1', 'harrington'], ['jones', 'lady2'], ['gent3', 'hurst'], ['collins', 'char']];
  function step(at) {
    const L = window.CUT_LINE || 'c22a_07', [, mode, k = 0, n = 0] = of(L), cold = at - last > .6 || at < last, dt = cold ? 0 : at - last; last = at; now = mode; ph += dt; if (cold || L !== lineWas) { lineWas = L; spoken = 0; } spoken += dt;
    zoom = cold ? NEAR[mode] || 0 : lerp(zoom, NEAR[mode] || 0, Math.min(1, dt * .8)); const wetTo = mode === 'way' || mode === 'space' ? .5 + k * .5 : mode === 'two' ? .8 : mode === 'pair' ? .6 : mode === 'some' ? k : 0; wet = cold ? L === 'c22b_01' ? .4 : wetTo : lerp(wet, wetTo, Math.min(1, dt * .6));
    for (const p of P) { let x = p.x, y = p.y, dir = null, round = false, bow = 0; const lovers = p.id === 'darcy' || p.id === 'eliz', gi = GOES.findIndex(g => g.includes(p.id));
      if (mode === 'talk') { const m = by(p.mate), away = Math.sin(at * .31 + p.x) > .72; dir = away ? 'S' : m.x > p.x ? 'E' : 'W'; bow = Math.sin(at * .5 + p.x * .7) > .97 ? .5 : 0; }
      else if (mode === 'reel') round = true;
      else if (mode === 'stop') { x = p.rx + Math.cos(p.half + p.rx) * 8; y = p.ry + Math.sin(p.half + p.rx) * 3; dir = 'E'; if (lovers) x = p.id === 'darcy' ? 114 : 129; }
      else if (mode === 'way') { [x, y] = back(p, k); bow = lovers ? 0 : .5 + k * .5; if (p.id === 'darcy') { x = 92; y = 168; } if (p.id === 'eliz') { x = lerp(138, 168, k); y = lerp(206, 196, k); } dir = Guests.eighth(WX - x, WY - y); }
      else if (mode === 'space' || mode === 'two' || mode === 'pair') { [x, y] = back(p, k); bow = .8; dir = Guests.eighth(WX - x, WY - y); if (p.id === 'mrslong') bow = 0;
        if (lovers) { bow = 0; if (mode === 'space') { x = p.id === 'darcy' ? 92 : 126; y = p.id === 'darcy' ? 168 : 206; dir = p.id === 'darcy' ? L > 'c22a_47' ? 'SE' : 'NW' : L >= 'c22a_50' ? 'SE' : 'NW'; } else if (mode === 'two') { x = p.id === 'darcy' ? 108 : 130; y = 208; dir = p.id === 'darcy' ? 'E' : 'W'; if (p.id === 'darcy') bow = L < 'c22a_54' ? 1 : .2; } else round = true; } }
      else if (mode === 'some') { round = lovers || gi >= 0 && gi < n - 1; if (!round) { [x, y] = back(p, k); bow = k * 1.4; dir = k > .2 ? Guests.eighth(WX - x, WY - y) : by(p.mate).x > p.x ? 'E' : 'W'; } }
      else if (mode === 'after') { [x, y] = back(p, 1); if (p.id === 'gent2' || p.id === 'kitty') { x = p.id === 'kitty' ? 166 : 154; y = p.id === 'kitty' ? 174 : 170; } // she is alone at the window
        dir = Math.sin(at * .3 + p.y) > .4 ? 'S' : by(p.mate).x > p.x ? 'E' : 'W'; if (lovers) { x = p.id === 'darcy' ? 150 : 164; y = 206; dir = p.id === 'darcy' ? 'E' : 'W'; } }
      if (round) { const a = at * 2.1 + p.rx + p.half, r = 8.5; x = p.rx + Math.cos(a) * r; y = p.ry + Math.sin(a) * r * .42; if (lovers) { x += CX - p.rx; y += CY - p.ry; } dir = Guests.quarter(-Math.sin(a), Math.cos(a) * .42); }
      const dx = x - p.px, dy = y - p.py, d = Math.hypot(dx, dy), v = (round ? 60 : 30) * dt; p.going = false;
      if (cold) { p.px = x; p.py = y; } else if (d > .3) { const u = Math.min(1, v / d); p.px += dx * u; p.py += dy * u; if (d > 2.2 || round) { p.going = true; if (!round || d > 6) dir = mode === 'way' ? dir : Guests.quarter(dx, dy); } }
      p.dir = dir || 'S'; p.w += dt * (round ? 1.7 : 1.4); p.bow = cold ? bow : lerp(p.bow, p.going && !round ? 0 : bow, Math.min(1, dt * 5)); }
    for (const p of X) { const to = WHERE[p.id](L); if (!to) { p.on = false; continue; } const [x, y, dir, bow = 0] = to, new_ = cold || !p.on; if (new_) { p.on = true; p.px = x; p.py = y; if (p.id === 'footman') { p.px = 146; p.py = 158; } }
      const dx = x - p.px, dy = y - p.py, d = Math.hypot(dx, dy); p.going = d > 1; if (d > .3) { const u = Math.min(1, (p.id === 'anne' ? 40 : 30) * dt / d); p.px += dx * u; p.py += dy * u; } p.dir = p.going ? Guests.quarter(dx, dy) : dir; p.w += dt * 1.4; p.bow = lerp(p.bow, p.going ? 0 : bow, new_ ? 1 : Math.min(1, dt * 5)); }
    const out = L >= 'c22a_31' && L < 'c22a_38' ? 1 : 0; reach = cold ? out * (L === 'c22a_31' ? 0 : 1) : clamp(reach + (out ? dt * .4 : -dt * .8), 0, 1); // she waits at the threshold, and her hand goes about amongst them
  }
  function draw(at) {
    ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z);
    if (wet > .02) { // whoever is at the window, and the wet that comes in from it over the boards
      img('pem_ball2', 0, 0, { a: clamp(wet * 1.5, 0, 1) });
      for (const x of [28, 72, 109]) softly(x, 108, 19, 38, '70,196,186', .16 * wet * (1 + .6 * Math.sin(at * 1.7 + x)));
      const g = ctx.createLinearGradient(0, 134, 0, 300); g.addColorStop(0, `rgba(26,84,88,${.3 * wet})`); g.addColorStop(1, `rgba(12,36,44,${.22 * wet})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(14, 141); ctx.lineTo(126, 139); ctx.lineTo(216, 206); ctx.lineTo(216, 270); ctx.lineTo(0, 322); ctx.lineTo(0, 160); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 40; i++) { const h = (i * .6180339) % 1, y = 142 + (i * 37 % 140), x = (h * 216 + Math.sin(at * .6 + i) * 4), s = .5 + (y - 142) / 140; if (y < 206 && x > 126 + (y - 139) * 1.34) continue; rect(x, y, (6 + i % 4 * 3) * s, .8 * s, '#c9efec', wet * (.12 + .2 * Math.max(0, Math.sin(at * 1.6 + i * 1.9)))); } }
    softly(CX, CY + 4, 74, 34, '255,206,140', .1);
    for (const p of [...P, ...X.filter(p => p.on && !(p.id === 'footman' && now === 'after' && !p.going && p.dir === 'E'))].sort((a, b) => a.py - b.py)) { const tall = 30 + (p.py - 150) * .1, b = p.bow; ctx.save(); ctx.translate(p.px, p.py); ctx.scale(1, 1 - .17 * b); const dim = (now === 'way' || now === 'space' || now === 'two' || now === 'pair') && p.id !== 'darcy' && p.id !== 'eliz' && p.id !== 'mrslong' && p.id !== 'anne';
      Guests.draw(p.id, 0, 0, { tall, dir: p.dir, walk: p.going ? p.w + p.half / 6 : undefined, filter: dim ? 'sepia(.2) brightness(.7)' : 'sepia(.22) brightness(.95)' }); ctx.restore(); }
    { const a = X.find(p => p.id === 'anne'), L = window.CUT_LINE; if (a.on && L === 'c22a_37') { const n = 46, k = clamp((ph - ribbonAt) * .5, 0, 1); for (let i = 0; i < n * k; i++) { const u = i / n, x = lerp(a.px - 3, WX, u), y = lerp(a.py - 14, WY + 2, u) + Math.sin(u * Math.PI) * 15 + Math.sin(u * 9 - at * 2) * 1.4 * u; rect(x, y, 1.7, 1.2, i % 5 ? '#a9adb4' : '#dfe3e8'); rect(x, y + 1.2, 1.7, .6, '#33383f', .6); } } else ribbonAt = ph; } // one end of it, trailing out upon the lake
    if (reach > .01) longArm(WX, WY - 2, .95 + Math.sin(at * .42) * .62, 168 * ease(reach), at);
    ctx.restore();
  }
  return { step, draw, get zoom() { return zoom; }, dbg: () => ({ now, zoom, wet, P: P.map(p => [p.id, Math.round(p.px), Math.round(p.py), p.dir]) }) };
})();
// ---------- three pictures in which something happens at a word ----------
{ let line = null, since = 0, was = 0; const over = (a, b, t) => ease(clamp((t - a) / (b - a), 0, 1));
  const scene = drawScene; drawScene = (name, t, o = {}) => {
    if (name !== 'lc_shade' && name !== 'pr_word' && name !== 'pem_hand') return scene(name, t, o);
    const at = o.at === undefined ? t : o.at, L = window.CUT_LINE; if (L !== line || at - was > .6 || at < was) { line = L; since = at; } was = at; const u = at - since;
    if (name === 'pr_word') { const k = L === 'c21a_15' ? over(14.4, 15.9, u) : 1; if (k < 1) scene('pr_stop', t, o); if (k > 0) { ctx.save(); ctx.globalAlpha *= k; scene('pr_yes', t, o); ctx.restore(); } return; } // what she said was very little
    if (name === 'pem_hand') { // she lifts her other hand; and then it goes on unfolding, a joint at a time: four fingers up the glass, and two round the edge of it and into the room
      scene('pem_lady', t, o); const joint = (a, b, r0, r1, n) => { const q = clamp((u - a) / (b - a), 0, 1) * n, i = Math.floor(q); return lerp(r0, r1, Math.min(1, (i + ease(clamp((q - i) * 2.4, 0, 1))) / n)); };
      const lay = (im, a, rad) => { if (!im || a <= 0) return; ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.globalAlpha *= a; if (rad) { ctx.beginPath(); ctx.arc(145, 165, rad, 0, Math.PI * 2); ctx.clip(); } ctx.drawImage(im, 0, 0); ctx.restore(); };
      lay(IMG.ld_hand, over(1.5, 2.1, u)); lay(IMG.ld_fingers, over(3.6, 3.95, u), joint(3.9, 6.1, 29, 98, 4)); if (u > 6.5) lay(IMG.ld_out, 1, joint(6.5, 8.2, 18, 82, 3)); return; }
    scene(name, t, o); const im = IMG.lc_shadow; if (!im) return; // the shadow of the house comes over the grass by itself, and is laughed at, and goes back
    const dy = L === 'c20b_01' ? 14 * over(1, 1.5, u) - 6 * over(1.7, 3, u) + 330 * Math.pow(clamp((u - 8.7) / 2, 0, 1), 1.7) : 310 * (1 - over(3.4, 7.2, u)) + Math.sin(at * .8) * .8;
    ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.drawImage(im, 0, Math.round(dy)); ctx.restore(); }; }
{ let tilt = 0, was = 0; const scene = drawScene; drawScene = (name, t, o = {}) => { // after the dance: first what is left on the floor, and then up from it to who is left at the window
    if (name === 'pem_after') { const at = o.at === undefined ? t : o.at, low = window.CUT_LINE === 'c22b_01', dt = at - was; was = at; if (dt < 0 || dt > .5) tilt = low ? 1 : 0; else tilt = clamp(tilt + (low ? dt * 3 : -dt / 2.2), 0, 1); SCN.pem_after.up = 74 * ease(tilt); }
    return scene(name, t, o); }; }
{ const scene = drawScene; drawScene = (name, t, o = {}) => {
    if (name !== 'pem_ball' || typeof Guests === 'undefined') return scene(name, t, o);
    const at = o.at === undefined ? t : o.at; Ball.step(at); scene(name, t, { ...o, z: (o.z || 0) + Ball.zoom }); Ball.draw(at); }; }

// ---------- who is to be seen in three rooms of the first volume ----------
{ const scene = drawScene; let company = null, walk = 0, was = 0;
  const MARKET = [['lady1', 'gent1', 126, 210, 9], ['mrslong', 'lady3', 142, 258, -7], ['gent2', null, 118, 288, -10], ['officer', 'kitty', 128, 184, 5]]; // who, with whom, where, how fast
  drawScene = (name, t, o = {}) => { scene(name, t, o); const L = window.CUT_LINE || ''; if (typeof Guests === 'undefined' || o.plain) return;
    if (name === 'north_parlour' && /^c3a_1[78]|^c3b_01/.test(L)) { const alone = L === 'c3b_01'; ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      const sit = (im, x, y, s, edge, b) => { if (!im) return; ctx.save(); ctx.beginPath(); edge.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...p)); ctx.clip(); ctx.filter = `brightness(${b})`; ctx.drawImage(im, x, y, im.width * s, im.height * s); ctx.restore(); };
      // each of them behind her own table: whatever is below the edge of it is hidden by it
      const near = [[60, 100], [216, 100], [216, 330], [207, 330], [207, 238], [150, 213], [60, 174]], mid = [[72, 90], [144, 90], [144, 155], [121, 155], [72, 155]], far = [[91, 100], [126, 100], [126, 149], [91, 149]], who = IMG[alone ? 'charlotte_seated' : 'lady_lucas'];
      sit(who, alone ? 158 : 152, 156 + Math.sin(t * .9) * .4, 1.22, near, .84);
      if (alone) { sit(IMG.chair_empty, 104, 157, .3, [[72, 90], [144, 90], [144, 190], [72, 190]], .62); sit(IMG.chair_over, 97, 140, .24, [[91, 100], [126, 100], [126, 154], [91, 156]], .95); }
      else { sit(who, 112, 122 + Math.sin(t * .9) * .25, .56, mid, .62); if (L === 'c3a_18' || L === 'c3a_17') sit(who, 101, 125, .3, far, .42); }
      ctx.restore(); }
    if (name === 'netherfield_window' && L === 'c4b_16') { ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.beginPath(); ctx.rect(60, 60, 100, 138); ctx.clip(); Guests.draw('darcy', 111, 208, { tall: 76, dir: 'N', filter: 'brightness(.4) saturate(.6)', halo: 'rgba(150,190,240,.7)', shadow: false }); ctx.restore(); }
    if (name === 'meryton' && /^c6a_0[1-3]/.test(L)) { const at = o.at === undefined ? t : o.at, dt = at - was; was = at; if (dt > 0 && dt < .5) walk += dt; ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z);
      for (const [a, b, x, y, v] of MARKET.slice().sort((p, q) => p[3] - q[3])) { const n = 52, d = (walk * Math.abs(v) * .5 + y) % (n * 2), down = d < n, yy = y - 20 + (down ? d : n * 2 - d) * .7, k = clamp((yy - 150) / 150, 0, 1), tall = 22 + k * 44, xx = x; // down the street, and up it again
        for (const [id, dx] of [[a, -.19], [b, .21]]) if (id) Guests.draw(id, xx + dx * tall, yy, { tall, dir: down ? 'S' : 'N', walk: walk * .9 + (dx > 0 ? .4 : 0), filter: 'brightness(.72) saturate(.7)' }); }
      ctx.restore(); } }; }

// ---------- how each line is staged ----------
{
  for (const p of DATA3.c22b) if (p.bg === 'pem_breakfast') p.bg = 'pem_small'; // the room itself, not the look into it
  for (const p of DATA3.c23a) if (p.bg === 'i_lamp') p.bg = 'hunsford';           // the lamp is taken down by hand, and then the room is without it
  const of = {}; for (const c of Object.values(DATA3)) for (const p of c) for (const l of p.lines) of[l[0]] = l;
  const at = (s, w, v = .7, r) => ({ s, at: w, v, r }), stage = (id, ex) => Object.assign(of[id][4], ex), run = (c, a, b, ex) => { for (let i = a; i <= b; i++) stage(c + '_' + String(i).padStart(2, '0'), ex); };
  { const to = (first, bg) => { for (const p of Object.values(DATA3).flat()) if (p.lines[0][0] === first) p.bg = bg; }; for (const id of ['c17b_04', 'c17b_11', 'c21b_24']) to(id, 'library_night'); for (const id of ['c19b_10', 'c19b_15']) to(id, 'longbourn_evening'); for (const id of ['c23a_04', 'c23b_01']) to(id, 'longbourn_spring'); to('c22b_01', 'pem_after'); }
  // XVI
  run('c16a', 1, 4, { pic: 'lt_jane' }); stage('c16a_01', { fx: [at('page', 'letters', .6)] }); stage('c16a_02', { fx: [at('page', 'second', .5, 1.1)] }); stage('c16a_05', { fx: [at('creakstep', 'passage', .5)] });
  stage('c16a_07', { fx: [at('chairscrape', 'chair', .4)] }); stage('c16a_09', { fx: [at('clink', 'bottle', .6, .8)] }); stage('c16a_14', { fx: [at('creakstep', 'walked', .5), at('creakstep', 'window', .5, .9)] });
  stage('c16a_11', { pic: 'i_yellow', dark: .08 }); stage('c16a_12', { pic: 'i_yellow2', dark: .2, fx: [at('deep', 'go', .4)] }); stage('c16a_17', { dark: .12 }); stage('c16a_18', { pic: 'i_yard', bare: true, fx: [at('boil', 'boiling', .55), at('clink', 'pail', .6, .6)] });
  stage('c16a_19', { pic: 'i_yard', bare: true, fx: [{ ...at('stamp', 'cross', .6, 1.2) }, at('boil', 'boiling', .4, 1.1)] }); stage('c16a_20', { pic: 'i_yard' }); stage('c16a_21', { pic: 'i_yard', linger: .7, fx: [at('creakstep', 'gentleman', .5, .8)] }); stage('c16b_02', { fx: [at('doorshut', 'gone', .5)] });
  // XVII
  stage('c17a_05', { fx: [at('clink', 'key', .5, 1.6)] }); stage('c17b_01', { fx: [at('rustle', 'linen', .5), at('laugh', 'laughing', .3, 1.2)], dark: .15 }); stage('c17b_03', { fx: [at('whisper', 'gentleman', .3, .6)] }); stage('c17b_04', { fx: [at('laugh', 'voice', .22, 1.1)] }); stage('c17b_10', { fx: [at('laugh', 'warn', .13, .9)] });
  stage('c17b_05', { fx: [at('page', 'books', .5)] }); stage('c17b_09', { pic: 'i_book', fx: [at('page', 'book', .6)] }); stage('c17b_10', { pic: 'i_book' }); run('c17b', 14, 16, { pic: 'i_book' }); stage('c17b_14', { fx: [at('page', 'spread', .6)] });
  stage('c17b_15', { fx: [at('quill', 'scratched', .5)] }); stage('c17b_18', { fx: [at('chairscrape', 'round', .5)] }); stage('c17b_22', { dark: .3, fx: [at('laugh', 'unequal', .1, .62)] }); stage('c17b_25', { fx: [at('stairs', 'stairs', .6)] });
  // XVIII
  run('c18a', 1, 2, { pic: 'lt_terms' }); stage('c18a_01', { fx: [at('page', 'letter', .6)] }); stage('c18a_07', { fx: [at('murmur', 'window', .3)] });
  run('c18a', 9, 12, { pic: 'lt_gard', bare: true }); run('c18b', 1, 5, { pic: 'lt_gard', bare: true }); stage('c18a_09', { fx: [at('page', 'letter', .6)] });
  stage('c18a_08', { fx: [at('deep', 'forgot', .32, 1.2)] }); stage('c18a_11', { pic: 'i_yellow2', bare: true, dark: .16, fx: [at('deep', 'describe', .35)] }); stage('c18a_12', { glimpse: { img: 'g_rooms', word: 'quarter', dur: 2.6 } });
  stage('c18b_02', { pic: 'i_stairs', bare: true, dark: .1, fx: [at('creakstep', 'stairs', .5), at('whisper', 'hair', .22, .7)] }); stage('c18b_03', { pic: 'i_stairs', bare: true, dark: .1 });
  stage('c18b_06', { fx: [at('clock', 'going', .5)] }); stage('c18b_11', { fx: [at('cardput', 'away', .5)] });
  // XIX
  stage('c19b_04', { fx: [at('pour', 'wine', .4)] }); stage('c19b_06', { fx: [at('chairscrape', 'nearer', .6)], dark: .12 }); stage('c19b_08', { fx: [at('chairscrape', 'back', .6, .85)] });
  stage('c19b_14', { fx: [at('doorshut', 'door', .5)] });
  // XX
  stage('c20a_01', { fx: [at('run1', 'chaise', .4, .8)] }); stage('c20b_01', { fx: [at('laugh', 'laughing', .3)] });
  // XXI
  stage('c21a_05', { fx: [at('drywalk', 'stopped', .4)] }); stage('c21a_09', { fx: [at('drywalk', 'walked', .4), at('drywalk', 'beside', .4, 1.1)] }); stage('c21b_01', { fx: [at('plop', 'water', .3, .7)] }); stage('c21b_15', { fx: [at('laugh', 'laughed', .25, .8)] });
  stage('c21b_28', { fx: [at('rustle', 'Lizzy', .4)] });
  // XXII
  stage('c22a_12', { pic: 'i_ribbon', fx: [at('rustle', 'cloak', .5)] }); stage('c22a_13', { fx: [at('chairscrape', 'sat', .5)] }); stage('c22a_19', { pic: 'pem_boy', bare: true, dark: .1, fx: [at('doorshut', 'opened', .3, 1.6)] }); stage('c22a_20', { pic: 'pem_boy', dark: .1 }); stage('c22a_21', { dark: .2 });
  stage('c22a_22', { fx: [at('glasswater', 'water', .6)] }); run('c22a', 23, 30, { bg: 'pem_lady' }); stage('c22a_23', { fx: [at('glasswater', 'lady', .45)] }); stage('c22a_27', { dark: .1 }); stage('c22a_30', { pic: 'pem_hand', dark: .08, linger: .8, fx: [at('glasswater', 'glass', .5, .8), at('deep', 'fingers', .6), at('creakstep', 'unfolding', .45, 1.7), at('creakstep', 'quite', .5, 1.35)] }); stage('c22a_31', { dark: .2, fx: [at('sting', 'screamed', .45), at('splash2', 'house', .6, .7)] });
  run('c22a', 32, 45, { dark: .16 }); stage('c22a_35', { fx: [at('clink', 'chandeliers', .5, 1.5), at('clink', 'another', .5, 1.3)] }); stage('c22a_38', { fx: [at('stumble', 'knees', .5)] }); stage('c22a_39', { fx: [at('land', 'sat', .7)] });
  stage('c22a_42', { fx: [at('laugh', 'laugh', .3)] }); for (const n of [21, 34, 35, 37, 38, 39, 43, 44, 45, 46, 50, 51, 53, 55]) stage('c22a_' + n, { bare: true }); for (const n of [2, 3, 7, 8, 9]) stage('c22q_0' + n, { bare: true }); stage('c22a_51', { dark: .3, fx: [at('glasswater', 'water', .6)] }); stage('c22b_01', { fx: [at('chairscrape', 'chairs', .5), at('clink', 'chandeliers', .4, 1.4)] });
  // XXIII
  stage('c23a_05', { pic: 'i_watch', fx: [at('clock', 'watch', .4)] }); stage('c23a_12', { fx: [at('clink', 'rang', .5, 1.8), at('clink', 'tea', .4, 2)] }); stage('c23b_10', { fx: [at('knock3', 'application', .7)] }); stage('c23b_13', { fx: [at('knock1', 'listened', .35, .8)] });
  // the paintings made for them
  const show = (ns, pic, ex = {}) => { for (const n of ns) stage(n, { pic, bare: true, ...ex }); }, c = (k, ...n) => n.map(x => `${k}_${String(x).padStart(2, '0')}`);
  show(c('c18a', 7, 8), 'br_bride'); show(c('c19b', 1, 2, 3, 4, 5, 8), 'dn_chair'); show(c('c19b', 6, 7), 'dn_chair2'); stage('c19b_09', { pic: 'dn_chair' }); show(c('c19b', 10, 11, 14), 'en_jane');
  show(['c20a_01', 'c20b_04'], 'lc_chaise'); stage('c20a_01', { near: [104, 206, 1.75] }); // the carriage first, coming on; the whole of the drive when she goes
  for (const n of ['c17a_01', 'c17b_02']) stage(n, { pic: 'mrsb_bed', bare: true }); for (const n of ['09', '10', '11', '12']) stage('c23b_' + n, { near: [106, 156, 1.26] }); stage('c23b_14', { linger: 2.8 }); for (const n of ['c20a_02', 'c20b_02', 'c20b_03']) stage(n, { bare: true }); show(['c20a_02B', 'c20b_01'], 'lc_shade'); stage('c20a_02B', { linger: .6, fx: [at('deep', 'shadow', .4, .8)] });
  show(c('c21a', 5, 6, 7, 8, 12, 13, 14), 'pr_stop'); show(c('c21a', 15, 16), 'pr_yes'); stage('c21a_15', { pic: 'pr_word' }); stage('c21a_15', { fx: [at('rustle', 'speak', .4)] });
  show(c('c22a', 38, 39, 40, 41, 42), 'pc_kneel'); stage('c22a_38', { near: [84, 232, 2.2] }); stage('c22a_42', { near: [140, 168, 1.9] }); // Charlotte upon her knees; all three of them; and then Anne show(c('c22a', 46, 48), 'pc_guard'); stage('c22a_46', { fx: [at('glasswater', 'window', .45)] }); show(['c22a_55'], 'pc_bow', { linger: .5 }); for (const n of [22, 23, 24, 25, 27, 28, 29, 30, 31]) stage('c22a_' + n, { bare: true }); stage('c22a_31', { bg: 'pem_ball' }); for (const n of ['02', '03', '07']) stage('c22b_' + n, { bare: true }); show(c('c22b', 8, 9, 10, 11), 'pem_small');
  show(c('c23a', 1, 2), 'wd_two'); show(['c23a_03'], 'nf_day'); show(c('c23a', 13, 14), 'gt_key'); stage('c23a_13', { fx: [at('glasswater', 'gate', .4)] });
  for (const p of Object.values(DATA3).flat()) for (const l of p.lines) if (l[4].mus === undefined) delete l[4].mus;
}

// ---------- the small things to be touched ----------
// a door out of the painted one: the whole leaf of it, or one half. k: how far it is shut (0 to 1), and which side it hangs upon
function leafShut(x, y, w, h, k, hung, half, tint) {
  const c = cutout('leaf' + (half ? 'h' : 'w') + tint, 'pem_door', half ? [46, 40, 63, 312] : [46, 40, 124, 312], (r, g, b, px) => { const q = half && px > 106 ? .55 : 1; return tint === 'press' ? [r * .46 * q, g * .29 * q, b * .2 * q] : [r * .8, g * .76, b * .66]; }); if (!c || k <= 0) return;
  const lw = w * k, lx = hung === 'L' ? x : x + w - lw; ctx.save(); if (hung === 'L') { ctx.translate(lx + lw, y); ctx.scale(-1, 1); } else ctx.translate(lx, y); ctx.drawImage(c, 0, 0, lw, h); rect(0, 0, lw, h, '#000', .5 * (1 - k)); ctx.restore(); rect(hung === 'L' ? lx + lw - 1 : lx, y, 1, h, '#120c08', .8);
}
const shutPress = t => { if (t < 0) return; const k = ease(clamp(t / .62, 0, 1)); rect(30, 14, 156, 356, '#0a0604', k * .7); leafShut(30, 14, 78, 356, k, 'L', 1, 'press'); leafShut(108, 14, 78, 356, k, 'R', 1, 'press'); };
// she goes out, and draws it after her: the door is between us and them
const shutDoor = t => { if (t < 0) return; const k = ease(clamp(t / .68, 0, 1)); leafShut(-6, -70, 228, 574, k, 'L', 0, 'room'); };
// the wooden chair by the shelves is brought forward to the table
function chairRound(t) {
  if (t < 0) return; const E = [[3, 157], [31, 156], [33, 166], [31, 190], [46, 194], [46, 200], [44, 226], [50, 230], [40, 230], [36, 214], [26, 210], [27, 234], [20, 234], [17, 212], [11, 208], [10, 226], [5, 226], [6, 204], [4, 196], [9, 190], [6, 172]], within = (x, y) => { let c = false; for (let i = 0, j = E.length - 1; i < E.length; j = i++) if ((E[i][1] > y) !== (E[j][1] > y) && x < (E[j][0] - E[i][0]) * (y - E[i][1]) / (E[j][1] - E[i][1]) + E[i][0]) c = !c; return c; };
  const im = IMG.lib_night, c = cutout('chair', 'lib_night', [0, 150, 54, 90], (r, g, b, x, y) => within(x, y)); if (!c || !im) return; const k = ease(clamp((t - .05) / 1.1, 0, 1));
  ctx.drawImage(im, 0, 106, 47, 46, 0, 152, 47, 46); ctx.drawImage(im, 0, 238, 47, 34, 0, 198, 47, 34); // the shelves, and the floor, that were behind it
  const z = 1 + .22 * k, x = lerp(0, 6, k), y = lerp(0, 22, k) - Math.abs(Math.sin(t * 13)) * (k < 1 ? 1 : 0); ctx.save(); ctx.filter = `brightness(${1 + .5 * k})`; ctx.drawImage(c, x, 150 + y - (z - 1) * 60, 54 * z, 90 * z); ctx.restore();
}
// the lamp goes up and out of the window; behind it are the bars, the wall over the way, and the sill
function lampDown(t) {
  if (t < 0) return; const im = IMG.i_lamp; if (!im) return; const on = (x, y) => y < 154 ? x > 70 && x < 90 && y > 106 : y < 194 ? x > 60 && x < 100 : y < 212 ? x > 62 && x < 94 : y < 242 ? x > 56 && x < 105 : y < 262 ? x > 68 && x < 92 : y < 288 ? x > 53 && x < 104 : 0;
  if (!CUTOUT.lampGone) { const g0 = document.createElement('canvas'); g0.width = W; g0.height = H; const g = g0.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, W, H), p = d.data, q = new Uint8ClampedArray(p);
    for (let y = 104; y < 292; y++) for (let x = 50; x < 107; x++) { const n = (y * W + x) * 4; if (!(on(x, y) || on(x - 2, y) || on(x + 2, y) || on(x, y - 2) || on(x, y + 2)) || x > 88 && p[n] > p[n + 1] * 1.75 && p[n] > 60) continue;
      const b = y - (x - 60) * .14, low = y > 226 + (x - 56) * .3; let sx, sy = y; if (low) { sx = 161 + (x * 5 + y * 3) % 4; sy = Math.round(y + (sx - x) * .3); } else if (b > 126 && b < 144) { sx = 107 + (x * 5 + y * 3) % 4; sy = Math.round(y + (sx - x) * .14); } else if (x > 80) sx = x + 25; else sx = x + 123; // the sill and the frame; the bar across; and the stones of the wall over the way
      const k = (Math.min(H - 1, sy) * W + sx) * 4; q[n] = p[k]; q[n + 1] = p[k + 1]; q[n + 2] = p[k + 2]; }
    g.putImageData(new ImageData(q, W, H), 0, 0); CUTOUT.lampGone = g0; }
  const l = cutout('lampUp', 'i_lamp', [50, 100, 58, 192], (r, g, b, x, y) => on(x, y) && !(x > 88 && r > g * 1.75 && r > 60) && !(y > 236 && b > 150 && (x < 60 || x > 96 || y > 282 || y < 262)) ? true : 0), k = ease(clamp((t - .1) / 1, 0, 1)); ctx.drawImage(CUTOUT.lampGone, 50, 104, 57, 188, 50, 104, 57, 188); if (k < 1 && l) ctx.drawImage(l, 50, 100 - 330 * k);
}
Object.assign(TOUCH, {
  c16a_08: { say: 'Put down the bottle', at: [174, 240], r: 60, dur: 1.4, fx: [['clink', .42, .7, .8]], // there is a plate waiting for it
    draw(t) { const im = IMG.lambton_inn; if (!im) return; const k = t < 0 ? 0 : ease(clamp(t / .45, 0, 1)); if (k >= 1) return; const b = cutout('bottle', 'lambton_inn', [167, 236, 12, 17], (r, g, b, x, y) => y > 236 && (g > r + 4 || r < 60 && x > 168 && x < 178)); if (!b) return;
      ctx.drawImage(im, 184, 236, 12, 9, 168, 236, 12, 9); rect(169, 244, 10, 6, '#7d8482'); rect(170, 245, 8, 4, '#a9b1ae'); if (t >= 0) { ctx.save(); ctx.globalAlpha = clamp(t * 7, 0, 1); ctx.drawImage(b, 167 + (1 - k) * 12, 236 - (1 - k) * 26); ctx.restore(); } } },
  c16b_01: { say: 'Hold out your hand', face: 'DARCY', vis: 'rest', dur: 1.6, fx: [['rustle', 0, .4]] },
  c17a_04: { say: 'Take the key', at: [178, 222], r: 55, dur: 1.9, fx: [['clink', 0, .6, 1.6], ['clink', .2, .4, 1.9]], // it lies upon the letters; it is taken up, and looked at
    draw(t) { const c = cutout('key', 'qs_key', [12, 8, 37, 82], (r, g, b) => r + g + b < 470); if (!c) return; const k = t < 0 ? 0 : ease(clamp(t / .6, 0, 1)), z = lerp(.17, 1.15, k); ctx.save(); ctx.translate(lerp(177, 108, k), lerp(221, 150, k)); ctx.rotate(lerp(1.25, .12, k)); ctx.globalAlpha = t < 0 ? 1 : clamp((1.85 - t) * 4, 0, 1); if (k > 0) glowAt(0, 0, 70 * k, .16 * k, '255,220,150'); ctx.filter = 'brightness(1.45)'; ctx.drawImage(c, -18.5 * z, -41 * z, 37 * z, 82 * z); ctx.restore(); } },
  c17b_01: { say: 'Shut the press', at: [108, 190], r: 80, dur: 1.7, fx: [['creakstep', 0, .4, 1.3], ['doorshut', .62, .7]], draw(t) { shutPress(t); } },
  c17b_09: { say: 'Touch the ink', pic: 'i_book', at: [80, 100], r: 70, dur: 2, push: 1.7, fx: [['plop', 0, .4, 1.6], ['rustle', .3, .3]], // it comes away upon the finger
    draw(t) { if (t < 0) return; const n = Math.round(26 * ease(clamp((t - .25) / .7, 0, 1))); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) if ((i * 7 + j * 5) % 11 > i / 4) rect(82 + i, 98 + j - i * .34 + Math.sin(i * .5) * .5, 1.05, 1.05, '#17130f', .9 - i * .022); } },
  c17b_18: { say: 'Bring Mary\u2019s chair round', at: [26, 186], r: 60, dur: 1.9, stays: true, draw(t) { chairRound(t); }, fx: [['chairscrape', 0, .7], ['chairscrape', .5, .5, 1.1]] },
  c17b_21: { say: 'Look up', at: [108, 70], r: 80, dur: 2.2, push: 1.5, fx: [['wind', 0, .4]], dark: .2 },
  c18b_06: { say: 'Listen to his watch', face: 'WICK', vis: 'rest', dur: 2.6, fx: [0, .5, 1, 1.5, 2].map(t => ['clock', t, .5]) },
  c19b_05: { say: 'Look at the vacant place', at: [90, 236], r: 50, dur: 1.8, push: 1.4, fx: [['chairscrape', .3, .6]] },
  c19b_09: { say: 'Smile at him', face: 'DARCY', vis: 'smile', dur: 1.8, fx: [['clink', .3, .3, 1.2]] },
  c19b_11: { say: 'Shut the door on them', pic: 'en_jane', at: [116, 87], r: 40, dur: 1.9, fx: [['creakstep', 0, .35, 1.2], ['doorshut', .66, .8]], draw(t) { shutDoor(t); } },
  c21b_14: { say: 'Lean upon the rail', at: [150, 150], r: 60, dur: 2, push: 1.6, fx: [['land', 0, .3, 1.4]] },
  c22a_12: { say: 'Look at the bow', pic: 'i_ribbon', at: [108, 110], r: 70, dur: 1.5, push: 1.6, fx: [['rustle', 0, .5]] },
  c22a_49: { say: 'Turn your back upon the window', at: [131, 188], r: 90, dur: 2, dark: .4, fx: [['rustle', 0, .5], ['splash1', .6, .4, .5]] },
  c22a_54: { say: 'Give him your hand', face: 'DARCY', vis: 'rest', dur: 1.8, fx: [['curtsey', 0, .7]] },
  c23a_11: { say: 'Take down the lamp', pic: 'i_lamp', near: [108, 384, 1.1], at: [79, 184], r: 70, dur: 2, draw(t) { lampDown(t); }, fx: [['clink', .1, .5, .7], ['rustle', .3, .4]] },
  c23b_12: { say: 'Sit quite still', wait: 5, at: [108, 190], r: 0, dur: 1.2, fx: [['creakstep', .1, .5], ['creakstep', .6, .4, .9]] },
});

// ---------- the drawer ----------
{
  const list = KEEPS.list; delete KEEPS.list;
  Object.assign(KEEPS, {
    pails: ['A Green Bottle', 'Out of Mrs. Gardiner\u2019s dressing-case. He put it down.', 'It was never opened. It is a little emptier than it was.'],
    below: ['A Wine-Glass', 'For listening at the floor. Mrs. Bennet lent it.', 'Held to the ear, somebody is still very much amused.'],
    quarter: ['Lydia\u2019s Fan', 'She had it in the front parlour, for a quarter of an hour.', 'It has six days\u2019 dust upon it.'],
    shoot: ['A Feather', 'All of the bird that Mr. Bingley is known to have hit.', 'The bird has been seen since, and does not seem to miss it.'],
    shadow: ['No Compliments', 'Lady Catherine sent none to Mrs. Bennet. This is the card.', 'It is blank on both sides, and very thick.'],
    inattentive: ['A Gate-Latch', 'Somebody lifted it for them. They did not see who.', 'It was lifted from the other side.'],
    room: ['A Wet Glove', 'Left upon the ball-room floor at Pemberley.', 'It has not dried. It is not expected to.'],
    list,
  });
  const ids = ['pails', 'below', 'quarter', 'shoot', 'shadow', 'inattentive', 'room']; KEEP_IDS.splice(KEEP_IDS.indexOf('list'), 0, ...ids); KEEP_GAMES.push(...ids);
  KEEP_AT.length = 0; KEEP_IDS.forEach((k, i) => KEEP_AT.push({ k, x: 34.5 + i % 6 * 29.4, y: 84 + Math.floor(i / 6) * 42, s: 27, w: 29 })); // one-and-thirty things, six to a row
}

// ---------- the order of it ----------
const VOL3 = 'Volume the Third';
CHAPTERS.push(
  { n: 'Chapter the Sixteenth', title: 'The Yellow House', line: 'In which Mr. Darcy puts down the bottle.', vol: VOL3 },
  { n: 'Chapter the Seventeenth', title: 'Immediately Below', line: 'In which Mrs. Bennet is believed.', vol: VOL3 },
  { n: 'Chapter the Eighteenth', title: 'A Quarter of an Hour', line: 'In which Lydia has a new gown.', vol: VOL3 },
  { n: 'Chapter the Nineteenth', title: 'The Vacant Place', line: 'In which Mr. Bingley is only a tenant.', vol: VOL3 },
  { n: 'Chapter the Twentieth', title: 'No Promise of the Kind', line: 'In which Lady Catherine takes no leave.', vol: VOL3 },
  { n: 'Chapter the Twenty-First', title: 'The Little Wooden Bridge', line: 'In which the wood is quite dry.', vol: VOL3 },
  { n: 'Chapter the Twenty-Second', title: 'Room for Two', line: 'In which Miss Darcy gives a ball.', vol: VOL3 },
  { n: 'Chapter the Twenty-Third', title: 'Sit Quite Still', line: 'In which Mr. Darcy will see who it is.', vol: VOL3 });
ROMAN.push('XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII');
let SAID20 = false, SAID22 = false; // heard through in the game; if the game was skipped, it is a scene
FLOW.splice(FLOW.length - 1, 0,
  { card: 15 }, { cut: 'c16a' }, { game: 'pails' }, { cut: 'c16b' },
  { card: 16 }, { cut: 'c17a' }, { game: 'below' }, { cut: 'c17b' },
  { card: 17 }, { cut: 'c18a' }, { game: 'quarter' }, { cut: 'c18b' },
  { card: 18 }, { cut: 'c19a' }, { game: 'shoot' }, { cut: 'c19b' },
  { card: 19 }, { cut: 'c20a' }, { game: 'shadow' }, { cut: 'c20q', only: () => !SAID20 }, { cut: 'c20b' },
  { card: 20 }, { cut: 'c21a' }, { game: 'inattentive' }, { cut: 'c21b' },
  { card: 21 }, { cut: 'c22a' }, { game: 'room' }, { cut: 'c22q', only: () => !SAID22 }, { cut: 'c22b' },
  { card: 22 }, { cut: 'c23a' }, { cut: 'c23b' });
{
  const NEW = [['pails', 'XVI', 'The Number of Horses'], ['below', 'XVII', 'Immediately Below'], ['quarter', 'XVIII', 'Above a Quarter of an Hour'], ['shoot', 'XIX', 'Mr. Bingley Shoots'], ['shadow', 'XX', 'The Wrong Side of the Sun'], ['inattentive', 'XXI', 'Wholly Inattentive'], ['room', 'XXII', 'Room for Two']];
  GAME_LIST.splice(GAME_LIST.indexOf(null), 0, ...NEW); GAME_IDS.length = 0; GAME_IDS.push(...GAME_LIST.filter(Boolean).map(g => g[0]));
  // the four games offered at the ends of chapters belong to those chapters, and are listed with them
  for (const [id, r, after] of [['everybody', 'II', 'tableau'], ['lucas', 'III', 'parlour'], ['soup', 'V', 'devotions'], ['ceremonies', 'VI', 'needle']]) { const g = GAME_LIST.splice(GAME_LIST.findIndex(q => q && q[0] === id), 1)[0]; g[1] = r; GAME_LIST.splice(GAME_LIST.findIndex(q => q && q[0] === after) + 1, 0, g); }
  GAME_LIST.splice(GAME_LIST.indexOf(null), 1); GAME_IDS.length = 0; GAME_IDS.push(...GAME_LIST.map(g => g[0]));
  const at = r => GAME_LIST.findIndex(g => g[1] === r);
  GAMES_PER.splice(0, 9, GAME_LIST.slice(0, at('V')), GAME_LIST.slice(at('V'), at('XI')), GAME_LIST.slice(at('XI'), at('XVI')), NEW);
  // Mr. Darcy came back from London with grey at his temples: from Chapter XIX his face is the other drawing of it
  DATA.ports.push('DARCY2', 'HOST', 'MISSH', 'LYDIA2'); const VS = ['', ...DATA.vis.map(v => '_' + v)];
  const other = who => { const young = {}; let is = false; return on => { if (on === is || !IMG['port/' + who + '2']) return; for (const v of VS) { young[v] = young[v] || IMG['port/' + who + v]; IMG['port/' + who + v] = on ? IMG['port/' + who + '2' + v] : young[v]; } is = on; }; };
  // and Lydia came back from the yellow house with one lock of her hair gone white, of which nobody takes any notice: from Chapter XVIII
  const temples = other('DARCY'), lock = other('LYDIA');
  const step = stepMode; stepMode = (i, from) => { const s = FLOW[i]; if (s.game === 'shadow') SAID20 = false; if (s.game === 'room') SAID22 = false; temples(chapterOf(i) >= 18); lock(chapterOf(i) >= 17); return step(i, from); };
  // a game chosen from the list has the face of its own chapter, whichever chapter was read last
  for (const [id, r] of GAME_LIST.filter(Boolean)) { const g = GAMES[id], ch = ROMAN.indexOf(r); if (g) GAMES[id] = onWin => { if (FREE) { temples(ch >= 18); lock(ch >= 17); } return g(onWin); }; }
  for (const [id, set] of [['shadow', v => { SAID20 = v; }], ['room', v => { SAID22 = v; }]]) { const g = GAMES[id]; if (g) GAMES[id] = onWin => g(() => { set(window.__G.result !== null); onWin(); }); }
}
// somebody who had come to the end when the end was Chapter XV goes on from there
if (!STORE.getItem('tnso_save') && STORE.getItem('tnso_max') === '14') { SAVE.max = 15; SAVE.put(cardStep(15)); }
else if (STORE.getItem('tnso_max') === '14' && BEST.get('fishing')) SAVE.max = 15;

// ---------- the end of the book ----------
End = function () {
  let t = 0; AU.music('longbourn', 2); AU.ambience('none');
  const CRED = ['Adapted from the novella', 'Pride and Prejudice', 'and Things Not Spoken Of,', 'after Jane Austen.', '', 'Pixel art made with PixelLab.', 'Voices made with ElevenLabs.', 'Type: IM Fell, by Igino Marini.'];
  const M = {};
  M.update = dt => { t += dt; };
  M.draw = () => {
    drawScene('pemberley', t * .5, { at: t }); rect(0, 0, W, H, '#0b0907', .5);
    { const g = ctx.createLinearGradient(0, 30, 0, 350); g.addColorStop(0, 'rgba(11,9,7,0)'); g.addColorStop(.12, 'rgba(11,9,7,.72)'); g.addColorStop(.88, 'rgba(11,9,7,.72)'); g.addColorStop(1, 'rgba(11,9,7,0)'); ctx.fillStyle = g; ctx.fillRect(0, 30, W, 320); }
    const a = clamp(t * .5, 0, 1), b = clamp(t * .5 - .8, 0, 1), lit = BEST.total(GAME_IDS);
    txt('The End', W / 2, 92, { align: 'center', size: 30, italic: true, color: INK, a }); rect(W / 2 - 26, 106, 52, .6, GOLD, a * .7);
    CRED.forEach((l, i) => txt(l, W / 2, 136 + i * 15, { align: 'center', size: 11, italic: true, color: '#c8b896', a: b }));
    txt(`${lit} of ${GAME_IDS.length * 3} candles lit`, W / 2, 272, { align: 'center', size: 12, sc: true, color: GOLD, a: b }); { const s = esteem(lit); txt(s, W / 2, 288, { align: 'center', size: Math.min(11, 11 * 190 / measure(s, { size: 11, italic: true })), italic: true, color: '#d8c8a8', a: b }); }
    drawPost();
    if (t > 3 && button({ x: W / 2 - 70, y: 316, w: 140, h: 32 }, 'TO THE TITLE', { size: 14, pulse: true })) go(Title);
  };
  return M;
};

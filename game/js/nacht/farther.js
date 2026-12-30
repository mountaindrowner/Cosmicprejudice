// farther.js: Chapters XI to XV. It was a long way off, and has been coming the whole time; and what it is coming to is the glass between you
// Laid over the game from outside, like the rest. Nothing in it was bought: every picture is made of ones the game had. See design/NACHT.md, "As built (Chapters XI to XV)"
'use strict';

// ---------- small things the five chapters share ----------
const said = id => (DATA.vo[id] || { d: 3 }).d, inCut = (...c) => HA.mode === 'cut' && c.includes(HA.cutId);
const dusk = c => { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = c || '#9298b6'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; const g = ctx.createRadialGradient(W / 2, H * .45, 70, W / 2, H * .45, 250); g.addColorStop(0, 'rgba(4,5,12,0)'); g.addColorStop(1, 'rgba(4,5,12,.34)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); };
// it is night in the games, as everywhere: and it falls on what is seen, not on what is to be read. It is laid down just before the first words of the picture
const DUSK = { manners: '#a6aabf', plan: '#c3c4d0', sea: '#9298b6', fishing: '#9298b6', meadow: '#8791b6', needle: '#8a90b0', matchmaking: '#9298b6', tableau: '#9298b6', everybody: '#9298b6', soup: '#a2a6bc', corner: '#9298b6' }; let fallen = false;
// and every mistake lets it come a step nearer: the light draws in, a board goes, and somebody is at the side of the picture that you are not touching. It goes when the game is over, and it remembers if you have lost
const NEAR = { n: 0, k: 0, t: 9, of: '', lost: {} };
{ const BAD = ['wrong', 'ui_bad', 'stumble', 'sheepwrong'], s0 = AU.sfx; let last = 0;
  AU.sfx = (n, ...a) => { const G = window.__G; if (BAD.includes(n) && HA.mode === 'game' && G && G.state === 'play' && HA.t - last > 1.4) { last = HA.t; NEAR.n = Math.min(4, NEAR.n + 1); NEAR.t = 0; NEAR.left = inp.x > W / 2; const p = NEAR.left ? -1 : 1; HA.sfx('creakstep', { at: .35, vol: .35 + NEAR.n * .14, rate: .74, pan: p * .9, wet: .3 }); if (NEAR.n > 2) HA.sfx('nb_breath', { at: .9, vol: .25 + NEAR.n * .1, pan: p * .7 }); } return s0(n, ...a); };
  NEAR.draw = G => {
    if (NEAR.of !== G) { NEAR.of = G; NEAR.n = Math.min(2, NEAR.lost[G.cfg.id] || 0); NEAR.k = 0; NEAR.t = 9; NEAR.over = false; } if (G.state === 'lose' && !NEAR.over) { NEAR.over = true; NEAR.lost[G.cfg.id] = (NEAR.lost[G.cfg.id] || 0) + 1; } if (G.state === 'win') NEAR.lost[G.cfg.id] = 0; if (G.state !== 'play') return;
    const dt = Math.min(.05, HA.t - (NEAR.at || HA.t)); NEAR.at = HA.t; if (!G.paused) { NEAR.t += dt; NEAR.k = lerp(NEAR.k, NEAR.n, Math.min(1, dt * 1.6)); } const k = NEAR.k; if (k < .02) return;
    const im = IMG.n_edge, a = clamp(Math.min((NEAR.t - .2) * 1.9, (2.5 - NEAR.t) * 1.5), 0, 1); if (im && a > 0 && !HA.soft()) { const h = 262, w = h * im.width / im.height, d = .2 + NEAR.n * .13, l = NEAR.left; const at = NEAR.n > 2 ? NEAR.n * 5 - 32 : w * (d - .5); const off = (1 - ease(a)) * (NEAR.n > 2 ? 120 : 64); gent(NEAR.n > 2 ? 'hand' : '', l ? at - off : W - at + off, 96 + h, h, { flip: !l, a: Math.min(1, a * 4), filter: `brightness(${.3 + NEAR.n * .07})` }); } // the last twice, he holds out his hand
    ctx.save(); const g = ctx.createRadialGradient(W / 2, H * .57, 128 - k * 8, W / 2, H * .57, 250 - k * 8); g.addColorStop(0, 'rgba(3,3,8,0)'); g.addColorStop(1, `rgba(3,3,8,${.2 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  };
}
{ const fall = () => { const G = window.__G; if (fallen || HA.mode !== 'game' || !G || !G.cfg) return; { const q = ctx.getTransform(); if (Math.abs(q.a - K) > .001 || Math.abs(q.b) > .001 || Math.abs(q.e - OX - FX.sx * K) > .6 || Math.abs(q.f - OY - FX.sy * K) > .6) return; } /* words that belong to the picture, and move with it, do not bring it on */ fallen = true; if (DUSK[G.cfg.id]) dusk(DUSK[G.cfg.id]); NEAR.draw(G); }, t0 = txt, b0 = box; txt = (...a) => { fall(); return t0(...a); }; box = (...a) => { fall(); return b0(...a); }; for (const id of Object.keys(GAMES)) also(id, () => ({ guard: () => { fallen = false; return false; }, over: fall })); const b1 = beginFrame; beginFrame = (...a) => { fallen = false; return b1(...a); }; } // once in a picture, and not again for a remark that is laid over it afterwards
// what is said while a scene is stepped into: where the words always are, and what is to be done in gold beneath them
function told(s, gold, t = 9) { const S = { size: 13, italic: true }; box(4, 280, W - 8, H - 286, { fill: '#0c0907' }); const ls = even(s, W - 34, S); ls.forEach((l, i) => txt(l, W / 2, 301 + i * 16, { align: 'center', ...S, color: '#eee4cc', a: clamp(t * 3, 0, 1) })); if (gold) txt(gold, W / 2, 365, { align: 'center', size: Math.min(13.5, 13.5 * 190 / measure(gold, { size: 13.5, italic: true })), italic: true, color: GOLD, a: clamp(t * 2 - .6, 0, 1) }); }
const doors = () => { const tap = inp.tap; inp.tap = false; smallButton(BTN_SKIP, 'SKIP', 10.5); smallButton(BTN_MENU, 'MENU', 10.5); inp.tap = tap; }; // the way out is always there
const holding = () => inp.down && !inRect(inp.x, inp.y, BTNS);
const chance = (i, n) => { const a = Math.sin(i * 127.1 + n * 31.7) * 43758.5; return a - Math.floor(a); };
// the face as glass gives it back: it has no edge at the bottom
const ghosts = {}; const ghost = (n = 'n_peep') => { const im = IMG[n]; if (ghosts[n] || !im) return ghosts[n]; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = im.width; c.height = im.height; g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-out'; const q = g.createLinearGradient(0, c.height * .7, 0, c.height * .97); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); return ghosts[n] = c; };
// a slow change in a room, which nobody remarks upon
const slowly = (scene, pic, from, sec) => HA.wait(from, () => { const s = HA.slow[scene] = { img: pic, k: 0 }; HA.act({ dur: sec, quiet: true, update(dt, a) { s.k = ease(clamp(a.t / sec, 0, 1)); } }); });

// ---------- glass: what a crack looks like, in the window and out of it ----------
function crackLine(p, w = 1.2, a = 1, ink = '#f4fafd') { if (p.length < 2) return; for (const [ww, c, o] of [[w + 1.3, 'rgba(8,14,24,.6)', .8], [w, ink, 0]]) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.lineJoin = 'bevel'; ctx.beginPath(); p.forEach(([x, y], n) => n ? ctx.lineTo(x + o, y + o) : ctx.moveTo(x + o, y + o)); ctx.stroke(); ctx.restore(); } }
function crackStar(x, y, r, seed, a = 1) { for (let n = 0; n < 8; n++) { const b = seed + n * .8 + chance(n, seed) * .5, l = r * (.45 + .8 * chance(n, seed + 3)), k = b + (chance(n, seed + 5) - .5) * .5; crackLine([[x, y], [x + Math.cos(b) * l * .5, y + Math.sin(b) * l * .5], [x + Math.cos(k) * l, y + Math.sin(k) * l]], .8, a); } ctx.save(); ctx.globalAlpha *= a * .8; ctx.strokeStyle = '#eef6fa'; ctx.lineWidth = .7; ctx.beginPath(); for (let n = 0; n <= 6; n++) { const b = seed + n * .8, l = r * .42 * (.8 + .4 * chance(n, seed + 9)); ctx[n ? 'lineTo' : 'moveTo'](x + Math.cos(b) * l, y + Math.sin(b) * l); } ctx.stroke(); ctx.restore(); rect(x - 1, y - 1, 2, 2, '#fff', a); }
// from one place to another, the way a crack goes: never quite straight
function crackTo(a, b, seed) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(d / 13)), nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1), p = []; for (let i = 0; i <= n; i++) { const u = i / n, j = i && i < n ? (chance(i, seed) - .5) * Math.min(9, d * .13) : 0; p.push([lerp(a[0], b[0], u) + nx * j, lerp(a[1], b[1], u) + ny * j]); } return p; }

// ================= XI. The table =================
// Two hundred feet; three hundred in her mother's time. What is sent down it comes back; and it is addressed
FIXED.line.c11a_12 = () => slowly('rosings_table', 'n_rosings', 1.6, 6); // the footmen. They are very well trained
fixed('footmen', 'XI. The footmen are very well trained', { cut: 'c11a', line: 'c11a_12' }, { tip: 'Watch them, while she is talking' });

{ // ax, ay: where the hand has hold of it; rot: so that the arm comes from the side; s: every hand the size of a hand
  const ARMS = [
    { im: 'mn_hand', l: 1, ax: .62, ay: .24, rot: 1.2, s: 1.3 }, { im: 'pl_hold', l: 0, ax: .5, ay: .3, rot: 1.5, s: 1.05 }, { im: 'lb_hand', l: 1, ax: .2, ay: .5, rot: 0, s: 1.12, turn: 1 }, { im: 'sash_rootarm', l: 0, ax: .5, ay: .16, rot: 1.45, s: 1.3 }, { im: 'n_longarm', l: 1, ax: .93, ay: .4, rot: .06, s: 1.5 },
  ], SAY = ['She handed it to the gentleman upon her left.', 'He handed it to the lady upon his.', 'Who handed it on.', 'And on.'];
  const arm = (A, x, y, out) => { const k = A.l ? -1 : 1, flip = A.turn ? !!A.l : !A.l; turned(A.im, x + k * out, y, { ax: A.ax, ay: A.ay, s: A.s, flip, rot: flip && !A.turn ? -A.rot : A.rot }); };
  const salt = (x, y) => { softly(x + 2, y + 13, 24, 9, '8,4,2', .5); turned('so_salt', x, y, { s: 1.5 }); };
  stepIn('c11a_10', {
    open: true, start(S) { Object.assign(S, { n: 0, u: 0, at: 0, w: 0, back: 0, far: 0 }); HA.silence(60); HA.sfx('clink', { vol: .6 }); },
    guard(S, dt, tap) {
      S.w += dt;
      if (S.back) { // it is sent back, and somebody is seeing to it that it arrives
        const was = S.back; S.back += dt; const v = clamp((S.back - 2.2) / 2.6, 0, 1); S.at -= dt * 300 * Math.sin(v * Math.PI); if (was < 2.2 && S.back >= 2.2) { HA.sfx('nb_drag', { vol: .9, to: 2.7 }); }
        if (was < 4.9 && S.back >= 4.9) { HA.sfx('clink', { vol: 1, rate: .8 }); shake(1.4, .25); } for (const k of [5.7, 6]) if (was < k && S.back >= k) HA.sfx('knock1', { vol: .7, rate: 1.5 });
        if (was < 6.6 && S.back >= 6.6) HA.sfx('page', { vol: .8 }); if (S.back > 11 || S.back > 8 && tap) { HA.hush = 0; return 'done'; } return;
      }
      if (S.u > 0) { const was = S.u; S.u += dt * (1.15 + S.n * .12); S.at += dt * 78; if (was < .45 && S.u >= .45) HA.sfx('clink', { vol: Math.max(.12, .75 - S.n * .12), rate: 1 + S.n * .09, wet: S.n * .12 }); if (S.u >= 1) { S.u = 0; S.n++; S.w = 0; if (S.n === 5) HA.sfx('nb_breath', { vol: .5, at: .4 }); } return; }
      if (S.n >= 5) { S.at += dt * 26; if (S.w > 2.6) { S.back = .01; } return; }
      if (tap && S.t > .5 || S.w > 7) { S.u = .001; S.w = 0; HA.sfx('rustle', { vol: .3, rate: 1 - S.n * .07 }); }
    },
    over(S) {
      const a = clamp(S.t * 2.5, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(0, 0, W, 281); ctx.clip(); rect(0, 0, W, 282, '#0b0705'); longTable(-S.at, 1.5);
      const u = ease(clamp(S.u, 0, 1)), Y = 214, UP = 92, slide = S.u > 0 ? clamp((S.u - .5) * 2, 0, 1) : 0, X = n => n < 0 ? 108 : ARMS[n].l ? 84 : 132, n = S.n - 1; // n: whose hand it is in
      if (!S.back) {
        if (n >= 0) { const go = S.u > 0 ? easeIn(clamp((S.u - .5) * 2, 0, 1)) : S.n >= 5 ? easeIn(clamp((S.w - .9) / 1.4, 0, 1)) : 0; arm(ARMS[n], X(n), Y + Math.sin(HA.t * 1.7) * 1.2 + (S.u > 0 ? UP * slide : 0), go * 190); }
        const next = ARMS[S.n], x0 = X(n), x1 = S.n < 5 ? X(S.n) : 108; if (S.u > 0 && next) { const reach = easeOut(clamp(S.u / .4, 0, 1)); arm(next, x1, Y - UP + UP * ease(clamp((S.u - .45) / .55, 0, 1)), (1 - reach) * 190); }
        const p = S.u > 0 ? ease(clamp((S.u - .35) / .25, 0, 1)) : 0, sy = S.u > 0 ? Y - UP * p + UP * ease(clamp((S.u - .45) / .55, 0, 1)) : Y; S.far = S.n >= 5 ? S.w * 34 : 0; salt(lerp(x0, x1, p), sy - 4 - S.far);
      } else {
        const v = ease(clamp((S.back - 2.2) / 2.7, 0, 1)), y = lerp(20, 186, v), A = IMG.mn_arm, s = 1.5, sl = 46, k = clamp((S.back - 1.4) / .8, 0, 1), away = easeIn(clamp((S.back - 6.4) / 1.3, 0, 1)), tapd = [5.7, 6].some(q => Math.abs(S.back - q) < .07) ? 3 : 0;
        if (S.back < 1.4) salt(108, lerp(214 - S.far, 20, clamp(S.back / .8, 0, 1))); // it goes out of the light
        const slip = clamp((S.back - 6.6) * 1.6, 0, 1); if (slip) { const x = 108, py = y + 14 + slip * 22; softly(x, py + 24, 62, 26, '8,4,2', .5); turned('mn_slip', x, py, { s: 1.5, ky: slip }); if (slip >= 1) { const N = KNOWN.name || 'You'; ctx.save(); ctx.translate(x, py + 7); ctx.rotate(-.07); txt('For', 0, -9, { align: 'center', size: 10, sc: true, color: '#3a2414', shadow: false }); txt(N, 0, 10, { align: 'center', size: Math.min(23, 23 * 82 / measure(N, { size: 23, italic: true })), italic: true, color: '#3a2414', shadow: false, a: clamp((S.back - 7.2) * 1.5, 0, 1) }); ctx.restore(); } }
        if (S.back >= 1.4) salt(108, y);
        if (A && k) { const w = A.width * s, x = 108 - w * .66, top = y - 20 - tapd - (1 - k) * 60 - away * 330 - A.height * s; for (let q = top; q > -70; q -= sl * s * .98) ctx.drawImage(A, 0, 0, A.width, sl, x + Math.sin(q * .021 + 1) * 5 * clamp((top - q) / 90, 0, 1), q - sl * s + 2, w, sl * s + 1); ctx.drawImage(A, x, top, w, A.height * s); }
      }
      const g = ctx.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, `rgba(5,3,4,${.72 + S.n * .05})`); g.addColorStop(1, 'rgba(5,3,4,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 200); rect(0, 0, W, 281, '#05060c', S.back ? .12 : S.n * .055); ctx.restore();
      const back = S.back; told(back > 7 ? 'It had been a good while upon the way.' : back > 2.4 ? 'And then it was sent back.' : S.n >= 5 ? 'It went a good deal farther than there were people.' : S.n ? SAY[S.n - 1] : 'An application for the salt had come from a great way down.', back || S.n >= 5 ? '' : S.n ? S.u ? '' : 'Touch, and it is passed on' : 'Touch, and pass it on', back ? 9 : S.w); doors();
    },
    then: sayAgain('c11a_10'),
  });
}
fixed('salt', 'XI. The salt goes down the table, and is sent back', { cut: 'c11a', line: 'c11a_09' }, { tip: 'Go on from here, and pass it on' });

{ // Manners. The slip is always among the orders, and is not to Miss Bennet; and when nothing is to be touched, it is seen whether you will
  const nm = () => KNOWN.name || 'You', here = () => gameIs('manners'); let making = false;
  REWORD.push({ from: 'Miss Bennet,', whole: true, to: () => nm() + ',', when: here }, { from: 'to breakfast.', whole: true, to: 'to bed.', when: here }, { from: 'SWIPE UP: sit up!', to: () => KNOWN.name ? `SWIPE UP: sit up, ${KNOWN.name}!` : 'SWIPE UP: and so must you!', when: here });
  const s0 = shuffled; shuffled = a => { const r = s0(a); if (making && r.includes('slip')) { r.splice(r.indexOf('slip'), 1); r.splice(Math.floor(Math.random() * 3), 0, 'slip'); } return r; };
  also('manners', () => { making = true; HA.wait(0, () => { making = false; }); let c = 0, was = '', told_ = 0, slip = 0; return {
    ready() { making = false; },
    guard(dt, G) { const d = G.dbg ? G.dbg() : {}; if (G.state !== 'play' || G.paused) return false; if (d.id === 'wait' && d.k === 'do' && !(was === 'wait')) { c = .001; HA.sfx('rustle', { vol: .6, rate: .6 }); } else if (c) c += dt; was = d.k === 'do' ? d.id : ''; if (c && d.k === 'after' && !told_) { told_ = 1; HA.wait(.3, () => { if (gameIs('manners')) HA.remark('It had only wished to see whether you would.', 1.7, 250); }); } if (c && d.id !== 'wait') c = 0;
      if (d.id === 'slip' && d.k === 'do' && !slip) { slip = 1; HA.sfx('nb_breath', { vol: .5 }); } return false; },
    over(dt, G) { if (!c || G.state !== 'play') return; const d = G.dbg(), A = IMG.mn_arm; if (!A) return; const s = 1.5, sl = 46, aft = d.k === 'after', out = aft ? ease(clamp(d.t / .3, 0, 1)) : 0, y = lerp(96, 292, easeOut(clamp(c / 2.4, 0, 1))) - out * 330 + Math.sin(HA.t * 9) * .5, w = A.width * s, x = 108 - w * .66, top = y - A.height * s; ctx.save(); ctx.beginPath(); ctx.rect(0, aft ? 60 : 97, W, H); ctx.clip(); ctx.filter = 'brightness(.8)'; for (let q = top; q > -70; q -= sl * s * .98) ctx.drawImage(A, 0, 0, A.width, sl, x + Math.sin(q * .021 + 1) * 5 * clamp((top - q) / 90, 0, 1), q - sl * s + 2, w, sl * s + 1); ctx.drawImage(A, x, top, w, A.height * s); ctx.restore(); },
  }; });
}
fixed('nothing', 'XI. Manners: touch nothing; and the slip of paper', { game: 'manners' }, { tip: 'When she says that nobody has begun' });

// ================= XII. The glass =================
// The star comes in the window nearest him; and after that, wherever you touch, in yours
const STARS = []; let starry = false, falling = 0;
{
  const on = () => inCut('c12a', 'c12q', 'c12b') && starry, b1 = FIXED.begin; let seen = 0;
  FIXED.begin = () => { b1(); if (!['c12a', 'c12q', 'c12b'].includes(HA.cutId)) { STARS.length = 0; starry = false; } falling = 0; if (HA.cutId === 'c12a') { STARS.length = 0; starry = false; } };
  for (const l of ['c12a_06', 'c12a_07', 'c12a_08', 'c12a_09', 'c12q_01']) { const f = FIXED.line[l]; FIXED.line[l] = () => { if (f) f(); if (!starry) { starry = true; seen = HA.t; } }; }
  const f0 = fxUpdate; fxUpdate = dt => {
    if (on() && !OVER) {
      const q = HA.touch; if (q && q.t > seen && !falling) { seen = q.t; if (STARS.length < 16 && q.y < H - 2 && !inRect(q.x, q.y, BTNS)) { STARS.push({ x: q.x, y: q.y, s: STARS.length * 1.7 + 1, t: 0, r: 13 + STARS.length * .9 }); HA.sfx('drycrack', { vol: .42, rate: 1.15 + HA.rand() * .3 }); if (STARS.length === 1) HA.wait(1.1, () => { if (HA.mode === 'cut') HA.remark('That one was not in the window. It is in yours.', 2.6, 60); }); } }
      if (STARS.length) { clipFrame(); STARS.forEach((s, i) => { s.t += dt; const k = easeOut(clamp(s.t * 7, 0, 1)), d = falling ? Math.max(0, HA.t - falling - i * .05) : 0; ctx.save(); if (d) { ctx.translate(s.x, s.y + d * d * 420); ctx.rotate(d * (i % 2 ? 2 : -2)); ctx.translate(-s.x, -s.y); } crackStar(s.x, s.y, s.r * k, s.s, d ? clamp(1.2 - d, 0, 1) : .92); const p = STARS[i - 1]; if (p && !d && Math.hypot(p.x - s.x, p.y - s.y) < 125) { const L = crackTo([p.x, p.y], [s.x, s.y], i), n = Math.max(2, Math.ceil(L.length * clamp((s.t - .12) * 3, 0, 1))); if (s.t > .12) crackLine(L.slice(0, n), .6, .6); } ctx.restore(); }); ctx.restore(); if (falling && HA.t - falling > 2) { STARS.length = 0; starry = false; } }
    }
    f0(dt);
  };
}
fixed('stars', 'XII. A star comes wherever you touch', { cut: 'c12a', line: 'c12a_06' }, { tip: 'Touch the scene here and there' });

// the letters a crack can make: strokes in a square of one by one
const CUTS = { A: [[0, 1, .5, 0, 1, 1], [.2, .62, .8, .6]], B: [[0, 1, 0, 0, .85, .2, .1, .48, .95, .74, 0, 1]], C: [[.95, .15, .4, 0, 0, .5, .4, 1, .95, .85]], D: [[0, 1, 0, 0, .9, .4, .8, .78, 0, 1]], E: [[.9, 0, 0, .05, 0, 1, .9, .95], [0, .5, .7, .47]], F: [[.9, 0, 0, .05, 0, 1], [0, .5, .7, .47]], G: [[.95, .15, .4, 0, 0, .5, .4, 1, .95, .88, .95, .55, .5, .55]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .52, 1, .46]], I: [[.5, 0, .5, 1]], J: [[.8, 0, .76, .8, .4, 1, .05, .8]], K: [[0, 0, 0, 1], [.9, 0, .05, .52, .95, 1]], L: [[0, 0, 0, 1, .9, .96]], M: [[0, 1, .08, 0, .5, .62, .92, 0, 1, 1]], N: [[0, 1, 0, 0, 1, 1, 1, 0]], O: [[.5, 0, 0, .5, .5, 1, 1, .5, .5, 0]], P: [[0, 1, 0, 0, .95, .26, .05, .54]], Q: [[.5, 0, 0, .5, .5, 1, 1, .5, .5, 0], [.6, .68, 1, 1.05]], R: [[0, 1, 0, 0, .95, .26, .05, .54], [.3, .5, .95, 1]], S: [[.95, .12, .3, 0, .05, .28, .9, .68, .6, 1, .05, .88]], T: [[0, .04, 1, 0], [.5, .02, .5, 1]], U: [[0, 0, .05, .75, .5, 1, .95, .75, 1, 0]], V: [[0, 0, .5, 1, 1, 0]], W: [[0, 0, .22, 1, .5, .35, .78, 1, 1, 0]], X: [[0, 0, 1, 1], [1, 0, 0, 1]], Y: [[0, 0, .5, .5, 1, 0], [.5, .5, .5, 1]], Z: [[0, .03, 1, 0, 0, 1, 1, .96]] };
const GLASSES = [[53, 56, 54, 62], [112, 56, 52, 62], [53, 124, 54, 61], [112, 124, 52, 61], [52, 197, 55, 61], [112, 197, 53, 61], [52, 265, 55, 61], [112, 265, 54, 61]]; // the glass of that window; it is the same at Hunsford and at Pemberley
const glassOnly = () => { ctx.beginPath(); for (const r of GLASSES) ctx.rect(...r); ctx.clip(); };
function nameCracks() { // a name, across the two panes under the middle, and never upon the wood
  const n = (KNOWN.name || 'YOU').toUpperCase().replace(/[^A-Z]/g, '') || 'YOU', l = Math.ceil(n.length / 2), one = n.length === 1, out = []; [...n].forEach((c, i) => { const [x, y, w, h] = GLASSES[i < l ? 4 : 5], m = i < l ? l : n.length - l, k = i < l ? i : i - l, cell = (w - 6) / m, lw = Math.min(24, cell - 3.4), x0 = x + 3 + cell * k + (cell - lw) / 2, y0 = y + 9 + chance(i, 4) * 3, lh = h - 19; out.push(CUTS[c].map((s, j) => { let p = []; for (let q = 0; q < s.length; q += 2) { const v = [x0 + s[q] * lw + (chance(q + j, i) - .5) * 1.6, y0 + s[q + 1] * lh + (chance(q + j, i + 7) - .5) * 2.4]; p = p.length ? p.concat(crackTo(p[p.length - 1], v, i * 9 + q).slice(1)) : [v]; } return p; })); }); return out; }
stepIn('c12b_01', {
  open: true, start(S) { S.L = nameCracks(); S.n = 0; S.go = 0; HA.silence(60); HA.sfx('nb_heart', { vol: .5 }); },
  guard(S, dt, tap) {
    const n = S.L.length, at = i => 1.1 + i * Math.min(.62, 3.6 / n); while (S.n < n && S.t > at(S.n)) { HA.sfx('drycrack', { vol: .7, rate: .95 + HA.rand() * .4 }); shake(.7, .12); S.n++; S.last = S.t; } if (!S.full && S.n >= n && S.t > S.last + .7) S.full = S.t;
    if (S.full && !S.v && S.t > S.full + 2.8) { S.v = S.t; HA.voice('c12q_13', { vol: 1 }); } if (S.go) { S.go += dt; if (S.go > .62) { falling = HA.t; HA.hush = 0; return 'done'; } return; }
    if (S.v && (tap && S.t > S.v + 1.2 || S.t > S.v + 8)) { S.go = .001; if (!HA.soft()) HA.sfx('nb_shock', { vol: .55, to: .5 }); }
  },
  over(S) {
    const im = IMG.i_pane2, f = ghost(), a = clamp(S.t * 2, 0, 1); if (!im) return; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, 0, 0, W, H); ctx.globalAlpha = 1; rect(0, 0, W, H, '#04060e', .34 * a);
    ctx.save(); glassOnly(); if (S.full && f) { const k = clamp((S.t - S.full) / 2.6, 0, 1), near = S.go ? 1 + ease(clamp(S.go / .3, 0, 1)) * (HA.soft() ? .1 : .75) : 1 + clamp((S.t - S.full) / 30, 0, .2), s = 1.3 * near; ctx.save(); ctx.globalAlpha = (S.go ? .85 : .5) * k; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(f, 108 - 64 * s, 132 - 60 * s, 128 * s, 128 * s); ctx.restore(); }
    S.L.forEach((ls, i) => { if (i < S.n) { const k = i === S.n - 1 && !S.full ? clamp((S.t - S.last) * 4.5, 0, 1) : 1; ls.forEach((p, j) => { const P = p.slice(0, Math.max(2, Math.ceil(p.length * k))); crackLine(P, 1.05, 1, '#d3dfe6'); P.forEach(([x, y], q) => { const e = q * 3 + i * 11 + j * 5, v = chance(e, 2); if (q && v > .5) { const b = v * 40, l = 3 + chance(e, 6) * 6; crackLine([[x, y], [x + Math.cos(b) * l * .6, y + Math.sin(b) * l * .5], [x + Math.cos(b + .5) * l, y + Math.sin(b + .5) * l]], .5, .55, '#b9c8d2'); } }); }); } }); ctx.restore(); ctx.restore();
    told(!S.full ? 'The crack had not done.' : S.v ? '\u201cWill you come away from the glass?\u201d' : 'She had been looking at it for some time before she saw that it could be read.', S.v && S.t > S.v + 1.8 && !S.go ? 'He was not speaking to Elizabeth' : '', S.v ? S.t - S.v : S.full ? S.t - S.full : S.t); doors();
  },
  then: () => { if (HA.line === 'c12b_01') { AU.say('c12b_01'); if (STARS.length) HA.sfx('shatter', { vol: .3, rate: 1.2 }); } },
});
fixed('read', 'XII. The crack can be read', { cut: 'c12b', line: 'c12b_01' });
FIXED.line.c12b_03 = () => HA.wait(wordTime('c12b_03', 'glazier') + 1.4, () => { if (HA.line === 'c12b_03') HA.remark('The glazier regretted that he could do nothing about yours.', 3.4); });

// The game: there are three of them in the glass
also('pane', () => ({ over(dt, G) {
  if (G.state !== 'play' || !G.dbg) return; const d = G.dbg(), im = ghost(); if (!im || d.i < 2 || d.k === 'fall' || d.k === 'slide' || d.k === 'done') return; const k = clamp((d.i - 2) / 9, 0, 1), a = HA.third = lerp(HA.third || 0, .16 + k * .34, Math.min(1, dt * .8)), s = .4 + k * .62;
  ctx.save(); ctx.beginPath(); ctx.rect(18, 65, 180, 197); ctx.clip(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(im, 108 - 64 * s, 150 - 62 * s + Math.sin(HA.t * .6) * 1.5, 128 * s, 128 * s); ctx.restore();
} }));
fixed('third', 'XII. The Pane: there are three of them in the glass', { game: 'pane' }, { tip: 'From the fourth speech. Look between them' });

// ================= XIII. The plan =================
// Where the room should have been, the drawing goes down. At the bottom of the stair somebody is reading a plan
{
  const HOLE = [82, 108, 54, 54], C = [109, 135], LAST = 4, SAY = ['Where the room should have been, the lines went down into the paper.', 'At the bottom of the stair there was a bench, and somebody upon it with a plan.', 'She had got as far as the stair. There was somebody at the bottom of that, too.', 'They were none of them looking up.', 'The last of them had not Elizabeth\u2019s hands.'];
  function level(L, s, a, dark) { const im = IMG[L >= LAST ? 'n_plan' : 'lt_plan']; if (!im) return; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = s < .95; ctx.translate(C[0], C[1]); ctx.scale(s, s); ctx.drawImage(im, -C[0], -C[1], W, H); ctx.restore(); if (dark > 0) rect(0, 0, W, H, '#04060c', dark * a); }
  stepWhen('c13a_17', () => HA.lineT > wordTime('c13a_17', 'paper') + .7, {
    start(S) { S.z = 0; S.v = 0; S.end = 0; S.step = 0; S.idle = 0; HA.silence(90); HA.sfx('deep', { vol: .7 }); },
    guard(S, dt) {
      if (S.end) { const w = S.end; S.end += dt; if (w < 3.4 && S.end >= 3.4) HA.sfx('nb_breath', { vol: .9, pan: 0 }); if (S.end > 8.4) { HA.hush = 0; AU.sfx('page', .8); return 'done'; } return; }
      S.idle += dt; const h = holding(); S.v = lerp(S.v, h ? .62 : S.idle > 5 ? .3 : .03, Math.min(1, dt * 3)); S.z = Math.min(LAST, S.z + S.v * dt); if (Math.floor(S.z * 4) > S.step) { S.step = Math.floor(S.z * 4); HA.sfx('bootstep', { vol: .6, rate: 1 - S.z * .1, wet: S.z * .16, low: 2600 - S.z * 420 }); } if (S.z >= LAST) { S.end = .001; HA.sfx('nb_door', { vol: .4, rate: .8, wet: .6 }); }
    },
    over(S) {
      const b = Math.min(LAST, Math.floor(S.z)), f = S.z - b, s = Math.pow(4, f), dk = L => L * .07; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); rect(0, 0, W, H, '#000'); level(b, s, 1, lerp(dk(b), dk(b + 1), f));
      if (b < LAST) { const [x, y, w, h] = HOLE, X = C[0] + (x - C[0]) * s, Y = C[1] + (y - C[1]) * s, a = clamp(f * 2.2, 0, 1); ctx.save(); ctx.beginPath(); ctx.rect(X, Y, w * s, h * s); ctx.clip(); ctx.globalAlpha = a; level(b + 1, s / 4, 1, dk(b + 1) + (1 - f) * .5); ctx.globalAlpha = 1; for (const [gx, gy, gw, gh, x1, y1] of [[X, Y, w * s, 9 * s, X, Y + 9 * s], [X, Y, 9 * s, h * s, X + 9 * s, Y]]) { const g = ctx.createLinearGradient(X, Y, x1, y1); g.addColorStop(0, `rgba(4,4,8,${.8 * (1 - f) * a})`); g.addColorStop(1, 'rgba(4,4,8,0)'); ctx.fillStyle = g; ctx.fillRect(gx, gy, gw, gh); } ctx.restore(); }
      dusk(); const e = S.end, im = IMG.n_peep; if (e > 3 && im) { const k = easeOut(clamp((e - 3.4) / 1.6, 0, 1)), q = clamp((e - 3) / 1.2, 0, 1); { const g = ctx.createLinearGradient(0, 0, 0, 270); g.addColorStop(0, `rgba(2,3,6,${.96 * q})`); g.addColorStop(.6, `rgba(2,3,6,${.8 * q})`); g.addColorStop(1, 'rgba(2,3,6,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 270); } const z = 1.7; ctx.save(); ctx.translate(W / 2, -112 + k * 194 + Math.sin(HA.t * .8)); ctx.rotate(Math.PI); ctx.filter = 'brightness(.72)'; ctx.drawImage(im, -64 * z, 0 - 64 * z, 128 * z, 128 * z); ctx.restore(); }
      ctx.restore(); if (e > 7.9) rect(0, 0, W, H, '#000', clamp((e - 7.9) * 3, 0, 1));
      const i = Math.min(LAST, Math.floor(S.z + .35)); told(e > 3.6 ? `And there was somebody at the top of it, looking down, to see how far you had got${KNOWN.name ? ', ' + KNOWN.name : ''}.` : SAY[i], e ? '' : S.z < .5 ? 'HOLD, and go down' : 'Farther', 9); doors();
    },
  });
}
fixed('deeper', 'XIII. What is at the bottom of the stair', { cut: 'c13a', line: 'c13a_17' }, { tip: 'Hold, and go down' });

{ // She feels for the stairs, through the back of the paper. They go down, one, and one, and one. And something comes up
  const d = TOUCH.c13b_07, was = d.draw, n0 = d.fx.length; d.dur = 7.6; d.fx = d.fx.slice(0, n0); for (let i = 0; i < 5; i++) d.fx.push(['bootstep', 2.9 + i * .42, .28 + i * .1, .62]); d.fx.push(['rustle', 5.1, .8, .5]);
  d.draw = t => {
    if (t < 2.4) return was(t); const up = Math.floor((t - 2.9) / .42), im = IMG.n_relief;
    for (let i = 0; i < 5; i++) { const a = 4 - i >= up ? 1 - clamp((t - 2.4) * 1.2, 0, .75) : 0, hot = 4 - i === up ? 1 : 0; if (!a && !hot) continue; const x = 88 + i * 5, y = 110 + i * 10, w = 38 - i * 4; ctx.save(); ctx.translate(x, y); ctx.transform(1, -.23, .3, 1, 0, 0); rect(1, -1, w - 2, 1, '#f4f2ee', (hot || a) * .4); rect(0, 0, w, 1.4, '#f8f7f4', (hot || a) * (hot ? .95 : .6)); for (let q = 0; q < 4 + hot * 3; q++) rect(q * .5, 1.4 + q, w - q, 1, '#2e2a38', (hot || a) * (.42 - q * .055)); ctx.restore(); } // each step is pressed, from the other side
    if (t > 5 && im) { const k = ease(clamp((t - 5) / 1.5, 0, 1)), s = .62 + k * .1; if (t < 5.3) HA.silence(3); ctx.save(); ctx.globalAlpha = k * clamp((7.6 - t) * 4, 0, 1); ctx.drawImage(im, 108 - 64 * s, 134 - 66 * s, 128 * s, 128 * s); ctx.restore(); }
  };
}
FIXED.line.c13b_08 = () => HA.wait(.8, () => { if (HA.line === 'c13b_08' && HA.before === 'c13b_07') HA.remark('She did not turn it back again.', 3); });
fixed('underpaper', 'XIII. She feels for the stairs', { cut: 'c13b', line: 'c13b_07' }, { tip: 'Do as you are asked, and wait' });

{ // The Third Sheet. One of the rooms upon it is yours, and it is occupied
  const nm = (a, b) => () => KNOWN.name ? a.replace('$', KNOWN.name) : b, ROOMS = { 'Not a cupboard': nm('$', 'You'), 'Carpet to here only': nm('$, asleep', 'You, asleep'), 'Not on the plan': nm('$\u2019s bed', 'Your bed') }, w0 = wrap; wrap = (s, ...a) => w0(ROOMS[s] ? ROOMS[s]() : s, ...a);
  REWORD.push({ from: 'Here I put down my pen.', whole: true, to: 'You need not get up.', when: () => gameIs('plan') });
}
fixed('yourroom', 'XIII. The Third Sheet: one of the rooms is yours', { game: 'plan' }, { tip: 'Read what is written in the rooms' });

// ================= XIV. The sea =================
FIXED.line.c14b_02 = () => slowly('i_yellow2', 'n_yellow', 1.2, 3.6); // the gentleman to whom he was under the greatest obligations is at home
fixed('athome', 'XIV. The gentleman is at home', { cut: 'c14b', line: 'c14b_02' }, { tip: 'Look at the windows' });

{ // The Sea Stood Up. Beside Lydia's stone there is another; and before they run, everybody looks at you
  const i0 = img; img = (n, x, y, o) => {
    if (n === 's_stone' && gameIs('sea') && G_().state === 'play') { const d = G_().dbg(), t = HA.stone = d.told && HA.stoneOf ? HA.stone + 1 / 60 : 0, N = KNOWN.name || 'YOU', s = N.toUpperCase().slice(0, Math.floor(t * 5)); i0(n, x - 47, y + 3, { s: .88 }); if (s) { const f = { size: Math.min(9, 9 * 34 / measure(N.toUpperCase(), { size: 9, sc: true })), sc: true }; txt(s, x - 47 + 31, y + 27, { align: 'center', ...f, color: '#22241e', shadow: false, a: .92 }); } }
    return i0(n, x, y, o);
  };
  const G_ = () => window.__G;
  also('sea', () => { HA.stone = 0; HA.stoneOf = false; let had = null, turned_ = false, said_ = 0; return { guard(dt, G) {
    const d = G.dbg ? G.dbg() : null; if (!d || G.state !== 'play' || G.paused) return false; const on = d.things.some(q => q[0] === 'stone'); if (had && !on && d.note) HA.stoneOf = true; had = on; // (she has written it down)
    if (HA.stone > 1.3 && !said_) { said_ = 1; HA.sfx('nb_scratch', { vol: .5, to: 1.4 }); HA.remark('There was a second stone beside it, and not so new.', 3.2, 250); }
    if (d.k === 'turn' && !turned_) { turned_ = true; HA.stare = true; HA.silence(1.7); HA.wait(1.7, () => { HA.stare = false; }); } return false;
  } }; });
}
fixed('stone', 'XIV. The Sea Stood Up: the other stone', { game: 'sea' }, { tip: 'Touch Lydia\u2019s stone, and look beside it' });

// The sea in the breakfast-room: it is level; it goes behind the chairs and up the legs of the table, and over the cloth; and what is under it may be seen for a while (n_seamap says how high each point of the picture stands above the floor: tools/nacht_mud.py)
const SEA = (() => {
  const Y0 = 96, HH = H - Y0, M = { deep: 0 }; let cv, g, out, src, T, sh, na, nb, last = -1, t = 0;
  const size = y => Math.max(.3, .53 + .0032 * (y - 233)), read = im => { const c = canvasOf(W, H), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, W, H); return q.getImageData(0, 0, W, H).data; };
  function make() {
    if (cv) return true; if (!IMG.n_seamap || !IMG.longbourn_breakfast) return false; src = read(IMG.longbourn_breakfast); const m = read(IMG.n_seamap); cv = canvasOf(W, H); g = cv.getContext('2d'); out = g.createImageData(W, HH);
    [T, sh, na, nb] = [0, 0, 0, 0].map(() => new Float32Array(W * H));
    for (let y = Y0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, far = .6 / size(y); T[i] = m[i * 4] / 2; sh[i] = Math.max(0, 1 - Math.hypot(x - 44, (y - 250) * .8) / 96); na[i] = (x - 108) * .07 * far + y * .62 * far + 1.4 * Math.sin(x * .05 + y * .09); nb[i] = (x - 108) * .13 * far - y * far + 1.8 * Math.sin(y * .17 * far + x * .04); }
    return true;
  }
  function paint() {
    const d = out.data, L = M.deep, sw = Math.min(1, L / 7); d.fill(0);
    for (let x = 0; x < W; x++) {
      let top = -1; const Lx = L + sw * (.8 * Math.sin(t * 1.5 + x * .06) + .5 * Math.sin(t * 2.3 - x * .17));
      for (let y = Y0; y < H; y++) {
        const i = y * W + x, o = ((y - Y0) * W + x) * 4; if (T[i] >= Lx) { top = -1; if (T[i] < Lx + 4 && L > 3) { d[o + 2] = 8; d[o + 1] = 6; d[o + 3] = 96; } continue; }         // and wet a little above it
        if (top < 0) top = y; const under = y - top, v = Math.sin(na[i] + t * .9) + Math.sin(nb[i] - t * 1.2) * .8, deep = Lx - T[i], see = .74 * Math.exp(-deep / 30), sx = clamp(x + Math.round(Math.sin(y * .5 + t * 2.4) * Math.min(1.7, deep * .06)), 0, W - 1), j = (y * W + sx) * 4;
        let r = 9 + sh[i] * 14, gg = 40 + sh[i] * 34, b = 43 + sh[i] * 28; if (v > 1.5) { r += 34; gg += 48; b += 44; } else if (v > .9) { r += 9; gg += 17; b += 16; } else if (v < -1.1) { r *= .7; gg *= .74; b *= .78; }
        const ry = Math.max(0, top - 1 - Math.round(under * 1.1)), rx = clamp(x + Math.round(Math.sin(under * .8 + t * 2.6 + x * .02) * Math.min(2, under * .2)), 0, W - 1), q = (ry * W + rx) * 4, k = .34 * Math.max(0, 1 - under / 46) * (1 - see * .7);
        if (under === 0 && ((x * 5 + Math.floor(t * 3)) % 9 < 6)) { r = 96; gg = 142; b = 134; }
        d[o] = (r * (1 - see) + src[j] * .8 * see) * (1 - k) + src[q] * k; d[o + 1] = (gg * (1 - see) + src[j + 1] * .92 * see) * (1 - k) + src[q + 1] * k; d[o + 2] = (b * (1 - see) + src[j + 2] * .95 * see) * (1 - k) + src[q + 2] * k; d[o + 3] = 255;
      }
    }
    g.clearRect(0, 0, W, H); g.putImageData(out, 0, Y0);
  }
  M.to = (v, dt) => { M.deep = v; t += dt; };
  M.draw = () => { if (M.deep < .3 || !make()) return; if (Math.abs(t - last) > .06) { last = t; paint(); } ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.drawImage(cv, 0, 0); ctx.restore(); };
  const d0 = drawScene; drawScene = (name, tt, o) => { d0(name, tt, o); if (M.deep && name === 'longbourn_breakfast' && HA.mode === 'cut') M.draw(); };
  const b0 = FIXED.begin; FIXED.begin = () => { b0(); M.deep = 0; };
  return M;
})();
// Kitty had not been there. The water comes up in the room, and then it is over your head; there are fish in it; and one of them is asleep, or would like it to be thought so
stepWhen('c14b_04', () => HA.lineT > said('c14b_04') - .1, {
  start(S) { Object.assign(S, { l: 0, u: 0, held: 0, breaths: 0, was: false, near: 0, bub: [], end: 0, still: 0 }); HA.silence(60); HA.sfx('glasswater', { vol: .8 }); HA.sfx('splash2', { vol: .35, rate: .6, low: 900 }); },
  guard(S, dt) {
    if (S.end) { S.end += dt; SEA.to(118 * (1 - easeIn(clamp((S.end - .45) / 1.9, 0, 1))), dt); if (S.end > 2.5) { SEA.to(0, 0); HA.hush = 0; return 'done'; } return; } SEA.to(118 * ease(clamp(S.t / 4.3, 0, 1)), dt); S.l = easeIn(clamp((S.t - 3.7) / .95, 0, 1)); if (S.l > 0 && !S.shut) { S.shut = 1; HA.sfx('splash2', { vol: .5, rate: .5, low: 700 }); } const h = holding(); for (const b of S.bub) { b.t += dt; b.y -= (26 + b.s * 9) * dt; b.x += Math.sin(b.t * 5 + b.s * 9) * .35; } S.bub = S.bub.filter(b => b.y > H * (1 - S.l) + 4);
    if (S.t < 4.8) return; S.u += dt; if (h) S.held += dt; else { S.puff = (S.puff || 0) - dt; if (S.puff <= 0) { S.puff = .9; S.breaths++; HA.sfx('plop', { vol: .5, rate: .7 + HA.rand() * .3 }); for (let i = 0; i < 9; i++) S.bub.push({ x: (S.x || 108) + HA.rand() * 16 - 8, y: Math.min(H - 6, (S.y || 330) + HA.rand() * 10), s: 1 + HA.rand() * 2.4, t: HA.rand() * 3 }); S.near = Math.min(1, S.near + .13); } } if (h) { S.x = inp.x; S.y = inp.y; }
    const beat = Math.floor(S.u * (h ? 1.1 + S.held * .09 : 1)); if (beat !== S.beat) { S.beat = beat; HA.sfx('nb_heart', { vol: .5 + Math.min(.4, S.held * .05), to: .8 }); } if (S.u > 11.5) { S.end = .001; HA.sfx('splash2', { vol: .8, rate: .8 }); }
  },
  over(S) {
    const k = S.end ? 1 - ease(clamp(S.end / .7, 0, 1)) : S.l, top = H - (H + 14) * k, edge = x => top + Math.sin(HA.t * 3 + x * .045) * 3 + Math.sin(HA.t * 4.7 - x * .11) * 1.4; if (k <= 0) return; ctx.save(); ctx.beginPath(); ctx.moveTo(0, H + 20); for (let x = 0; x <= W; x += 4) ctx.lineTo(x, edge(x)); ctx.lineTo(W, H + 20); ctx.clip(); const g = ctx.createLinearGradient(0, top, 0, H); g.addColorStop(0, 'rgba(18,66,68,.8)'); g.addColorStop(.5, 'rgba(14,58,60,.86)'); g.addColorStop(1, 'rgba(5,22,28,.95)'); ctx.fillStyle = g; ctx.fillRect(0, top, W, H + 20);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = 20 + i * 52 + Math.sin(HA.t * .4 + i) * 12, q = ctx.createLinearGradient(0, top, 0, 300); q.addColorStop(0, `rgba(150,220,200,${.1 + .04 * Math.sin(HA.t + i * 2)})`); q.addColorStop(1, 'rgba(150,220,200,0)'); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + 22, top); ctx.lineTo(x + 60, 300); ctx.lineTo(x - 14, 300); ctx.fill(); } ctx.restore();
    if (IMG.fi_trout) for (let i = 0; i < 3; i++) { const v = (HA.t * (.05 + i * .013) + i * .37) % 1; swim(i % 2 ? 'fi_trout2' : 'fi_trout', lerp(-40, W + 40, v), 120 + i * 62, { s: .3, flip: true, t: HA.t + i, dark: .7, tone: '#0c3436', a: .7 * clamp(S.u, 0, 1) }); }
    // the large one. It goes by; and wherever you have breathed, it stops
    if (S.u > .6 && !S.end) { const v = clamp((S.u - .6) / 10.2, 0, 1), s = 1.35 + S.near * .55, x = lerp(W + 150 * s * .7, -170, v < .5 ? easeOut(v * 2) * .56 : .56 + easeIn((v - .5) * 2) * .44), y = 176 + Math.sin(HA.t * .7) * 4; swim('fi_kin1', x, y, { s, t: HA.t * .55, amp: .5, dark: Math.round((.58 - S.near * .3) * 12) / 12, tone: '#0d3a3c' }); }
    for (const b of S.bub) { ctx.strokeStyle = 'rgba(214,240,232,.8)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(b.x, b.y, b.s, 0, 7); ctx.stroke(); rect(b.x - b.s * .4, b.y - b.s * .5, 1, 1, '#fff'); } ctx.restore();
    if (top > -8) for (let x = 0; x < W; x++) { const y = Math.round(edge(x)); rect(x, y - 2, 1, 2, '#0a2426', .55); rect(x, y, 1, 1, '#a9cfc4', .8); rect(x, y + 1, 1, 3, '#5d9a90', .4); } // the skin of the water, as it goes by the eye
    if (S.t > 4.2 && !S.end) { const s = holding() ? S.held > 4 ? 'It is listening' : 'Hold it' : S.breaths > 2 ? 'It heard that. HOLD the glass' : 'HOLD the glass, and do not breathe'; ctx.save(); ctx.globalAlpha = clamp((S.t - 4.2) * 2, 0, 1); told('Kitty had not been there. You were.', S.t > 5 ? s : ''); ctx.restore(); }
    doors();
  },
});
fixed('breath', 'XIV. Kitty had not been there', { cut: 'c14b', line: 'c14b_04' }, { tip: 'Let her finish; then hold your breath' });

// the shadow which a thing throws upon what it is laid against
const shades = new Map(), shadeOf = im => { if (!im) return im; if (!shades.has(im)) { const c = canvasOf(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05060a'; g.fillRect(0, 0, c.width, c.height); shades.set(im, c); } return shades.get(im); };
// ================= XV. The old family =================
// They are very little trouble. The door which was shut is a little way open
stepIn('c15a_17', {
  open: true, start(S) { Object.assign(S, { g: 0, shut: 0, wait: 1.4, w: 0, force: 1 }); HA.silence(70); HA.sfx('nb_door', { vol: .8, at: 1.1 }); },
  guard(S, dt) {
    S.w += dt; if (S.end) { S.end += dt; if (S.end > 2.6) { HA.hush = 0; return 'done'; } return; } const h = holding(), max = [13, 34, 64][S.shut];
    if (S.wait > 0) { S.wait -= dt; return; } if (h && S.w > 1.6) { if (S.g > 0 && !S.push) { S.push = true; HA.sfx('creakstep', { vol: .5, rate: .7 }); } S.g -= dt * [26, 24, 24][S.shut]; } else { S.push = false; S.g = Math.min(max, S.g + dt * [9, 17, 30][S.shut]); }
    if (S.g <= 0 && h) { S.g = 0; S.shut++; HA.sfx('doorshut', { vol: .8, rate: .9 }); shake(1.4, .2); S.wait = S.shut < 3 ? 1.6 : 0; S.push = false; if (S.shut >= 3 || S.w > 26) S.end = .001; else HA.sfx('nb_door', { vol: .7, at: 1.3, rate: 1 + S.shut * .1 }); } else if (S.g < 0) S.g = 0;
    if (S.w > 22 && !h) { S.other = true; S.g -= dt * 60; if (S.g <= 0) { S.g = 0; HA.sfx('doorshut', { vol: 1 }); shake(2, .3); S.end = .001; } } // if you will not, somebody will
  },
  over(S) {
    const im = IMG.pem_door, a = clamp(S.t * 2.5, 0, 1); if (!im) return; const x0 = 44, y0 = 38, w = 127, h = 316, g = S.g, lw = w - g; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, 0, 0, W, H); ctx.globalAlpha = 1;
    if (g > .3) {
      rect(x0, y0, g + 1, h, '#050406'); const q = ctx.createLinearGradient(x0, 0, x0 + g, 0); q.addColorStop(0, 'rgba(0,0,0,.2)'); q.addColorStop(1, 'rgba(0,0,0,.75)'); ctx.fillStyle = q; ctx.fillRect(x0, y0, g, h);
      const f = ghost(); if (f && S.shut >= 1) { const k = ease(clamp((g - (S.shut > 1 ? 9 : 15)) / 12, 0, 1)); ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, g, h); ctx.clip(); ctx.globalAlpha *= k; ctx.filter = `brightness(${S.shut > 1 ? 1.05 : .7})`; ctx.drawImage(f, x0 + g * .5 - 112 - (1 - k) * 20, 54, 164, 164); ctx.restore(); } // half of a face, close to the edge: it looks at you, and not at the door
      ctx.drawImage(im, x0, y0, w, h, x0 + g, y0, lw, h); rect(x0 + g, y0, lw, h, '#05060c', .22 * clamp(g / 30, 0, 1)); rect(x0 + g, y0, 1.4, h, '#16161c');
      if (S.shut >= 1) { const r = clamp((g - 5) / 9, 0, 1), E = x0 + g; if (r > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, W, h); ctx.clip(); for (const [m, y, late] of [[IMG.n_grip_l, 118, 0], [IMG.n_grip_r, 214, .25]]) { const v = clamp((r - late) / (1 - late), 0, 1), dark = shadeOf(m); if (v <= 0 || !m) continue; for (const [pic, dx, dy, al] of [[dark, 2, 4, .5], [m, 0, 0, 1]]) { ctx.save(); ctx.globalAlpha *= al; ctx.translate(E - 10 - (1 - ease(v)) * 46 + dx, y + 36 + dy); ctx.rotate(-Math.PI / 2); ctx.drawImage(pic, 0, 0); ctx.restore(); } } const d = ctx.createLinearGradient(E - 27, 0, E + 3, 0); d.addColorStop(0, 'rgba(5,4,6,0)'); d.addColorStop(.5, 'rgba(5,4,6,.96)'); d.addColorStop(.62, 'rgba(5,4,6,.96)'); d.addColorStop(1, 'rgba(5,4,6,0)'); ctx.fillStyle = d; ctx.fillRect(E - 27, y0, 30, h); ctx.restore(); } } // round the edge of it
    }
    rect(0, 0, W, H, '#070a14', .3 * a); ctx.restore();
    told(S.end ? S.other ? 'It was shut by somebody else, from the other side.' : 'They were very little trouble.' : S.shut >= 2 ? 'They only wished to see who it was.' : S.shut ? 'It was opened again.' : 'The door had been shut. It was now a little way open.', S.end || S.w < 1.4 ? '' : 'HOLD the door, and shut it', S.t); doors();
  },
  then: sayAgain('c15a_17'),
});
fixed('oldfamily', 'XV. They are very little trouble', { cut: 'c15a', line: 'c15a_16C' }, { tip: 'Go on from here, and shut the door' });

FIXED.line.c15a_18 = () => slowly('i_gallery', 'n_gallery', Math.max(2, said('c15a_18') - 1.4), 1.8); // and then they met the original, on their way to the river
fixed('gallery', 'XV. He is not in his picture', { cut: 'c15a', line: 'c15a_18' }, { tip: 'Let her finish, and look at it again' });

{ // In the water there are her uncle, her aunt, the little dog; and where Mr. Darcy should be there is somebody. He has farther to come than they have
  const d0 = drawScene; let cv = null, key = ''; const LINES = ['c15a_21', 'c15a_22', 'c15a_23', 'c15a_24', 'c15a_25', 'c15a_26', 'c15a_27', 'c15a_28', 'c15a_29']; let h = 0, at = 0;
  drawScene = (n, t, o) => {
    const i = LINES.indexOf(HA.line); if (n !== 'pem_water' || !inCut('c15a') || i < 0 || !IMG.pem_water || !IMG.n_edge) { if (n !== 'pem_water') h = at = 0; return d0(n, t, o); }
    const dt = Math.min(.1, HA.t - (at || HA.t)); at = HA.t; h = Math.min(60 + i * 9, h ? h + dt * 7 : 52); const H1 = Math.round(h), k = Math.round(clamp((h - 52) / 8, 0, 1) * 8) / 8, real = IMG.pem_water;
    if (key !== H1 + '|' + k) { key = H1 + '|' + k; if (!cv) { cv = document.createElement('canvas'); cv.width = 216; cv.height = 384; } const g = cv.getContext('2d'), e = IMG.n_edge, w = H1 * e.width / e.height; g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.filter = 'none'; g.drawImage(real, 0, 0); g.save(); g.beginPath(); g.rect(0, 213, 216, 171); g.clip(); g.globalAlpha = .8 * k; g.filter = 'brightness(1.25) sepia(.25) hue-rotate(70deg)'; g.translate(106, 271 - H1); g.scale(1, -1); g.drawImage(e, -w / 2, -H1, w, H1); g.restore(); }
    IMG.pem_water = cv; try { d0(n, t, o); } finally { IMG.pem_water = real; }
  };
}
fixed('water', 'XV. Who is in the water', { cut: 'c15a', line: 'c15a_21' }, { tip: 'Look where he ought to be. It takes its time' });

// Mr. Gardiner goes fishing; and so does somebody else. The bait is very well chosen
REWORD.push({ from: 'TAP the water to cast again.', to: 'There is something else in the water.', when: () => gameIs('fishing') && HA.lure });
also('fishing', () => { let L = null, done = false; HA.lure = false; const BAIT = ['GO ON', 'CONTINUE']; return {
  guard(dt, G) {
    if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg();
    if (!done && !L && d.i === 2 && d.k === 'aim' && d.t > .7) { L = { t: 0, x: 118, y: -30, out: 0, s: BAIT[0] }; HA.held(70); HA.silence(30); HA.sfx('plop', { vol: .5, rate: 1.4, at: 1.5 }); }
    HA.lure = !!L; if (!L) return false; if (tapped() && inp.x > 190 && inp.y < 26) return false; /* it can always be put down */ L.t += dt; const tap = tapped() ? { x: inp.x, y: inp.y } : null; inp.tap = false; const nib = Math.max(0, Math.sin(L.t * 2.1) - .93) * 60;
    if (!L.out) { L.y = lerp(-30, 206, easeOut(clamp(L.t / 2.2, 0, 1))) - nib; if (tap && L.t > 1.4 && Math.abs(tap.x - L.x) < 60 && Math.abs(tap.y - L.y) < 26) { L.out = .001; L.took = true; HA.sfx('splash2', { vol: .9 }); HA.sfx('nb_drag', { vol: .8, rate: 1.7, to: 1 }); shake(7, .5); } else if (L.t > 9) { L.out = .001; } return true; }
    L.out += dt; if (L.took) { L.y -= dt * 900; if (L.out > 1.1 && !L.v) { L.v = true; HA.voice('g_fi_d2', { vol: 1 }); } if (L.out > (HA.soft() ? 1.4 : 2.7) && !L.r) { L.r = true; HA.remark('You were looked at, and put back.', 2.8, 120); } if (L.out > 4.2) { L = null; done = true; HA.hush = 0; return false; } } else { L.y -= dt * 90; if (L.out > .5 && !L.r) { L.r = true; HA.remark('You have thought better of it. There is no hurry.', 3, 120); } if (L.y < -40) { L = null; done = true; HA.hush = 0; return false; } } return true;
  },
  over() {
    if (!L) return; if (L.took && L.out > .35) { rect(0, 0, W, H, '#020506', clamp(Math.min((L.out - .35) * 8, (3.9 - L.out) * 2.4), 0, 1)); const u = L.out - 1.15, im = !HA.soft() && IMG.n_face2; if (im && u > 0 && u < 1.5) { const z = .9 + u * .2; ctx.save(); ctx.globalAlpha *= clamp(Math.min(u * 5, (1.5 - u) * 3), 0, 1); ctx.filter = 'sepia(.6) hue-rotate(95deg) brightness(.62)'; ctx.drawImage(im, (W - W * z) / 2, (H - H * z) / 2, W * z, H * z); ctx.restore(); if (!L.f) { L.f = true; HA.sfx('nb_dead', { vol: 1, to: 1.6 }); shake(2, .4); HA.buzz(60); } } return; } const sw = Math.sin(L.t * 1.3) * .07, w = 118, hh = 32, turn_ = .82 + .18 * Math.cos(L.t * .9); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 32); ctx.rect(0, 60, W, H); ctx.clip(); /* behind the words, and not across them */ ctx.translate(L.x, -20); ctx.rotate(sw); const y = L.y + 20; ctx.strokeStyle = '#f2ecd8'; ctx.globalAlpha = .9; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, y - hh / 2); ctx.stroke(); ctx.globalAlpha = 1; ctx.translate(0, y); ctx.scale(turn_, 1); softly(3, 6, w * .6, 26, '4,10,12', .5); const t = inp.tap; inp.tap = false; button({ x: -w / 2, y: -hh / 2, w, h: hh }, L.s, { size: 14, pulse: true }); inp.tap = t; ctx.restore();
  },
}; });
fixed('bait', 'XV. Somebody else is fishing', { game: 'fishing' }, { tip: 'Catch two; and then do not touch it' });

// ---------- the last of it, so far. She looked towards the long windows ----------
function visiting(x, y, s, f, front, back, a = 1) { // a card; f from 1, its face, to -1, its back
  const c = IMG.n_card, ink = { align: 'center', italic: true, color: '#2a1c10', shadow: false }; if (!c) return; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.scale(Math.max(.03, Math.abs(f)) * (f < 0 ? -1 : 1), 1); if (f < 0) ctx.scale(-1, 1); ctx.rotate(f < 0 ? .05 : -.05); ctx.drawImage(c, -c.width / 2 * s, -c.height / 2 * s, c.width * s, c.height * s); if (f >= 0) { txt('For', 0, -11, { ...ink, size: 10, italic: false, sc: true }); txt(front, 0, 9, { ...ink, size: Math.min(21, 21 * 74 / measure(front, { size: 21, italic: true })) }); } else txt(back, 0, 6, { ...ink, size: 22 }); ctx.restore();
}
const FLY = (() => { // seen from beneath, as a thing upon glass is
  const R = ['l..........l', '.l...rr...l.', '..l.rRRr.l..', '..lkkkkkkl..', '...kbkkbk...', 'll.kkgggk.ll', '..lkgkkgkl..', '.wwkkkkkkww.', '.wWwkggkwWw.', 'wWWwkkkkwWWw', 'wWWw.kk.wWWw', '.ww......ww.'], C = { k: '#17130f', b: '#33291f', g: '#4a3f33', r: '#5a231a', R: '#8c3a28', l: '#17130f', w: 'rgba(150,164,160,.55)', W: 'rgba(196,208,202,.7)' }, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 12; R.forEach((r, y) => [...r].forEach((q, x) => { if (C[q]) { g.fillStyle = C[q]; g.fillRect(x, y, 1, 1); } })); return c; })();
function theFly(x, y, r, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); const z = 9 * s; ctx.drawImage(FLY, -z / 2, -z / 2, z, z); ctx.restore(); }
function Lawn(then) {
  let t = 0, n = 0, u = 0, blink = 0, turn = -1, spoke = false; const fly = { x: 128, y: 240, r: 0, w: 0 }; HA.nextMode = 'left'; AU.music('none', 1.5); AU.ambience('wind', .5);
  const SAY = ['She looked again. It was a good deal darker than she had supposed.', 'The company had come out upon the lawn.', 'They had come a little nearer, so as not to be missed.', 'Everybody was there.', 'There was nobody upon the lawn.'];
  const ROW = [[72, 236, 26], [84, 240, 28], [95, 234, 25], [122, 238, 27], [133, 242, 29], [146, 235, 25], [156, 241, 28]], NEAR = [[66, 330, 112], [92, 340, 124], [132, 336, 118], [157, 332, 110]], FACES = ['KITTY', 'MRB', 'JANE', 'DARCY', 'ELIZ', 'CHAR', 'LONG', 'MRSB'];
  const next = () => { n++; u = 0; blink = .16; HA.sfx(n === 4 ? 'nb_snuff' : 'nb_heart', { vol: .7 }); if (n === 3) { HA.silence(4); HA.sfx('nb_dead', { vol: .7, to: 2.4 }); } if (n === 4) { HA.silence(60); } };
  return {
    update(dt) {
      t += dt; u += dt; blink = Math.max(0, blink - dt); if (turn >= 0) turn += dt; if (n < 4 && (u > 1.3 && tapped() && t > 2 || u > 7)) { inp.tap = false; next(); }
      if (n < 4) { fly.w -= dt; if (fly.w < 0) { fly.w = .5 + HA.rand() * .9; fly.go = .35; fly.r = (HA.rand() - .5) * 1; } if ((fly.go = (fly.go || 0) - dt) > 0) { fly.x = clamp(fly.x + Math.sin(fly.r) * 30 * dt, 58, 158); fly.y = Math.max(74, fly.y - Math.cos(fly.r) * 30 * dt); } }
      if (n === 4 && u > 2.6 && !spoke) { spoke = true; HA.sfx('doorshut', { vol: .8, low: 1400 }); HA.sfx('creakstep', { vol: .8, rate: .7, at: 1.2 }); HA.sfx('creakstep', { vol: .9, rate: .66, at: 2.1 }); }
      if (n === 4 && u > 6.4 && u - dt <= 6.4) AU.sfx('page', .7);
    },
    draw() {
      rect(0, 0, W, H, '#05060a'); const a = clamp(t / 1.6, 0, 1), im = IMG.n_garden, fr = IMG.n_sash; ctx.save(); ctx.globalAlpha = a; if (im) ctx.drawImage(im, 0, 0, W, H);
      ctx.save(); glassOnly(); const dim = 'brightness(.5) saturate(.5)';
      if (n === 1) for (const [x, y, h] of ROW) Guests.draw('nobody', x, y, { tall: h, dir: 'S', filter: 'brightness(.6) saturate(.4)' });
      if (n === 2) NEAR.forEach(([x, y, h], i) => gent(['', 'hat', 'bow', ''][i], x, y + Math.sin(HA.t * .5 + x) * .5, h, { filter: dim, flip: i === 2 }));
      if (n === 3) { ctx.filter = 'brightness(.62) saturate(.35)'; GLASSES.forEach(([x, y, w, h], i) => { const p = IMG[`port/${FACES[i]}_blank`]; if (p) { const s = 78; ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(p, x + w / 2 - s / 2 + Math.sin(HA.t * .4 + i * 2) * .6, y + h - s + 14, s, s); ctx.restore(); } }); ctx.filter = 'none'; } // one to a pane
      ctx.restore(); if (fr) ctx.drawImage(fr, 0, 0, W, H); ctx.restore(); theFly(fly.x, fly.y, fly.r, 1); if (blink) rect(0, 0, W, H, '#020204', 1);
      const card = n === 4 && u > 5.6, k = card ? easeOut(clamp((u - 5.6) / .8, 0, 1)) : 0; if (k) { rect(0, 0, W, H, '#04050a', .5 * k); visiting(W / 2, lerp(H + 90, 190, k), 1.5, turn < 0 ? 1 : Math.cos(clamp(turn / .7, 0, 1) * Math.PI), KNOWN.name || 'You', 'Now.'); }
      const s = card ? turn > .7 ? '' : 'Something has been put under the window. It is upon this side.' : n === 4 && u > 2.8 ? 'They are all within.' : SAY[n]; if (s) { const f = { size: 13.5, italic: true }, ls = even(s, 188, f); rect(0, 340, W, 44, '#050507', .8 * a); ls.forEach((l, i) => txt(l, W / 2, (ls.length > 1 ? 356 : 364) + i * 16, { align: 'center', ...f, color: n === 4 && u > 2.8 && !card ? GOLD : '#eadfc6', halo: true, a: clamp(Math.min(t - 1, u * 3), 0, 1) })); }
      if (n < 4 && u > 2.2 && t > 3) txt('Touch the glass', W / 2, 316, { align: 'center', size: 12, sc: true, color: GOLD, halo: true, a: .5 + .4 * Math.sin(t * 4) });
      if (card && turn < 0 && u > 7) { txt('Turn it over', W / 2, 300, { align: 'center', size: 12.5, sc: true, color: GOLD, halo: true, a: .55 + .4 * Math.sin(t * 4) }); if (tapped() || u > 20) { turn = 0; AU.sfx('page', .8); HA.sfx('nb_breath', { vol: 1, at: .5 }); } }
      drawPost(); if (turn > 1.6 && button({ x: W / 2 - 78, y: 334, w: 156, h: 34 }, 'COME AWAY', { size: 13, pulse: true })) go(then);
    },
  };
}
fixed('drawer', 'X. The drawer has opened by itself', { left: true }, { tip: 'Turn the card over' });
fixed('lawn', 'XV. The company has come out upon the lawn', { lawn: true }, { tip: 'Between the fifteenth chapter and the sixteenth' });

// ================= the loose ones: it is on this side of the glass =================
LOOSE.push(
  { id: 'saltby', name: 'The salt goes by', level: 1, kind: 'thing', from: 11, where: ['cut'], when: () => !!IMG.so_salt, run() { const l = HA.rand() < .5, D = 7; let c = 0; HA.act({ dur: D, quiet: true, behind: 1, update(dt, a) { const k = Math.floor(a.t / 1.4); if (k > c && k < 5) { c = k; HA.sfx('clink', { vol: .3, rate: 1.1 + k * .05, pan: (l ? -1 : 1) * (1 - k * .4) }); } }, draw(a) { const k = Math.floor(a.t / 1.4), u = k + ease(clamp((a.t - k * 1.4) / .5, 0, 1)), x = lerp(-30, W + 30, u / 5); softly(l ? x : W - x, 279, 17, 4, '8,4,2', .6); turned('so_salt', l ? x : W - x, 281 - IMG.so_salt.height * .31, { s: 1.2, ay: .5, filter: 'brightness(.7)' }); } }); }, at: { cut: 'c11b', line: 'c11b_02' } },
  { id: 'situp', name: 'That was not said to Miss Bennet', level: 1, kind: 'voice', from: 11, where: ['cut', 'howto', 'result'], run() { HA.voice('g_mn_up', { vol: 1 }); HA.wait(1.5, () => HA.remark('That was not said to Miss Bennet.', 3)); }, at: { cut: 'c11b', line: 'c11b_10' } },
  { id: 'yourglass', name: 'A star in your own glass', level: 1, kind: 'glass', from: 12, where: ['cut', 'howto', 'result', 'card'], when: () => !starry && !!HA.touch, run() { const q = HA.touch, x = clamp(q.x + 14, 20, W - 20), y = clamp(q.y - 12, 20, H - 20), D = 14, s = 1 + HA.rand() * 5; HA.sfx('drycrack', { vol: .6, rate: 1.1 }); HA.act({ dur: D, quiet: true, draw(a) { crackStar(x, y, 17 * easeOut(clamp(a.t * 7, 0, 1)), s, clamp((D - a.t) * 1.5, 0, 1)); if (a.t > 3) { const L = crackTo([x, y], [clamp(x + 60 * (x > W / 2 ? -1 : 1), 6, W - 6), clamp(y - 74, 6, H)], s); crackLine(L.slice(0, Math.max(2, Math.ceil(L.length * clamp((a.t - 3) * 2, 0, 1)))), .9, .85 * clamp((D - a.t) * 1.5, 0, 1)); if (!a.c) { a.c = 1; HA.sfx('drycrack', { vol: .5, rate: 1.3 }); } } } }); }, at: { cut: 'c12a', line: 'c12a_02' } },
  { id: 'behindyou', name: 'It is reflected, behind you', level: 2, kind: 'face', from: 12, where: ['cut', 'card', 'howto', 'result'], when: () => !!IMG.n_maid, run() { const x = inp.x > W / 2 ? 58 : W - 58, D = 5.4; HA.dimTo = .45; HA.sfx('nb_breath', { vol: .45 }); HA.act({ dur: D, undo() { HA.dimTo = 0; }, draw(a) { const k = clamp(Math.min(a.t / 2.4, (D - a.t) / .5), 0, 1), s = 1.05 + a.t * .03; ctx.globalAlpha = .3 * k; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(ghost('n_maid'), x - 64 * s, 150 - 64 * s, 128 * s, 128 * s); } }); }, at: { cut: 'c13a', line: 'c13a_10' } },
  { id: 'runsdown', name: 'It runs down the inside of the glass', level: 1, kind: 'water', from: 14, where: ['cut', 'howto', 'card', 'result', 'invite'], run() { const D = 11, P = Array.from({ length: 7 }, (_, i) => ({ x: 14 + HA.rand() * (W - 28), at: i * .8 + HA.rand(), v: 26 + HA.rand() * 44, r: 1.2 + HA.rand() })); HA.sfx('glasswater', { vol: .35 }); HA.act({ dur: D, quiet: true, draw(a) { const out = clamp((D - a.t) * 1.2, 0, 1), up = ease(clamp(a.t / 7, 0, 1)) * 13 * out; for (const p of P) { const d = a.t - p.at; if (d < 0) continue; const y = Math.min(H - up, d * p.v + Math.max(0, Math.sin(d * 3)) * 6), x = p.x + Math.sin(y * .06 + p.at * 9) * 2.4; rect(x - .5, Math.max(0, y - 46), 1.1, Math.min(46, y), '#cfe6e2', .26 * out); ctx.fillStyle = `rgba(214,236,232,${.75 * out})`; ctx.beginPath(); ctx.ellipse(x, y, p.r, p.r * 1.6, 0, 0, 7); ctx.fill(); } if (up > .5) { rect(0, H - up, W, up + 2, 'rgba(38,100,96,.62)'); for (let x = 0; x < W; x += 3) rect(x, H - up - 1 - Math.sin(HA.t * 4 + x * .2), 3.2, 1.8, '#e4f4f0', .7); } } }); }, at: { cut: 'c14b', line: 'c14b_03' } },
  { id: 'fly', name: 'A fly, upon the inside', level: 1, kind: 'thing', from: 15, where: ['cut', 'howto', 'result', 'card', 'play'], run() { const F = { x: HA.rand() < .5 ? -4 : W + 4, y: 90 + HA.rand() * 180, r: 0, w: 1.6, go: 1.1, fast: 1 }; F.r = F.x < 0 ? 1.4 : -1.4; HA.act({ dur: 16, quiet: true, update(dt, a) { if (HA.touch && HA.t - HA.touch.t < .1 && Math.hypot(HA.touch.x - F.x, HA.touch.y - F.y) < 26) { F.r = HA.rand() * 6.3; F.go = .5; F.fast = 3; } F.w -= dt; if (F.w < 0) { F.w = .5 + HA.rand(); F.go = .4; F.fast = 1; if (a.t < 11) F.r += (HA.rand() - .5) * 1.5; } if ((F.go -= dt) > 0) { F.x += Math.sin(F.r) * 36 * F.fast * dt; F.y -= Math.cos(F.r) * 36 * F.fast * dt; } }, draw() { theFly(F.x, F.y, F.r, 1.5); } }); }, at: { cut: 'c15b', line: 'c15b_03' } },
);

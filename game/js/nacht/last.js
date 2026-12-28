// last.js: Chapters VIII to X. It knows you: your name, how often you lost, whom you turned away, the hour, how long you were gone
// Like everything in js/nacht it is laid over the game from outside. See design/NACHT.md, "As built (Chapters VIII to X)"
'use strict';

// ---------- small things the three chapters share ----------
// more than one thing may be laid over the same game
const also = (id, make) => { const f0 = FIXED.game[id]; FIXED.game[id] = cfg => { const a = f0 ? f0(cfg) || {} : {}, b = make(cfg) || {}; return { ready(G) { if (a.ready) a.ready(G); if (b.ready) b.ready(G); }, guard(dt, G) { const s = a.guard ? a.guard(dt, G) : false, r = b.guard ? b.guard(dt, G) : false; return !!(s || r); }, over(dt, G) { if (a.over) a.over(dt, G); if (b.over) b.over(dt, G); } }; }; };
// words that are laid out before they are drawn (wrapped, measured) have to be changed before that: { from, to, whole, when }
const REWORD = [];
const reword = s => { if (typeof s !== 'string') return s; for (const w of REWORD) if ((w.whole ? s === w.from : s.includes(w.from)) && (!w.when || w.when())) return s.split(w.from).join(typeof w.to === 'function' ? w.to() : w.to); return s; };
{ const w0 = wrap, e0 = even, m0 = measure, t0 = txt; wrap = (s, a, b) => w0(reword(s), a, b); even = (s, a, b) => e0(reword(s), a, b); measure = (s, o) => m0(reword(s), o); txt = (s, x, y, o) => t0(reword(s), x, y, o); }
// and what a game says aloud may be said otherwise, or not at all: by its words
const SAYS = {};
{ const s0 = sayLine; sayLine = s => { const f = SAYS[s]; return f && HA.mode === 'game' ? f() || null : s0(s); }; sayLine.plain = s0; }
// a scene may be stepped into when something comes true in the middle of a line, not only as the line begins
const WHEN = [], stepWhen = (line, when, S) => WHEN.push({ line, when, S });
{ const g1 = FIXED.guard; FIXED.guard = dt => { if (stepped && stepped.open && tapped() && inRect(inp.x, inp.y, BTNS)) { if (stepped.leave) stepped.leave(stepped); stepped = null; HA.hush = 0; } /* MENU and SKIP are answered at once, whatever is going on */ if (!stepped && HA.mode === 'cut') for (const w of WHEN) if (HA.line === w.line && !steppedIn.has('when:' + w.line) && w.when()) { steppedIn.add('when:' + w.line); HA.held(40); stepped = { ...w.S, open: true, t: 0, line: w.line }; if (w.S.start) w.S.start(stepped); break; } return g1(dt); }; }
// the scene is waiting for its one touch, and has been for long enough to have said so
let askedAt = 0, askedOf = '';
const asking = () => { const q = HA.cut && HA.cut.dbgTouch && HA.cut.dbgTouch(); if (!q || q.id !== HA.line || q.t >= 0) { askedOf = ''; return false; } if (askedOf !== q.id) { askedOf = q.id; askedAt = HA.t; } return HA.t - askedAt > .55; };
const doTouch = () => { if (HA.cut && HA.cut.dbgTouch && HA.cut.dbgTouch()) HA.cut.dbgTouch(true); };
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${inWords(n)} times`, lostIn = () => Object.values(KNOWN.losses).reduce((a, b) => a + (+b || 0), 0);

// ---------- what it keeps count of ----------
{ const f1 = fxUpdate; let was = ''; fxUpdate = dt => { const G = HA.mode === 'game' && window.__G, s = G ? G.state : ''; if (s === 'lose' && was !== 'lose') { const id = G.cfg.id; KNOWN.losses[id] = (+KNOWN.losses[id] || 0) + 1; KNOWN.save(); } was = s; f1(dt); }; }
also('meadow', () => { let n = -1; return { guard(dt, G) { const s = G.dbg ? G.dbg().stumbles : -1; if (typeof s === 'number' && s >= 0) { if (n >= 0 && s > n) KNOWN.falls += s - n; n = s; } return false; } }; });
{ // and of the days. Once it has been read to the end, every day it is opened again is one more
  const today = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5); if (KNOWN.ended && KNOWN.day && today > KNOWN.day) KNOWN.after = Math.min(10, KNOWN.after + 1); KNOWN.day = today; KNOWN.save();
}

// ---------- a ribbon. It is drawn small and made hard at the edges, so as to lie in the painting; in the colours of her own, by candle-light ----------
const RIB = { cv: null, key: '' };
function ribbon(key, path, tail, lit = 1) { // tail: [x, y], where it ends in two points, as a ribbon is cut
  if (!RIB.cv) { RIB.cv = document.createElement('canvas'); RIB.cv.width = W; RIB.cv.height = H; }
  if (RIB.key !== key) {
    RIB.key = key; const g = RIB.cv.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; const P = path, L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const at = i => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, c = Math.cos(L[i] * .052 + .35), w = 1.1 + 4.4 * Math.abs(c); return { x: P[i][0], y: P[i][1], nx: -(b[1] - a[1]) / l * w, ny: (b[0] - a[0]) / l * w, c }; }; // it is flat, and turns over as it hangs
    const Q = P.map((_, i) => at(i)), shade = c => { const v = parseInt(c.slice(1), 16); return `rgb(${[v >> 16, v >> 8 & 255, v & 255].map((q, i) => Math.min(255, Math.round(q * (lit > 1 ? [1.7, 1.66, 1.4][i] : 1)))).join()})`; }, quad = (a, b, k0, k1, c_) => { const c = shade(c_); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = .7; g.beginPath(); g.moveTo(a.x + a.nx * k0, a.y + a.ny * k0); g.lineTo(b.x + b.nx * k0, b.y + b.ny * k0); g.lineTo(b.x + b.nx * k1, b.y + b.ny * k1); g.lineTo(a.x + a.nx * k1, a.y + a.ny * k1); g.closePath(); g.fill(); g.stroke(); };
    for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], w = Math.hypot(a.nx, a.ny), e = 1 + 1.2 / w; quad(a, b, -e, e, '#120a0e'); }
    for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], f = a.c > 0, k = Math.abs(a.c); quad(a, b, -1, 1, f ? k > .55 ? '#5d575a' : '#4a4548' : k > .55 ? '#38343a' : '#2b282d'); if (f && k > .3) { quad(a, b, -.92, -.62, '#7b7478'); quad(a, b, .62, .86, '#474247'); } }
    if (tail) { const [x, y] = tail; g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(x - 7, y + 2); g.lineTo(x, y - 6); g.lineTo(x + 7, y + 2); g.fill(); g.restore(); }
    const d = g.getImageData(0, 0, W, H), p = d.data; for (let i = 3; i < p.length; i += 4) p[i] = p[i] > 120 ? 255 : 0; g.putImageData(d, 0, 0);
  }
  return RIB.cv;
}
// the light under a door, where the bottom of the screen is; and whoever is standing at it
function doorBelow(a, t, three) {
  if (a <= 0) return; const y = H - 4, x0 = 30, w = W - 60, sx = Math.sin(t * .23) * 5; ctx.save();
  const g = ctx.createLinearGradient(0, y - 24, 0, y); g.addColorStop(0, 'rgba(255,190,100,0)'); g.addColorStop(1, `rgba(255,190,100,${.34 * a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.lineTo(x0 + w + 16, y - 24); ctx.lineTo(x0 - 16, y - 24); ctx.fill();
  rect(0, y - 1, W, 5, '#060403', a); rect(x0, y, w, 4, '#ffcf7a', a); rect(x0, y, w, 1, '#fff0c0', a);
  for (const [o, fw] of [[-25, 17], [9, 17]].concat(three ? [[-4, 9]] : [])) { // the soles of the shoes, and what they throw across the boards towards you
    const fx = W / 2 + sx + o, sh = ctx.createLinearGradient(0, y - 24, 0, y); sh.addColorStop(0, 'rgba(6,4,4,0)'); sh.addColorStop(1, `rgba(6,4,4,${.8 * a})`); ctx.fillStyle = sh; ctx.beginPath(); ctx.moveTo(fx, y); ctx.lineTo(fx + fw, y); ctx.lineTo(fx + fw + (fx + fw - W / 2) * .16 + 2, y - 24); ctx.lineTo(fx + (fx - W / 2) * .16 - 2, y - 24); ctx.fill();
    rect(fx, y - 1, fw, 6, '#0a0706', a); rect(fx - 1.5, y + 2, fw + 3, 3, '#0a0706', a); rect(fx + 1, y, 2, 1, '#6a4a20', .8 * a); } ctx.restore();
}
// somebody, folded: n creases made, from the feet upward; what is folded takes up very little room
let foldCv = null;
function folded(im, x, y, w, h, n, flip) {
  const N = 14, sh = im.height / N; if (!foldCv) { foldCv = document.createElement('canvas'); foldCv.width = 152; foldCv.height = 128; } const g = foldCv.getContext('2d'); g.clearRect(0, 0, 152, 128); g.imageSmoothingEnabled = false; let yy = 128;
  for (let i = N - 1; i >= 0; i--) {
    const j = N - 1 - i, k = ease(clamp(n - j, 0, 1)), dh = Math.round(128 / N * (i + 1)) - Math.round(128 / N * i), h1 = Math.max(4, Math.round(lerp(dh, 4, k))), dx = Math.round(k * (j % 2 ? 2 : -2)); yy -= h1; g.globalCompositeOperation = 'source-over'; g.drawImage(im, 0, Math.round(i * sh), im.width, Math.round(sh), 12 + dx, yy, 128, h1);
    if (k > .02) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(255,240,220,${.16 * k})`; g.fillRect(0, yy, 152, 1); g.fillStyle = `rgba(8,5,6,${.28 * k})`; g.fillRect(0, yy + h1 - 2, 152, 1); g.fillStyle = `rgba(8,5,6,${.85 * k})`; g.fillRect(0, yy + h1 - 1, 152, 1); } // the light on the top of every pleat, and the dark under it
  }
  ctx.save(); if (flip) { ctx.translate(x + w, 0); ctx.scale(-1, 1); x = 0; } ctx.drawImage(foldCv, x - 12 * w / 128, y, w * 152 / 128, h); ctx.restore();
}

// ================= VIII =================
// He is refused three times. Each time, what one is asked to do is a little nearer to accepting him
const NO = ['Decline Mr. Collins once more', 'Decline him, if you can', 'Do not decline Mr. Collins']; let refused = 0;
REWORD.push({ from: NO[0], to: () => NO[refused], when: () => HA.line === 'c8a_03' && refused > 0 });
stepWhen('c8a_03', asking, {
  start(S) { S.n = 0; S.w = 0; S.busy = 0; refused = 0; }, leave() { delete HA.faces.COLLINS; refused = 0; },
  guard(S, dt, tap) {
    if (S.end) { S.end -= dt; if (S.end <= 0) { delete HA.faces.COLLINS; refused = 0; doTouch(); return 'done'; } return; }
    if (S.busy > 0) { S.busy -= dt; if (S.busy <= 0) { delete HA.faces.COLLINS; refused = S.n; S.w = 0; } return; }
    S.w += dt; if (!tap && S.w < 13) return;
    S.n++; HA.faces.COLLINS = 'smile'; HA.sfx('ui_bad', { vol: .45, rate: 1 - S.n * .08 });
    if (S.n < 3) { S.busy = 1.25; return; }
    HA.sfx('quill', { vol: .6, rate: .8, at: .5 }); HA.remark(tap ? 'That was put down as a yes.' : 'Nothing was said. That was put down as a yes.', 2.9, 150); S.end = 3;
  },
});
for (const k in TOUCH) if (TOUCH[k].face && !TOUCH[k].tip) TOUCH[k].tip = [6, 34]; // the hand that shews where to touch is not to be held in front of anybody's mouth
fixed('refusal', 'VIII. He is refused three times', { cut: 'c8a', line: 'c8a_03' }, { tip: 'Do as you are asked, three times' });

// Charlotte's grey ribbon. There is always a little more of it; and it does not come from the bow
HA.ribbon = 0; let ribTo = 0;
const RIBWORDS = ['Untie the ribbon', 'There is more of it', 'There is always a little more'], RIBTIP = ['One touch will do', 'One touch did not do', 'Nor two'];
REWORD.push({ from: RIBWORDS[0], to: () => RIBWORDS[Math.min(2, ribTo)], when: () => HA.line === 'c8a_18' && ribTo > 0 }, { from: RIBTIP[0], whole: true, to: () => RIBTIP[Math.min(2, ribTo)], when: () => HA.line === 'c8a_18' && ribTo > 0 });
{ const d1 = drawScene; drawScene = (n, t, o) => {
  d1(n, t, o); if (n !== 'i_ribbon' || HA.mode !== 'cut' || HA.cutId !== 'c8a' || HA.ribbon < .02) return;
  const d = Math.round((10 + HA.ribbon * 19) * 2) / 2, sw = Math.round(Math.sin(HA.t * .8) * 3) / 2, cv = ribbon('loop' + d + '|' + sw, Array.from({ length: 41 }, (_, i) => { const u = i / 40, v = 1 - u, b = (p, q, r, s) => v * v * v * p + 3 * v * v * u * q + 3 * v * u * u * r + u * u * u * s; return [b(119, 113 + sw, 190 + sw, 187), b(204, 208 + d * 1.33, 226 + d * 1.33, 226)]; }), null, 2);
  ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.beginPath(); for (const [x, y] of [[0, 384], [0, 204], [103, 208], [127, 223], [153, 226], [172, 229], [174, 237], [205, 242], [216, 242], [216, 384]]) ctx.lineTo(x, y); ctx.clip(); ctx.drawImage(cv, 0, 0); ctx.restore(); // it comes from behind her hand, and goes in at her cuff
}; }
{ const b1 = FIXED.begin; FIXED.begin = () => { if (b1) b1(); HA.ribbon = ribTo = 0; refused = 0; HA.crease = null; }; }
stepWhen('c8a_18', asking, {
  start(S) { S.w = 0; S.busy = 0; },
  guard(S, dt, tap) {
    HA.ribbon = lerp(HA.ribbon, ribTo, Math.min(1, dt * 2.2));
    if (S.busy > 0) { S.busy -= dt; if (S.busy <= 0 && ribTo >= 3) { doTouch(); return 'done'; } return; }
    S.w += dt; if (!tap && S.w < 12) return;
    ribTo++; S.w = 0; S.busy = ribTo >= 3 ? 1.5 : .9; HA.sfx('rustle', { vol: .7, rate: 1.15 - ribTo * .1 }); if (ribTo === 2 && !HA.soft()) HA.sfx('nb_wet', { vol: .3, to: 1, rate: 1.3 });
  },
});
FIXED.line.c8a_19 = () => HA.wait(wordTime('c8a_19', 'married') + .5, () => { if (HA.line === 'c8a_19' && ribTo) HA.remark('She wound what there was upon a card. She was quite in the habit of it.', 3.6); });
fixed('ribbon', 'VIII. There is always a little more ribbon', { cut: 'c8a', line: 'c8a_17' }, { tip: 'Untie it, three times' });

// Sitting Up. Whoever is at the door tries Mama, then Maria, then you. And when the feet have gone from under the door, they are under yours
{
  const here = () => gameIs('sitting'), HURRY = 'There is no hurry, my dear.', MARIA = 'Charlotte? It is only Maria.', mine = () => KNOWN.name ? `There is no hurry, ${KNOWN.name}.` : 'There is no hurry. I know who is writing.';
  REWORD.push({ from: HURRY, to: mine, when: here });
  SAYS[HURRY] = () => { if (!here()) return sayLine.plain(HURRY); HA.voice('g_st_hurry', { first: 0, last: 3, vol: 1 }); }; // "There is no hurry," and there it stops. It cannot say the rest
  also('sitting', () => { let after = -1, was = false, came = false, c = 0, prev = '', vt = 0, said = 0; return {
    guard(dt, G) {
      const d = G.dbg ? G.dbg() : null; if (!d) return false; if (d.v === 'there' && prev !== 'there') { c++; vt = 0; } if (d.v === 'there') vt += dt; else if (said && d.v !== 'there') said = -1; prev = d.v;
      // the third time it was Mama. The fourth, it has thought of somebody else. The same voice, and as loud
      if (c === 4 && d.v === 'there' && !d.last && vt > .7 && !said) { said = HA.t; HA.sfx('nb_maria', { vol: 1 }); }
      if (d.last && d.v === 'there') was = true; if (was && d.v !== 'there' && d.v !== 'near') { after = after < 0 ? 0 : after + dt; if (after > 1.2 && !came) { came = true; HA.sfx('bootstep', { vol: .45, rate: .8 }); HA.sfx('bootstep', { vol: .3, rate: .74, at: .55 }); } } return false;
    },
    over(dt, G) {
      if (said > 0 && G.state === 'play') txt('\u201c' + MARIA + '\u201d', 108 + Math.sin(HA.t * 2) * .8, 172, { align: 'center', size: 13.5, italic: true, color: '#cfe0d4', halo: true, a: clamp((HA.t - said) * 4, 0, 1) });
      if (after > 1.2 && after < 7.4) doorBelow(clamp(Math.min((after - 1.2) / 1.6, (7.4 - after) / .5), 0, 1), HA.t, true); /* and they go, as the others did: nobody is to sit waiting for them */
    },
  }; });
}
fixed('door8', 'VIII. The voice at the door tries three names', { game: 'sitting' }, { tip: 'The third is yours. Then look down' });

// ================= IX =================
// Thirteen minutes, by the clock. Jane's acquaintance folds, very neatly, to take up less room: once for every minute
let fold = null;
// four painted stages of her, reached at the third, sixth, ninth and thirteenth minute; between them she settles a little at every one. H: how much of her is left, out of 128
const PLEAT = { n: [0, 3, 6, 9, 13], h: [127, 112, 97, 83, 61] };
function pleated(n, x, y, s) {
  const m = Math.floor(n), q = m < 1 ? 0 : Math.min(13, m - 1 + easeOut(clamp((n - m) / .45, 0, 1))); let k = 0; while (k < 4 && q >= PLEAT.n[k + 1] - .001) k++;
  const im = k ? IMG['n_fold' + k] : IMG['port/MISSB_rest']; if (!im) return folded(IMG['port/MISSB_rest'], x, y, 128 * s, 128 * s, n, true);
  const h = k > 3 ? PLEAT.h[4] : lerp(PLEAT.h[k], PLEAT.h[k + 1], (q - PLEAT.n[k]) / (PLEAT.n[k + 1] - PLEAT.n[k])), sy = h / PLEAT.h[k], w = 128 * s; ctx.save(); ctx.translate(x + w, y + w * (1 - sy)); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, 128, 128, 0, 0, w, w * sy); ctx.restore();
}
REWORD.push({ from: 'Look at the clock', to: 'Do not look at Miss Bingley', when: () => fold && fold.go > 0 && HA.line === 'c9a_05' });
stepWhen('c9a_05', () => asking() && !!IMG['port/MISSB_rest'], {
  start(S) { S.go = 0; S.n = 0; fold = S; }, leave() { fold = null; },
  guard(S, dt, tap) {
    if (!S.go) { if (S.t > .9 && tap || S.t > 9) S.go = .001; return; }
    S.go += dt; const n = Math.min(13, Math.floor(S.go / .6)); if (n > S.n) { S.n = n; AU.sfx('ui_tap', .55, .5); HA.sfx('rustle', { vol: .22, rate: 1.7, to: .25 }); }
    if (S.go > 13 * .6 + .9 && !S.said) { S.said = true; HA.remark('She took up very little room. Mrs. Gardiner remarked upon it afterwards.', 3.2, 150); }
    if (S.go > 13 * .6 + 4.2) { fold = null; HA.act({ dur: .5, quiet: true, draw(a) { ctx.globalAlpha = 1 - a.t / .5; pleated(14, -6, BY - 92, .75); } }); doTouch(); return 'done'; }
  },
  over(S) {
    const n = S.go / .6; ctx.save(); ctx.globalAlpha = clamp(S.t / .7, 0, 1); pleated(n, -6, BY - 92, .75); ctx.restore();
    if (S.go && S.n > 0) txt(S.n === 1 ? 'one minute' : `${inWords(S.n)} minutes`, 150, 262, { align: 'center', size: 13, italic: true, color: '#d8ccb0', halo: true, a: .9 });
  },
});
fixed('fold', 'IX. She folds, once for every minute', { cut: 'c9a', line: 'c9a_05' }, { tip: 'Look at the clock' });

// Jane's letter has a postscript. The number in it is right
stepIn('c9b_03', {
  open: true,
  start(S) {
    const L = +KNOWN.losses.meadow || 0, F = KNOWN.falls, N = KNOWN.name;
    S.s = L ? `I am told you were lost in the Lower Meadows ${times(L)}. Pray do not mind it${N ? ', ' + N : ''}. Somebody was so good as to count.` : F ? `I am told you fell ${times(F)} in the Lower Meadows${N ? ', ' + N : ''}. Pray do not mind it. Somebody was so good as to count.` : `I am told you did not fall once in the Lower Meadows${N ? ', ' + N : ''}. Somebody was so good as to watch the whole way.`;
    HA.sfx('page', { vol: .6 }); HA.sfx('quill', { vol: .5, rate: .85, at: .9 });
  },
  guard(S, dt, tap) { if (S.t > 3.6 && tap || S.t > 15) return 'done'; },
  over(S) {
    const a = clamp((S.t - .5) * 1.6, 0, 1), f = { size: 13, italic: true }, ls = even(S.s, 172, f), h = ls.length * 17 + 38, y = 96; rect(0, 0, W, BY, '#04050a', .42 * a); rect(14, y, W - 28, h, '#0b0806', .9 * a); box(14, y, W - 28, h, { fill: 'rgba(11,8,6,0)' });
    txt('Postscript', W / 2, y + 17, { align: 'center', size: 11, sc: true, color: GOLD, a }); ls.forEach((l, i) => txt(l, W / 2, y + 37 + i * 17, { align: 'center', ...f, color: '#e8dcc0', a: clamp((S.t - 1 - i * .45) * 2, 0, 1) }));
    if (S.t > 3.6) txt('It was in Jane\u2019s hand.', W / 2, y + h + 16, { align: 'center', size: 11.5, italic: true, color: DIM, halo: true, a: clamp((S.t - 3.6) * 2, 0, 1) });
  },
  then: sayAgain('c9b_03'),
});
fixed('postscript', 'IX. Jane\u2019s postscript has the number right', { cut: 'c9b', line: 'c9b_02' }, { tip: 'Go on from here' });

// The Person in the Corner. Her last remark is not Jane's name. She has been at the trouble of learning another
{
  let round = -1; const last = () => gameIs('corner') && round === 5, nm = () => KNOWN.name || 'You', tail = () => KNOWN.name ? 'dear.' : 'there.';
  REWORD.push({ from: 'Jane.', whole: true, to: () => nm() + '.', when: last }, { from: 'Jane', whole: true, to: nm, when: last }, { from: 'Bennet.', whole: true, to: tail, when: last },
    { from: 'Jane\u2026 Jane\u2026 Jane Bennet.', to: () => `${nm()}\u2026 ${nm()}\u2026 ${nm()} ${tail()}`, when: last },
    { from: 'She asked Jane to come again. Jane could not refuse her. She had been at the trouble of learning her name.', to: () => KNOWN.name ? 'She asked you to come again. You could not refuse her. She had been at the trouble of learning your name.' : 'She asked you to come again. You could not refuse her. She had not your name, and said she could manage very well without.', when: () => gameIs('corner') });
  SAYS['Jane... Jane... Jane Bennet.'] = () => { if (!gameIs('corner')) return sayLine.plain('Jane... Jane... Jane Bennet.'); HA.sfx('nb_breath', { vol: .75, to: 2.3 }); }; // a name that was typed is never spoken: she only draws breath for it
  also('corner', () => { round = -1; return { guard(dt, G) { if (G.dbg) round = G.dbg().round; return false; } }; }); 
}
fixed('yourname', 'IX. The last thing she says is your name', { game: 'corner' }, { tip: 'Her sixth remark' });

// ================= X =================
// The windows of the lane. The same face in each, a little larger; in the last there is room only for the eye. And one caller who does not mind the light
const LANE = { k: [0, 0, 0, 0], man: null, lx: 108, ly: 300 }, LANE_AT = [11, 25, 39, 53];
{
  const get0 = Live.get; let cv = null;
  Live.get = (name, t) => {
    const im = get0(name, t); if (name !== 'lm_lane' || !im || !gameIs('lamp') || !(LANE.k[0] > .01 || LANE.man)) return im;
    if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.globalAlpha = 1; g.drawImage(im, 0, 0);
    for (let i = 0; i < 3; i++) { const w = IMG['n_win' + (i + 1)]; if (w && LANE.k[i] > .01) { g.globalAlpha = LANE.k[i] * .92; g.drawImage(w, 0, 0); } }
    if (LANE.k[3] > .01 && IMG.n_eye) { // the lowest window: 23 by 30
      const P = { x: 101, y: 227, w: 23, h: 30 }, s = 1.02, w = 60 * s, h = 31 * s, x = P.x + P.w / 2 - w / 2, y = P.y + P.h / 2 - h * .585, cx = x + w / 2, cy = y + h * .585, dx = clamp((LANE.lx - cx) / 70, -1, 1), dy = clamp((LANE.ly - cy) / 90, -1, 1);
      g.save(); g.globalAlpha = LANE.k[3]; g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip(); g.fillStyle = '#242c28'; g.fillRect(P.x, P.y, P.w, P.h); g.drawImage(IMG.n_eye, x, y, w, h);
      if (IMG.n_pupil) { g.beginPath(); g.ellipse(cx, cy - .5, 17.5 * s, 6.6 * s, 0, 0, Math.PI * 2); g.clip(); g.drawImage(IMG.n_pupil, cx + dx * 6 - 8.5 * s, cy + dy * 2.2 - 8.5 * s, 17 * s, 17 * s); } g.restore();
    }
    const M = LANE.man, e = IMG.n_edge; if (M && e && M.a > .01) { const h = M.h, w = h * e.width / e.height; g.globalAlpha = M.a; g.drawImage(e, Math.round(M.x - w / 2), Math.round(M.y - h), w, h); }
    g.globalAlpha = 1; return cv;
  };
  also('lamp', () => { LANE.k = [0, 0, 0, 0]; LANE.man = null; return {
    guard(dt, G) {
      if (!G.dbg || G.state !== 'play') return false; const d = G.dbg(), t = G.t; LANE.lx = d.lx; LANE.ly = d.ly;
      LANE_AT.forEach((at, i) => { const was = LANE.k[i]; LANE.k[i] = clamp((t - at) / 2.4, 0, 1); if (!was && LANE.k[i] > 0) HA.sfx('nb_snuff', { vol: .1, low: 1200, rate: .8 }); });
      if (t > 30 && !LANE.man) LANE.man = { x: 171, y: 298, a: 0, h: 52, lit: 0, told: 0 };
      const M = LANE.man; if (!M) return false; M.h = lerp(52, 88, clamp((M.y - 296) / 46, 0, 1)); M.a = clamp(M.a + dt * (t > 66 ? -.5 : .45), 0, 1);
      const on = d.on > .5 && Math.hypot(d.lx - M.x, d.ly - (M.y - M.h * .6)) < 30;
      if (on) { M.lit += dt; if (M.lit > 1.2 && !M.told) { M.told = 1; HA.remark('He does not mind the light.', 3, 150); } else if (M.lit > 4.5 && M.told === 1) { M.told = 2; HA.remark('He is not looking at her window.', 3.2, 150); } } // while he is looked at, he stands
      else { const L = Math.hypot(112 - M.x, 342 - M.y); if (L > 1) { M.x += (112 - M.x) / L * 2 * dt; M.y += (342 - M.y) / L * 2 * dt; } }
      if (t > 60 && M.told === 1) { M.told = 2; HA.remark('He is not looking at her window.', 3.2, 150); } return false;
    },
  }; });
}
fixed('lane', 'X. The one face, in every window of the lane', { game: 'lamp' }, { tip: 'They light one at a time. Try the lamp on the tall one' });

// "A yard of mine." It had not needed the scissors
FIXED.line.c10a_17 = () => HA.wait(1.6, () => { if (HA.line === 'c10a_17') { HA.remark('It was a yard exactly. She had not needed the scissors.', 3.4, 60); HA.sfx('rustle', { vol: .4, rate: .8 }); } });
fixed('yard', 'X. A yard of hers', { cut: 'c10a', line: 'c10a_16' }, { tip: 'Go on from here' });

// After the last line the drawer opens by itself. There is a visiting card in it
function Left(then) {
  let t = 0, turn = -1, said = false; HA.nextMode = 'left'; AU.music('none', 1.5); AU.ambience('clock', .5); const nm = KNOWN.name || 'You', C = { x: W / 2, y: 176 }, s = 1.7;
  return {
    update(dt) { t += dt; if (turn >= 0) turn += dt; if (t > .5 && t - dt <= .5) AU.sfx('drawer', .9); if (turn > .45 && !said) { said = true; HA.sfx('nb_presently', { vol: .9, pan: .3 }); } },
    draw() {
      rect(0, 0, W, H, '#050403'); const a = clamp((t - .7) / 1.3, 0, 1), im = IMG.k_drawer, c = IMG.n_card;
      if (im) { ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, 0, (1 - easeOut(a)) * 26, W, H); ctx.restore(); rect(0, 0, W, H, '#04050a', .5 * a); }
      txt('The drawer has opened by itself.', W / 2, 44, { align: 'center', size: 14, italic: true, color: INK, halo: true, a: clamp(t - 2, 0, 1) });
      if (c && t > 3.2) {
        const k = clamp((t - 3.2) / .8, 0, 1), f = turn < 0 ? 1 : Math.cos(clamp(turn / .7, 0, 1) * Math.PI), back = f < 0, ink = { align: 'center', italic: true, color: '#2a1c10', shadow: false };
        ctx.save(); ctx.translate(C.x, C.y - (1 - easeOut(k)) * 8); ctx.globalAlpha = k; ctx.scale(Math.max(.03, Math.abs(f)) * (back ? -1 : 1), 1); if (back) ctx.scale(-1, 1); ctx.rotate(back ? .05 : -.05); ctx.drawImage(c, -c.width / 2 * 1.35, -c.height / 2 * 1.35, c.width * 1.35, c.height * 1.35);
        if (!back) { txt('For', 0, -11, { ...ink, size: 10, italic: false, sc: true, a: k }); txt(nm, 0, 9, { ...ink, size: nm.length > 7 ? 17 : 21, a: k }); } else txt('Presently.', 0, 5, { ...ink, size: 18, a: clamp((turn - .4) * 3, 0, 1) });
        ctx.restore();
      }
      txt('There is a visiting card in it.', W / 2, 266, { align: 'center', size: 13.5, italic: true, color: '#e0d5bc', halo: true, a: clamp(t - 4.4, 0, 1) });
      if (turn > 1.6) txt('Nobody was let in.', W / 2, 286, { align: 'center', size: 13.5, italic: true, color: GOLD, halo: true, a: clamp(turn - 1.6, 0, 1) });
      else if (turn < 0 && t > 5.6) txt('Turn it over', W / 2, 290, { align: 'center', size: 12.5, sc: true, color: GOLD, a: .55 + .4 * Math.sin(t * 4) });
      drawPost(); if (t < 5.6) return;
      if (button({ x: W / 2 - 78, y: 326, w: 156, h: 34 }, 'SHUT THE DRAWER', { size: 13, pulse: turn > 2.4 })) { AU.sfx('drawer', .7); go(then); }
      else if (turn < 0 && tapped() && Math.hypot(inp.x - C.x, inp.y - C.y) < 74) { turn = 0; AU.sfx('page', .8); }
    },
  };
}

// Afterwards. Open it another day, and the house on the title page has one more window lit
const LIT_WINDOWS = [[112, 150, 5, 18], [166, 181, 9, 19], [98, 151, 6, 17], [127, 181, 8, 19], [192, 152, 7, 15], [98, 182, 6, 18], [127, 149, 8, 19], [112, 182, 5, 18], [166, 147, 9, 19], [146, 148, 9, 19]];
{ const d2 = drawScene; drawScene = (n, t, o) => {
  d2(n, t, o); if (n !== 'title' && n !== 'title_now' || !KNOWN.ended || !KNOWN.after || !IMG.n_lit || HA.base.title !== 'n_title2') return;
  ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); LIT_WINDOWS.slice(0, KNOWN.after).forEach(([x, y, w, h], i) => {
    const f = .86 + .14 * Math.sin(HA.t * (1.1 + i * .37) + i * 2); ctx.globalAlpha = f; ctx.drawImage(IMG.n_lit, x, y, w, h, x, y, w, h);
    ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 1, x + w / 2, y + h / 2, 16); g.addColorStop(0, `rgba(255,180,90,${.16 * f})`); g.addColorStop(1, 'rgba(255,180,90,0)'); ctx.fillStyle = g; ctx.fillRect(x - 14, y - 10, w + 28, h + 20); ctx.globalCompositeOperation = 'source-over';
  }); ctx.restore();
}; }

// ================= the loose ones: it knows you =================
{ // whoever is listening folds, a little, and is straight again
  const p1 = portrait; portrait = (ch, x, y, o = {}) => { const c = HA.crease; if (!c || c.ch !== ch || HA.mode !== 'cut') return p1(ch, x, y, o); const im = IMG['port/' + ch + '_' + (o.vis || 'rest')] || IMG['port/' + ch + '_rest']; if (!im) return; const s = o.s || .75; ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; if (o.dim) ctx.filter = 'brightness(.55) saturate(.7)'; folded(im, x, y, im.width * s, im.height * s, c.n, o.flip); ctx.restore(); }; // lifted a little, so that the folds are not behind the words
}
LOOSE.push(
  { id: 'ribbon_', name: 'A little more of the ribbon', level: 1, kind: 'thing', from: 8, where: ['cut', 'play', 'howto', 'card'], run() { const x = Math.round(HA.mode === 'cut' ? 92 + HA.rand() * 10 : 26 + HA.rand() * 164), len = 46 + HA.rand() * 60, D = 9; HA.sfx('rustle', { vol: .22, rate: .8 }); HA.act({ dur: D, quiet: true, draw(a) { const k = ease(clamp(Math.min(a.t / 3.6, (D - a.t) / 1.5), 0, 1)), L = Math.round(k * len), sw = Math.round(Math.sin(a.t * 1.2) * 4) / 2; if (L >= 2) ctx.drawImage(ribbon('end' + x + '|' + L + '|' + sw, Array.from({ length: 31 }, (_, i) => { const u = i / 30; return [x + sw * u * u, -6 + (L + 6) * u]; }), [x + sw, L]), 0, 0); } }); }, at: { cut: 'c8a', line: 'c8a_20' } },
  { id: 'below', name: 'Somebody is standing below the screen', level: 2, kind: 'door', from: 8, where: ['cut', 'play', 'howto'], when: () => !gameIs('sitting'), run() { HA.sfx('bootstep', { vol: .5, rate: .8 }); HA.sfx('bootstep', { vol: .34, rate: .74, at: .55 }); HA.act({ dur: 8.5, quiet: true, draw(a) { doorBelow(clamp(Math.min(a.t / 1.3, (8.5 - a.t) / .3), 0, 1), a.t, false); } }); }, at: { cut: 'c8b', line: 'c8b_03' } },
  { id: 'crease', name: 'Whoever is listening folds, a little', level: 2, kind: 'face', from: 9, where: ['cut'], when: () => { const d = HA.drawn.listener || HA.drawn.speaker; return !!d && HA.t - d.t < .1 && !fold; }, run() { const d = HA.drawn.listener && HA.t - HA.drawn.listener.t < .1 ? HA.drawn.listener : HA.drawn.speaker; if (!d) return; const c = HA.crease = { ch: d.ch, n: 0 }; let ticks = 0; HA.act({ dur: 5, quiet: true, update(dt, a) { c.n = 5 * clamp(Math.min(a.t / 2.4, (5 - a.t) / 1.2), 0, 1); const k = Math.floor(c.n + .02); if (a.t < 2.5 && k > ticks) { ticks = k; AU.sfx('ui_tap', .45, .5); } }, undo() { if (HA.crease === c) HA.crease = null; } }); }, at: { cut: 'c9b', line: 'c9b_05' } },
  { id: 'tally', name: 'It has kept count of your losses', level: 1, kind: 'words', from: 9, where: ['lose', 'result'], run() { HA.remark(lostIn() ? `That makes ${times(lostIn())} you have lost. It is written down.` : 'You have not lost yet. That is written down, too.', 3.8, 44); HA.sfx('quill', { vol: .5, rate: .8 }); }, at: { game: 'corner' } },
  { id: 'step', name: 'Those you turned away are still on the step', level: 1, kind: 'words', from: 9, where: ['cut'], run() { const n = KNOWN.sent | 0; HA.remark(n === 1 ? 'The one you turned away is still upon the step.' : n ? `The ${inWords(n)} you turned away are still upon the step.` : 'You turned nobody away. They are all within.', 3.8); HA.sfx('knock1', { vol: .35, rate: .7, low: 1200, at: .7 }); }, at: { cut: 'c9b', line: 'c9b_04' } },
  { id: 'late', name: 'It knows how late it is', level: 1, kind: 'words', from: 10, where: ['cut', 'howto'], run() { const h = new Date().getHours(), s = theHour(); HA.remark(`It is ${s}${KNOWN.name ? ', ' + KNOWN.name : ''}. ${h >= 22 || h < 5 ? 'You ought to be asleep.' : h < 11 ? 'Nobody else is up.' : h < 17 ? 'It will be dark presently.' : 'It is dark already.'}`, 4); }, at: { cut: 'c10a', line: 'c10a_02' } },
);

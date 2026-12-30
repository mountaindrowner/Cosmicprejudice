// asked.js: Chapters XXI to XXIII. It has been let in, and fed, and has sat down; now it is asked to stay. And it is you
// No stranger from below may sit down till a guest has introduced him and a Darcy has asked him to stay. That is all that happens in these three chapters.
// Laid over the game from outside, like the rest. Nothing in it was bought: the pictures are made by tools/nacht_below.py out of those we have. See design/NACHT.md, "As built (Chapters XXI to XXIII)"
'use strict';

// ---------- small things the three chapters share ----------
Object.assign(DUSK, { inattentive: '#8f98bc', room: '#c0c4d8' });
const you = () => KNOWN.name || 'You';
// a floor, seen from under it. o: col, the light above it; lit, how much; feet: [x, which gap, how wide, how many gaps], where nothing comes through; shade: [x, y, rx, ry, how much], somebody lower down
const GAPS = [23, 49, 71, 98, 121, 148, 172, 197, 221, 247, 270], tints = {}, lightCv = canvasOf(216, 296);
const tintGap = col => { if (tints[col] || !IMG.n_gaps) return tints[col]; const c = tints[col] = canvasOf(216, 296), g = c.getContext('2d'); g.drawImage(IMG.n_gaps, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${col})`; g.fillRect(0, 0, 216, 296); return c; };
function overhead(o) {
  const im = IMG.n_boards, t = tintGap(o.col), lit = o.lit === undefined ? 1 : o.lit, y0 = o.y || 0; rect(0, 0, W, 296, '#040406'); if (!im || !t) return; ctx.save(); ctx.translate(0, y0); ctx.imageSmoothingEnabled = false; ctx.save(); ctx.filter = `brightness(${.38 + .5 * lit})`; ctx.drawImage(im, 0, 0); ctx.restore();
  const g = lightCv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 216, 296); g.drawImage(t, 0, 0);
  for (const y of GAPS) { const q = g.createLinearGradient(0, y, 0, y + 11); q.addColorStop(0, `rgba(${o.col},.34)`); q.addColorStop(1, `rgba(${o.col},0)`); g.fillStyle = q; g.fillRect(0, y, 216, 11); const p = g.createLinearGradient(0, y - 6, 0, y); p.addColorStop(0, `rgba(${o.col},0)`); p.addColorStop(1, `rgba(${o.col},.2)`); g.fillStyle = p; g.fillRect(0, y - 6, 216, 5); }
  g.globalCompositeOperation = 'destination-out'; const cut = (x, y, rx, ry, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, .55, 0, 0, 1); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (const [x, r, w, n] of o.feet || []) for (let i = 0; i < n; i++) cut(x, GAPS[r + i] + 2, w, 13, 1); for (const s of o.shade || []) cut(...s);
  g.globalCompositeOperation = 'destination-in'; { const q = g.createRadialGradient(108, 128, 40, 108, 128, 168); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,.25)'); g.fillStyle = q; g.fillRect(0, 0, 216, 296); }
  ctx.globalAlpha *= lit; ctx.drawImage(lightCv, 0, 0); ctx.restore();
}
const dustOver = (D, dt) => { for (const d of D) { d.t += dt; d.y += dt * d.v; } }, dustFrom = (D, x, r, n) => { for (let i = 0; i < n; i++) D.push({ x: x + (HA.rand() - .5) * 26, y: GAPS[r] + 2, v: 22 + HA.rand() * 40, t: 0 }); while (D.length > 90) D.shift(); }, drawDust = (D, col) => { for (const d of D) if (d.t < 2.4) rect(d.x + Math.sin(d.t * 2 + d.v) * 2, d.y, 1, 1, `rgb(${col})`, .8 * (1 - d.t / 2.4)); };
// your own arm. It is not a thing one looks at, as a rule
function yourArm(k, hit, x = 118, dark = .8) { if (k <= 0) return; const y = lerp(330, 168, ease(clamp(k, 0, 1))) - hit * 9; ctx.save(); ctx.filter = `brightness(${dark})`; turned('n_longarm', x, y, { rot: -Math.PI / 2 + .1, ax: 1, ay: .5 }); ctx.restore(); }

// ================= XXI. What was passing under their feet =================
{ // At last she was gone. She has to be told so several times; and it is not certain that it is the same one who asks
  const B = { x: 46, y: 238, w: 124, h: 34 }, SAY = ['Kitty enquired whether she might go.', 'She was told that she might. She came back, to ask whether she might go now.', 'She had not gone. She had only come nearer.', 'She wished to be quite sure.'];
  const AT = [[60, 214, 32], [94, 209, 33], [100, 234, 46]];
  stepIn('c21a_03', {
    open: true, start(S) { Object.assign(S, { n: 0, u: 0, go: 0, asked: 0 }); HA.silence(60); HA.sfx('drywalk', { vol: .4, low: 1500 }); },
    guard(S, dt, tap) {
      S.u += dt; const come = S.n < 2 ? 2.6 : S.n === 2 ? .5 : 1; if (!S.asked && S.u > come) { S.asked = S.u; HA.voice('g_in_go', { vol: 1, rate: [1, .94, .84, .66][S.n], low: [6000, 3600, 2200, 1500][S.n], wet: S.n * .16 }); }
      if (S.go) { S.go += dt; const end = S.n < 2 ? 2.1 : .5; if (S.go > end) { S.n++; S.u = 0; S.go = 0; S.asked = 0; if (S.n === 2) { HA.sfx('nb_snuff', { vol: .6 }); HA.sfx('nb_heart', { vol: .7, at: .4 }); } if (S.n === 3) { HA.sfx('nb_dead', { vol: .5, to: 1.4 }); HA.sfx('nb_breath', { vol: .9, at: .4 }); } if (S.n === 4) { HA.hush = 0; return 'done'; } } return; }
      if (S.asked && (tap && S.u > S.asked + .5 && inRect(tap.x, tap.y, grow(B, 6)) || S.u > S.asked + 8)) { S.go = .001; if (S.n < 3) HA.voice('g_in_well', { vol: .9, rate: [1, .94, .84][S.n], low: [6000, 3600, 2200][S.n] }); else HA.sfx('nb_snuff', { vol: .8 }); if (S.n < 2) for (let i = 0; i < 4; i++) HA.sfx('drywalk', { at: .3 + i * .42, vol: .3, low: 1600, pan: .2 + i * .2 }); }
    },
    over(S) {
      inStage(() => {
        const F = { filter: 'brightness(.62) saturate(.7)' }; if (S.n < 2) { const [x1, y1, h] = AT[S.n], v = 24, u = Math.min(S.u, 2.6), x = S.go ? x1 + S.go * v * 4 : x1 - (2.6 - u) * v * 1.4, y = y1 - (x - x1) * .13, walking = S.go || S.u < 2.6; softly(x, y, 8, 2, '6,8,12', .5); Guests.draw('kitty', x, y, { tall: h, dir: walking ? 'E' : 'S', walk: walking ? S.t * 1.7 : undefined, shadow: false, ...F }); }
        else if (S.n === 2 && !(S.go > .16)) { const [x, y, h] = AT[2]; softly(x, y, 12, 3, '6,8,12', .55); Guests.draw('kitty', x, y, { tall: h, dir: 'S', shadow: false, filter: 'brightness(.5) saturate(.55)' }); }
        else if (S.n === 3) { const im = IMG['port/KITTY_blank'], k = easeOut(clamp(S.u / .5, 0, 1)), s = (HA.soft() ? 1.3 : 1.85) + S.u * .02, a = S.go ? clamp(1 - S.go * 4, 0, 1) : clamp(S.u * 5, 0, 1); rect(0, 0, W, 281, '#04060a', .62 * a); if (im) { ctx.save(); ctx.globalAlpha = a; ctx.filter = 'brightness(.66) saturate(.75)'; ctx.drawImage(im, 108 - 64 * s, 281 - 128 * s * (.86 + .14 * k), 128 * s, 128 * s); ctx.restore(); } }
        if (S.n > 1 && (S.u < .13 || S.go > .34)) rect(0, 0, W, 281, '#020204');
      });
      if (S.asked && !S.go && S.u > S.asked + .5) { const t = inp.tap; inp.tap = false; button(B, 'YOU MAY GO', { size: 13, pulse: true }); inp.tap = t; }
      told(SAY[Math.min(3, S.n)], S.asked && !S.go ? 'Tell her that she may' : '', S.u); doors();
    },
    then: sayAgain('c21a_03'),
  });
}
fixed('maygo', 'XXI. At last she was gone', { cut: 'c21a', line: 'c21a_03' }, { tip: 'Tell her that she may' });

{ // The water ran very quietly beneath it. There were two people upon the bridge; and this is how it was under it
  const COL = '226,190,120', SAY = ['There were two people upon the bridge. This was from underneath.', 'They did not hear.', 'There was somebody else under it. He moved up, to make room for you.', 'One of them had heard.'];
  stepIn('c21b_01', {
    open: true, start(S) { Object.assign(S, { n: 0, w: 0, hit: 0, D: [], up: 0 }); HA.silence(120); HA.sfx('glasswater', { vol: .5, low: 1400 }); HA.sfx('plop', { vol: .4, at: 1, wet: .5 }); HA.voice('c21a_14', { vol: .75, low: 420, wet: .25, at: .8 }).then(p => { S.v = p; if (S.gone && p) p.stop(); }); },
    leave(S) { S.gone = true; if (S.v) S.v.stop(); },
    guard(S, dt, tap) {
      S.w += dt; S.hit = Math.max(0, S.hit - dt * 5); dustOver(S.D, dt); if (HA.rand() < dt * .8) dustFrom(S.D, HA.rand() < .5 ? 88 : 126, 3, 2); S.drip = (S.drip || 2.4) - dt; if (S.drip < 0) { S.drip = 1.6 + HA.rand() * 2.6; HA.sfx('plop', { vol: .25, rate: .8 + HA.rand() * .5, wet: .6, pan: HA.rand() * 1.6 - .8 }); }
      S.up = S.n || S.t > 2.4 ? Math.min(1, S.up + dt * 1.3) : 0;
      if (S.n < 3) { if (S.t > 3 && (tap && S.w > .8 || S.w > 9)) { S.n++; S.w = 0; S.hit = 1; HA.sfx('knock1', { vol: 1, rate: .74, wet: .35 }); shake(1.4, .16); dustFrom(S.D, 114, 5, 16); if (S.n === 2) HA.sfx('nb_breath', { vol: .8, at: .9, pan: .7 }); if (S.n === 3) { S.leave ? S.leave(S) : 0; HA.sfx('creakstep', { vol: .8, rate: .8, at: .7 }); HA.sfx('nb_heart', { vol: .8, at: 1 }); } } }
      else if (S.w > 3.6) { S.gone = true; if (S.v) S.v.stop(); HA.hush = 0; return 'done'; }
    },
    over(S) {
      const a = clamp(S.t * 2, 0, 1), down = S.n > 2 ? ease(clamp((S.w - .7) / 1.8, 0, 1)) : 0, sway = Math.sin(S.t * .7); inStage(() => {
        ctx.globalAlpha = a; const hers = [[80, 3, 7, 2], [93, 3, 7, 2]], his = [[124 + sway * .8, 3, 8.5, 2], [139 + sway * .8, 3, 8.5, 2]]; overhead({ col: COL, lit: .92, feet: [...hers, ...his], shade: down ? [[124 - down * 8, 124 + down * 28, 26 + down * 24, 30 + down * 26, .96 * down]] : [] });
        if (S.n > 1) { const k = ease(clamp(S.w * .8 + (S.n > 2 ? 1 : 0), 0, 1)), im = IMG.n_peep, X = 196 - k * 14, Y = 214; if (im) { const s = 1.05; ctx.save(); ctx.translate(X, Y); ctx.rotate(-.16); ctx.globalAlpha = a * k; ctx.filter = 'brightness(.34)'; ctx.drawImage(im, -64 * s, -60 * s, 128 * s, 128 * s); ctx.restore(); // the light falls upon him in lines, as it does upon everything
          ctx.save(); ctx.beginPath(); for (const y of [186, 205, 213, 233]) ctx.rect(0, y, W, 5); ctx.clip(); ctx.translate(X, Y); ctx.rotate(-.16); ctx.globalAlpha = a * k * .9; ctx.filter = 'brightness(.95) sepia(.35)'; ctx.drawImage(im, -64 * s, -60 * s, 128 * s, 128 * s); ctx.restore(); } }
        yourArm(S.up * (S.n > 2 ? 1 - ease(clamp((S.w - .5) * 1.2, 0, 1)) : 1), S.hit, 108, .74); drawDust(S.D, COL);
        for (let i = 0; i < 3; i++) for (let x = 0; x < W; x += 2) { const y = 262 + i * 7 + Math.sin(x * .05 + S.t * 1.6 + i * 2) * 1.6; rect(x, y, 2.2, 281 - y, '#050b10', .5); if ((x + i * 9) % 14 < 5) rect(x, y, 2.2, .8, `rgb(${COL})`, .16 + .12 * Math.sin(S.t * 2 + x * .1)); } // and you are standing in the water
      });
      told(SAY[S.n], S.n < 3 && S.t > 3 && S.w > .8 ? S.n ? 'Knock again' : 'Touch, and knock' : '', S.n ? S.w : S.t); doors();
    },
    then: sayAgain('c21b_01'),
  });
}
fixed('bridge', 'XXI. Under the bridge', { cut: 'c21b', line: 'c21b_01' }, { tip: 'Knock' });

{ // Mr. Darcy smiles. He has not had much practice, and does not know where to leave off
  const at = ORDER('c21b'), STAGE = [['c21b_09', 1], ['c21b_11', 2], ['c21b_13', 3], ['c21b_14', 4], ['c21b_16', 0]], stage = () => { const l = HA.line; if (HA.mode !== 'cut' || HA.cutId !== 'c21b' || !l) return 0; let s = 0; for (const [id, n] of STAGE) if (at(l) >= at(id)) s = n; return s; };
  const p0 = portrait; portrait = (ch, x, y, o = {}) => { const st = ch === 'DARCY' ? stage() : 0, sh = st && IMG.n_smile; if (!sh) return p0(ch, x, y, o); const apart = !o.dim && !['rest', 'smile', undefined].includes(o.vis) ? 1 : 0, key = `_smile~${st}${apart}`; if (!IMG['port/DARCY' + key]) { const c = canvasOf(128, 128); c.getContext('2d').drawImage(sh, apart * 128, (st - 1) * 128, 128, 128, 0, 0, 128, 128); IMG['port/DARCY' + key] = c; } return p0(ch, x, y, { ...o, vis: key.slice(1) }); };
  FIXED.line.c21b_09 = () => after_('c21b_09', said('c21b_09') - .3, () => HA.remark('He smiled. He had not had much practice.', 3));
  FIXED.line.c21b_13 = () => after_('c21b_13', said('c21b_13') - .6, () => HA.remark('He did not very well know where to leave off.', 3.2));
}
fixed('smile', 'XXI. Mr. Darcy smiles', { cut: 'c21b', line: 'c21b_08' }, { tip: 'Go on from line to line, and look at him' });
FIXED.line.c21b_31 = () => after_('c21b_31', said('c21b_31') - .2, () => HA.remark('Nobody had ever enquired who it was.', 3.2));

{ // Wholly Inattentive. There are three of them walking home; and he does not cross the water, but goes underneath
  let third = 0, off = 0, bowed = 0, told_ = 0, rail = 0;
  also('inattentive', () => { third = off = bowed = told_ = rail = 0; return {
    guard(dt, G) {
      if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg(); if (d.dist > 1700) third = Math.min(1, third + dt * .5); if (d.dist > 9300) { off = Math.min(1, off + dt / 1.5); if (!rail && off >= 1) { rail = 1; HA.sfx('plop', { vol: .5, rate: .6, pan: .5 }); HA.remark('He did not cross it. He went underneath.', 3.4, 338); } }
      if (!told_ && third >= 1) { told_ = 1; HA.sfx('nb_breath', { vol: .4, pan: .4 }); HA.remark('There were three of them. They did not notice it.', 3.4, 338); } bowed = Math.max(0, bowed - dt);
      if (third > .5 && !off && tapped() && Math.abs(inp.x - (W / 2 + 47)) < 15 && inp.y > 236 && inp.y < 312 && !d.ents.some(e => Math.hypot(e.x - inp.x, e.y - inp.y) < 40)) { bowed = 1.6; HA.remark('He is not in their way. He is with them.', 2.8, 338); } return false;
    },
    over(dt, G) {
      if (!third || off >= 1 || !['play', 'win'].includes(G.state) || !G.dbg) return; const d = G.dbg(), k = off, near = lerp(64, 40, clamp(d.dist / 7000, 0, 1)), x = W / 2 + lerp(near, 62, clamp((d.dist - 8950) / 300, 0, 1)), y = 305, look = d.k === 'stop' || bowed > 0, h = 88; ctx.save(); ctx.globalAlpha *= ease(third); const o = { tall: h, dir: look ? 'S' : 'N', walk: look ? undefined : HA.t * 1.45, shadow: false, filter: 'brightness(.5) saturate(.4)' };
      if (k) { ctx.translate(x, y); Guests.sinks('nobody', k * k * (3 - 2 * k) * 1.04, h, o, true); } else { softly(x, y, 13, 3, '6,8,10', .4); Guests.draw('nobody', x, y, o); } ctx.restore(); // when they look, he looks also; but not at the gate
    },
  }; });
}
fixed('third2', 'XXI. Wholly Inattentive: there are three of them', { game: 'inattentive' }, { tip: 'A little way on, upon the right. Touch him' });

// ================= XXII. Somebody who would present her =================
FIXED.line.c22a_03 = () => after_('c22a_03', said('c22a_03') + .2, () => HA.remark('You had sat down already. It was at the end of the twentieth chapter.', 4));
fixed('rule', 'XXII. No stranger from below could sit down', { cut: 'c22a', line: 'c22a_03' }, { tip: 'Let it be said, and wait' });

{ // A lady came up to the farther side. She had not come by herself
  const at = ORDER('c22a'), N = { c22a_24: 1, c22a_25: 2, c22a_26: 3, c22a_27: 4, c22a_28: 5, c22a_29: 7 }; // the numbers are of those who have come up, by that line
  FIXED.line.c22a_24 = () => {
    HA.act({ dur: 400, quiet: true, behind: 1, k: Array(7).fill(0), update(dt, a) { const n = N[HA.line]; if (HA.mode !== 'cut' || HA.scene !== 'pem_lady' || n === undefined) { a.t = 999; return; } if (n > (a.n || 0)) { a.n = n; HA.sfx('glasswater', { vol: .25, rate: .7 }); } a.k.forEach((_, i) => { a.k[i] = i < n ? Math.min(1, a.k[i] + dt / 3) : 0; }); }, draw(a) {
      const im = IMG.n_company; if (!im) return; ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.filter = 'brightness(.62)'; for (let i = 6; i >= 0; i--) { const k = ease(a.k[i]); if (k) { ctx.globalAlpha = .9 * k; ctx.drawImage(im, i * 216, 0, 216, 130, 0, 50, 216, 130); } } ctx.restore();
    } }); };
  FIXED.line.c22a_26 = () => after_('c22a_26', said('c22a_26') + .1, () => HA.remark('She had not come by herself.', 3));
}
fixed('company', 'XXII. She had not come by herself', { cut: 'c22a', line: 'c22a_24' }, { tip: 'Look behind her; and go on from line to line' });

{ // Her hand was searching amongst the company for somebody who would present her. It comes to the end of the company
  const YES = { x: 8, y: 240, w: 99, h: 33 }, NO = { x: 109, y: 240, w: 99, h: 33 }; let at_ = 0, pic, mine = 0; const PATH = [], LIT = {}; const lit = k => { const b = Math.round(lerp(14, 19, k)); if (!LIT[b]) { const c = LIT[b] = canvasOf(pic.width, pic.height), g = c.getContext('2d'); g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(4,8,14,${1 - b / 20})`; g.fillRect(0, 0, pic.width, pic.height); } return LIT[b]; }; // darkened once, and not at every slice: it has to go smoothly upon a telephone
  { const d0 = Ball.draw; Ball.draw = at => { at_ = at; d0(at); }; } // it is the arm that is in the room already. For as long as it is with you, the room has not got it
  Object.defineProperty(IMG, 'rm_arm', { configurable: true, enumerable: true, set(v) { pic = v; }, get() { return mine && HA.mode === 'cut' && stepped && stepped.arm && !stepped.lay ? null : pic; } });
  const come = (S, near) => { if (!pic) return; const A = [73, 138], g = .95 + Math.sin(at_ * .42) * .62, E = [lerp(A[0] + Math.cos(g) * 168, 108 + Math.sin(S.t * .8) * 5, near), lerp(A[1] + Math.sin(g) * 168, 230 + Math.sin(S.t * 1.1) * 3, near)], C = [lerp((A[0] + E[0]) / 2, 172, near), lerp((A[1] + E[1]) / 2, 104, near)], k1 = lerp(.56, 1.5, near * near), bz = (u, i) => (1 - u) * (1 - u) * A[i] + 2 * u * (1 - u) * C[i] + u * u * E[i]; PATH.length = 0; let row = 248, len = 0, px = E[0], py = E[1];
    for (let i = 1; i < 240 && row > 2; i++) { const u = 1 - i / 200; if (u < 0) break; const x = bz(u, 0), y = bz(u, 1), k = lerp(lerp(.28, .2, near), k1, Math.pow(clamp(u, 0, 1), lerp(.5, 1.5, near))), d = Math.hypot(x - px, y - py); len += d; row -= (row > 200 ? 1 : row > 84 ? 1 + near * 1.1 : .22) * d / k; PATH.push([x, y, Math.max(2, row), k, Math.atan2(py - y, px - x) - Math.PI / 2, d, u]); px = x; py = y; }
    ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); ctx.imageSmoothingEnabled = false; const arm = lit(near); for (let i = PATH.length - 1; i >= 0; i--) { const [x, y, q, k, a, d, u] = PATH[i], off = Math.sin(u * Math.PI) * (Math.sin(S.t * .9) * 5 + Math.sin(u * 7 - S.t * 2.1) * 2.2); ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.drawImage(arm, 0, Math.min(252, Math.floor(q)), 64, Math.max(2, d / k * (q < 200 && q > 84 ? 1 + near * 1.1 : 1) + 1), off - 32 * k, 0, 64 * k, d + 1); ctx.restore(); }
    { const q = ctx.createRadialGradient(A[0], A[1] - 6, 4, A[0], A[1] - 6, 34); q.addColorStop(0, 'rgba(12,38,42,.95)'); q.addColorStop(.45, 'rgba(16,54,58,.6)'); q.addColorStop(1, 'rgba(16,54,58,0)'); ctx.fillStyle = q; ctx.fillRect(A[0] - 34, A[1] - 40, 68, 68); } ctx.restore(); };
  stepWhen('c22a_31', () => HA.lineT > said('c22a_31') - .1, {
    start(S) { S.arm = 1; S.near = 0; S.a = ''; HA.silence(90); HA.sfx('glasswater', { vol: .5 }); HA.sfx('creakstep', { vol: .5, rate: .6, at: .6 }); },
    guard(S, dt, tap) {
      S.near = S.a && S.t > S.at + 2 ? Math.max(0, S.near - dt * .55) : S.t > 4.4 ? Math.min(1, S.near + dt * .5) : 0; mine = S.near > 0 ? 1 : 0; S.step = (S.step || 0) + dt; if (S.step > .9 && !S.a) { S.step = 0; HA.sfx(S.t < 5 ? 'creakstep' : 'nb_heart', { vol: S.t < 5 ? .3 : .55, rate: S.t < 5 ? 1.3 : 1, pan: S.t < 5 ? Math.cos(.95 + Math.sin(at_ * .42) * .62) * 1.4 - .7 : 0 }); } if (S.t > 5 && !S.hit) { S.hit = 1; HA.sfx('nb_wet', { vol: .5 }); }
      if (!S.a) { if (S.t > 7) { if (tap && inRect(tap.x, tap.y, YES)) S.a = 'yes'; else if (tap && inRect(tap.x, tap.y, NO)) S.a = 'no'; else if (S.t > 20) S.a = 'none'; if (S.a) { S.at = S.t; KNOWN.honour = S.a === 'yes' ? 2 : 1; KNOWN.save(); HA.sfx(S.a === 'yes' ? 'curtsey' : 'nb_strike', { vol: .8 }); } } } else if (S.t > S.at + 4.4) { mine = 0; HA.hush = 0; return 'done'; }
    },
    over(S) {
      if (S.near > 0) inStage(() => { const n = ease(S.near); rect(0, 0, W, 281, '#04080c', .5 * n); S.lay = 1; come(S, n); S.lay = 0; });
      if (!S.a && S.t > 7) { const t = inp.tap; inp.tap = false; button(YES, 'PRESENT HER', { size: 12, pulse: true }); button(NO, 'SAY NOTHING', { size: 12, pulse: true }); inp.tap = t; }
      told(S.a === 'yes' ? 'You had begun it very properly. Somebody else took it up.' : S.a ? 'It did not signify. Somebody else had begun it for you.' : S.t > 5 ? 'It had come to the end of the company. There was nobody left but you.' : 'It went from one to another. It was very particular.', !S.a && S.t > 7 ? 'Will you present her?' : '', S.a ? S.t - S.at : S.t > 5 ? S.t - 5 : S.t); doors();
    },
  });
}
fixed('present', 'XXII. Somebody who would present her', { cut: 'c22a', line: 'c22a_31' }, { tip: 'Let it be said; and then answer her' });

{ // An immense civility took possession of the company. Ladies sank in curtseys. They went on sinking
  const KEEP = ['darcy', 'eliz', 'ladyc', 'anne', 'georg', 'collins', 'char', 'footman', 'nobody'], at = ORDER('c22a'), aq = ORDER('c22q'); let D = 0, up = 0;
  const want = () => { const l = HA.line; if (HA.mode !== 'cut' || HA.scene !== 'pem_ball' || !l) return 0; if (HA.cutId === 'c22q') return aq(l) < aq('c22q_03') ? .5 : aq(l) < aq('c22q_07') ? .3 : 0; if (HA.cutId !== 'c22a') return 0; const n = at(l); return n < at('c22a_34') ? 0 : n === at('c22a_34') ? .44 : n < at('c22a_36') ? .6 : n < at('c22a_44') ? .72 : .6; };
  // what they go down into: the boards have become as water, black and quite still but for them. The line of it goes round whoever is in it
  const sinks = Guests.sinks = (id, d, h, o, wet) => { // (wet: it is water already)
    const seed = id.length * 5 + id.charCodeAt(0), k = Math.min(1, d * 5), rx = h * (.3 + .12 * k), ry = rx * .34, bx = h * .24, by = bx * .3, el = (x, y, from = 0, to = Math.PI * 2) => ctx.ellipse(0, 0, x, y, 0, from, to);
    ctx.save(); ctx.globalAlpha *= k; if (!wet) { ctx.fillStyle = 'rgba(12,30,36,.55)'; ctx.beginPath(); el(rx * 1.16, ry * 1.2); ctx.fill(); ctx.fillStyle = '#071318'; ctx.beginPath(); el(rx, ry); ctx.fill(); }
    ctx.save(); ctx.beginPath(); el(rx, ry); ctx.clip(); ctx.globalAlpha *= .3; ctx.scale(1, -1); g0(id, Math.sin(HA.t * 1.3 + seed) * .5, d * h, { ...o, shadow: false }); ctx.restore(); // and gives them back, a little
    ctx.lineWidth = .8; for (const n of [0, .5]) { const u = (HA.t * .22 + chance(seed, 4) + n) % 1, w = lerp(bx, rx * 1.5, u); ctx.strokeStyle = `rgba(150,196,196,${.5 * (1 - u) * Math.min(1, u * 6)})`; ctx.beginPath(); el(w, w * .34); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-60, -h * 2); ctx.lineTo(60, -h * 2); ctx.lineTo(60, 0); ctx.lineTo(bx, 0); ctx.ellipse(0, 0, bx, by, 0, 0, Math.PI); ctx.lineTo(-60, 0); ctx.closePath(); ctx.clip(); g0(id, 0, d * h, { ...o, shadow: false }); ctx.restore();
    ctx.save(); ctx.globalAlpha *= k; ctx.lineWidth = .9; ctx.strokeStyle = 'rgba(168,210,206,.6)'; ctx.beginPath(); el(bx, by, .15, Math.PI - .15); ctx.stroke(); ctx.restore();
  };
  const g0 = Guests.draw; Guests.draw = (id, x, y, o = {}) => {
    if (HA.mode === 'cut' && D > .01 && x === 0 && y === 0 && HA.scene === 'pem_ball' && !KEEP.includes(id)) { const d = clamp(D * (.86 + .3 * chance(id.length * 7 + id.charCodeAt(1), 3)) * (id === 'mrslong' ? 1.16 * (1 - up) : 1), 0, .84), h = o.tall || 30; sinks(id, d, h, o); return; }
    if (sunk > 0 && x === 0 && y === 0 && gameIs('room') && o.filter === 'brightness(.66) saturate(.8)') { const d = sunk * (.8 + .3 * chance(id.length * 5 + id.charCodeAt(0), 2)), h = o.tall; sinks(id, d, h, { ...o, filter: 'brightness(.78) saturate(.85)' }); return; }
    return g0(id, x, y, o);
  };
  const f0 = fxUpdate; fxUpdate = dt => { const w = want(); D = HA.mode === 'cut' ? lerp(D, w, Math.min(1, dt * (w > D ? .55 : 1.1))) : 0; up = HA.cutId === 'c22a' && HA.line && at(HA.line) >= at('c22a_43') ? Math.min(1, up + dt * .2) : 0; f0(dt); };
  FIXED.line.c22a_34 = () => after_('c22a_34', wordTime('c22a_34', 'curtseys') + .2, () => HA.sfx('rustle', { vol: .6, rate: .5 }));
  FIXED.line.c22a_35 = () => after_('c22a_35', Math.max(2, said('c22a_35') - 1.4), () => HA.remark('They had gone rather farther down than the floor.', 3.2));

  // Room for Two. Those who make room for her have gone down to the elbows; whoever is asked to dance gets up. And there is a gentleman who has not been asked
  let sunk = 0, alone = 0, said_ = 0; const HIM = [184, 292];
  also('room', () => { sunk = alone = said_ = 0; return {
    guard(dt, G) {
      if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg(); sunk = Math.min(.46, sunk + dt * .05); if (d.n >= 4) alone = Math.min(1, alone + dt * .5);
      if (!said_ && alone >= 1) { said_ = 1; HA.remark('There was a gentleman dancing by himself. He was not alone.', 3.4, 68); HA.sfx('nb_breath', { vol: .4, pan: .6 }); }
      if (alone > .6 && tapped() && Math.abs(inp.x - HIM[0]) < 15 && Math.abs(inp.y - HIM[1] + 18) < 20 && !d.P.some(p => p[4] !== 'pair' && Math.hypot(p[2] - inp.x, p[3] - 15 - inp.y) < 19) && !(d.tired && Math.hypot(d.tired[0] - inp.x, d.tired[1] - inp.y) < 26)) HA.remark('He is engaged for this one. The next is yours.', 3, 68); return false;
    },
    over(dt, G) { if (!alone || G.state !== 'play') return; const a = HA.t * 1.5, x = HIM[0] + Math.cos(a) * 5, y = HIM[1] + Math.sin(a) * 2; ctx.save(); ctx.globalAlpha *= alone * .95; softly(x, y, 10, 3, '4,8,12', .5); Guests.draw('nobody', x, y, { tall: 45, dir: Guests.quarter(-Math.sin(a), Math.cos(a) * .5), walk: HA.t * 1.5, shadow: false, filter: 'brightness(.5) saturate(.4)' }); ctx.restore(); },
  }; });
}
fixed('curtsey', 'XXII. An immense civility', { cut: 'c22a', line: 'c22a_33' }, { tip: 'Go on from line to line, and look how low they go' });
fixed('roomfor', 'XXII. Room for Two: those who have gone down; and he who is by himself', { game: 'room' }, { tip: 'From the fourth couple, at the lower right. Touch him' });
FIXED.line.c22b_09 = () => after_('c22b_09', said('c22b_09') + .1, () => { HA.sfx('nb_breath', { vol: .5 }); HA.remark(KNOWN.name ? 'She had called you by yours. You did not turn round.' : 'She had asked for yours. Nobody could give it her.', 3.6); });

// ================= XXIII. Under H =================
{ // Miss Mary's index. One is referred from one place to another
  const Z = 2.7, hand = (s, y, a, size, dark = '#241a12') => { const f = { size, italic: true, color: dark, shadow: false }, w = Math.min(size, size * 132 / measure(s, f)); ctx.save(); ctx.translate(101, y); ctx.rotate(-.035); txt(s, 0, 0, { ...f, align: 'center', size: w, a }); ctx.restore(); };
  const PAGES = () => { const N = you(), L = N[0].toUpperCase(); return [
    ['R', ['Reel, Northern, 78', 'Relations, see Gate'], ['Removals, premature,', `see ${N}`], 'He had looked under Harrington, and been referred to Removals. He was not the last upon the list.', `Look under ${L}`],
    [L, [], [`${N},`, 'see Guest'], 'Miss Mary had been very thorough.', 'Look under G'],
    ['G', ['Gentleman, no, 31', 'Gown, trodden upon, 203'], ['Guest,', 'see Floor, under the'], 'It was only to be expected.', 'Look under F'],
    ['F', ['Face, want of a, 12', 'Fish, uninvited, 130'], ['Floor, under the,', 'see Chair, leg of'], 'It was a very good index.', 'Look under C'],
    ['C', ['Carpet, taken off the, 40', 'Civility, immense, 201'], ['Chair, leg of,', `see ${N}`], 'Everything in it was to be found.', `Look under ${L}`],
    [L, [], [`${N},`, 'has been told'], 'It had been altered since you looked.', '']]; };
  stepWhen('c23a_08', () => HA.lineT > said('c23a_08') - .1, {
    start(S) { Object.assign(S, { P: PAGES(), n: 0, u: 0 }); HA.silence(60); HA.sfx('page', { vol: .8 }); },
    guard(S, dt, tap) { S.u += dt; if (S.n < 5) { if (tap && S.u > .9 || S.u > 11) { S.n++; S.u = 0; HA.sfx('page', { vol: .8, rate: 1 - S.n * .05 }); if (S.n === 5) { HA.silence(8); HA.sfx('nb_scratch', { vol: .5, to: .9, at: .3 }); HA.sfx('nb_heart', { vol: .8, at: 1.2 }); } } } else if (S.u > 5 || tap && S.u > 2.4) { HA.hush = 0; AU.sfx('page', .7); return 'done'; } },
    over(S) {
      const im = IMG.n_ledger, a = clamp(S.t * 2.5, 0, 1), [L, rows, [p, q], say, gold] = S.P[S.n], k = clamp(S.u * 3, 0, 1), last = S.n === 5; inStage(() => { ctx.globalAlpha = a; rect(0, 0, W, 281, '#150d08'); ctx.imageSmoothingEnabled = false; if (im) ctx.drawImage(im, 0, 6, im.width * Z, im.height * Z); const g = ctx.createRadialGradient(80, 100, 40, 100, 120, 190); g.addColorStop(0, 'rgba(10,6,4,.05)'); g.addColorStop(1, 'rgba(10,6,4,.66)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 281);
        hand(L, 72, k * .95, 27); ctx.save(); ctx.translate(101, 80); ctx.rotate(-.035); rect(-34, 0, 68, .7, '#7a6240', .7 * k); ctx.restore(); const y0 = rows.length ? 156 : 118; rows.forEach((r, i) => hand(r, 104 + i * 20, .55 * k, 13));
        hand(p, y0, k, 18, '#120c0a'); const w = last ? clamp((S.u - .4) * 1.4, 0, 1) : k, s = last ? q.slice(0, Math.ceil(q.length * w)) : q; if (w > 0) hand(s, y0 + 24, 1, 18, last ? '#0c0a10' : '#5c1a14'); if (!last && S.u > .9) { ctx.save(); ctx.translate(101, y0 + 29); ctx.rotate(-.035); const wd = Math.min(132, measure(q, { size: 18, italic: true })); rect(-wd / 2, 0, wd, 1, '#5c1a14', .5 + .4 * Math.sin(S.t * 5)); ctx.restore(); } if (k < 1) rect(0, 0, W, 281, '#150d08', .5 * (1 - k)); });
      told(say, S.u > .9 ? gold : '', S.u); doors();
    },
  });
}
fixed('index', 'XXIII. Miss Mary\u2019s index', { cut: 'c23a', line: 'c23a_08' }, { tip: 'Let it be said; then look it up' });

// "He had got hold of the leg of your chair"
FIXED.line.c23b_08 = () => after_('c23b_08', said('c23b_08') + .3, () => {
  HA.remark('He has got hold of yours.', 3.2); HA.sfx('creakstep', { vol: .7, rate: .6 }); HA.sfx('nb_wet', { vol: .4 }); shake(1.6, .3);
  HA.act({ dur: 300, quiet: true, behind: 2, u: 0, update(dt, a) { const go = HA.cutId !== 'c23b' || HA.line === 'c23b_12' || HA.line === 'c23b_13'; a.u = go ? a.u - dt * 1.6 : Math.min(1, a.u + dt * .9); if (go && a.u < 0) a.t = 999; a.pull = (a.pull || 4) - dt; if (a.pull < 0 && !go) { a.pull = 4 + HA.rand() * 4; shake(1, .2); HA.sfx('creakstep', { vol: .3, rate: .5 }); } }, draw(a) { const k = ease(clamp(a.u, 0, 1)); [['l', 54], ['r', 162]].forEach(([s, x], i) => { const im = IMG['n_grip_' + s]; if (im) { ctx.save(); ctx.filter = 'brightness(.78)'; ctx.drawImage(im, x - im.width / 2, 281 - im.height * .62 * clamp(k * 1.4 - i * .35, 0, 1), im.width, im.height); ctx.restore(); } }); } });
});
fixed('chairleg', 'XXIII. The leg of your chair', { cut: 'c23b', line: 'c23b_08' }, { tip: 'Let her finish; and go on' });

// ================= the end of it =================
// He went down upon his knees, and listened; and was joined by Mr. Harrington, who knew the voice. And after that it was some time before there was anybody else
function Below(then) {
  let t = 0, k = 'down', u = 0, n = 0, hit = 0, arm = 0, ans = '', turn = -1, spoke = false; const D = []; HA.nextMode = 'below'; AU.music('none', 2); AU.ambience('none'); HA.silence(90);
  const EVE = '236,176,96', MORN = '206,214,220', TEA = { x: 14, y: 288, w: 91, h: 34 }, COF = { x: 111, y: 288, w: 91, h: 34 }, to = s => { k = s; u = 0; };
  const FACT = ['There was somebody under the floor. It was a very civil person, and had been there a long time.', 'It was you.', 'Mr. Harrington said that he knew you. It was a very proper introduction.', 'Mr. Darcy asked you, with the greatest civility, to stay where you were.']; // introduced by a guest; and asked by a Darcy to stay
  const S3 = 'They listened. Three little strokes, such as a child might give with the handle of a spoon, were distinctly heard under Jane\u2019s chair.';
  const words = (s, gold, a = 1, c = '#eadfc6') => { const f = { size: 13.5, italic: true }, ls = even(s, 188, f), y = 384 - 16 - ls.length * 16 - (gold ? 18 : 0); rect(0, y - 20, W, 384 - y + 20, '#050507', .97 * a); ls.forEach((l, i) => txt(l, W / 2, y + i * 16, { align: 'center', ...f, color: c, halo: true, a })); if (gold) txt(gold, W / 2, 370, { align: 'center', size: 13, sc: true, color: GOLD, halo: true, a: .6 + .35 * Math.sin(t * 4) }); };
  return {
    dbg: () => ({ k, n, u, ans }), at(s) { to(s); }, // for the test players
    update(dt) {
      t += dt; u += dt; hit = Math.max(0, hit - dt * 5); dustOver(D, dt); if (turn >= 0) turn += dt; const tap = tapped();
      if (k === 'down') { if (u > 3.4) { to('told'); HA.sfx('nb_heart', { vol: .7 }); } }
      else if (k === 'told') { if (tap && u > 1.3 || u > 9) { inp.tap = false; if (n < 3) { n++; u = 0; HA.sfx(n === 1 ? 'nb_dead' : 'creakstep', { vol: n === 1 ? .6 : .5, rate: n === 1 ? 1 : .8, to: n === 1 ? 2 : undefined }); if (n === 3) dustFrom(D, 110, 4, 10); } else { to('dark'); n = 0; HA.sfx('nb_snuff', { vol: .9 }); for (let i = 0; i < 4; i++) HA.sfx('creakstep', { at: .5 + i * .6, vol: .5 - i * .1, rate: .8, low: 900, pan: i * .25 }); HA.sfx('doorshut', { at: 3, vol: .5, low: 900, wet: .4 }); } } }
      else if (k === 'dark') { if (u > 6.4) { to('knock'); HA.voice('c1a_14', { vol: .8, low: 640, wet: .15, at: .8 }); HA.voice('c1a_15c', { vol: .85, low: 640, wet: .15, at: 4.2 }); for (let i = 0; i < 5; i++) HA.sfx('clink', { at: 1.4 + i * 1.7, vol: .18, low: 1600, pan: (i % 3 - 1) * .5 }); } }
      else if (k === 'knock') { arm = Math.min(1, arm + (u > 3 ? dt * 1.4 : 0)); S_t += dt; if (n < 3 && u > 4 && (tap && S_t > .55 || S_t > 14 && n === 0 || n > 0 && S_t > 8)) { inp.tap = false; n++; S_t = 0; hit = 1; HA.sfx('knock1', { vol: 1, rate: 1.06, wet: .12 }); shake(1, .14); dustFrom(D, 116, 5, 14); if (n === 3) u = 4; } if (n === 3 && S_t > 1.5) { to('heard'); HA.clear(); HA.silence(90); if (AU.stopVoice) AU.stopVoice(); AU.say('c1a_16'); } }
      else if (k === 'heard') { const L = (DATA.vo.c1a_16 || {}).dur || 8; if (u > L + .8 || tap && u > 2.5) { inp.tap = false; AU.stopVoice(); to('stoop'); HA.sfx('chairscrape', { vol: .4 }); HA.sfx('rustle', { vol: .5, rate: .7, at: 1.2 }); } }
      else if (k === 'stoop') { if (u > 2.6 && !spoke) { spoke = true; HA.hush = 90; AU.say('g_teacoffee'); } if (!ans && u > 4.6 && u > 24) ans = 'none', to('thank'); }
      else if (k === 'thank') { if (u > 5.4) { to('card'); HA.sfx('page', { vol: .7 }); } }
      else if (k === 'card') { if (turn < 0 && u > 1.5 && (tap || u > 16)) { inp.tap = false; turn = 0; AU.sfx('page', .8); HA.sfx('nb_breath', { vol: .8, at: .5 }); KNOWN.below = 1; KNOWN.save(); } }
    },
    draw() {
      rect(0, 0, W, H, '#030304'); const a = clamp(t * 1.5, 0, 1), F = c => ({ col: c, feet: [[92, 3, 8, 2], [106, 3, 8, 2]] });
      if (k === 'down') { const im = IMG.i_listen, q = ease(clamp((u - 1) / 2.2, 0, 1)), y = -q * 284; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); if (q > 0) { ctx.save(); ctx.translate(0, y + 284); overhead({ col: EVE, lit: q, shade: [[104, 130, 46, 40, .95]] }); ctx.restore(); } if (im) { ctx.save(); ctx.globalAlpha = a; ctx.filter = 'brightness(.7) saturate(.8)'; ctx.drawImage(im, 0, 0, im.width, im.height * 284 / 384, 0, y, W, 284); ctx.restore(); const g = ctx.createLinearGradient(0, y + 236, 0, y + 284); g.addColorStop(0, 'rgba(3,3,4,0)'); g.addColorStop(1, 'rgba(3,3,4,.96)'); ctx.fillStyle = g; ctx.fillRect(0, y + 236, W, 48.5); } ctx.restore(); return drawPost(); }
      if (k === 'told' || k === 'dark') {
        const lit = k === 'dark' ? clamp(1 - u * 3, 0, 1) : 1, both = k === 'told' && n > 1; overhead({ col: EVE, lit, shade: [[92, 126, 44, 38, .96], ...(k === 'dark' || n > 1 ? [[158, 156, 34, 38, .92 * (n > 2 ? 1 : ease(clamp(u, 0, 1)))]] : [])] }); drawDust(D, EVE); // Mr. Darcy, upon his knees; and then another by him
        const s = k === 'told' ? FACT[n] : u > 3.6 ? 'It was some time before there was anybody else.' : ''; if (s) words(s, k === 'told' && u > 1.4 ? 'Listen' : '', clamp(k === 'dark' ? Math.min((u - 3.6) * 1.5, (6.3 - u) * 3) : u * 3, 0, 1), n === 1 && k === 'told' ? GOLD : undefined);
      }
      if (k === 'knock' || k === 'heard') {
        const lit = clamp(k === 'knock' ? u * .6 : 1, 0, 1), still = n === 3 ? 0 : Math.sin(t * .9); overhead({ col: MORN, lit: lit * .95, feet: [[64 + still, 2, 7, 1], [75 + still, 2, 7, 1], [138, 4, 8.5, 2], [153, 4, 8.5, 2], [104, 7, 7, 1], [116, 7, 7, 1]], shade: [[110, 176, 22, 12, .5]] }); yourArm(arm * (k === 'heard' ? 1 - ease(clamp(u - .3, 0, 1)) : 1), hit, 112); drawDust(D, MORN); { const g = ctx.createLinearGradient(0, 236, 0, 296); g.addColorStop(0, 'rgba(5,5,7,0)'); g.addColorStop(1, 'rgba(5,5,7,1)'); ctx.fillStyle = g; ctx.fillRect(0, 236, W, 60); rect(0, 295.5, W, 90, '#050507'); }
        if (k === 'knock') words(n === 0 ? u < 5 ? 'There were people in the room overhead. They were at breakfast.' : 'It was very pleasant to hear them.' : n === 1 ? 'You did not like to be troublesome.' : n === 2 ? 'It was only that it had been so long.' : '', n < 3 && u > 4 ? n ? 'Knock again' : 'Touch, and knock' : '', clamp(n ? S_t * 3 : u, 0, 1)); else words(S3, '', clamp(u * 3, 0, 1));
      }
      if (k === 'stoop' || k === 'thank' || k === 'card') {
        const im = IMG.n_below, q = k === 'stoop' ? easeOut(clamp((u - 1.1) / 1.5, 0, 1)) : k === 'thank' ? 1 - ease(clamp((u - 2.4) / 1.4, 0, 1)) : 0; ctx.save(); ctx.globalAlpha = k === 'stoop' ? clamp(u * 1.6, 0, 1) : 1; ctx.filter = 'brightness(.52) saturate(.7)'; if (im) ctx.drawImage(im, 0, 0, W, H); ctx.restore();
        { const g = ctx.createRadialGradient(108, 170, 60, 108, 170, 230); g.addColorStop(0, 'rgba(6,10,20,0)'); g.addColorStop(1, 'rgba(4,6,14,.9)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
        const el = IMG['port/ELIZ' + (spoke && u < 4.6 && k === 'stoop' ? '_' + mouth('ELIZ', 'g_teacoffee', u - 2.6) : '')] || IMG['port/ELIZ_rest'] || IMG['port/ELIZ']; // she has stooped, to enquire. She is the right way up, where she is
        if (el && q > 0) { const s = 1.7; softly(112, lerp(-90, 80, q), 80, 86, '3,4,8', .6 * q); ctx.save(); ctx.translate(108, lerp(-190, -14, q) + Math.sin(t * .9) * .8); ctx.rotate(Math.PI - .16); ctx.filter = 'brightness(.8) saturate(.85)'; ctx.imageSmoothingEnabled = false; ctx.drawImage(el, -64 * s, -112 * s, 128 * s, 128 * s); ctx.restore(); }
        if (k === 'stoop') { if (u > 2.6) words('\u201cWill you take tea or coffee?\u201d', '', clamp((u - 2.6) * 3, 0, 1)); if (u > 4.4) { const pick_ = button(TEA, 'TEA', { size: 14, pulse: true }) ? 'tea' : button(COF, 'COFFEE', { size: 14, pulse: true }) ? 'coffee' : ''; if (pick_) { ans = pick_; to('thank'); HA.sfx('clink', { vol: .5, at: .6 }); } } }
        if (k === 'thank') words(u < 2.7 ? ans === 'none' ? 'You could not immediately recollect which.' : `You said that you would take ${ans}, if it was not a trouble.` : 'It was the first time that anybody had asked.', '', clamp(Math.min(u, Math.abs(u - 2.7)) * 4, 0, 1), u < 2.7 ? undefined : GOLD);
        if (k === 'card') { const c = easeOut(clamp(u / .9, 0, 1)); rect(0, 0, W, H, '#04050a', .4 * c); visiting(W / 2, lerp(H + 90, 176, c), 1.5, turn < 0 ? 1 : Math.cos(clamp(turn / .7, 0, 1) * Math.PI), you(), 'Stay.'); if (turn < 0) words('Something was handed down with it.', u > 1.5 ? 'Turn it over' : '', c); else if (turn > 1.8 && button({ x: W / 2 - 84, y: 318, w: 168, h: 36 }, 'STAY WHERE YOU ARE', { size: 13, pulse: true })) { HA.hush = 0; go(then); } }
      }
      drawPost();
    },
  };
}
let S_t = 0;
fixed('below', 'XXIII. Three little strokes', { below: true }, { tip: 'The end. Knock three times' });
// and if it is told again, they are heard again
{ const f = FIXED.line.c1a_16; FIXED.line.c1a_16 = () => { if (f) f(); if (KNOWN.below) after_('c1a_16', said('c1a_16') + .2, () => HA.remark('That was you.', 3)); }; }

// ================= the loose ones: it has been asked to stay =================
LOOSE.push(
  { id: 'stillasks', name: 'Kitty is asking again', level: 1, kind: 'voice', from: 21, where: ['cut', 'howto', 'result', 'card'], run() { HA.voice('g_in_go', { vol: .9, low: 900, wet: .5, rate: .86, pan: -.6 }); HA.wait(2.2, () => HA.remark('Somebody had better tell her that she may.', 3)); }, at: { cut: 'c21b', line: 'c21b_24' } },
  { id: 'searches', name: 'She is still looking for somebody', level: 2, kind: 'thing', from: 22, where: ['cut', 'howto', 'result', 'card'], when: () => !!IMG.rm_arm, run() { const D = 5, l = HA.rand() < .5 ? 1 : -1; HA.sfx('glasswater', { vol: .4 }); HA.act({ dur: D, quiet: true, behind: 2, draw(a) { const im = IMG.rm_arm, k = ease(clamp(Math.min(a.t / 1.4, (D - a.t) / 1), 0, 1)), x = 108 + l * Math.cos(a.t * .9) * 70, y = lerp(-20, 176, k); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HA.mode === 'cut' ? 280 : H); ctx.clip(); softly(x + 8, y, 30, 12, '2,6,10', .4 * k); ctx.translate(x, y); ctx.rotate((108 - x) * .003); ctx.filter = 'brightness(.7)'; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, -32, -246, 64, 256); ctx.restore(); if (HA.mode === 'cut') { const g = ctx.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, `rgba(4,8,14,${.9 * k})`); g.addColorStop(1, 'rgba(4,8,14,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 60); } } }); }, at: { cut: 'c22b', line: 'c22b_05' } },
  { id: 'holdsleg', name: 'He has got hold of it again', level: 2, kind: 'thing', from: 23, where: ['cut', 'howto', 'result', 'card', 'invite'], when: () => !!IMG.n_grip_l, run() { const D = 5; HA.sfx('creakstep', { vol: .6, rate: .55 }); HA.act({ dur: D, quiet: true, draw(a) { const k = ease(clamp(Math.min(a.t / .8, (D - a.t) / .7), 0, 1)); [['l', 44], ['r', 172]].forEach(([s, x], i) => { const im = IMG['n_grip_' + s]; ctx.save(); ctx.filter = 'brightness(.75)'; ctx.translate(x, H + 1 - im.height * .84 * clamp(k * 1.3 - i * .3, 0, 1)); ctx.rotate(Math.PI); ctx.drawImage(im, -im.width / 2, -im.height, im.width, im.height); ctx.restore(); }); if (!a.s && a.t > 1.6) { a.s = 1; shake(2, .35); HA.sfx('creakstep', { vol: .7, rate: .5 }); } } }); }, at: { cut: 'c23a', line: 'c23a_09' } },
  { id: 'strokes', name: 'Three little strokes', level: 1, kind: 'sound', from: 23, where: ['cut', 'howto', 'result', 'card'], run() { HA.sfx('knock3', { vol: .8, low: 1500 }); HA.wait(1.8, () => HA.remark('It is under your chair. It is always the eldest first.', 3.4)); }, at: { cut: 'c23b', line: 'c23b_02' } },
);

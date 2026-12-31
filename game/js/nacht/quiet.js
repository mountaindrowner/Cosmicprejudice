// NACHT: at the corner of the eye. Nobody in these is hurt, or the wrong shape. Something in the room is not as it was, and nobody says so.
// Each is a thing which is really in the picture; each happens once; each may be missed; and each answers if it is touched. Pictures: tools/nacht_quiet.py
{
  let Q = null, seen = 0; const ITEMS = {};
  const say = (s, sec = 3.2) => { if (!HA.remarked || HA.t > HA.remarked) HA.remark(s, sec); HA.remarked = HA.t + sec; };
  const begin = id => { const I = ITEMS[id]; Q = { id, I, t: 0, lt: 0, line: HA.line }; seen = HA.t; HA.held(24); if (I.start) I.start(Q); };
  const near = (q, x, y, r) => Math.hypot((q.x - CAM.x) / CAM.z - x, (q.y - CAM.y) / CAM.z - y) < r;
  const f0 = fxUpdate; fxUpdate = dt => {
    if (Q && !OVER) { const I = Q.I;
      if (HA.mode !== 'cut' || !I.lines.includes(HA.line)) { if (I.leave) I.leave(Q); Q = null; }
      else { if (Q.line !== HA.line) { Q.line = HA.line; Q.lt = 0; if (I.next) I.next(Q); } Q.t += dt; Q.lt += dt; const q = HA.touch; if (q && q.t > seen) { seen = q.t; if (q.y < 280 && !inRect(q.x, q.y, BTNS) && I.touch) I.touch(Q, q); } if (I.step) I.step(Q, dt); } }
    f0(dt); };
  HA.quiet = n => { if (!Q || HA.mode !== 'cut' || HA.scene !== Q.I.bg) return; ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); Q.I.draw(Q); ctx.restore(); }; // under the night, with the rest of the room (later.js)
  HA.quietAt = () => Q; // for the tests
  const b0 = FIXED.begin; FIXED.begin = () => { b0(); Q = null; };
  const item = (id, name, tip, cut, I) => { ITEMS[id] = I; FIXED.line[I.lines[0]] = () => begin(id); fixed(id, name, { cut, line: I.lines[0] }, { tip }); };
  const part = (n, sx, sy, w, h, x, y) => IMG[n] && ctx.drawImage(IMG[n], sx, sy, w, h, x, y, w, h);

  // ----- V. The candle in the glass. It is her own candle, in the dark window; and then it goes for a walk
  item('candle', 'V. Her candle, in the window', 'Watch the black window, by the curtain', 'c5b', { bg: 'mary_desk', lines: ['c5b_01', 'c5b_02'],
    next(S) { S.t = Math.max(S.t, S.t < 3 ? 3 : 0); }, touch(S, q) { if (!S.out && near(q, 28, 128, 40) && S.t > 1) { S.out = HA.t; HA.sfx('nb_snuff', { vol: .35, low: 1800, pan: -.6 }); } },
    step(S) { if (!S.out && S.t > 10.4) { S.out = HA.t; HA.sfx('nb_snuff', { vol: .3, low: 1200, pan: -.6 }); } if (S.t > 3 && S.t < 8 && !S.out) { const n = Math.floor((S.t - 3) / .8); if (n !== S.n) { S.n = n; HA.sfx('drywalk', { vol: .42, to: .3, low: 700, pan: -.7 + n * .02, rate: .8 }); } } },
    draw(S) {
      const a = clamp((S.t - .6) / 1.2, 0, 1) * (S.out ? clamp(1 - (HA.t - S.out) * 7, 0, 1) : 1); if (a <= 0) return; const go = Math.max(0, S.t - 3), up = S.t > 9.2; if (go > 5 && !up) return;
      const x = up ? 31 : 34 - go * 3.6, y = up ? 104 : 147 + (go > 0 ? Math.abs(Math.sin(go * 3.9)) * -1.2 : 0), k = up ? 1.7 : 1, fl = .86 + .14 * Math.sin(S.t * 11) * Math.sin(S.t * 4.3);
      for (const [cx, cy, w, h] of [[25.5, 131, 12, 32], [19, 133, 3, 31], [26, 95, 12, 32]]) { ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, w, h); ctx.clip(); softly(x, y, 9 * k, 10 * k, '222,140,64', .42 * a * fl); rect(x - k * .75, y - 2 * k, 1.5 * k, 3.6 * k, '#f0b060', a * fl); rect(x - k * .4, y - .8 * k, .9 * k, 2 * k, '#fff4d8', a); ctx.restore(); }
    } });

  // ----- XI. There is a hat behind the hedge, and it goes as they go; and there is nobody under it where the hedge leaves off
  item('hat', 'XI. When the wood goes quiet', 'Watch the top of the hedge, and the place where there is none', 'c11b', { bg: 'hs_grove', lines: ['c11b_09b', 'c11b_09c', 'c11b_09d', 'c11b_09e', 'c11b_09f'],
    start(S) { S.x = 50; S.w = 0; S.up = 0; }, next(S) { S.x = Math.max(S.x, { c11b_09c: 74, c11b_09d: 82, c11b_09e: 112, c11b_09f: 122 }[HA.line] || 0); },
    touch(S, q) { if (!S.bow && near(q, S.x, 146, 30)) { S.bow = HA.t; HA.sfx('rustle', { vol: .4, low: 1600, pan: (S.x - 108) / 108 }); say('It was raised to them, very civilly.'); } },
    step(S, dt) { if (S.bow || S.lt > said(HA.line) || S.lt < .3) return; S.x += dt * (S.x > 92 && S.x < 114 ? 9 : 4.6); S.w += dt; const n = Math.floor(S.w / .55); if (n !== S.n) { S.n = n; HA.sfx('drywalk', { vol: .8, to: .25, low: 900, pan: (S.x - 108) / 120, rate: .9 }); } },
    draw(S) { const im = IMG.n_hat; if (!im) return; const b = S.bow ? HA.t - S.bow : 0, dy = S.bow ? -5 * Math.sin(clamp(b / .8, 0, 1) * Math.PI) + 22 * easeIn(clamp((b - .95) / .7, 0, 1)) : Math.abs(Math.sin(S.w / .55 * Math.PI)) * -1.2, y = lerp(136.5, 141, clamp((S.x - 60) / 70, 0, 1));
      if (S.x > 188 || S.x > 97 && S.x < 112) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 158); ctx.clip(); ctx.globalAlpha *= clamp(S.t * 1.5, 0, 1); ctx.drawImage(im, Math.round(S.x - 8), Math.round(y + dy)); ctx.restore(); if (IMG.n_hedge) ctx.drawImage(IMG.n_hedge, 0, 132); } });

  // ----- XV. "He has never been able to leave it altogether." The four gentlemen upon the stairs have less difficulty
  const NICHE = [[28, 108], [148, 108], [28, 220], [148, 220]], GONE = { c15a_08: [1], c15a_09: [1, 3], c15a_10: [0, 3], c15a_11: [0, 1, 2, 3], c15a_12: [0, 1, 2, 3] };
  item('niches', 'XV. The gentlemen upon the stairs', 'Go on from line to line, and look at the marble heads', 'c15a', { bg: 'pem_hall', lines: ['c15a_06', 'c15a_07', 'c15a_08', 'c15a_09', 'c15a_10', 'c15a_11', 'c15a_12'],
    next(S) { const n = (GONE[HA.line] || []).join(''); if (n !== S.k && n || S.back) HA.sfx('nb_drag', { vol: .2, from: 1.6, to: 2.2, low: 900, rate: .8, pan: n[0] === '1' ? .7 : -.7 }); S.k = n; S.back = 0; },
    touch(S, q) { const g = GONE[HA.line] || []; if (!S.back && g.some(i => near(q, NICHE[i][0] + 20, NICHE[i][1] + 30, 26))) { S.back = 1; HA.sfx('knock1', { vol: .4, rate: .6, low: 900 }); say('He was there again directly.'); } },
    draw(S) { if (!S.back) for (const i of GONE[HA.line] || []) part('n_niche', i * 40, 0, 40, 52, ...NICHE[i]); } });

  // ----- XVII. Mrs. Bennet sat up. Somebody else sat down
  item('seat', 'XVII. Mrs. Bennet sat up', 'Watch the sofa', 'c17b', { bg: 'mrsb_room', lines: ['c17b_02', 'c17b_03'],
    start(S) { S.k = 0; }, touch(S, q) { if (!S.rose && S.k > .5 && near(q, 108, 228, 34)) { S.rose = 1; HA.sfx('rustle', { vol: .5, low: 2400 }); for (let i = 0; i < 4; i++) HA.sfx('creakstep', { vol: 1.6 - i * .3, at: .5 + i * .5, rate: .8, pan: .1 + i * .25, low: 1800 }); say('Whoever it was got up directly.'); } },
    step(S, dt) { if (S.rose) S.k = Math.max(0, S.k - dt * 2.2); else if (S.t > 1.1 || HA.line === 'c17b_03') { if (!S.on) { S.on = 1; HA.sfx('creakstep', { vol: 2.4, rate: .55, pan: .1 }); HA.sfx('rustle', { vol: .3, low: 1500, rate: .8 }); } S.k = Math.min(1, S.k + dt * .95); } },
    draw(S) { const n = Math.round(ease(S.k) * 5); if (n > 0) part('n_seat', (n - 1) * 80, 0, 80, 56, 56, 206); } });

  // ----- XXIII. The two candles at the Harringtons' lean to the door behind them; and then away from it; and then to it
  item('flames', 'XXIII. A draught from the passage', 'Watch the two candles, and what is between them', 'c23b', { bg: 'harringtons', lines: ['c23b_09', 'c23b_10', 'c23b_11'],
    start(S) { S.u = 0; S.l = 0; }, touch(S, q) { if (!(S.hold > 0) && !S.done && S.u > 1 && near(q, 112, 150, 62)) { S.hold = 4.2; S.done = 1; HA.silence(3.6); say('It was held.', 3); } },
    step(S, dt) { if (S.hold > 0) { S.hold -= dt; S.l = lerp(S.l, 0, Math.min(1, dt * 12)); if (S.hold <= 0) { S.u = 2.2; HA.sfx('nb_breath', { vol: .5, rate: .45, low: 700, from: 1 }); } return; } S.u += dt; const c = S.u % 5.2, n = Math.floor(S.u / 5.2); if (n !== S.n) { S.n = n; if (!S.done) HA.sfx('nb_breath', { vol: .3 + Math.min(.2, n * .06), rate: .42, low: 620, from: .8 }); } S.l = c < 2.2 ? ease(c / 2.2) : c < 2.7 ? 1 : c < 4.6 ? 1 - 1.7 * ease((c - 2.7) / 1.9) : -.7 * (1 - ease((c - 4.6) / .6)); },
    draw(S) { const im = IMG.harringtons; if (!im) return; for (const [i, x, s] of [[0, 81, 1], [1, 133, -1]]) { part('n_wick', i * 11, 0, 11, 14, x, 171); softly(x + 5 + S.l * s * 4, 173, 11, 12, '236,170,92', .4); for (let r = 0; r < 6; r++) { const dx = Math.round(S.l * s * 5.4 * Math.pow((6 - r) / 6, 1.3)); for (let c = 4; c < 7; c++) ctx.drawImage(im, x + c, 171 + r, 1, 1, x + c + dx, 171 + r, 1, 1); } const far = Math.round(S.l * s * 5.4); if (Math.abs(far) > 2) rect(x + 5 + far + Math.sign(far), 170.5, 1.5, 1, '#e5a76c', .9); rect(x + 4, 175, 3, 2, '#fffaf0', .9); } } });

  // ----- XVII. The sky was not at any great distance from her face. There are stars in the tree, where the leaves are thin; they go out, as the others do; and two of them do not
  const TREE = [[191, 32, 2.5], [150, 53, 3.4], [142, 69, 4.2], [130, 31, 2], [190, 94, 4.8], [180, 99, 3.8], [164, 13, 5.4]], PAIR = [[[165, 57], [179, 57]], [[153, 94], [167, 94]]];
  const star = (x, y, a, k = 0) => { if (a <= 0) return; if (k > 0) softly(x + .5, y + .5, 5, 5, '196,214,255', .34 * a * k); rect(x, y, 1, 1, '#ffffff', a); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) rect(x + i, y + j, 1, 1, '#dfe8ff', a * (.5 + .4 * k)); };
  item('sky', 'XVII. The sky was not at any great distance', 'Look up, at the stars; then into the tree', 'c17b', { bg: 'lawn_night', lines: ['c17b_21', 'c17b_22', 'c17b_23', 'c17b_24'],
    start(S) { S.u = 0; S.b = 7.4; S.w = 0; S.f = 0; S.open = 1; },
    next(S) { if (HA.line === 'c17b_22') HA.sfx('deep', { vol: .5, rate: .6, at: 2.4 }); if (HA.line === 'c17b_23') S.u = Math.max(S.u, 5.8); if (HA.line === 'c17b_24') { S.left = 1; HA.sfx('rustle', { vol: .5, low: 2600, pan: .7, rate: .8 }); after_('c17b_24', said('c17b_24') + .2, () => HA.remark('She did not say in which direction.', 3)); } },
    touch(S, q) { if (S.u > 1 && !S.left && !S.moved && near(q, 172, 60, 30)) { S.moved = HA.t; HA.sfx('rustle', { vol: .5, low: 2400, pan: .6 }); HA.sfx('nb_breath', { vol: .5, from: .8, pan: .5, at: 1.5 }); } },
    step(S, dt) { if (HA.line !== 'c17b_21') S.u += dt; const m = S.moved ? HA.t - S.moved : 0; S.w = S.moved && m > .3 ? 1 : 0; S.b -= dt; if (S.b < -.15) S.b = 3.6 + HA.rand() * 2.4; const shut = S.left || S.b < 0 && S.u > 6 || S.moved && m < 1.7; S.open = clamp(S.open + dt * (shut ? -14 : 9), 0, 1); S.f = shut && (S.left || S.moved && m < 1.7) ? Math.max(0, S.f - dt * 3) : clamp(S.f + dt * (S.u > 5.6 ? S.moved ? .5 : .16 : 0), 0, 1); },
    draw(S) { const a0 = clamp(S.t / 2, 0, 1); for (const [x, y, at] of TREE) star(x, y, a0 * clamp((at - S.u) * 2, 0, 1) * (.72 + .28 * Math.sin(S.t * 2.3 + x)), clamp(S.u / 4, 0, 1)); // the others tremble, as stars do
      const im = IMG.n_leaf, P = PAIR[S.w], [cx, cy] = [(P[0][0] + P[1][0]) / 2, P[0][1]]; if (im && S.f > 0) { ctx.save(); ctx.globalAlpha *= .5 * ease(S.f); part('n_leaf', S.w * 66, 0, 66, 66, cx - 33, cy - 31); ctx.restore(); } for (const [x, y] of P) star(x, y, .95 * a0 * S.open, clamp(S.u / 4, 0, 1)); } });
}

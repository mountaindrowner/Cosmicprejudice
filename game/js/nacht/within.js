// within.js: the five great frights of Chapters XIV to XXIII. Each has a trick of its own, a face of its own, and is seen once
// No two of them begin or end in the same way. Pictures: tools/nacht_ins.py (bought, assets/art33_manifest.json). See design/NACHT.md, "Five that were wanting"
'use strict';
{
  const pg = (n, y = 0, h) => { const im = IMG[n]; if (im) ctx.drawImage(im, 0, y, W, h || im.height); }, night = (a = 1) => rect(-9, -9, W + 18, H + 18, '#000', a);
  // one frame of a sheet that lies over the page from line y down
  const fr = (n, i, y, g = ctx) => { const im = IMG[n]; if (im) g.drawImage(im, i * W, 0, W, im.height, 0, y, W, im.height); };
  // the words, low down, and what is to be done in gold beneath them
  const band = (s, t, gold) => { const f = { size: 13, italic: true }, ls = even(s, W - 40, f), n = ls.length + (gold ? 1 : 0), y = H - 10 - n * 17, k = clamp(t * 3, 0, 1); if (k <= 0) return; const g = ctx.createLinearGradient(0, y - 52, 0, y - 4); g.addColorStop(0, 'rgba(5,4,6,0)'); g.addColorStop(1, 'rgba(5,4,6,.88)'); ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = g; ctx.fillRect(-4, y - 52, W + 8, H); ctx.restore(); ls.forEach((l, i) => txt(l, W / 2, y + 3 + i * 17, { align: 'center', ...f, color: '#eee4cc', a: k })); if (gold) txt(gold, W / 2, y + 4 + ls.length * 17, { align: 'center', ...f, color: GOLD, a: k }); };
  const big = () => { const D = HA.D; D.bigT = D.lastT = HA.t; D.bigN = D.lastN = D.n; D.shocks[Math.max(1, HA.chapter())] = true; };
  // whoever presses MENU or SKIP hears no more of it
  let going = [], turn = 0; const snd = (n, o) => { const x = HA.sfx(n, o); going.push(x); return x; }, say_ = (how, ...a) => { const k = turn; Promise.resolve(HA[how](...a)).then(x => { if (!x || !x.stop) return; if (k !== turn) x.stop(); else going.push(x); }); }, quit = () => { turn++; for (const x of going.splice(0)) try { x.stop(); } catch (e) {} };
  const jolt = (s = 6) => { shake(s, .5); HA.buzz(120); };
  const smooth = f => { const q = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.save(); f(); ctx.restore(); ctx.imageSmoothingEnabled = q; };
  // the two buttons can be read, whoever's forehead is behind them
  const out_ = () => { const g = ctx.createLinearGradient(0, 0, 0, 46); g.addColorStop(0, 'rgba(4,3,5,.86)'); g.addColorStop(.55, 'rgba(4,3,5,.6)'); g.addColorStop(1, 'rgba(4,3,5,0)'); ctx.fillStyle = g; ctx.fillRect(-9, -9, W + 18, 55); doors(); };
  const at = (line, when, S) => stepWhen(line, () => !HA.soft() && !!IMG.n_in_mrsb && when(), { ...S, start(q) { quit(); S.start(q); }, leave(q) { quit(); if (S.leave) S.leave(q); } }, () => !HA.soft() && !!IMG.n_in_mrsb);

  // ================= XIV to XVI. Elizabeth is not looking at you =================
  const behind = () => HA.still({ dur: 6.5, name: 'behind', n: 0,
    start(a) { a.hers = !!HA.drawn.speaker && HA.drawn.speaker.ch === 'ELIZ' && HA.t - HA.drawn.speaker.t < .2; HA.silence(7); big(); snd('nb_dead', { vol: .3, to: 5.2, fade: .6 }); },
    update(dt, a) {
      if (HA.struck && inRect(HA.struck.x, HA.struck.y, BTNS)) { quit(); a.off = true; a.after = null; a.t = a.dur; return; }
      const B = [[1.5, () => snd('creakstep', { vol: 2.2, rate: .8, pan: .3, low: 1400 })], [2.6, () => snd('creakstep', { vol: 3.4, rate: .74, pan: .6 })], [3.6, () => snd('creakstep', { vol: 5, rate: .68, pan: .85 })], [3.9, () => snd('nb_breath', { vol: 1, pan: .9, from: 1.2, to: 2.6 })], [5.2, () => { jolt(); snd('nb_shock', { vol: .6 }); snd('nb_scratch', { vol: .35, from: 1.8, to: 2.4 }); }], [5.72, () => snd('nb_drag', { vol: .7, from: 1.5, to: 2.6 })]];
      while (a.n < B.length && a.t >= B[a.n][0]) B[a.n++][1]();
    },
    draw(a) {
      if (a.kept) a.mid = true;
      const t = a.t; night(clamp(t * 5, 0, 1)); if (t < .35) return; smooth(() => {
        const d = Math.max(0, t - 5.72), y = d * d * 5200, z = 1 + clamp((t - .35) / 5, 0, 1) * .06; if (y < H) { ctx.globalAlpha = clamp((t - .35) * 1.6, 0, 1); ctx.translate(W / 2 + (t > 5.2 ? Math.sin(t * 90) * 1.6 : 0), 190 + y); ctx.scale(z, z); ctx.translate(-W / 2, -190); pg('n_in_eliz'); const i = t > 5.2 ? 3 : t > 4.75 ? 2 : t > 4.3 ? 1 : t > 3.8 ? 0 : -1; if (i >= 0) fr('n_in_eliz_m', i, 128); } });
      if (t < 5.2) { if (t < 2.5) band('Elizabeth was not looking at you.', t - .9); else band('She was looking at what was behind you.', t - 2.5); } doors();
    }, after(a) { HA.remark(a.mid && a.hers ? 'Elizabeth begged their pardon, and went on with her sentence.' : 'Elizabeth begged their pardon. She had not been attending.', 3.6); } });
  const there = () => ['speaker', 'listener'].some(k => { const d = HA.drawn[k]; return d && d.ch === 'ELIZ' && HA.t - d.t < .1; });
  LOOSE.push({ id: 'behindyou', name: 'She is not looking at you', level: 3, kind: 'shock', deck: 'shock', from: 14, to: 16, where: ['cut'], when: () => there() && !!IMG.n_in_eliz, run: behind, at: { cut: 'c16a', line: 'c16a_11' } }); HA.DECK.behindyou = ['shock', 14, 16];

  // ================= XVII. Mrs. Bennet received every half hour a fresh assurance that nobody had called =================
  at('c17a_01', () => HA.lineT > said('c17a_01') - .1, {
    start(S) { big(); Object.assign(S, { c: 0, n: 0, beat: 0 }); HA.silence(60); snd('nb_snuff', { vol: .8 }); snd('knock1', { vol: .8, rate: .8, at: .9 }); snd('knock1', { vol: .8, rate: .8, at: 1.25 }); snd('hatch', { vol: .5, rate: .7, at: 2.3 }); },
    guard(S, dt, tap) {
      const t = S.t; if (S.c) { S.c += dt; if (S.c > .15 && !S.hit) { S.hit = 1; jolt(5); snd('doorshut', { vol: .8, rate: .62, from: .2 }); snd('knock1', { vol: .8, rate: .45 }); } if (S.c > .75 && !S.ear) { S.ear = 1; say_('voice', 'c8a_05', { first: 0, last: 3, vol: 1.2, rate: .86, low: 1700 }); } if (S.c > 3.1) { quit(); HA.hush = 0; HA.remark('He begged ten thousand pardons. He had supposed that nobody was at home.', 3.8); return 'done'; } return; }
      S.beat += dt * (1 + clamp(t / 9, 0, 1)); if (S.beat > 1.15) { S.beat = 0; snd('nb_heart', { vol: .6, to: .4 }); } if (t > 4.4 + S.n * 2.3 && t < 11) { S.n++; snd('nb_breath', { vol: .5 + S.n * .15, rate: .9, from: .9, to: 2.9, pan: S.n % 2 ? -.5 : .5 }); }
      if (tap && t > 5 && t < 11.6) { S.c = 1e-3; return; }
      if (t > 13 && !S.ear) { S.ear = 1; say_('voice', 'c8a_05', { first: 0, last: 3, vol: 1.1, rate: .74, low: 1900, wet: .35, pan: -.95 }); } if (t > 15.4) { HA.hush = 0; HA.remark('He had called. He was assured that nobody was at home.', 3.4); return 'done'; }
    },
    over(S) {
      const t = S.t; night(); const k = clamp((t - 2.6) / 1.8, 0, 1) * clamp((12.4 - t) / 1.2, 0, 1), lean = clamp((t - 3) / 8, 0, 1); if (k > 0 || S.c) smooth(() => { const q = S.c ? easeOut(clamp(S.c / .16, 0, 1)) : 0, z = 1.1 + ease(lean) * .14 + q * .56 + (S.c ? Math.min(.05, S.c * .02) : 0), cy = 170 + q * 22; ctx.globalAlpha = S.c ? 1 : k; ctx.translate(W / 2 + Math.sin(t * .9) * 5 * (1 - q), 170); ctx.rotate(Math.sin(t * .62) * .045 * (1 - q)); ctx.scale(z, z); ctx.translate(-W / 2 + q * 18, -cy); pg('n_in_collins'); if (S.c > .3) { /* his breath upon the glass */ const f = clamp((S.c - .3) / 1.6, 0, 1), g = ctx.createRadialGradient(84, 224, 2, 84, 224, 30 + 34 * f); g.addColorStop(0, `rgba(236,240,242,${.95 * f})`); g.addColorStop(.7, `rgba(228,233,236,${.7 * f})`); g.addColorStop(1, 'rgba(210,216,220,0)'); ctx.fillStyle = g; ctx.fillRect(0, 100, W, 260); } });
      if (S.c) return out_(); if (t < 2.4) band('Nobody had called.', t - .3); else if (t < 11.8) band('That was not quite true. He cannot see you.', t - 3, t > 3.8 ? 'Keep quite still' : ''); else if (t < 13) band('He went away.', t - 12.2); out_();
    },
  });
  fixed('caller', 'XVII. Nobody had called', { cut: 'c17a', line: 'c17a_01' }, { tip: 'You will be told what not to do. Then do it' });

  // ================= XIX. "He asked me almost before you had shut the door." =================
  at('c19b_14', () => HA.lineT > wordTime('c19b_14', 'door') + .22, {
    start(S) { big(); S.n = 0; AU.stopVoice(); HA.silence(12); jolt(7); snd('crack', { vol: .75, rate: .8, wet: .3 }); },
    guard(S, dt) { const v = (DATA.vo.c19b_12 || {}).w || [], q = .2 + (S.t - 1.3) * .95; let to = S.t < 1.3 ? 1 : .22; if (S.t >= 1.3) for (const [, a, b] of v.slice(0, 13)) if (q >= a && q <= b) to = .45 + .55 * Math.sin(Math.PI * clamp((q - a) / Math.max(.12, b - a), 0, 1)); S.o = S.o === undefined ? 1 : S.o + (to - S.o) * Math.min(1, dt * 22); /* and her head goes with the words */
      const B = [[1.3, () => say_('voice', 'c19b_12', { vol: 1, rate: .95, low: 1300, wet: .5, first: 0, last: 12 })], [5.3, () => snd('drawer', { vol: .6, rate: 1.2 })], [5.78, () => { AU.stopVoice(); snd('clink', { vol: 5, rate: .8 }); shake(1.2, .15); }]]; while (S.n < B.length && S.t >= B[S.n][0]) B[S.n++][1](); if (S.t > 7) { HA.hush = 0; return 'done'; } },
    over(S) {
      const t = S.t, o = easeOut(clamp(t / .13, 0, 1)) * (S.o === undefined ? 1 : S.o) * (1 - ease(clamp((t - 5.3) / .5, 0, 1))), out = clamp((t - 6.5) * 3, 0, 1); night(); smooth(() => { const z = 1.05 + .05 * clamp(t / 5, 0, 1) + .1 * (1 - clamp(t / .13, 0, 1)); ctx.translate(W / 2, 220); ctx.scale(z, z); ctx.translate(-W / 2, -220);
        const y = 217 + lerp(-22, 34, o), jw = IMG.n_in_jaw; pg('n_in_jaw', y); if (jw) ctx.drawImage(jw, 0, jw.height - 6, W, 6, 0, y + jw.height - 1, W, 40); /* her gown goes on below the page */ ctx.save(); ctx.translate(178, 200); ctx.rotate(o * (.085 + Math.sin(t * 2.2) * .006)); ctx.translate(-178, -200 + lerp(0, -4, o)); pg('n_in_lid', 0); ctx.restore(); }); if (t > .05 && t < 5.2) for (let i = 0; i < 17; i++) { const v = t - .05 - (i % 5) * .09, a = i * 2.4, X = 108 + Math.cos(a) * (58 + v * 16), Y = 196 + Math.sin(a) * 62 - 46 * v + 52 * v * v; if (v > 0 && Y < H + 30) featherAt(X, Y, t * .8, .5 + (i % 3) * .1, i); } /* and there go the feathers */ night(out);
      if (t > 1.8 && t < 6.5) band(t < 5.8 ? 'Jane had never been so open with her before.' : 'She shut it again.', t < 5.8 ? t - 1.8 : t - 5.8); out_();
    },
  });
  fixed('open', 'XIX. Jane is quite open with her', { cut: 'c19b', line: 'c19b_14' }, { tip: 'Listen to the end of what she says' });

  // ================= XXI. "Ten thousand a year!" =================
  { // she is painted once, and she is in her own mouth: r is how much smaller, and FX, FY is the point that does not move as one goes in
    const r = .272, CX = 107.5, CY = 257, FX_ = (CX - r * W / 2) / (1 - r), FY_ = (CY - r * H / 2) / (1 - r), N = 14; let one = null;
    const her = (k, soft) => { one = one || canvasOf(W, H); const g = one.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H); if (IMG.n_in_mrsb) g.drawImage(IMG.n_in_mrsb, 0, 0); fr('n_in_mrsb_m', Math.min(N - 1, Math.floor(k * N)), 96, g);
      if (soft) { g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, H / W, 0, 0); const q = g.createRadialGradient(W / 2, W / 2, W * .33, W / 2, W / 2, W * .5); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, W); } return one; };
    const T0 = 1.7, OPEN = 2.4, GAP = 1.05, open = (t, i) => { const u = clamp((t - T0 - i * GAP) / OPEN, 0, 1); return u * u * (2.2 - 1.2 * u); }, deep = t => { const u = Math.max(0, t - 3.7); return u * u * .3 + u * .12; };
    at('c21b_28', () => HA.lineT > said('c21b_28') - .1, {
      start(S) { big(); S.n = 0; HA.silence(20); snd('nb_dead', { vol: .3, to: 6.4, fade: .6 }); },
      guard(S) { const say = (a, b, rate, o = {}) => () => say_('voice', 'c21b_28', { vol: .95, rate, first: a, last: b, wet: .15, ...o }), B = [[.5, say(0, 3, .94)], [2.3, say(0, 3, .76, { wet: .3 })], [3.7, say(0, 3, .6, { wet: .45, low: 2600 })], [4.3, say(0, 3, .9, { vol: .5, wet: .6, pan: -.6 })], [5.1, say(0, 3, .48, { wet: .6, low: 1500 })], [5.5, say(0, 3, .8, { vol: .5, wet: .7, pan: .6 })]]; while (S.n < B.length && S.t >= B[S.n][0]) B[S.n++][1](); if (S.t > 6.6 && !S.dark) { S.dark = 1; quit(); } if (S.t > 7.3 && !S.near) { S.near = 1; say_('voice', 'c21b_28', { first: -6, last: -1, vol: 1.1 }); } if (S.t > 9.2) { HA.hush = 0; HA.remark('It was some time before she came to the end of it.', 3.4); return 'done'; } },
      over(S) {
        const t = S.t, u = deep(t); night(); if (t < 6.6) smooth(() => { ctx.globalAlpha = clamp(t * 2, 0, 1); for (let i = 0; i < 5; i++) { const s = Math.pow(r, i - u), shown = i ? clamp((open(t, i - 1) - .55) * 3, 0, 1) : 1; if (s > 3.7 || s * W < 3 || shown <= 0) continue; ctx.save(); ctx.globalAlpha *= clamp((3.7 - s) * 1.2, 0, 1) * shown * (i ? clamp(1.15 - .22 * Math.max(0, i - u), 0, 1) : 1); ctx.translate(FX_, FY_); ctx.scale(s, s); ctx.translate(-FX_, -FY_); ctx.drawImage(her(open(t, i), i > 0), 0, 0); ctx.restore(); } }); if (t < 6.6) out_(); else doors();
      },
    });
    fixed('raptures', 'XXI. Ten thousand a year!', { cut: 'c21b', line: 'c21b_28' }, { tip: 'Let her finish' });
  }

  // ================= XXII. "I shall be obliged to you to find her a chair near the fire." =================
  // the ceiling, and her upon it; UP is how far it is drawn up, so that her hands are not behind the words. Under the last of it the last of it again, the other way up
  const UP = 14, above = (f, d = 0) => { const im = IMG.n_in_ceiling; if (!im) return; pg('n_in_ceiling'); ctx.save(); ctx.translate(0, H * 2); ctx.scale(1, -1); ctx.drawImage(im, 0, H - UP - 8, W, UP + 8, 0, H - UP - 8, W, UP + 8); ctx.restore(); if (f >= 0) fr('n_in_ceiling_m', f, 116); if (d >= 1) return; ctx.save(); ctx.globalAlpha = 1 - d; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#fff1d8'; ctx.fillRect(0, 0, W, H + UP); ctx.restore(); /* by candlelight, as the room is */ };
  at('c22a_11', () => HA.lineT > said('c22a_11') - .1, {
    start(S) { big(); Object.assign(S, { n: 0, step: 0 }); HA.silence(20); }, leave() { HA.raised = 0; },
    guard(S, dt) {
      HA.raised = ease(clamp((S.t - 1.5) / 1.4, 0, 1)); const t = S.t, f = S.f = t < 4.1 ? -1 : t < 5.6 ? Math.min(12, Math.floor((t - 4.1) * 9)) : t < 6.5 ? 12 : Math.min(19, 13 + Math.floor((t - 6.5) * 11)); if (f >= 0 && f !== S.step && f < 13) { S.step = f; snd('nb_scratch', { vol: .4 + f * .03, rate: 1.7 + (f % 3) * .25, from: 1.2 + f * .1, to: 1.34 + f * .1, pan: f % 2 ? -.4 : .4 }); snd('knock1', { vol: .5, rate: 1.5 + (f % 2) * .3 }); }
      const B = [[2.9, () => snd('rustle', { vol: .7, rate: .7, to: 1.2 })], [3.5, () => snd('nb_breath', { vol: .6, from: .9, to: 2.6, wet: .3 })], [6.5, () => { snd('nb_shock', { vol: .6, rate: 1.45 }); snd('rustle', { vol: .8, rate: .9 }); }], [6.98, () => { jolt(6); snd('stumble', { vol: .8, rate: .7 }); }]]; while (S.n < B.length && t >= B[S.n][0]) B[S.n++][1]();
      if (t > 7.55) { quit(); HA.raised = 0; HA.hush = 0; HA.remark('She was got down, and a chair was found for her near the fire.', 3.6); return 'done'; }
    },
    over(S) {
      const t = S.t, d = clamp((t - 6.5) / .24, 0, 1), last = Math.max(0, t - 6.98); if (t > .1 && t < 6.5) { if (t < 3.3) told('Everybody looked about for Miss de Bourgh.', '', t - .1); else told('She had not waited to be asked.', '', t - 3.3); }
      if (t >= 6.5) { smooth(() => { const z = 1 + d * .58 + last * .2; ctx.translate(W / 2, (116 - UP) * (1 - d) + 172 * d); ctx.scale(z, z); ctx.translate(-W / 2, -116 * (1 - d) - 216 * d); above(S.f, d); }); ctx.save(); ctx.globalAlpha = 1 - d * .72; dusk(); ctx.restore(); /* she comes down into the light */ out_(); } else doors();
    },
  });
  { const up = () => HA.raised && stepped && stepped.line === 'c22a_11'; const d0 = drawScene; drawScene = (n, t, o) => { if (!up() || n !== 'pem_ball') return d0(n, t, o); ctx.save(); ctx.translate(0, HA.raised * H); d0(n, t, o); ctx.translate(0, -H - UP); smooth(() => above(stepped.f)); ctx.restore(); }; const p0 = portrait; portrait = (ch, x, y, o) => { const k = up() ? HA.raised : 0; if (k < .4) p0(ch, x, y + k * H, o); }; }
  fixed('fatigued', 'XXII. A chair for Miss de Bourgh', { cut: 'c22a', line: 'c22a_11' }, { tip: 'Let her ladyship finish; then look up' });
}

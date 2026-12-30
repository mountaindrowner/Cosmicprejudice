// within.js: the five great frights of Chapters XIV to XXIII. Each has a trick of its own, a face of its own, and is seen once
// Pictures: tools/nacht_ins.py (bought, assets/art33_manifest.json). See design/NACHT.md, "Five that were wanting"
'use strict';
{
  const P = [0, 0, W, H], pg = (n, y = 0, h) => { const im = IMG[n]; if (im) ctx.drawImage(im, 0, y, W, h || im.height); }, night = (a = 1) => rect(-9, -9, W + 18, H + 18, '#000', a);
  // one frame of a sheet that lies over the page from line y down
  const fr = (n, i, y, g = ctx) => { const im = IMG[n]; if (im) g.drawImage(im, i * W, 0, W, im.height, 0, y, W, im.height); };
  // the words, low down, and what is to be done in gold beneath them
  const band = (s, t, gold) => { const f = { size: 13, italic: true }, ls = even(s, W - 40, f), n = ls.length + (gold ? 1 : 0), y = H - 10 - n * 17, k = clamp(t * 3, 0, 1); if (k <= 0) return; rect(0, y - 13, W, H, '#050406', .8 * k); ls.forEach((l, i) => txt(l, W / 2, y + 3 + i * 17, { align: 'center', ...f, color: '#eee4cc', a: k })); if (gold) txt(gold, W / 2, y + 4 + ls.length * 17, { align: 'center', ...f, color: GOLD, a: k }); };
  const big = () => { const D = HA.D; D.bigT = D.lastT = HA.t; D.bigN = D.lastN = D.n; D.shocks[Math.max(1, HA.chapter())] = true; };
  // whoever presses MENU or SKIP hears no more of it
  let going = [], turn = 0; const snd = (n, o) => { const x = HA.sfx(n, o); going.push(x); return x; }, say_ = (how, ...a) => { const k = turn; Promise.resolve(HA[how](...a)).then(x => { if (!x || !x.stop) return; if (k !== turn) x.stop(); else going.push(x); }); }, quit = () => { turn++; for (const x of going.splice(0)) try { x.stop(); } catch (e) {} };
  const jolt = (v = .9, s = 6) => { snd('nb_shock', { vol: v }); shake(s, .5); HA.buzz(120); };
  const smooth = f => { const q = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.save(); f(); ctx.restore(); ctx.imageSmoothingEnabled = q; };
  const at = (line, when, S) => stepWhen(line, () => !HA.soft() && !!IMG.n_in_mrsb && when(), { ...S, start(q) { quit(); S.start(q); }, leave(q) { quit(); if (S.leave) S.leave(q); } });

  // ================= XIV to XVI. Elizabeth is not looking at you =================
  const behind = () => HA.act({ dur: 6.5, name: 'behind', freeze: true, n: 0,
    start() { HA.silence(7); big(); snd('nb_dead', { vol: .8, to: 3 }); },
    update(dt, a) {
      if (HA.struck && inRect(HA.struck.x, HA.struck.y, BTNS)) { quit(); a.off = true; a.after = null; a.t = a.dur; return; }
      const B = [[2.1, () => snd('creakstep', { vol: .7, rate: .72, pan: .5 })], [3.05, () => snd('creakstep', { vol: 1, rate: .66, pan: .8 })], [3.8, () => snd('nb_breath', { vol: .9, pan: .8 })], [5.2, () => { jolt(); snd('nb_scratch', { vol: .9, to: .6 }); }], [5.72, () => snd('nb_drag', { vol: .9, to: .7 })]];
      while (a.n < B.length && a.t >= B[a.n][0]) B[a.n++][1]();
    },
    undo() { HA.hush = 0; },
    draw(a) {
      const t = a.t; night(clamp(t * 5, 0, 1)); if (t < .35) return; smooth(() => {
        const d = Math.max(0, t - 5.72), y = d * d * 5200, z = 1 + clamp((t - .35) / 5, 0, 1) * .06; if (y < H) { ctx.globalAlpha = clamp((t - .35) * 1.6, 0, 1); ctx.translate(W / 2 + (t > 5.2 ? Math.sin(t * 90) * 1.6 : 0), 190 + y); ctx.scale(z, z); ctx.translate(-W / 2, -190); pg('n_in_eliz'); const i = t > 5.2 ? 3 : t > 4.75 ? 2 : t > 4.3 ? 1 : t > 3.8 ? 0 : -1; if (i >= 0) fr('n_in_eliz_m', i, 128); } });
      if (t < 5.2) { if (t < 2.5) band('Elizabeth was not looking at you.', t - .9); else band('She was looking at what was behind you.', t - 2.5); } doors();
    }, after() { HA.remark('Elizabeth begged their pardon, and went on with her sentence.', 3.6); } });
  const there = () => ['speaker', 'listener'].some(k => { const d = HA.drawn[k]; return d && d.ch === 'ELIZ' && HA.t - d.t < .1; });
  LOOSE.push({ id: 'behindyou', name: 'She is not looking at you', level: 3, kind: 'shock', deck: 'shock', from: 14, to: 16, where: ['cut'], when: () => there() && !!IMG.n_in_eliz, run: behind, at: { cut: 'c16a', line: 'c16a_11' } }); HA.DECK.behindyou = ['shock', 14, 16];

  // ================= XVII. Mrs. Bennet received every half hour a fresh assurance that nobody had called =================
  at('c17a_01', () => HA.lineT > said('c17a_01') - .1, {
    start(S) { big(); Object.assign(S, { c: 0, n: 0, beat: 0 }); HA.silence(60); snd('nb_snuff', { vol: .8 }); snd('knock1', { vol: .8, rate: .8, at: .9 }); snd('knock1', { vol: .8, rate: .8, at: 1.25 }); snd('hatch', { vol: .5, rate: .7, at: 2.3 }); },
    guard(S, dt, tap) {
      const t = S.t; if (S.c) { S.c += dt; if (S.c > .34) { HA.hush = 0; HA.bang('He begged ten thousand pardons. He had supposed that nobody was at home.'); return 'done'; } return; }
      S.beat += dt * (1 + clamp(t / 9, 0, 1)); if (S.beat > 1.15) { S.beat = 0; snd('nb_heart', { vol: .5 }); } if (t > 4.4 + S.n * 2.3 && t < 11) { S.n++; snd('nb_breath', { vol: .5 + S.n * .15, rate: .8, pan: S.n % 2 ? -.5 : .5 }); }
      if (tap && t > 5 && t < 11.6) { S.c = 1e-3; jolt(1); say_('voice', 'c8a_05', { first: 0, last: 3, vol: 1.1, rate: .8, low: 2600, wet: .2 }); return; }
      if (t > 13 && !S.ear) { S.ear = 1; say_('voice', 'c8a_05', { first: 0, last: 3, vol: 1.1, rate: .74, low: 1900, wet: .35, pan: -.95 }); } if (t > 15.4) { HA.hush = 0; HA.remark('He had called. He was assured that nobody was at home.', 3.4); return 'done'; }
    },
    over(S) {
      const t = S.t; night(); const k = clamp((t - 2.6) / 1.8, 0, 1) * clamp((12.4 - t) / 1.2, 0, 1), lean = clamp((t - 3) / 8, 0, 1); if (k > 0 || S.c) smooth(() => { const q = S.c ? easeOut(clamp(S.c / .16, 0, 1)) : 0, z = 1.1 + ease(lean) * .14 + q * 1.5; ctx.globalAlpha = S.c ? 1 : k; ctx.translate(W / 2 + Math.sin(t * .9) * 5 * (1 - q), 170); ctx.rotate(Math.sin(t * .62) * .045 * (1 - q)); ctx.scale(z, z); ctx.translate(-W / 2, -170); pg('n_in_collins'); });
      if (S.c) return; if (t < 2.4) band('Nobody had called.', t - .3); else if (t < 11.8) band('That was not quite true. He cannot see you.', t - 3, t > 3.8 ? 'Do not touch the glass' : ''); else if (t < 13) band('He went away.', t - 12.2); doors();
    },
  });
  fixed('caller', 'XVII. Nobody had called', { cut: 'c17a', line: 'c17a_01' }, { tip: 'You will be told what not to do. Then do it' });

  // ================= XIX. "He asked me almost before you had shut the door." =================
  at('c19b_14', () => HA.lineT > wordTime('c19b_14', 'door') + .22, {
    start(S) { big(); S.n = 0; AU.stopVoice(); HA.silence(12); jolt(1, 7); snd('doorshut', { vol: 1, rate: .8 }); },
    guard(S) { const B = [[1.3, () => say_('voice', 'c19b_12', { vol: .75, rate: .92, low: 900, wet: .6, first: 0, last: 9 })], [5.3, () => snd('drawer', { vol: .6, rate: 1.2 })], [5.78, () => { AU.stopVoice(); snd('clink', { vol: 1, rate: .55 }); shake(1.2, .15); }]]; while (S.n < B.length && S.t >= B[S.n][0]) B[S.n++][1](); if (S.t > 7) { HA.hush = 0; return 'done'; } },
    over(S) {
      const t = S.t, o = easeOut(clamp(t / .13, 0, 1)) * (1 - ease(clamp((t - 5.3) / .5, 0, 1))), out = clamp((t - 6.5) * 3, 0, 1); night(); smooth(() => { const z = 1.05 + .05 * clamp(t / 5, 0, 1) + .1 * (1 - clamp(t / .13, 0, 1)); ctx.translate(W / 2, 220); ctx.scale(z, z); ctx.translate(-W / 2, -220);
        const y = 217 + lerp(-22, 34, o), jw = IMG.n_in_jaw; pg('n_in_jaw', y); if (jw) ctx.drawImage(jw, 0, jw.height - 6, W, 6, 0, y + jw.height - 1, W, 40); /* her gown goes on below the page */ ctx.save(); ctx.translate(178, 200); ctx.rotate(o * (.085 + Math.sin(t * 2.2) * .006)); ctx.translate(-178, -200 + lerp(0, -4, o)); pg('n_in_lid', 0); ctx.restore(); }); night(out);
      if (t > 1.8 && t < 6.5) band(t < 5.8 ? 'Jane had never been so open with her before.' : 'She shut it again.', t < 5.8 ? t - 1.8 : t - 5.8); doors();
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
      start(S) { big(); S.n = 0; HA.silence(20); snd('nb_dead', { vol: .8, to: 5 }); },
      guard(S) { const say = (a, b, rate, o = {}) => () => say_('voice', 'c21b_28', { vol: .95, rate, first: a, last: b, wet: .15, ...o }), B = [[.5, say(0, 3, .94)], [2.3, say(0, 3, .76, { wet: .3 })], [3.7, say(0, 3, .6, { wet: .45, low: 2600 })], [4.3, say(0, 3, .9, { vol: .5, wet: .6, pan: -.6 })], [5.1, say(0, 3, .48, { wet: .6, low: 1500 })], [5.5, say(0, 3, .8, { vol: .5, wet: .7, pan: .6 })]]; while (S.n < B.length && S.t >= B[S.n][0]) B[S.n++][1](); if (S.t > 6.75) { quit(); HA.hush = 0; HA.bang('It was some time before she came to the end of it.'); return 'done'; } },
      over(S) {
        const t = S.t, u = deep(t); night(); smooth(() => { ctx.globalAlpha = clamp(t * 2, 0, 1); for (let i = 0; i < 5; i++) { const s = Math.pow(r, i - u), shown = i ? clamp((open(t, i - 1) - .55) * 3, 0, 1) : 1; if (s > 7 || s * W < 3 || shown <= 0) continue; ctx.save(); ctx.globalAlpha *= shown * (i ? clamp(1.15 - .22 * Math.max(0, i - u), 0, 1) : 1); ctx.translate(FX_, FY_); ctx.scale(s, s); ctx.translate(-FX_, -FY_); ctx.drawImage(her(open(t, i), i > 0), 0, 0); ctx.restore(); } }); doors();
      },
    });
    fixed('raptures', 'XXI. Ten thousand a year!', { cut: 'c21b', line: 'c21b_28' }, { tip: 'Let her finish' });
  }

  // ================= XXII. "I shall be obliged to you to find her a chair near the fire." =================
  at('c22a_11', () => HA.lineT > said('c22a_11') - .1, {
    start(S) { big(); Object.assign(S, { n: 0, step: 0 }); HA.silence(20); }, leave() { HA.raised = 0; },
    guard(S, dt) {
      HA.raised = ease(clamp((S.t - 1.5) / 1.4, 0, 1)); const t = S.t, f = S.f = t < 4.1 ? -1 : t < 5.6 ? Math.min(12, Math.floor((t - 4.1) * 9)) : t < 6.5 ? 12 : Math.min(19, 13 + Math.floor((t - 6.5) * 11)); if (f >= 0 && f !== S.step && f < 13) { S.step = f; snd(f % 2 ? 'nb_scratch' : 'creakstep', { vol: .5 + f * .03, rate: 1.5 + (f % 3) * .1, to: .16 }); }
      const B = [[2.9, () => snd('rustle', { vol: .5, rate: .7 })], [3.3, () => snd('nb_heart', { vol: .7 })], [6.5, () => { snd('nb_breath', { vol: 1, rate: 1.5 }); snd('rustle', { vol: 1, rate: .8 }); }]]; while (S.n < B.length && t >= B[S.n][0]) B[S.n++][1]();
      if (t > 7.3) { quit(); HA.raised = 0; HA.hush = 0; HA.bang('She was got down, and a chair was found for her near the fire.'); return 'done'; }
    },
    over(S) {
      const t = S.t, d = clamp((t - 6.5) / .24, 0, 1), last = Math.max(0, t - 7.05), whole = clamp((t - 2.9) * 3, 0, 1); if (t > .15 && whole < 1) told('Everybody looked about for Miss de Bourgh.', '', t - .15);
      if (whole > 0) smooth(() => { ctx.globalAlpha = whole; const z = 1 + d * .5 + last * 2; ctx.translate(W / 2, 116 * (1 - d) + 150 * d); ctx.scale(z, z); ctx.translate(-W / 2, -116 * (1 - d) - 216 * d); pg('n_in_ceiling'); if (S.f >= 0) fr('n_in_ceiling_m', S.f, 116); });
      if (whole > 0) { ctx.save(); ctx.globalAlpha = whole; dusk('#b0a69c'); ctx.restore(); } if (t > 3.3 && t < 4.6) band('She had not waited to be asked.', t - 3.3); doors();
    },
  });
  { const up = () => HA.raised && stepped && stepped.line === 'c22a_11'; const d0 = drawScene; drawScene = (n, t, o) => { if (!up() || n !== 'pem_ball') return d0(n, t, o); ctx.save(); ctx.translate(0, HA.raised * H); d0(n, t, o); ctx.translate(0, -H); smooth(() => pg('n_in_ceiling')); ctx.restore(); }; const p0 = portrait; portrait = (ch, x, y, o) => { if (!up()) return p0(ch, x, y, o); }; }
  fixed('fatigued', 'XXII. A chair for Miss de Bourgh', { cut: 'c22a', line: 'c22a_11' }, { tip: 'Let her ladyship finish; then look up' });
}

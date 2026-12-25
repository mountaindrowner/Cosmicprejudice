// Chapter VI: The Needle. Something is going about in the drains of Meryton on market-day. The compass points to it; Mr. Wickham puts his heel where you say.
// Between one bout and the next the gratings are not where they were: the street has been altered from underneath, and he is carried along on the one he stands on.
'use strict';
GAMES.needle = onWin => {
  const C = { x: 108, y: 212 }, cp = { x: 108, y: 212, s: .76 }; // where the compass lies, and how large: at the last it is put out of the way
  // where the six gratings are, bout by bout. They go round in order, for the last bout is a ring
  const LAY = [[[108, 104], [174, 148], [174, 262], [108, 318], [42, 262], [42, 148]], [[62, 110], [154, 110], [178, 212], [154, 314], [62, 314], [38, 212]], [[86, 100], [170, 132], [178, 252], [130, 322], [48, 294], [40, 168]], [[108, 100], [176, 156], [176, 268], [108, 324], [40, 268], [40, 156]]];
  const R = LAY[0].map(([x, y]) => ({ x, y, tx: x, ty: y, get s() { return lerp(.74, 1.02, (this.y - 104) / 214); }, shakeT: 0, hit: 0 }));
  const ang = g => Math.atan2(R[g].y - C.y, R[g].x - C.x);
  // n: how many times it comes up; go: how long it is on the way; up: how long before it has hold of somebody
  const WAVES = [
    { n: 4, go: 1.7, up: 3.2, rattle: 0, feint: 0, news: ['Watch the needle.', 'TAP the grating where the RED end points.'] },
    { n: 5, go: 1.25, up: 2.5, rattle: .75, feint: 0, news: ['The gratings have shifted.', 'Carts are rattling, too. Follow the needle.'] },
    { n: 5, go: 1.05, up: 2.2, rattle: .5, feint: .55, dark: true, news: ['Dark; and they have moved again.', 'It may change its mind. Keep watching.'] },
    { n: 6, go: .5, up: 2.3, rattle: 0, feint: 0, round: true, news: ['It has lost its temper.', 'It goes round in a ring. Tap each grating in turn!'] },
  ];
  const TOTAL = WAVES.reduce((s, w) => s + w.n, 0);
  let said = 0; const speak = (s, wait = 6) => { const v = AU.voice && !AU.voice.done(); if (G0.t - said > wait && !v && sayLine(s)) said = G0.t; }; // he does not talk over other people
  let talk = null; const says = (who, s) => { AU.stopVoice(); const v = sayLine(s); said = G0.t; talk = { who, s, t: 0, dur: v ? v.dur : 2.5 }; }; let way = 1, puffs = []; let G0 = null;
  let wave = 0, left = 0, it = null, gap = 1, needle = 0, spin = 0, wick = { x: 108, y: 322, tx: 108, ty: 322, g: -1, go: 0, stamp: 0 }, cd = 0, clean = 0, run = 0, struck = 0, dark = 0, folk = [], news = 0, end = null, up = 0;
  const FOLK = ['mrslong', 'gent1', 'lady1b', 'gent2b', 'lady3', 'kitty', 'gent3', 'lady4', 'lady1d', 'gent1b'].filter(i => Guests.ids.includes(i));
  const newFolk = (y) => { const down = Math.random() < .5; return { id: pick(FOLK), x: pick([74, 142]) + rnd(-3, 3), y: y === undefined ? (down ? 60 : 420) : y, v: (down ? 1 : -1) * rnd(15, 24), w: rnd(1), stop: 0 }; };
  const begin = i => { wave = i; left = WAVES[i].n; gap = 2.8; news = 3.4; it = null; if (i) { LAY[i].forEach(([x, y], g) => { R[g].tx = x; R[g].ty = y; }); AU.sfx('chairscrape', .5, .55); AU.sfx('drycrack', .3, .6); shake(1, .5); } if (WAVES[i].round) { gap = 3.2; way = Math.random() < .5 ? 1 : -1; says('WICK', 'It has lost its temper. Round it goes!'); } };
  const sayAt = g => R[g].x === C.x ? R[g].y + 36 : R[g].y - 66; // over his head, or under his feet where that would cover the compass
  function send() { const w = WAVES[wave], from = it ? it.g : up; let g; if (w.round) g = (from + way + 6) % 6; else do g = rint(0, 5); while (g === from); it = { k: 'go', from, g, t: 0, dur: w.go * rnd(.85, 1.15) * G0.kind, w0: needle, feint: !w.round && Math.random() < w.feint ? rnd(.5, .7) : 0 }; }
  function nearest(g) { return folk.filter(f => !f.stop).sort((a, b) => Math.hypot(a.x - R[g].x, a.y - R[g].y) - Math.hypot(b.x - R[g].x, b.y - R[g].y))[0]; }
  function land(G, g) {
    wick.stamp = .3; AU.sfx('stamp', .8, .9); shake(1.2, .15); R[g].hit = .3; puff(R[g].x, R[g].y + 4);
    if (it && it.g === g && (it.k === 'up' || it.dur - it.t < .4)) {
      const early = it.k === 'go' || it.t < it.dur * .52, w = it.k === 'go' ? 'Before it arrived!' : early ? pick(['Good morning to you.', 'Not to-day, I thank you.', 'Smartly done.', 'Not a stocking touched.']) : 'It let go of the bars.'; if (early) speak(w); if (early) clean++; run = early ? run + 1 : 0; struck++; G.learned();
      cheer(w, R[g].x, sayAt(g), run); AU.sfx('clink', .5, .55); G.composure = Math.min(1, G.composure + .06);
      up = g; left--; it = null; gap = left ? WAVES[wave].round ? .12 : rnd(.35, .6) : 1.2;
      if (!left) { if (wave + 1 < WAVES.length) { grand(['Four gratings', 'Nine gratings', 'Fourteen gratings'][wave], ['and the mercer has noticed nothing.', 'and somebody has bought a ribbon.', 'and it is not yet noon.'][wave]); gap = 99; G.composure = Math.min(1, G.composure + .25); G.after([2.6, 3.2, 1.6][wave], () => begin(wave + 1));
        if (wave === 0) G.after(.7, () => says('LYDIA', 'La! Has he dropped something?')); if (wave === 1) { G.after(.5, () => says('ELIZ', 'You appear to be dancing, Mr. Wickham.')); G.after(3.6, () => says('WICK', 'Only with the one partner, ma\'am, and she will not come up.')); } } else { gap = 99; G.after(1.3, () => { end = { t: 0, k: 'spin', n: 0 }; }); } }
    } else { cd = .5; run = 0; G.composure -= .05; const w = pick(['Nobody there.', 'That one was only a cart.', 'He has alarmed a pigeon.']); speak(w); oops(w, R[g].x, sayAt(g)); if (G.teach) pop('Follow the red needle.', C.x, C.y + 56, GOLD); }
  }
  const cfg = {
    id: 'needle', title: 'The Needle', music: 'tension', amb: 'murmur', pauseAt: [W - 16, 4],
    how: { goal: 'Something is under the street, and would like hold of an ankle.', rows: [
      [(x, y, t) => { img('nd_compass', x - 36.8 * .5, y - 76.4 * .5 + 6, { s: .5 }); arrow(x, y + 6, Math.sin(t * 1.4) * .9 - .3, 14, 2.8); }, 'Watch the RED end of the needle. It always knows.'],
      [(x, y, t) => { img('nd_grate', x - 26, y - 20, { w: 52, h: 39 }); tapping(x + 3, y - 2, t); }, 'TAP the grating it points to. Mr. Wickham will stamp on it.'],
      [(x, y, t) => { const s = .8; img('nd_grate', x - 26, y - 12, { w: 52, h: 39 }); hand(x, y + 7, s, .75 + .2 * Math.sin(t * 2.4), t); }, 'Be QUICK, before it catches somebody.'],
    ] },
    hint: 'TAP the grating as soon as the needle settles on it.',
    winText: 'Something let go of the bars. Mr. Wickham shut up his compass, and gave Miss Bennet his arm across the gutter.', composureFail: 'So many people had been detained at the gratings that it began to be remarked upon.',
    score: { hi: true, marks: [9, 16], how: 'tap before the hand is half out of the bars.', get: () => ({ v: clean, text: `${clean} of ${TOTAL} stopped in good time` }) },
    near: () => `${struck} of ${TOTAL} had been stopped.`,
    init(G) { G0 = G; for (let i = 0; i < 4; i++) folk.push(newFolk(rnd(90, 370))); G.dbg = () => ({ it, end, R, C, cd, wave, left, dir: needle }); },
    start() { begin(0); },
    update(G, dt) {
      const w = WAVES[wave]; news = Math.max(0, news - dt); cd = Math.max(0, cd - dt); dark = lerp(dark, end ? .55 : w.dark ? 1 : 0, Math.min(1, dt * 1.5)); if (talk && (talk.t += dt) > talk.dur + .3) talk = null; puffs.forEach(p => p.t += dt * 2.4); puffs = puffs.filter(p => p.t < 1);
      for (const r of R) { r.shakeT = Math.max(0, r.shakeT - dt); r.hit = Math.max(0, r.hit - dt); const d = Math.hypot(r.tx - r.x, r.ty - r.y); if (d > .3) { const v = Math.min(d, 46 * dt); r.x += (r.tx - r.x) / d * v; r.y += (r.ty - r.y) / d * v; r.shakeT = .08; if (Math.random() < dt * 7) puff(r.x + rnd(-14, 14), r.y + 8); } else { r.x = r.tx; r.y = r.ty; } }
      if (wick.go <= 0 && wick.g >= 0 && wick.g < 6) { wick.x = R[wick.g].x; wick.y = R[wick.g].y; } // he goes with it
      { const to = end && end.k !== 'spin' ? [30, 350, .5] : [C.x, C.y, .76], k = Math.min(1, dt * 5); cp.x = lerp(cp.x, to[0], k); cp.y = lerp(cp.y, to[1], k); cp.s = lerp(cp.s, to[2], k); }
      for (const f of folk) { if (f.stop > 0) { f.stop -= dt; continue; } f.y += f.v * dt; f.w += dt * Math.abs(f.v) / 17; }
      folk = folk.filter(f => f.y > 40 && f.y < 440); while (folk.length < 4) folk.push(newFolk());
      if (wick.go > 0) { wick.go -= dt; const k = 1 - clamp(wick.go / .16, 0, 1); wick.x = lerp(wick.fx, wick.tx, k); wick.y = lerp(wick.fy, wick.ty, k); if (wick.go <= 0) { if (wick.g === 6) thump(G); else land(G, wick.g); } }
      wick.stamp = Math.max(0, wick.stamp - dt);
      if (end) return finish(G, dt);
      // rattling that means nothing
      if (w.rattle && Math.random() < dt * w.rattle && news <= 0) { const o = rint(0, 5); if (!it || it.g !== o) { R[o].shakeT = .7; AU.sfx('clink', .25, .5); } }
      if (!it) { gap -= dt; if (gap <= 0 && left > 0) send(); }
      else {
        it.t += dt;
        if (it.k === 'go') {
          if (it.feint && it.t > it.dur * it.feint) { const g = it.g; let n; do n = rint(0, 5); while (n === g); it = { k: 'go', from: g, g: n, t: 0, dur: w.go * .85, w0: needle, feint: 0 }; AU.sfx('hush', .3, 1.5); }
          else if (it.t >= it.dur) { it = { k: 'up', g: it.g, t: 0, dur: w.up * G.kind }; AU.sfx('drycrack', .35, .8); }
        } else {
          R[it.g].shakeT = .1;
          if (it.t >= it.dur) { const f = nearest(it.g); if (f) { f.x = R[it.g].x + (f.x < R[it.g].x ? -16 : 16); f.y = R[it.g].y + 3; f.stop = 2.2; } G.composure -= (w.round ? .1 : .19) / G.kind; run = 0; AU.sfx('wrong', .7); AU.sfx('chairscrape', .5, .6); shake(2, .35); pop(pick(['Somebody is detained.', 'A shoe has gone down.', '\u201cPray do not trouble yourself.\u201d']), R[it.g].x, R[it.g].y - 20, '#ffb09a', 1.15); up = it.g; it = null; gap = 1.1; }
        }
      }
      // where the needle is pointing
      const goal = it ? it.k === 'go' ? null : ang(it.g) : ang(up) + Math.sin(G.t * 1.7) * .5;
      if (it && it.k === 'go') { let d = ang(it.g) - it.w0; d = Math.atan2(Math.sin(d), Math.cos(d)); needle = it.w0 + d * ease(clamp(it.t / it.dur, 0, 1)) + Math.sin(G.t * 9) * .03; }
      else { let d = goal - needle; d = Math.atan2(Math.sin(d), Math.cos(d)); needle += d * Math.min(1, dt * (it ? 16 : 3)); if (it) needle += Math.sin(G.t * 40) * .012; }
      if (tapped() && cd <= 0 && wick.go <= 0) { const g = R.findIndex(r => Math.abs(inp.x - r.x) < 34 && Math.abs(inp.y - r.y) < 30); if (g >= 0) step(g, R[g].x, R[g].y); }
    },
    draw(G) {
      const t = G.t + G.st * (G.state === 'intro' ? 1 : 0); img(Live.get('nd_street', t), 0, 0);
      if (it && it.k === 'go' && it.from >= 0) { const u = ease(clamp(it.t / it.dur, 0, 1)), a = R[it.from], b = R[it.g]; for (let i = 0; i < 4; i++) { const q = clamp(u - i * .07, 0, 1); softly(lerp(a.x, b.x, q), lerp(a.y, b.y, q) + 4, 20 - i * 3, 13 - i * 2, '150,255,205', (.14 - i * .028) * Math.sin(Math.min(1, u * 1.3) * Math.PI) + .02); } } // something goes along under the stones
      const all = R.map((r, g) => ({ y: r.y - 8, d: () => grate(r, g, t) }));
      if (end) all.push({ y: C.y - 10, d: () => grate({ x: C.x, y: C.y + 10, s: 1.15, shakeT: end.k === 'under' ? .1 : 0, hit: 0 }, 6, t) });
      for (const f of folk) all.push({ y: f.y, d: () => Guests.draw(f.id, f.x + (f.stop > 0 ? Math.sin(t * 30) * .7 : 0), f.y, { tall: 58, dir: f.v > 0 ? 'S' : 'N', walk: f.stop > 0 ? undefined : f.w, filter: 'brightness(.86) saturate(.85)' }) });
      all.push({ y: wick.y + 1, d: () => { const k = wick.stamp > 0 ? Math.sin(wick.stamp / .3 * Math.PI) * 3 : 0; Guests.draw('officer', wick.x, wick.y + 4 - k - (wick.go > 0 ? Math.sin(wick.go / .16 * Math.PI) * 9 : 0), { tall: 62, dir: wick.go > 0 ? Guests.quarter(wick.tx - wick.fx, wick.ty - wick.fy) : 'S' }); } });
      all.sort((a, b) => a.y - b.y).forEach(a => a.d());
      for (const p of puffs) for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, d = 10 + p.t * 20; rect(p.x + Math.cos(a) * d - 1, p.y + Math.sin(a) * d * .45 - p.t * 5 - 1, 2.4 - p.t, 2.4 - p.t, '#cfc4a8', .7 * (1 - p.t)); } // dust
      if (dark > .01) { const g = ctx.createRadialGradient(C.x, C.y, 30, C.x, C.y, 190); g.addColorStop(0, `rgba(8,11,16,${.25 * dark})`); g.addColorStop(.5, `rgba(8,11,16,${.72 * dark})`); g.addColorStop(1, `rgba(8,11,16,${.9 * dark})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      if (!end || end.k === 'spin') compass(t, end ? 1 : 0); else compass(t, 2);
      if (G.state !== 'play') return;
      count(`${struck} of ${TOTAL}`, 88);
      if (news > 0) notice(...WAVES[wave].news, 24, clamp(Math.min(news * 2, (3.4 - news) * 4), 0, 1));
      if (talk) bubble(talk.who, talk.s, 6, 342, { w: 164, size: 10.5, a: clamp(Math.min(talk.t * 5, (talk.dur + .3 - talk.t) * 4), 0, 1) });
      if (end && end.k === 'under') { notice('It is directly under us.', 'TAP the grating in the middle! Three times!', 24); coach('tap', C.x, C.y + 14); }
      if (it && it.k === 'up' && (wave === 0 || G.kind > 1)) { const r = R[it.g], p = .5 + .5 * Math.sin(t * 9); ctx.save(); ctx.strokeStyle = '#ffd070'; ctx.globalAlpha = .55 + .45 * p; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(r.x, r.y, 33 * r.s + p * 2, 25 * r.s + p * 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } // this one
      if (!end && G.teach && it && (it.k === 'up' || it.t > it.dur * .7)) coach('tap', R[it.g].x, R[it.g].y);
    },
  };
  const puff = (x, y) => puffs.push({ x, y, t: 0 });
  function step(g, x, y) { wick.fx = wick.x; wick.fy = wick.y; wick.tx = x; wick.ty = y; wick.g = g; wick.go = .16; }
  function grate(r, g, t) {
    const jx = r.shakeT > 0 ? Math.sin(t * 60 + g) * 1.1 : 0, w = 58 * r.s, h = 46 * r.s; img('nd_grate', r.x - w / 2 + jx, r.y - h / 2, { w, h });
    const mine = g === 6 ? end && end.k === 'under' : it && it.k === 'up' && it.g === g; if (!mine) return;
    const k = g === 6 ? .55 + .25 * Math.sin(t * 12) : clamp((it.t / it.dur - .18) / .7, 0, 1); softly(r.x, r.y, 34 * r.s, 24 * r.s, '150,255,205', .1 + .16 * Math.max(0, k)); // a little light comes up with it
    for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4) % 1; rect(r.x + Math.sin(u * 5 + i * 2) * 6 * r.s + (i - 1.5) * 5 * r.s, r.y - 4 - u * 26 * r.s, 1.6, 1.6, '#cfe8dc', (1 - u) * .34); } if (k <= 0) return;
    // up between the bars: what is below the iron is not to be seen
    hand(r.x + jx, r.y, r.s, k, t);
  }
  function hand(x, y, s, k, t) {
    const hh = 40 * s, ww = 26 * s; ctx.save(); ctx.beginPath(); ctx.rect(x - 30, y - 60, 60, 60 + 3 * s); ctx.clip(); img('nd_hand', x - ww / 2 + Math.sin(t * 7) * 1.2, y + 3 * s - hh * k, { w: ww, h: hh }); ctx.restore();
    for (let i = -1; i <= 1; i++) rect(x + i * 6 * s - 1, y - 3 * s, 2, 8 * s, '#2a1d16');
  }
  // the needle: dark at one end, red at the other
  function arrow(x, y, a, L, w, up) {
    ctx.save(); ctx.translate(x, y + 1); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.4)'; if (!up) ctx.fillRect(-L, .5, L * 2, 1.6); ctx.restore();
    ctx.save(); ctx.translate(x, y); if (up) ctx.translate(0, -7); ctx.rotate(a); if (up) ctx.scale(2.6, 1);
    ctx.fillStyle = '#2b3240'; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(0, -w); ctx.lineTo(0, w); ctx.fill(); ctx.fillStyle = '#c81e14'; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(0, -w); ctx.lineTo(0, w); ctx.fill(); ctx.fillStyle = '#ff8a70'; ctx.fillRect(1, -.6, L - 4, .9); ctx.restore(); if (!up) rect(x - 1.5, y - 1.5, 3, 3, '#d8b060');
  }
  function compass(t, how) { // 0 pointing, 1 going round, 2 upright
    const s = cp.s, x = cp.x - 36.8 * s, y = cp.y - 76.4 * s, near = it && it.k === 'up', L = s / .76;
    ctx.save(); ctx.globalAlpha = .45; ctx.filter = 'brightness(0)'; img('nd_compass', x + 2, y + 4, { s }); ctx.restore(); img('nd_compass', x, y, { s });
    const a = how === 1 ? spin : how === 2 ? Math.atan2(C.y + 10 - cp.y, C.x - cp.x) + Math.sin(t * 28) * .06 : needle; arrow(cp.x, cp.y, a, 23 * L * (near ? .9 + .06 * Math.sin(t * 30) : 1), 3.8 * L); // at the last it is laid by, and points at the middle of the street
    // out beyond the case, all the way to the grating, so that it can be read at arm's length
    if (how === 0 && it) { const r0 = 36, r1 = 74, n = 4; for (let i = 0; i < n; i++) { const k = (t * 1.2 + i / n) % 1, r = lerp(r0, r1, k); ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI) * .95; ctx.translate(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-3.5, -5); ctx.lineTo(-3.5, 5); ctx.closePath(); ctx.fillStyle = '#ffd070'; ctx.strokeStyle = 'rgba(20,12,6,.8)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fill(); ctx.restore(); } }
  }
  function thump(G) { end.n++; wick.stamp = .3; puff(C.x, C.y + 14); shake(2, .2); AU.sfx('stamp', 1, .8 + end.n * .06); cheer(['', 'Once,', 'twice,', 'and once for luck.'][end.n] || '', C.x, C.y - 30, end.n * 2); if (end.n >= 3) { struck = TOTAL; end.k = 'gone'; end.t = 0; AU.sfx('grand', .7); } }
  function finish(G, dt) {
    end.t += dt;
    if (end.k === 'spin') { if (end.t - dt <= 0) { AU.sfx('hush', .7); pop('The needle goes twice round.', C.x, 60, GOLD, 1.1); spin = needle; } spin += dt * 7; if (end.t > 1.9) { end.k = 'under'; end.t = 0; said = -9; speak('It is directly under us.'); AU.sfx('sting', .5); } }
    else if (end.k === 'under') { if (tapped() && wick.go <= 0 && Math.hypot(inp.x - C.x, inp.y - C.y - 6) < 48) step(6, C.x, C.y + 12); if (end.t > 5) { G.composure -= .2; end.t = 0; oops('It has hold of his boot.', C.x, C.y - 30); } }
    else if (end.k === 'gone' && end.t > 1.1) G.win();
  }
  return MiniGame(cfg, onWin);
};

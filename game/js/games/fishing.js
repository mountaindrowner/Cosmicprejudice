// Chapter XV: Mr. Gardiner Goes Fishing. Two gentlemen, one rod, and a very fine piece of water. The fish goes up and down as he likes;
// a net is lifted by holding and sinks when let go; while the net is on him he comes in. The last of them is a large one.
'use strict';
DATA.scenes.push('fi_kin0', 'fi_kin1', 'fi_kin2');
GAMES.fishing = onWin => {
  // Mr. Gardiner, as he was drawn: 38 pictures of him with the rod in his hands (tools/make_gard.py), and where the end of the rod is in each. The line begins there
  const TIPS = [[100,17],[100,17],[99,17],[97,16],[96,15],[96,15],[97,16],[99,17],[106,21],[81,4],[23,10],[13,15],[119,41],[123,68],[123,62],[116,42],[103,15],[107,5],[109,11],[110,11],[102,10],[92,10],[87,8],[85,7],[83,6],[91,9],[121,27],[121,24],[121,19],[121,16],[116,13],[94,9],[84,6],[62,1],[60,6],[60,4],[123,31],[109,23]];
  const WIND = [8, 9, 10, 11], CAST = [12, 13, 13, 14, 15, 0], BRACE = [16, 17, 18], RAISE = [31, 32, 33, 34, 35], LOWER = [36, 37, 0], FIGHT = 19, GX = 76, GY = 376;
  const SH = 146, BANK = [118, 300], COL = { x: 168, y: 78, w: 40, h: 228 };
  // what is in the lake, in the order in which it comes. net: how much of the water it covers. way: how it moves. gain, lose: how fast it is brought in, and got away
  const FISH = [
    { pic: 'fi_trout', name: 'A trout', note: 'One pound and a half.', s: .62, net: .36, way: 'slow', gain: .125, lose: .06 },
    { pic: 'fi_trout2', name: 'A better trout', note: 'Three pounds. Mr. Gardiner is quite silent.', s: .86, net: .31, way: 'dart', gain: .108, lose: .085, also: ['lu_spoon', 'And a spoon. It is one of the Pemberley spoons.', .5] },
    { pic: 'fi_hat', name: 'A hat', note: 'It is a very good one.', s: .9, net: .29, way: 'sink', gain: .125, lose: .08, say: [['GARD', 'Somebody has lost a hat.']] },
    { pic: 'fi_odd', name: 'Mr. Gardiner does not know this one', note: 'It was put back.', s: .94, half: 74, net: .3, way: 'odd', gain: .1, lose: .085, also: ['gr_cup', 'And a tea-cup. There was still tea in it.', .5], say: [['GARD', 'I do not know this one. Do you put them back?'], ['DARCY', 'We generally do.']] },
    { big: 1, pic: 'fi_kin1', name: 'A large one', net: .3 },
  ];
  let i = 0, k = 'aim', t = 0, fx = 108, fy = 230, to = [108, 230], wait = 0, nibs = [], dip = 0, broke = 0, early = 0, rings = [], drops = [], near = 0, said = 0, said2 = 0, let_ = 0, freed = 0, tick = 0, pose = 0, tug = 0, step = 0, stag = 0, hang = null, off0 = [0, 0], lead = null, got = [];
  let net = 0, nv = 0, pos = .2, want = .2, pv = 0, pick_ = 0, prog = .35, on = false, was = false, leap = 0, leapAt = 0, extra = null, face = 1, head = 1, calm = 0, jump = null, jumpIn = 5;
  const C = Chat(), F = () => FISH[i], held = () => inp.down && inp.grace <= 0, near_ = () => ease(clamp(near, 0, 1));
  const lake = [0, 1, 2].map(n => ({ x: 46 + n * 58, y: 196 + n * 26, h: n % 2 ? 1 : -1, face: n % 2 ? 1 : -1, v: 10, tx: 60 + n * 50, ty: 200 + n * 20, p: n * 3, amp: .8, s: .27 + n * .03, pic: n === 1 ? 'fi_trout2' : 'fi_trout' }));
  // After the third there are no more trout. What is in the lake then is of no known kind; and the fourth, which was put back, stays among them
  const KIN = ['fi_kin0', 'fi_kin1', 'fi_kin2'], strange = () => i > 3 || i === 3 && turn > .5, KS = { fi_kin0: .4, fi_kin1: .33, fi_kin2: .34, fi_odd: .34 }; let turn = 0;
  const ring = (x, y) => { rings.push([x, y, 0]); if (rings.length > 6) rings.shift(); };
  const splash = (x, y, n = 8, v = 1) => { for (let q = 0; q < n; q++) drops.push({ x: x + rnd(-4, 4), y, vx: rnd(-26, 26) * v, vy: rnd(-66, -20) * v, t: 0, g: y + 4 }); ring(x, y); };
  const go_ = q => { k = q; t = 0; };
  const tipAt = () => [GX - 50 + TIPS[pose][0], GY - 124 + TIPS[pose][1]], along = (list, u) => list[clamp(Math.floor(u * list.length), 0, list.length - 1)];
  // what he is doing with it. While the net is on the fish he has his heel in the bank; while it is not, he is being taken for a walk
  function stance(G, dt) {
    stag = Math.max(0, stag - dt);
    if (k === 'back_') pose = along(WIND, t / .36); else if (k === 'fly') pose = along(CAST, t / .6); else if (k === 'lift') pose = along(RAISE, t / .6); else if (k === 'land' && t < .3) pose = along(LOWER, t / .3);
    else if (k === 'bite') pose = t % .3 < .15 ? 16 : 0;
    else if (k === 'play' && t < .27) { pose = along(BRACE, t / .27); tug = 1; step = 0; }
    else if (k === 'play') { const good = F().big ? held() : on; if ((step += dt) > (good === (tug > 0 && tug < 7) ? .13 : .06)) { step = 0; if (good) tug = tug === 11 ? 1 : tug > 6 ? Math.floor(tug) + 1 : tug < 3 ? tug + 1 : 3 + (tug - 3 + 1) % 4; else tug = tug < 7 || tug > 9 ? 7 : tug === 9 ? 7.5 : tug === 7.5 ? 7 : tug === 7 ? 8 : 9; } pose = FIGHT + (tug === 7.5 ? 8 : tug); }
    else pose = stag > 0 ? (stag > .2 ? 17 : 16) : Math.floor(G.t * 5) % 8;
    // the float, when it is out of the water, hangs from the end of the rod and goes where that goes, a little late
    const [tx, ty] = tipAt(); if (!hang) hang = { x: tx, y: ty + 26, vx: 0, vy: 0 }; hang.vy += 520 * dt; hang.vx *= Math.pow(.12, dt); hang.vy *= Math.pow(.12, dt); const px = hang.x, py = hang.y; hang.x += hang.vx * dt; hang.y += hang.vy * dt; const dx = hang.x - tx, dy = hang.y - ty, d = Math.hypot(dx, dy) || 1; if (d > 26) { hang.x = tx + dx / d * 26; hang.y = ty + dy / d * 26; } if (dt > 0) { hang.vx = clamp((hang.x - px) / dt, -260, 260); hang.vy = clamp((hang.y - py) / dt, -260, 260); }
  }
  const cfg = {
    id: 'fishing', title: 'Mr. Gardiner Goes Fishing', music: 'longbourn', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Mr. Darcy, whom everybody calls proud, has asked Elizabeth\u2019s uncle to fish with him. You are Mr. Gardiner. Land whatever is in the lake, and do not remark on it.', rows: [
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#3c4a46'); const p = (q % 2) / 2, d = p > .5 ? 1 : 0; swim('fi_trout', x + 9 - d * 5, y + 10, { s: .26, t: q, dark: .55 }); floatAt(x - 8, y + (d ? 5 : Math.sin(q * 3)), d * .8); if (d) { txt('!', x - 8, y - 6, { align: 'center', size: 17, sc: true, color: '#ffd070' }); tapping(x + 8, y + 2, q); } }, 'TAP the water to cast. When the float goes UNDER, TAP again.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#1d302f'); const u = .5 + .5 * Math.sin(q * 1.5); rect(x - 20, y + 4 - u * 22, 26, 16, '#8fd07a', .45); ctx.strokeStyle = '#c8f0b0'; ctx.lineWidth = 1; ctx.strokeRect(x - 20, y + 4 - u * 22, 26, 16); swim('fi_trout', x - 7, y + 12 - u * 22, { s: .15, t: q }); glove(x + 13, y + 2 + (Math.cos(q * 1.5) > 0 ? 0 : 7), 1, Math.cos(q * 1.5) > 0 ? .7 : 0); }, 'HOLD to raise the net. LET GO, and it sinks.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#1d302f'); const u = (q * .35) % 1; rect(x - 20, y - 4, 26, 16, '#8fd07a', .45); swim('fi_trout', x - 7, y + 4 + Math.sin(q * 3) * 2, { s: .15, t: q }); rect(x + 12, y - 18, 6, 36, '#0b0806'); rect(x + 12, y + 18 - 36 * u, 6, 36 * u, GOLD); }, 'Keep the net ON the fish till the gold is full.'],
    ] },
    hint: 'HOLD in short touches, and the net will hover. Follow him; do not chase him.',
    winText: 'The opposite shore went back to where it had been. Both gentlemen agreed that the evenings were drawing in.',
    score: { hi: false, marks: [2, 0], how: 'let none of them get away.', get: () => ({ v: broke, text: (broke ? `Five things caught, and ${broke === 1 ? 'one' : broke === 2 ? 'two' : broke} got away` : 'Five things caught, and none got away') + (got.length ? `; also a ${got.join(' and a ')}` : '') }) },
    near: () => `There were ${['', 'one', 'two', 'three', 'four', 'five'][5 - i]} still to come.`,
    init(G) { face128('GARD', 'fi_gard'); G.dbg = () => ({ i, k, t, net, nv, size: size(G), pos, pv, prog, on, let_, near, broke, early, lake: lake.map(s => [s.x, s.y]), fx, fy, extra: extra && !extra.got ? extra.pos : null }); },
    start() { C.say('GARD', 'A very fine piece of water, sir.'); C.say('DARCY', 'Pray make use of my rod, sir.'); },
    update(G, dt) {
      t += dt; C.update(dt); for (const r of rings) r[2] += dt; rings = rings.filter(r => r[2] < 2.4); for (const p of drops) { p.t += dt; p.vy += 170 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } drops = drops.filter(p => p.t < .9 && p.y < p.g + 6);
      if (i >= 3 && turn < 1) { const u = turn; turn = Math.min(1, turn + dt / 2.4); if (u === 0) pop('The trout had all gone in.', W / 2, 176, '#e8f0e4', 1.15); if (u < .5 && turn >= .5) { lake.push({ x: 150, y: 232, h: -1, face: -1, v: 10, tx: 60, ty: 232, p: 9, amp: .8, pic: 'fi_odd' }); lake.forEach((s, q) => { s.pic = KIN[q] || 'fi_odd'; s.s = KS[s.pic]; s.lane = [196, 226, 258, 240][q]; s.y = s.ty = s.lane; }); } }
      swims(dt); stance(G, dt); const tap = tapped() && !(inp.y < 24 && inp.x > W - 34);
      if (k === 'aim') { if (tap && inp.y > SH + 8) { to = [clamp(inp.x, 22, W - 22), clamp(inp.y, SH + 26, 262)]; go_('back_'); AU.sfx('hush', .35, 1.1); G.cast = true; } }
      else if (k === 'back_') { if (t > .36) { go_('fly'); off0 = [hang.x, hang.y]; AU.sfx('hush', .6, 1.8); } }
      else if (k === 'fly') { const u = clamp(t / .62, 0, 1); fx = lerp(off0[0], to[0], easeOut(u)); fy = lerp(off0[1], to[1], u) - Math.sin(u * Math.PI) * 78;
        if (u >= 1) { [fx, fy] = to; splash(fx, fy, 7); AU.sfx('plop', .8, 1.2); lead = lake.slice().sort((a, b) => Math.hypot(a.x - fx, a.y - fy) - Math.hypot(b.x - fx, b.y - fy))[0]; if (i === 3) lead = lake.find(s => s.pic === 'fi_odd') || lead; else if (!F().big && F().pic !== 'fi_hat') lead.pic = F().pic; for (const s of lake) if (s !== lead) flee(s); wait = i === 4 ? 2.6 : rnd(2.1, 3.2); nibs = i === 4 ? [] : [wait - .95, wait - .5].slice(i ? rint(0, 1) : 1); go_('wait'); } }
      else if (k === 'wait') { dip = Math.max(0, dip - dt * 4); if (nibs.length && t > nibs[0]) { nibs.shift(); dip = .45; ring(fx, fy); AU.sfx('plop', .3, 1.8); lead.nose = .3; }
        if (tap && t > .3) { early++; AU.sfx('ui_bad', .4); pop('Too soon. He is coming back.', W / 2, 190, '#ffd8b0', 1.15); flee(lead); t = 0; wait = rnd(2, 2.8); nibs = [wait - .5]; } // he has only been startled: nothing need be cast again
        else if (t > wait) { go_('bite'); splash(fx, fy, 7); AU.sfx('plop', 1, .7); AU.sfx('good', .5, .8); } }
      else if (k === 'bite') { dip = 1; if (Math.random() < dt * 9) ring(fx + rnd(-3, 3), fy);
        if (tap) hook(G); else if (t > 1.5 * G.kind + (i ? 0 : 1.5)) { C.say('GARD', 'He has thought better of it.', { now: !(C.now && C.now.who === 'DARCY') }); dip = 0; flee(lead); t = 0; wait = rnd(2, 2.8); nibs = [wait - .5]; k = 'wait'; } }
      else if (k === 'play') play(G, dt);
      else if (k === 'lift') { if (t > .95) { go_('land'); AU.sfx('good', .7, 1 + i * .12); burst(108, 146, 18, '#ffe6a8'); C.clear(); (F().say || []).forEach(([w, s]) => C.say(w, s)); } }
      else if (k === 'land') { if (t > 1.1 && (tap || t > 4.8 && !C.busy())) { i++; dip = 0; prog = .35; go_('aim'); } }
      else if (k === 'home') { near = Math.max(0, near - dt * .55); if (Math.random() < dt * 5) ring(rnd(30, 186), rnd(200, 300)); if (near <= 0 && !freed) { freed = 1; C.say('GARD', 'Very good sport. Very good sport indeed.'); } if (freed && !C.busy()) return G.win(); }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), n = near_(), big = F().big && (k === 'play' || k === 'home'), z = 1 + n * 1.75, sy = SH + n * 64, playing = k === 'play' && G.state === 'play';
      water('fi_shore', sy, T, { near: z, cx: 108, rings, sky: '#626b66', dip: 0 });
      if (n > .02) { const u = clamp(n * 1.6 - .25, 0, 1); for (const q of [-30, 0, 30]) softly(108 + q * z * .5, sy - 34 * z, 3 * z, 4 * z, '255,190,90', .75 * u); } // three windows, of a room where there is somebody
      if (!big && k !== 'land') for (const s of lake) if (!((k === 'play' || k === 'lift') && s === lead) && !(k === 'wait' && i === 2 && s === lead)) { const seen = i >= 3 && turn < 1 ? Math.abs(turn - .5) * 2 : 1, odd = !!KS[s.pic], up = odd ? .5 + .5 * Math.sin(T * .55 + s.lane * .07) : 0; ctx.save(); ctx.globalAlpha = (odd ? .14 : .28) * seen; swim(s.pic, s.x + 5, s.y + 9, { s: s.s, kx: -s.face, t: s.p, amp: s.amp, dark: 1 }); ctx.restore(); swim(s.pic, s.x, s.y, { s: s.s, kx: -s.face, t: s.p, amp: s.amp * (odd ? .7 : 1), dark: odd ? Math.round((.72 - up * .3) * 16) / 16 : .42, tone: odd ? '#35524e' : '#22403e', a: (odd ? .5 + up * .3 : .85) * seen }); }
      if (i === 2 && (k === 'wait' || k === 'bite')) { const u = k === 'bite' ? 1 : clamp(t / wait, 0, 1); turned(shape('fi_hat', '#1c3634', .6), lerp(fx - 60, fx + 4, ease(u)), fy + 12 + Math.sin(T * 1.6) * 2, { s: .42, rot: Math.sin(T * 1.2) * .25, a: .85 }); }
      if (jump) { const u = jump.t, y = jump.y - Math.sin(u * Math.PI) * 30; swim('fi_trout', jump.x + jump.d * u * 40, y, { s: .26, flip: jump.d > 0, rot: jump.d * Math.cos(u * Math.PI) * -.9, t: T * 4, amp: 1.7 }); }
      const [tx, ty] = tipAt(), mouth = playing && !big ? face * half() : 0;
      if (playing && !big) { // him, at the end of the line
        const hat = F().pic === 'fi_hat', d = 1 - clamp((prog - .1) / .9, 0, 1), up = leap > 0 ? Math.sin((1 - leap / .75) * Math.PI) : 0, r = leap > 0 ? Math.cos((1 - leap / .75) * Math.PI) * -.8 * Math.sign(leapAt || 1) : 0, s = .26 + (1 - d) * .16;
        if (up > .05) softly(fx, fy + 6, 18 * s * 3, 5, '6,16,16', .4 * (1 - up * .5));
        if (hat) turned(up ? 'fi_hat' : shape('fi_hat', '#22403e', .35), fx, fy + 8 - up * 34, { s: s * 1.5, rot: Math.sin(T * 5) * .3 + r }); else swim(F().pic, fx, fy + 8 - up * 40, { s, kx: -face, rot: r * (face < 0 ? -1 : 1) * Math.sign(leapAt || 1), t: T * (on ? 2.4 : 4), amp: up ? 1.9 : on ? 1.1 : 1.7, dark: up > .2 ? 0 : .3, tone: '#22403e', long: F().long });
      }
      // the line and the float
      if (k !== 'land' && k !== 'home' && k !== 'lift') { const out = k === 'aim' || k === 'back_', ex = out ? (hang ? hang.x : tx) : fx + mouth, up = playing && leap > 0 ? Math.sin((1 - leap / .75) * Math.PI) * 40 : 0, ey = out ? (hang ? hang.y : ty + 26) : fy + (playing && !big ? 7 : 0) + dip * 3 - up, slack = playing ? (on || big ? 0 : 7 + Math.sin(T * 40) * 2) : out ? 0 : k === 'fly' ? -18 : 14;
        ctx.save(); ctx.strokeStyle = playing && !on && !big ? '#ffb098' : '#f2ecd8'; ctx.globalAlpha = .9; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2, (ty + ey) / 2 + slack, ex, ey); ctx.stroke(); ctx.restore(); if (!playing) floatAt(ex, ey, dip); }
      if (k === 'bite') { const u = Math.min(1, t * 7); txt('!', fx, fy - 15 - u * 5 - Math.abs(Math.sin(t * 9)) * 3, { align: 'center', size: 34 * u, sc: true, color: '#ffd24a', halo: true }); }
      for (const p of drops) rect(p.x, p.y, 1.8, 1.8, '#eef6f0', 1 - p.t / .9);
      if (IMG.run_reeds0) { img('run_reeds0', -14, 292 + Math.sin(T * .8) * .8, { s: 1.05 }); img('run_reeds1', W - 44, 288 + Math.sin(T * .7 + 1) * .8, { s: 1.1 }); }
      img('fi_bank', 0, H - 36, { w: W, h: 38 });
      // Mr. Darcy looks at the rod as it goes over his head, and at what comes out of the water, and does not remark on either
      Guests.draw('darcy', 22 - 4 * (k === 'back_' ? clamp(t * 5, 0, 1) : k === 'fly' ? 1 - clamp(t * 2, 0, 1) : k === 'lift' ? clamp(t * 3, 0, 1) : k === 'land' ? 1 : 0), 373, { tall: 86, dir: big && n > .3 ? 'N' : k === 'land' || k === 'lift' || k === 'back_' ? 'E' : 'NE' });
      softly(GX, GY - 1, 26, 5, '6,8,4', .5); img('fi_rod', GX - 50, GY - 124, { w: 128, h: 128, sx: pose % 8 * 128, sy: Math.floor(pose / 8) * 128, sw: 128, sh: 128 });
      if (k === 'lift') { const u = ease(clamp(t / .85, 0, 1)), x = lerp(fx, tx + 22 + Math.sin(T * 5) * 3, u), y = lerp(fy, ty + 14, u) - Math.sin(u * Math.PI) * 30; ctx.save(); ctx.strokeStyle = '#f2ecd8'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke(); ctx.restore(); const f = F(), s = lerp(.42, .56, u); if (f.pic === 'fi_hat') turned('fi_hat', x, y + 16, { s: s * 1.1, rot: Math.sin(T * 7) * .3 }); else swim(f.pic, x, y + 62 * s, { s, rot: Math.PI / 2 - Math.sin(T * 6) * .2, t: T * 4.5, amp: 1.8, long: f.long }); if (Math.random() < .4) drops.push({ x: x + rnd(-6, 6), y: y + 40, vx: rnd(-6, 6), vy: 0, t: 0, g: 330 }); }
      if (k === 'land') card(T);
      if (G.state !== 'play') return;
      count(`Caught ${i + (k === 'land' ? 1 : 0)} of 5`, 8);
      if (playing) column(G, T);
      if (C.now) C.draw(8, k === 'land' ? 268 : 23, W - 16);
      const say = s => alarm(s, C.now ? 62 : 32, { fill: '#33291a', color: '#ffe6b0' });
      if (k === 'aim') { if (!C.now || C.now.t > .8) say(i || G.cast ? 'TAP the water to cast again.' : 'TAP the water, near a fish.'); if (!G.cast && !C.now) tapping(lake[1].x, lake[1].y, TIME); }
      else if (k === 'wait' && i < 2) say('Wait for the float to go UNDER...');
      else if (k === 'bite') alarm('NOW! TAP!', C.now ? 62 : 32);
      else if (playing && big && let_) alarm('LET GO!', C.now ? 62 : 32);
    },
  };

  const size = G => Math.min(.5, F().net * (1 + (G.kind - 1) * .6) + (k === 'play' && !F().big ? .1 * clamp((t - 14) / 16, 0, 1) : 0)); // (and as he tires, the net is the wider)
  function flee(s) { s.tx = s.x < 108 ? rnd(24, 60) : rnd(150, 192); s.ty = rnd(180, 268); s.v = 60; s.amp = 1.9; s.fled = 1.1; }
  function swims(dt) { // those that are free
    for (const s of lake) {
      s.fled = Math.max(0, (s.fled || 0) - dt); const called = s === lead && (k === 'wait' || k === 'bite') && !s.fled;
      if (called) { s.nose = Math.max(0, (s.nose || 0) - dt); const side = s.x < fx ? -1 : 1, off = s.nose > 0 || k === 'bite' ? 17 : 24 + Math.sin(t * 2) * 3; s.tx = fx + side * off; s.ty = fy + 9; s.v = Math.min(i === 3 ? 95 : 46, Math.hypot(s.tx - s.x, s.ty - s.y) * 2.2 + 3); s.amp = lerp(s.amp, .5 + s.v / 40, Math.min(1, dt * 4)); if (Math.abs(s.x - fx) < 40) s.h = -side; }
      else { if (Math.hypot(s.tx - s.x, s.ty - s.y) < 8) { s.tx = rnd(22, W - 22); s.ty = s.lane ? s.lane + rnd(-8, 8) : rnd(176, 268); } s.v = lerp(s.v, 13 + 9 * Math.sin(s.p * .6), Math.min(1, dt * 1.6)); s.amp = lerp(s.amp, .55 + s.v / 34, Math.min(1, dt * 2)); }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy) || 1, m = Math.min(d, s.v * dt); s.x += dx / d * m; s.y += dy / d * m * .8; if (!called && Math.abs(dx) > 5) s.h = Math.sign(dx); s.face = clamp(s.face + Math.sign(s.h - s.face) * dt * 5, -1, 1); if (Math.abs(s.h - s.face) < .01) s.face = s.h; if (Math.abs(s.face) < .12) s.face = .12 * s.h; s.p += dt * (.7 + s.v / 26); }
    if (jump) { jump.t += dt / .8; if (jump.t >= 1) { splash(jump.x + jump.d * 40, jump.y, 6, .7); AU.sfx('plop', .3, .9); jump = null; } } else if ((k === 'aim' || k === 'wait') && i < 3 && (jumpIn -= dt) < 0) { jumpIn = rnd(6, 11); jump = { x: rnd(50, 150), y: rnd(172, 190), d: pick([-1, 1]), t: 0 }; splash(jump.x, jump.y, 5, .6); AU.sfx('splash1', .25, 1.5); }
  }
  function hook(G) { go_('play'); dip = 0; to = [fx, fy]; net = 0; nv = 0; pos = want = .14; pv = 0; pick_ = i ? .9 : 2.4; prog = i ? .35 : .4; on = was = false; said2 = 0; leap = 0; calm = 0; extra = F().also ? { pic: F().also[0], pos: rnd(.55, .85), at: 3.2, u: 0, got: 0 } : null; AU.sfx('splash1', .7, 1.2); splash(fx, fy, 12, 1.2);
    cheer(F().big ? '' : 'Hooked!', fx, fy - 18, i); if (i === 0) C.say('GARD', 'Ah! There he is.', { now: !(C.now && C.now.who === 'DARCY') }); if (i === 1) C.say('GARD', 'Gently, now. Gently.', { now: 1 }); }
  // the net and the fish. 0 is the bottom of the water, 1 the top
  function play(G, dt) {
    const f = F(), h = held(), sz = size(G);
    nv += (h ? 2.5 : -2.1) * dt; nv *= Math.pow(.35, dt); net += nv * dt; if (net < 0) { net = 0; nv = nv < -.25 ? -nv * .38 : 0; } if (net > 1 - sz) { net = 1 - sz; nv = Math.min(0, nv); }
    if (h && (tick -= dt) <= 0) { tick = .12; AU.sfx('cardturn', .2, 2.1); }
    if (f.big) return large(G, dt, h);
    pick_ -= dt; const mid = net + sz / 2;
    if (f.way === 'slow') { if (pick_ < 0) { want = rnd(.12, .85); pick_ = rnd(1.6, 2.8); } go2(want, .42, 2.2, dt); }
    else if (f.way === 'dart') { if (pick_ < 0) { want = clamp(pos + pick([-1, 1]) * rnd(.25, .55), .08, .92); pick_ = rnd(.9, 2.1); if (Math.abs(want - pos) > .32) jumpUp(); } go2(want, .95, 4.2, dt); }
    else if (f.way === 'sink') { // a hat does not swim: it goes down, and something gives it a push
      if (pick_ < 0) { want = rnd(.5, .95); pv = 1.1; pick_ = rnd(1.8, 2.7); splash(fx, fy, 3, .5); } pv -= .62 * dt; pv *= Math.pow(.4, dt); pos += pv * dt; if (pos < .07) { pos = .07; pv = 0; } if (pos > .93) { pos = .93; pv = 0; } }
    else { if (pick_ < 0) { calm = calm ? 0 : 1; pick_ = calm ? rnd(.8, 1.3) : rnd(1, 1.8); want = calm ? pos : mid > .5 ? rnd(.08, .4) : rnd(.6, .92); if (!calm) jumpUp(); } go2(want, calm ? .1 : .85, calm ? 9 : 3.4, dt); } // it keeps quite still, and then it goes where the net is not
    pos = clamp(pos, .06, .94); leap = Math.max(0, leap - dt); if (was && leap <= 0 && leapAt) { leapAt = 0; splash(fx, fy, 10); AU.sfx('splash1', .5, 1.1); }
    was = leap > 0; on = pos > net - .02 && pos < net + sz + .02;
    const tired = clamp((t - 14) / 16, 0, 1); if (tired && !said2) { said2 = 1; pop('He is tiring.', 90, 190, '#d8f0c0', 1.2); } // nobody need fight one fish for ever
    if (on) prog += f.gain * dt * (1 + (G.kind - 1)); else if (t > 1 && !(i === 0 && prog < .16 && G.teach)) prog -= f.lose * dt / G.kind * (1 - .8 * tired);
    if (extra && !extra.got && t > extra.at) { const o = extra.pos > net && extra.pos < net + sz; extra.u = clamp(extra.u + (o ? dt / 1.1 : -dt * .5), 0, 1); if (extra.u >= 1) { extra.got = 1; got.push(extra.pic === 'lu_spoon' ? 'spoon' : 'tea-cup'); cheer('Something else!', 84, 176, 5); } }
    // where he is in the lake: nearer as he is wound in, and swinging about when he is not held
    const d = 1 - clamp((prog - .1) / .9, 0, 1); fx = lerp(fx, clamp(lerp(tipAt()[0] - head * half(), to[0] + (pos - .5) * 60, Math.min(1, d * 1.5)), 26, 122), Math.min(1, dt * 5)); // close in, his mouth is under the end of the rod
    fy = lerp(fy, lerp(BANK[1] - 54, to[1], d), Math.min(1, dt * 4)); { const off = tipAt()[0] - fx; if (Math.abs(off) > 16) head = Math.sign(off) * (on ? 1 : -1); face = clamp(face + head * dt * 6, -1, 1); if (Math.abs(face) < .14) face = .14 * head; } if (Math.random() < dt * (on ? 2 : 8)) splash(fx + rnd(-5, 5), fy, on ? 1 : 3, .6);
    if (prog >= 1) { go_('lift'); AU.sfx('splash2', .8); splash(fx, fy, 18, 1.2); G.learned(); cheer('', fx, fy, 6); return; }
    if (prog <= 0) { broke++; stag = .4; AU.sfx('drycrack', .7); AU.sfx('splash1', .6); splash(fx, fy, 12); pop('He got away.', W / 2, 176, '#ffb09a', 1.3); C.say('GARD', 'He has thought better of it.', { now: 1 }); flee(lead); lead.x = fx; lead.y = fy; go_('aim'); if (broke >= 6) G.fail('Mr. Gardiner had no more bait. Mr. Darcy offered to send to Lambton for some, and they went in to tea.'); }
  }
  const half = () => F().pic === 'fi_hat' ? 0 : (F().half || 66) * (.26 + clamp((prog - .1) / .9, 0, 1) * .16) * (F().long || 1); // from the middle of him to his mouth
  const go2 = (w, top, acc, dt) => { pv = lerp(pv, clamp((w - pos) * 3.4, -top, top), Math.min(1, acc * dt)); pos += pv * dt; };
  function jumpUp() { leap = .75; leapAt = pick([-1, 1]); splash(fx, fy, 9); AU.sfx('splash1', .5, 1.4); }
  // it does not come in. The other side does
  function large(G, dt, h) {
    on = true; pos = .5; if (h) { near = Math.min(near + dt * .115 * (1.1 - near * .3), let_ > 1.6 ? 1 : .97); if (Math.random() < dt * 3) { ring(rnd(30, 186), rnd(210, 300)); shake(.5 + near, .2); } if (Math.random() < dt * 1.2) AU.sfx('rumble', .4 + near * .4, .8); } else near = Math.max(0, near - dt * .10);
    prog = clamp(.35 + near * .6, 0, .97); fx = lerp(to[0], 108, clamp(near * 2, 0, 1)); fy = lerp(to[1], SH + near_() * 64 + 6, clamp(near * 2, 0, 1));
    // he remarks on it, he remarks on it again, and Mr. Darcy advises him. Not before that is it to be let go
    if (said < 1 && near > .05) { said = 1; C.say('GARD', 'This is a large one. I cannot see the end of him.', { now: !(C.now && C.now.who === 'DARCY') }); } if (said < 2 && near > .4) { said = 2; C.say('GARD', 'I believe, sir, I have got hold of the other side.'); C.say('DARCY', 'Then I should let it go, sir.'); }
    if (let_ || said > 1 && C.now && C.now.who === 'DARCY') let_ += dt;
    if (let_ && !h) { go_('home'); AU.sfx('deep', .9); shake(3, .8); splash(fx, fy, 24); near = Math.min(near, .98); cheer('', 108, 200, 5); return; }
    if (near >= 1) { broke++; AU.sfx('drycrack', 1); shake(3, .6); go_('home'); pop('The line broke, which settled it.', W / 2, 150, '#ffd8b0', 1.2); }
  }

  // ---------- the pictures ----------
  function column(G, T) { // the water from the side: the net, the fish, and how nearly he is landed
    const { x, y, w, h } = COL, f = F(), sz = size(G), Yp = v => y + h - v * h, a = clamp(t * 4, 0, 1); ctx.save(); ctx.globalAlpha *= a;
    rect(x - 14, y - 6, w + 20, h + 12, '#0b0806', .86); ctx.strokeStyle = GOLD; ctx.lineWidth = .8; ctx.strokeRect(x - 13.5, y - 5.5, w + 19, h + 11);
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5f8a80'); g.addColorStop(.5, '#2f5a56'); g.addColorStop(1, '#12302f'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (let q = 0; q < 7; q++) { const u = (T * (.05 + q * .008) + q * .37) % 1; ctx.strokeStyle = 'rgba(220,240,232,.35)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(x + 5 + (q * 13) % (w - 8) + Math.sin(T + q) * 2, Yp(u), 1 + q % 3 * .5, 0, 7); ctx.stroke(); }
    // the net
    const ny = Yp(net + sz), nh = sz * h, c = on ? '150,226,120' : '236,190,96'; rect(x + 1, ny, w - 2, nh, `rgb(${c})`, .3 + (on ? .1 * Math.sin(T * 12) : 0)); ctx.strokeStyle = `rgba(${c},.35)`; ctx.lineWidth = .5; ctx.beginPath(); for (let q = -nh; q < w; q += 7) { ctx.moveTo(x + Math.max(1, q), ny + Math.max(0, -q)); ctx.lineTo(x + Math.min(w - 1, q + nh), ny + Math.min(nh, w - q)); ctx.moveTo(x + Math.min(w - 1, w - q), ny + Math.max(0, q > 0 ? 0 : -q)); ctx.lineTo(x + Math.max(1, w - q - nh), ny + Math.min(nh, nh)); } ctx.save(); ctx.beginPath(); ctx.rect(x + 1, ny, w - 2, nh); ctx.clip(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = `rgb(${c})`; ctx.lineWidth = 1.6; ctx.strokeRect(x + 1.5, ny + .8, w - 3, nh - 1.6);
    if (extra && !extra.got && t > extra.at) { const s = extra.pic === 'lu_spoon' ? .22 : .36, yy = Yp(extra.pos); softly(x + w / 2, yy, 15, 15, '255,236,160', .45 + .2 * Math.sin(T * 6)); turned(extra.pic, x + w / 2, yy, { s, rot: Math.sin(T * 2) * .3 + (extra.pic === 'lu_spoon' ? 1 : 0) }); if (extra.u > 0) { ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + w / 2, yy, 13, -Math.PI / 2, -Math.PI / 2 + extra.u * Math.PI * 2); ctx.stroke(); } }
    if (f.big) { for (let q = 0; q < 3; q++) swim(KIN[q], x + w / 2 + Math.sin(T * .7 + q) * 5, y + h * (.18 + q * .33), { s: .78, rot: Math.PI / 2 + Math.sin(T * .5 + q) * .12, t: T * .7 + q, dark: .74, tone: '#081818' }); } // wherever the net is put, there he is
    else if (f.pic === 'fi_hat') turned('fi_hat', x + w / 2, Yp(pos), { s: .42, rot: clamp(pv, -1, 1) * -.4 + Math.sin(T * 3) * .12 }); else swim(f.pic, x + w / 2 + (on ? 0 : Math.sin(T * 30) * .8), Yp(pos), { s: .235, t: T * (1.4 + Math.abs(pv) * 5), amp: 1 + Math.abs(pv) * 1.4, rot: clamp(pv, -1, 1) * .8, long: f.long ? 1.08 : 1 });
    ctx.restore();
    // how nearly
    rect(x - 10, y, 7, h, '#1c1410'); const ph = h * clamp(prog, 0, 1), pc = prog < .2 ? (Math.sin(TIME * 14) > 0 ? '#ff6a50' : '#c8402c') : on ? '#ffd870' : '#c89a4a'; rect(x - 10, y + h - ph, 7, ph, pc); rect(x - 10, y + h - ph, 2, ph, '#fff', .25); ctx.restore();
    if (f.big) { if (!let_) tag(held() ? 'He is coming...' : 'HOLD', x + w / 2 - 4, y + h + 20, { size: 12 }); } else tag(on ? 'Good!' : pos > net + sz / 2 ? 'HOLD' : 'LET GO', x + w / 2 - 4, y + h + 20, { size: 12.5, sc: !on, color: on ? '#c8f0b0' : '#ffd8a0' });
    if (G.teach && i === 0 && t < 7 || f.big && !held() && !let_) glove(118, 226 + (pos > net + sz / 2 || f.big ? 0 : 9), 1, pos > net + sz / 2 || f.big ? .5 + .5 * Math.sin(TIME * 6) : 0);
  }
  function card(T) { const u = easeOut(clamp(t * 2.2, 0, 1)), f = F(), ex = extra && extra.got; rect(0, 0, W, H, '#060806', .6 * u); box(14, 88, W - 28, ex ? 168 : 140, { a: u }); softly(108, 142, 84, 44, '255,220,150', .22 * u); if (f.pic === 'fi_hat') { turned(f.pic, 108, 142 - (1 - u) * 30, { s: f.s * (.7 + .3 * u), rot: Math.sin(T * 1.4) * .04, a: u }); if (Math.floor(T * 5) !== Math.floor(T * 5 - .1)) drops.push({ x: rnd(88, 128), y: 160, vx: 0, vy: 0, t: .2, g: 190 }); } else { const kick = Math.max(0, Math.sin(T * 2.1)); swim(f.pic, 108, 142 - (1 - u) * 30, { s: f.s * (.7 + .3 * u), t: T * 2.2, amp: .25 + kick * 1.1, rot: -.04 + Math.sin(T * 9) * .03 * kick, a: u }); }
    txt(f.name, W / 2, 194, { align: 'center', size: Math.min(17, 17 * 176 / measure(f.name, { size: 17, italic: true })), italic: true, color: GOLD, a: u }); txt(f.note, W / 2, 212, { align: 'center', size: Math.min(12.5, 12.5 * 172 / measure(f.note, { size: 12.5 })), color: INK, a: u }); if (ex) { turned(extra.pic, 34, 236, { s: extra.pic === 'lu_spoon' ? .2 : .4, rot: extra.pic === 'lu_spoon' ? .5 : 0, a: u }); even(f.also[1], 140, { size: 11.5, italic: true }).forEach((l, q) => txt(l, 54, 233 + q * 13, { size: 11.5, italic: true, color: INK, a: u })); }
    if (t > 1.1 && !C.now) txt('Tap to go on', W / 2, 282, { align: 'center', size: 12.5, sc: true, color: DIM, a: .6 + .4 * Math.sin(TIME * 4) }); }
  function floatAt(x, y, under) { ctx.save(); ctx.beginPath(); ctx.rect(x - 12, y - 14, 24, 15 - under * 9); ctx.clip(); const q = y + under * 8; rect(x - .6, q - 12, 1.2, 5, '#2a1c12'); rect(x - 2.5, q - 8, 5, 4, '#c8402c'); rect(x - 2.5, q - 8, 1.6, 4, '#ee7a58'); rect(x - 2, q - 4, 4, 4, '#f0e6cc'); rect(x + .8, q - 4, 1.2, 4, '#b8a888'); ctx.restore(); }
  return MiniGame(cfg, onWin);
};

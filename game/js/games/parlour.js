// Chapter 3: The Repeating Rooms. Spot the difference between this room and the room beyond,
// three rooms deep. Then help Sir William shut the door: gently.
'use strict';
let parlourDoor = null; // lost at the door: whoever has found all nine need not find them again
GAMES.parlour = onWin => {
  const PANE = [{ y: 34, label: 'This room' }, { y: 198, label: 'The room beyond' }];
  const PH = 158, SY = 9; // pane height, source crop offset in the cardroom image
  const SLAM = 1.5; // of its whole swing in a second: faster than this and it bangs
  const DEPTH = ['The room beyond', 'The room beyond that', 'And the room beyond that'];
  // Differences, in pane-local coordinates. The painted ones are altered pieces of the same painting (make_parlour_patches.py).
  const PATCH = { candle: [108, 78], picture: [92, 17], sitter: [59, 11], cards: [123, 116], stick: [188, 29] };
  const KINDS = {
    candle: { r: { x: 106, y: 66, w: 26, h: 38 }, say: 'Out. Somebody has breathed on it.' },
    picture: { r: { x: 90, y: 6, w: 19, h: 19 }, say: 'A picture has been taken down.' },
    sitter: { r: { x: 57, y: 1, w: 19, h: 23 }, say: 'The sitter has stepped out.' },
    cards: { r: { x: 121, y: 105, w: 29, h: 18 }, say: 'Somebody has played their hand.' },
    stick: { r: { x: 185, y: 18, w: 15, h: 24 }, say: 'A candlestick has gone.' },
    window: { r: { x: 0, y: 14, w: 23, h: 48 }, say: 'Nobody was asked to look in.' },
    charlotte: { r: { x: 146, y: 86, w: 48, h: 72 }, say: 'Charlotte is not in this one.' },
    over: { r: { x: 142, y: 92, w: 54, h: 66 }, say: 'She left in some haste.' },
    lady: { r: { x: 10, y: 88, w: 58, h: 70 }, say: 'Lady Lucas deals with the other hand.' },
    figure: { r: { x: 134, y: 10, w: 38, h: 88 }, say: 'It was not there before. Nor had it been asked.' },
  };
  // a different set of rooms every time: something large, something small, and the last room is never quite empty
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const ROUNDS = (() => {
    const big = shuffle([pick(['charlotte', 'over']), 'lady']), small = shuffle(Object.keys(PATCH));
    return [[big[0], small[0], small[1]], [big[1], small[2], small[3]], [pick(['figure', 'figure', 'window']), small[4], pick(big)]];
  })();
  let round = 0, diffs = [], found = {}, near = 0, nearT = 0, flashT = 0, flashR = null, phase = 'spot', misses = 0, turning = 0, quiet = 0, before = 0;
  // door phase
  let door = 0, lastX = 0, still = 0, bangT = 0, shape = 0, holding = false, speed = 0, hung = .0, gutter = 0, creak = 0;

  function startRound() { diffs = ROUNDS[round]; found = {}; near = 0; nearT = 0; quiet = 0; }
  function drawRoom(py, beyond, t) {
    const S = beyond ? Object.fromEntries(diffs.map(d => [d, true])) : {};
    const dark = beyond ? .12 + round * .07 : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(0, py, W, PH); ctx.clip();
    if (IMG.cardroom) ctx.drawImage(Live.get('cardroom', t), 0, SY, W, PH, 0, py, W, PH); else rect(0, py, W, PH, '#2a2218');
    // the stooping thing, deep in the doorway of the room beyond (it comes nearer while you look)
    if (beyond) {
      const k = S.figure ? 1 : clamp(near / 4, 0, 1) * .8;
      if (k > .05) {
        const fx = 152, fy = py + 97, h = 30 + k * 56 + Math.sin(t * .8) * .5, im = IMG.pr_stoop;
        ctx.save(); ctx.beginPath(); ctx.rect(136, py, 33, 97); ctx.clip(); ctx.globalAlpha = clamp(k * 3, 0, 1); ctx.filter = `brightness(${S.figure ? 1.7 : .6 + k * .5})`; /* when it is one of the three it must be there to be seen */ if (im) ctx.drawImage(im, fx - h * im.width / im.height / 2, fy - h, h * im.width / im.height, h); ctx.restore();
      }
    }
    for (const k in PATCH) if (S[k]) img('cr_' + k, PATCH[k][0], py + PATCH[k][1] - SY);
    if (S.window) { // somebody at the glass
      ctx.save(); ctx.beginPath(); ctx.rect(1, py + 18, 21, 42); ctx.clip(); ctx.globalAlpha = .82; ctx.filter = 'brightness(.8)'; img('pr_face', -1, py + 34 + Math.sin(t * .7) * .6, {}); ctx.restore();
    }
    // Lady Lucas dealing
    img('lady_lucas', 12, py + 158 - 70, { s: .875, flip: !!S.lady });
    // Charlotte, or her chair
    if (S.charlotte) img('chair_empty', 150, py + 158 - 72, { s: .9 });
    else if (S.over) img('chair_over', 144, py + 158 - 46, { s: .8 });
    else img('charlotte_seated', 150, py + 158 - 72, { s: .9 });
    // the light the table candle throws, or does not
    { const f = .8 + .2 * Math.sin(t * 9), g = ctx.createRadialGradient(119, py + 76, 0, 119, py + 76, 44);
      const c = S.candle ? '4,4,8' : '255,190,110', a0 = S.candle ? .45 : .22 * f; g.addColorStop(0, `rgba(${c},${a0})`); g.addColorStop(1, `rgba(${c},0)`);
      ctx.save(); if (!S.candle) ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(70, py + 32, 98, 90); ctx.restore(); }
    if (dark) rect(0, py, W, PH, '#05070a', dark);
    // circles where things were found
    for (const d of diffs) if (found[d]) { const r = KINDS[d].r; ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, py + r.y + r.h / 2, r.w / 2 + 3, r.h / 2 + 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    // frame
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1; ctx.strokeRect(.5, py + .5, W - 1, PH - 1); ctx.restore();
  }
  // The doorway is the one in the painting of the rooms, and so is everything beyond it. The door hangs in it upon the left, and opens away from us.
  // D: the doorway. EYE: the point all the rooms run away to. DEEP: how far off a thing is when it looks half the size
  const D = { x: 59, y: 54, w: 98, h: 179 }, EYE = [108, 119], DEEP = 523, OPEN = 1.4;
  const swing = a => { const c = Math.cos(a) * D.w, z = Math.sin(a) * D.w; return EYE[0] + (D.x + c - EYE[0]) * DEEP / (DEEP + z); }; // where its free edge is seen
  const EDGE0 = swing(OPEN), SPAN = D.x + D.w - EDGE0, edgeAt = d => EDGE0 + SPAN * d; // `door` goes with the finger: a point of one for a point of the other
  const angle = d => { let lo = 0, hi = OPEN; const e = edgeAt(d); for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (swing(m) > e) lo = m; else hi = m; } return (lo + hi) / 2; };
  const knob = d => { const a = angle(d), u = .93 * D.w, k = DEEP / (DEEP + u * Math.sin(a)); return [EYE[0] + (D.x + u * Math.cos(a) - EYE[0]) * k, EYE[1] + (D.y + D.h * .585 - EYE[1]) * k]; };
  function leaf(d) {
    const im = IMG.pr_door; if (!im) return; const a = angle(d), c = Math.cos(a), sn = Math.sin(a) / DEEP, e = edgeAt(d);
    for (let X = D.x; X < e - .3; X++) {
      const q = X + .5 - D.x, u = q / (c - (X + .5 - EYE[0]) * sn); if (u < 0 || u > D.w) continue; const k = 1 / (1 + u * sn);
      const y0 = Math.round(EYE[1] + (D.y - EYE[1]) * k), y1 = Math.round(EYE[1] + (D.y + D.h - EYE[1]) * k); ctx.drawImage(im, clamp(Math.floor(u / D.w * im.width), 0, im.width - 1), 0, 1, im.height, X, y0, 1, y1 - y0);
      rect(X, y0, 1, y1 - y0, '#05060a', .62 * Math.sin(a) * (.55 + .45 * u / D.w)); // it is darker the more it is turned from our candle
    }
    if (d < .985) { const k = DEEP / (DEEP + D.w * Math.sin(a)), y0 = Math.round(EYE[1] + (D.y - EYE[1]) * k), y1 = Math.round(EYE[1] + (D.y + D.h - EYE[1]) * k); rect(Math.round(e) - 1, y0, 1, y1 - y0, '#07070a'); rect(Math.round(e), y0, 2, y1 - y0, '#05060a', .35); }
  }
  // him, by rows, so that he sways from the feet up. s: the size of things as far off as he is, in this painting
  function him(name, s, x, h, foot, sway, stoop) {
    const im = IMG[name]; if (!im) return; const w = h * im.width / im.height, y0 = Math.round(foot - h), n = Math.round(h);
    for (let r = 0; r < n; r++) { const up = 1 - r / n; ctx.drawImage(im, 0, Math.floor(r / n * im.height), im.width, 1, Math.round(x + sway * up * up + stoop * Math.max(0, up - .5) * 2), y0 + r, w, 1); }
  }
  function drawDoor(t) {
    const room = Live.get('g_rooms', t); rect(0, 0, W, H, '#0b0907'); if (room) ctx.drawImage(room, 0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h); ctx.clip();
    img('pr_far', 99, 108); // nobody has come that far yet
    const k = clamp(shape, 0, 1), far = clamp(k / .56, 0, 1), ground = s => EYE[1] + 114 * s, step = t * 3.4;
    if (k < .56 || gutter > .62) { const s = lerp(.2, .54, far), h = 125 * s * lerp(1, 1.24, far), door3 = clamp(1 - Math.abs(s - .33) / .05, 0, 1); him('pr_mid', s, lerp(107, 95, ease(far)) - h * .22, h * (1 - .07 * door3), ground(s) - Math.abs(Math.sin(step)) * s * 1.6, Math.sin(step) * s * 3, 0); }
    else { const u = (k - .56) / .44, s = lerp(.83, .93, u), h = 195 * s; him('pr_near', s, lerp(153, 156, u) - h * .6, h, ground(s), Math.sin(t * .9) * 2.2, Math.sin(t * 1.7) * .8); }
    if (gutter > 0) rect(D.x, D.y, D.w, D.h, '#030305', .97 * clamp(Math.min(gutter * 5, (.75 - gutter) * 9), 0, 1)); // the candles beyond go down, and come up again
    leaf(hung);
    { const g = ctx.createRadialGradient(126, 222, 2, 126, 222, 62), f = .16 + .03 * Math.sin(t * 9) + .02 * Math.sin(t * 23); g.addColorStop(0, `rgba(255,190,110,${f * 1.5})`); g.addColorStop(1, 'rgba(255,190,110,0)'); const e = edgeAt(hung), q = DEEP / (DEEP + D.w * Math.sin(angle(hung))); ctx.save(); ctx.beginPath(); ctx.moveTo(D.x, D.y); ctx.lineTo(e, EYE[1] + (D.y - EYE[1]) * q); ctx.lineTo(e, EYE[1] + (D.y + D.h - EYE[1]) * q); ctx.lineTo(D.x, D.y + D.h); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(D.x, D.y, D.w, D.h); ctx.restore(); }
    ctx.restore();
    // what stands on this side of it: the table's edge, and the candle
    if (room) { ctx.save(); ctx.beginPath(); [[122, 220], [129, 220], [129, 234], [133, 233], [139, 232], [145, 231], [147, 229.5], [153, 229.5], [158, 233], [160, 236], [118, 236], [122, 234]].forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.closePath(); ctx.clip(); ctx.beginPath(); ctx.rect(123.5, 220, 4, 16); ctx.rect(128, 228, 32, 8); ctx.clip(); ctx.drawImage(room, 0, 0, W, H); ctx.restore(); }
    for (const [y0, y1, a] of [[0, 52, .8], [286, H, .86]]) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(y0 ? 0 : 1, 'rgba(8,6,5,0)'); g.addColorStop(y0 ? .4 : .55, `rgba(8,6,5,${a})`); g.addColorStop(y0 ? 1 : 0, `rgba(8,6,5,${a})`); ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0); } // so that the words may be read
  }

  const cfg = {
    id: 'parlour', title: 'The Repeating Rooms', music: 'dread', amb: 'clock',
    how: { goal: 'Under the card-room Elizabeth has found the card-room again, with the same people in it. Sir William wishes to be sure which is which. See what is different, before anybody comes up.', rows: [
      [(x, y, t) => { const im = IMG.cardroom, a = .5 + .5 * Math.sin(t * 4); if (im) { ctx.drawImage(im, 84, 12, 50, 32, x - 25, y - 22, 50, 21); ctx.drawImage(im, 84, 12, 50, 32, x - 25, y + 1, 50, 21); } rect(x - 14, y + 4, 12, 11, '#5c6650'); rect(x - 25, y - 1, 50, 2, GOLD); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffd070'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x - 8, y + 10, 10, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }, 'THREE things in the lower room are different.'],
      [(x, y, t) => { const im = IMG.cardroom; if (im) ctx.drawImage(im, 95, 60, 50, 44, x - 25, y - 22, 50, 44); tapping(x + 1, y + 4, t); }, 'TAP each one. Then on to the next room. There are three.'],
      [(x, y, t) => { rect(x - 25, y - 22, 50, 44, '#0c0a0a'); const im = IMG.pr_stoop, h = 26 + 14 * ((t * .3) % 1); if (im) { ctx.save(); ctx.filter = 'brightness(.9)'; ctx.drawImage(im, x - h * im.width / im.height / 2, y + 20 - h, h * im.width / im.height, h); ctx.restore(); } }, 'Be QUICK. Something in the doorway is coming nearer.'],
    ] },
    get hint() { return phase === 'door' ? 'DRAG the door to the right. Go SLOWLY, but do not stop, and do not let go.' : 'Look at one corner at a time, first ABOVE and then BELOW. Do not guess.'; },
    winText: 'Sir William, with many apologies to the company on the other side, shut it.',
    composureBar: false, pauseAt: [W - 16, 6],
    score: { hi: false, marks: [80, 48], how: 'be quicker, and do not guess.',
      get: G => { const v = Math.round(G.t + before + misses * 4); return { v, text: `${Math.round(G.t + before)} seconds${misses ? `, ${misses} wrong` : ', and never once mistaken'}` }; } },
    near: () => phase === 'door' ? door > .7 ? 'The door was very nearly shut.' : door > .3 ? 'The door was about half shut.' : 'The door was still open.' : `She was in room ${round + 1} of 3.`,
    init(G) { startRound(); if (parlourDoor && TIME - parlourDoor.at < 60) { phase = 'door'; round = 3; door = hung = 0; still = -2; before = parlourDoor.t; misses = parlourDoor.misses; G.state = 'play'; } parlourDoor = null;
      G.dbg = () => ({ round, diffs, found, phase, KINDS, near, turning, door, speed, bangT, shape, knob: knob(door), at: (d, s) => { phase = 'door'; round = 3; turning = 0; door = hung = d; shape = s; still = 0; } }); },
    update(G, dt) {
      flashT = Math.max(0, flashT - dt);
      if (phase === 'spot') {
        if (turning > 0) { turning -= dt; if (turning <= 0) { if (round >= ROUNDS.length) { phase = 'door'; door = hung = 0; still = -1.6; AU.sfx('page', .5); } else startRound(); } return; }
        nearT += dt; quiet += dt;
        if (nearT > 9 * G.kind) {
          nearT = 0; near++; AU.sfx('creakstep', .5 + near * .1, .9);
          if (near === 3) pop('Sir William: \u201cA very fine house. Very... deep.\u201d', W / 2, PANE[1].y - 18, INK);
          if (near >= 5) { G.fail('Something stooped through the nearest door. Sir William, after a moment, asked whether it played.'); return; }
        }
        if (!tapped()) return;
        const pi = PANE.findIndex(p => inp.y >= p.y && inp.y <= p.y + PH); if (pi < 0) return;
        const lx = inp.x, ly = inp.y - PANE[pi].y, on = d => inRect(lx, ly, { x: KINDS[d].r.x - 4, y: KINDS[d].r.y - 4, w: KINDS[d].r.w + 8, h: KINDS[d].r.h + 8 });
        const hit = diffs.find(d => !found[d] && on(d));
        if (hit) {
          found[hit] = true; quiet = 0; const n = diffs.filter(d => found[d]).length, r = KINDS[hit].r;
          cheer('', r.x + r.w / 2, PANE[1].y + r.y + r.h / 2, n - 1 + round); if (hit === 'figure' || hit === 'window') { AU.sfx('whisper', .8); shake(1, .3); }
          pop(KINDS[hit].say, W / 2, PANE[1].y - 6, GOLD);
          if (n === diffs.length) { round++; turning = 1.9; AU.sfx('creakstep', .4, 1.2); grand(round < 3 ? 'All three.' : 'That is all of them.', round < 3 ? 'And through to the next room.' : 'Now shut the door.'); }
        } else if (diffs.some(d => found[d] && on(d))) { /* already found: nothing to add */ }
        else if (pi === 1 && near > 0 && on('figure')) pop('Better not to encourage it.', W / 2, PANE[1].y - 6, INK);
        else { misses++; AU.sfx('wrong', .4); nearT += 2.5 / G.kind; flashT = .5; flashR = { x: lx - 8, y: PANE[pi].y + ly - 8 }; pop('That is just as it was.', W / 2, PANE[1].y - 6, '#d8a080'); }
      } else {
        // the door: drag it shut, gently, and do not stop
        const was = shape; hung += (door - hung) * Math.min(1, dt * (bangT > 0 ? 9 : 26)); gutter = Math.max(0, gutter - dt);
        if (inp.tap || !holding || bangT > 0) lastX = inp.x; // a finger already down when the door appears, or still moving after a bang, starts from where it is
        holding = inp.down;
        bangT = Math.max(0, bangT - dt);
        if (inp.down && bangT <= 0) {
          const d = (inp.x - lastX) / SPAN; lastX = inp.x;
          speed = lerp(speed, Math.max(0, d) / Math.max(dt, .001), 1 - Math.pow(.0005, dt)); // smoothed, so one jerky frame is not a slam
          door = clamp(door + d, 0, 1); if (Math.abs(d) > .002 && (creak -= dt) < 0) { creak = rnd(.5, .9); AU.sfx('creakstep', .22, rnd(.55, .75)); }
          if (d > .002) G.learned();
          if (speed > SLAM) { speed = 0; bangT = .8; door = Math.max(0, door - .35); shape += .08; AU.sfx('doorshut', 1, 1.1); shake(2.5, .4); pop('Gently! There are ladies present. On both sides.', W / 2, 70, '#ffb09a'); }
          if (Math.abs(d) > .0005) still = 0; else still += dt;
        } else { still += dt; speed = 0; }
        if (door < .99) { shape += dt * (still > 1.4 ? .16 / G.kind : .022); if (shape < door * .5) shape += dt * .3; } // he comes on in any case; a good deal faster if you stop
        if (was < .56 && shape >= .56) { gutter = .75; AU.sfx('whisper', .7); AU.sfx('creakstep', .6, .5); } else if (was < .2 && shape >= .2) AU.sfx('creakstep', .3, .7);
        if (shape >= 1) { G.fail('It came to the door before it was shut. Sir William, never at a loss, introduced it to Charlotte.'); parlourDoor = { at: TIME, t: before + G.t, misses }; return; }
        if (door >= .985) { door = hung = 1; AU.sfx('doorshut', .45, .8); AU.sfx('candle', .5); G.win(); }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      if (phase === 'spot') {
        rect(0, 0, W, H, '#0b0907');
        drawRoom(PANE[0].y, false, t); drawRoom(PANE[1].y, true, t);
        txt(PANE[0].label, 6, PANE[0].y - 4, { size: 10.5, sc: true, color: '#c8b896' });
        txt(DEPTH[Math.min(turning > 0 ? round - 1 : round, 2)], 6, PANE[1].y + PH + 15, { size: 10.5, sc: true, color: '#c8b896' });
        if (flashT > 0 && flashR) { ctx.save(); ctx.strokeStyle = '#c0503c'; ctx.globalAlpha = flashT * 2; ctx.strokeRect(flashR.x, flashR.y, 16, 16); ctx.restore(); }
        if (G.state === 'play') {
          const n = diffs.filter(d => found[d]).length;
          txt(`${n} of 3`, W - 6, PANE[1].y + PH + 15, { align: 'right', size: 12, sc: true, color: GOLD });
          rich('What is different in the LOWER room?', 6, 15, { size: 10.6 });
          if (near) { for (let i = 0; i < 5; i++) rect(W - 50 + i * 9, PANE[0].y - 10, 7, 5, i < near ? '#e05a40' : 'rgba(239,228,204,.25)'); txt('It is nearer', W - 55, PANE[0].y - 4, { align: 'right', size: 10.5, sc: true, color: '#ffa088' }); }
          // for anybody who has looked a long while: a glow about the thing
          const q = quiet > 13 / G.kind && diffs.find(d => !found[d]); if (q) { const r = KINDS[q].r, a = clamp((quiet - 13 / G.kind) / 3, 0, 1) * (.4 + .4 * Math.sin(t * 4)); ctx.save(); ctx.strokeStyle = '#ffe6a8'; ctx.globalAlpha = a; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, PANE[1].y + r.y + r.h / 2, r.w / 2 + 6, r.h / 2 + 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
          if (turning > 0) rect(0, PANE[1].y, W, PH, '#05070a', clamp(1.2 - turning, 0, 1) * .9);
        }
      } else {
        drawDoor(t);
        if (G.state === 'play') {
          rich('DRAG the door shut, SLOWLY.', W / 2 - 9, 20, { align: 'center', size: 13 }); txt('Too fast, and it will bang.', W / 2 - 9, 36, { align: 'center', size: 11.5, italic: true, color: '#ffe8c0', halo: true });
          meter(W / 2 - 84, 346, 78, door, 'The door', { color: GOLD });
          meter(W / 2 + 6, 346, 78, speed / SLAM, speed > SLAM * .7 ? 'Too fast!' : 'How fast', { color: speed > SLAM * .7 ? '#c0503c' : '#8fa07a' });
          if (door < .2 && !inp.down) { const [kx, ky] = knob(door); coach('drag', kx, ky + 3, 150, ky + 6); }
          if (still > 1.4 && door < .99) alarm('It is coming. Do not stop.', 292);
        }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

// Chapter 3: The Repeating Rooms. Spot the difference between this room and the room beyond,
// three rooms deep. Then help Sir William shut the door: gently.
'use strict';
GAMES.parlour = onWin => {
  const PANE = [{ y: 34, label: 'This room' }, { y: 198, label: 'The room beyond' }];
  const PH = 158, SY = 9; // pane height, source crop offset in the cardroom image
  const SLAM = 1.15; // door-widths a second: faster than this and it bangs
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
    figure: { r: { x: 134, y: 10, w: 38, h: 72 }, say: 'It was not there before. Nor had it been asked.' },
  };
  // a different set of rooms every time: something large, something small, and the last room is never quite empty
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const ROUNDS = (() => {
    const big = shuffle([pick(['charlotte', 'over']), 'lady']), small = shuffle(Object.keys(PATCH));
    return [[big[0], small[0], small[1]], [big[1], small[2], small[3]], [pick(['figure', 'figure', 'window']), small[4], pick(big)]];
  })();
  let round = 0, diffs = [], found = {}, near = 0, nearT = 0, flashT = 0, flashR = null, phase = 'spot', misses = 0, turning = 0;
  // door phase
  let door = 0, lastX = 0, still = 0, bangT = 0, shape = 0, holding = false, speed = 0;

  function startRound() { diffs = ROUNDS[round]; found = {}; near = 0; nearT = 0; }
  function drawRoom(py, beyond, t) {
    const S = beyond ? Object.fromEntries(diffs.map(d => [d, true])) : {};
    const dark = beyond ? .12 + round * .14 : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(0, py, W, PH); ctx.clip();
    if (IMG.cardroom) ctx.drawImage(Live.get('cardroom', t), 0, SY, W, PH, 0, py, W, PH); else rect(0, py, W, PH, '#2a2218');
    // the stooping thing, deep in the doorway of the room beyond (it comes nearer while you look)
    if (beyond) {
      const k = S.figure ? 1 : clamp(near / 4, 0, 1) * .8;
      if (k > .05) {
        const fx = 152, fy = py + 80, h = 20 + k * 44;
        ctx.save(); ctx.globalAlpha = .55 + k * .4; ctx.fillStyle = '#050403';
        ctx.beginPath(); ctx.moveTo(fx - h * .16, fy); ctx.quadraticCurveTo(fx - h * .2, fy - h * .6, fx - h * .05, fy - h * .9);
        ctx.quadraticCurveTo(fx + h * .18, fy - h * 1.02, fx + h * .2, fy - h * .78); ctx.quadraticCurveTo(fx + h * .2, fy - h * .4, fx + h * .15, fy); ctx.fill();
        ctx.beginPath(); ctx.ellipse(fx + h * .12, fy - h * .86, h * .08, h * .1, .5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    for (const k in PATCH) if (S[k]) img('cr_' + k, PATCH[k][0], py + PATCH[k][1] - SY);
    if (S.window) { // somebody at the glass
      ctx.save(); ctx.globalAlpha = .75; ctx.fillStyle = '#a8b0a4'; ctx.beginPath(); ctx.ellipse(14, py + 45, 4.5, 6.5, .1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0c0c10'; ctx.fillRect(11, py + 43, 2, 2); ctx.fillRect(15, py + 43, 2, 2); ctx.fillRect(12, py + 48, 4, 1); ctx.restore();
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
  function drawDoor(t) {
    const F = { x: 34, y: 54, w: 148, h: 268 };
    const wall = ctx.createRadialGradient(20, 60, 10, 60, 160, 300); wall.addColorStop(0, '#4a4a38'); wall.addColorStop(.5, '#2c2f26'); wall.addColorStop(1, '#121410');
    ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
    for (let x = 4; x < W; x += 14) rect(x, 0, 1, 330, '#0a0c08', .22); // the paper's stripe
    rect(0, 322, W, 62, '#1c120b'); rect(0, 322, W, 1.5, '#4a3222');
    // the rooms through the door
    ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip();
    if (IMG.cardroom) ctx.drawImage(Live.get('cardroom', t), 40, 0, 140, 176, F.x - 40, F.y, F.w + 80, F.h);
    rect(F.x, F.y, F.w, F.h, '#05070a', .55);
    // it comes on while the door stands still
    const k = clamp(shape, 0, 1), fx = F.x + F.w * .55, fy = F.y + F.h - 20, h = 60 + k * 170;
    ctx.globalAlpha = .5 + k * .45; ctx.fillStyle = '#030202';
    ctx.beginPath(); ctx.moveTo(fx - h * .16, fy); ctx.quadraticCurveTo(fx - h * .2, fy - h * .6, fx - h * .05, fy - h * .9);
    ctx.quadraticCurveTo(fx + h * .18, fy - h * 1.02, fx + h * .2, fy - h * .78); ctx.quadraticCurveTo(fx + h * .2, fy - h * .4, fx + h * .15, fy); ctx.fill();
    ctx.restore();
    // door frame
    rect(F.x - 10, F.y - 10, F.w + 20, 10, '#5a4028'); rect(F.x - 10, F.y, 10, F.h, '#5a4028'); rect(F.x + F.w, F.y, 10, F.h, '#4a3420');
    // the door leaf, hinged on the left
    const lw = Math.max(4, F.w * door);
    const g = ctx.createLinearGradient(F.x, 0, F.x + lw, 0); g.addColorStop(0, '#5e4026'); g.addColorStop(1, '#7a5634');
    ctx.fillStyle = g; ctx.fillRect(F.x, F.y, lw, F.h);
    for (const [px, py, pw, ph] of [[.12, .06, .76, .38], [.12, .52, .76, .42]]) {
      ctx.save(); ctx.strokeStyle = 'rgba(30,18,8,.7)'; ctx.lineWidth = 1.2; ctx.strokeRect(F.x + lw * px, F.y + F.h * py, lw * pw, F.h * ph); ctx.restore();
    }
    // brass knob near the free edge
    ctx.fillStyle = '#d4ad6c'; ctx.beginPath(); ctx.arc(F.x + lw - 10 * door, F.y + F.h * .5, 3.5, 0, Math.PI * 2); ctx.fill();
    // Sir William's hand on it
    if (holding && door < .99) { rect(F.x + lw - 16 * door, F.y + F.h * .5 - 5, 12, 9, '#e6cdb2'); rect(F.x + lw - 16 * door, F.y + F.h * .5 - 5, 12, 2, '#f3e0c8'); }
    rect(0, 0, W, H, '#ffb060', .04 + .015 * Math.sin(t * 7)); // the candle behind them
  }

  const cfg = {
    id: 'parlour', title: 'The Repeating Rooms', music: 'dread', amb: 'clock',
    tips: ['Each room beyond the door is the same as this one. Very nearly.',
      'Tap the THREE things that are different in the room beyond. Then the next room, and the next.',
      'Do not take too long about it.'],
    winText: 'Sir William, with many apologies to the company on the other side, shut it.',
    composureBar: false, pauseAt: [W - 16, 6],
    score: { hi: false, marks: [80, 48], how: 'be quicker, and do not guess.',
      get: G => { const v = Math.round(G.t + misses * 4); return { v, text: `${Math.round(G.t)} seconds${misses ? `, ${misses} wrong` : ', and never once mistaken'}` }; } },
    near: () => phase === 'door' ? 'The door was very nearly shut.' : `She was in room ${round + 1} of 3.`,
    init(G) { startRound(); G.dbg = () => ({ round, diffs, found, phase, KINDS, near, turning, door, speed, bangT }); },
    update(G, dt) {
      flashT = Math.max(0, flashT - dt);
      if (phase === 'spot') {
        if (turning > 0) { turning -= dt; if (turning <= 0) { if (round >= ROUNDS.length) { phase = 'door'; door = .08; AU.sfx('page', .5); } else startRound(); } return; }
        nearT += dt;
        if (nearT > 9) {
          nearT = 0; near++; AU.sfx('creakstep', .5 + near * .1, .9);
          if (near === 3) pop('Sir William: \u201cA very fine house. Very... deep.\u201d', W / 2, PANE[1].y - 18, INK);
          if (near >= 5) { G.fail('Something stooped through the nearest door. Sir William, after a moment, asked whether it played.'); return; }
        }
        if (!tapped()) return;
        const pi = PANE.findIndex(p => inp.y >= p.y && inp.y <= p.y + PH); if (pi < 0) return;
        const lx = inp.x, ly = inp.y - PANE[pi].y, on = d => inRect(lx, ly, { x: KINDS[d].r.x - 4, y: KINDS[d].r.y - 4, w: KINDS[d].r.w + 8, h: KINDS[d].r.h + 8 });
        const hit = diffs.find(d => !found[d] && on(d));
        if (hit) {
          found[hit] = true; const n = diffs.filter(d => found[d]).length, r = KINDS[hit].r;
          AU.sfx('ui_good', .5, .9 + n * .1); if (hit === 'figure' || hit === 'window') { AU.sfx('whisper', .8); shake(1, .3); }
          burst(r.x + r.w / 2, PANE[1].y + r.y + r.h / 2, 10); pop(KINDS[hit].say, W / 2, PANE[1].y - 6, GOLD);
          if (n === diffs.length) { round++; turning = 1.3; AU.sfx('creakstep', .4, 1.2); }
        } else if (diffs.some(d => found[d] && on(d))) { /* already found: nothing to add */ }
        else if (pi === 1 && near > 0 && on('figure')) pop('Better not to encourage it.', W / 2, PANE[1].y - 6, INK);
        else { misses++; AU.sfx('ui_bad', .4); nearT += 2.5; flashT = .5; flashR = { x: lx - 8, y: PANE[pi].y + ly - 8 }; pop('That is just as it was.', W / 2, PANE[1].y - 6, '#d8a080'); }
      } else {
        // the door: drag it shut, gently, and do not stop
        if (inp.tap || !holding || bangT > 0) lastX = inp.x; // a finger already down when the door appears, or still moving after a bang, starts from where it is
        holding = inp.down;
        bangT = Math.max(0, bangT - dt);
        if (inp.down && bangT <= 0) {
          const d = (inp.x - lastX) / 148; lastX = inp.x;
          speed = lerp(speed, Math.max(0, d) / Math.max(dt, .001), 1 - Math.pow(.0005, dt)); // smoothed, so one jerky frame is not a slam
          door = clamp(door + d, .05, 1);
          if (d > .002) G.learned();
          if (speed > SLAM) { speed = 0; bangT = .8; door = Math.max(.1, door - .3); AU.sfx('doorshut', 1, 1.1); shake(2.5, .4); pop('Gently! There are ladies present. On both sides.', W / 2, 40, '#d8a080'); }
          if (Math.abs(d) > .0005) still = 0; else still += dt;
        } else { still += dt; speed = 0; }
        if (still > 1.4 && door < 1) shape += dt * .16; else shape = Math.max(0, shape - dt * .05);
        if (shape >= 1) { G.fail('It came to the door before it was shut. Sir William, never at a loss, introduced it to Charlotte.'); return; }
        if (door >= .99) { AU.sfx('doorshut', .45, .8); AU.sfx('candle', .5); G.win(); }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      if (phase === 'spot') {
        rect(0, 0, W, H, '#0b0907');
        drawRoom(PANE[0].y, false, t); drawRoom(PANE[1].y, true, t);
        txt(PANE[0].label, 6, PANE[0].y - 4, { size: 7.5, sc: true, color: DIM });
        txt(DEPTH[Math.min(turning > 0 ? round - 1 : round, 2)], 6, PANE[1].y + PH + 10, { size: 7.5, sc: true, color: DIM });
        if (flashT > 0 && flashR) { ctx.save(); ctx.strokeStyle = '#c0503c'; ctx.globalAlpha = flashT * 2; ctx.strokeRect(flashR.x, flashR.y, 16, 16); ctx.restore(); }
        if (G.state === 'play') {
          const n = diffs.filter(d => found[d]).length;
          txt(`${n} of 3 differences`, W - 6, PANE[1].y + PH + 10, { align: 'right', size: 7.5, sc: true, color: GOLD });
          txt('Tap what is different in the room beyond', W / 2 - 6, 16, { align: 'center', size: 8.5, italic: true, color: INK });
          for (let i = 0; i < 5; i++) rect(W - 52 + i * 9, PANE[0].y - 7, 6, 2.5, i < near ? '#c0503c' : 'rgba(239,228,204,.25)');
          if (near) txt('It is coming nearer', W - 57, PANE[0].y - 4, { align: 'right', size: 7, sc: true, color: '#d08a70' });
          if (turning > 0) rect(0, PANE[1].y, W, PH, '#05070a', clamp(1.3 - turning, 0, 1) * .9);
        }
      } else {
        drawDoor(t);
        if (G.state === 'play') {
          txt('Drag the door shut. Slowly. Do not stop.', W / 2, 30, { align: 'center', size: 9, italic: true, color: INK });
          meter(W / 2 - 84, 346, 78, door, 'The door', { color: GOLD });
          meter(W / 2 + 6, 346, 78, speed / SLAM, 'How fast', { color: speed > SLAM * .7 ? '#c0503c' : '#8fa07a' });
          if (door < .15 && !inp.down) coach('drag', 60, 200, 150, 200);
          if (still > 1.4 && door < .99) txt('It is coming.', W / 2, 368, { align: 'center', size: 9, sc: true, color: '#e0a080', a: .6 + .4 * Math.sin(t * 6) });
        }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

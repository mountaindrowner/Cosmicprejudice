// Chapter 3: The Repeating Rooms. Spot the difference between this room and the room beyond,
// three rooms deep. Then help Sir William shut the door: gently.
'use strict';
GAMES.parlour = onWin => {
  const PANE = [{ y: 34, label: 'This room' }, { y: 198, label: 'The room beyond' }];
  const PH = 158, SY = 9; // pane height, source crop offset in the cardroom image
  const DEPTH = ['The room beyond', 'The room beyond that', 'And the room beyond that'];
  // differences, in pane-local coordinates; each knows how to draw itself both ways
  const KINDS = {
    candle: { r: { x: 98, y: 88, w: 22, h: 28 } },
    charlotte: { r: { x: 146, y: 92, w: 42, h: 66 } },
    over: { r: { x: 146, y: 92, w: 42, h: 66 } },
    lady: { r: { x: 14, y: 92, w: 52, h: 66 } },
    frame: { r: { x: 76, y: 22, w: 24, h: 28 } },
    cards: { r: { x: 70, y: 118, w: 36, h: 16 } },
    figure: { r: { x: 134, y: 10, w: 38, h: 72 } },
  };
  const ROUNDS = [['charlotte', 'candle', 'frame'], ['over', 'lady', 'cards'], ['figure', 'candle', 'lady']];
  let round = 0, diffs = [], found = {}, near = 0, nearT = 0, flashT = 0, flashR = null, flashOk = false, phase = 'spot', roundT = 0;
  // door phase
  let door = 0, lastX = 0, still = 0, bangT = 0, shape = 0, holding = false;

  function startRound() { diffs = ROUNDS[round]; found = {}; near = 0; nearT = 0; roundT = 0; }
  function drawRoom(py, beyond, t) {
    const S = beyond ? Object.fromEntries(diffs.map(d => [d, true])) : {};
    const dark = beyond ? .12 + round * .14 : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(0, py, W, PH); ctx.clip();
    if (IMG.cardroom) ctx.drawImage(IMG.cardroom, 0, SY, W, PH, 0, py, W, PH); else rect(0, py, W, PH, '#2a2218');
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
    // a little portrait on the wall
    ctx.save(); ctx.translate(88, py + 36); if (S.frame) ctx.rotate(.2);
    rect(-9, -11, 18, 22, '#6a4a22'); rect(-7, -9, 14, 18, '#3a4a3a'); rect(-3, -6, 6, 7, '#c8b89a'); ctx.restore();
    // cards on the table
    if (!S.cards) for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(80 + i * 5, py + 126); ctx.rotate(-.3 + i * .2); rect(-2.5, -4, 5, 7, '#efe8d8'); rect(-2, -3, 4, 1, '#a03030'); ctx.restore(); }
    // Lady Lucas dealing
    img('lady_lucas', 12, py + 158 - 70, { s: .875, flip: !!S.lady });
    // Charlotte, or her chair
    if (S.charlotte) img('chair_empty', 150, py + 158 - 72, { s: .9 });
    else if (S.over) img('chair_over', 144, py + 158 - 46, { s: .8 });
    else img('charlotte_seated', 150, py + 158 - 72, { s: .9 });
    // the candle on the table
    ctx.save(); if (S.candle) ctx.filter = 'brightness(.45)';
    img('candle', 100, py + 86, { s: .6 }); ctx.restore();
    if (!S.candle) { const f = .8 + .2 * Math.sin(t * 9); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(109, py + 92, 0, 109, py + 92, 40); g.addColorStop(0, `rgba(255,190,110,${.25 * f})`); g.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = g; ctx.fillRect(60, py + 50, 100, 90); ctx.restore(); }
    if (dark) rect(0, py, W, PH, '#05070a', dark);
    // circles where things were found
    for (const d of diffs) if (found[d]) { const r = KINDS[d].r; ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, py + r.y + r.h / 2, r.w / 2 + 3, r.h / 2 + 3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    // frame
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 1; ctx.strokeRect(.5, py + .5, W - 1, PH - 1); ctx.restore();
  }
  function drawDoor(t) {
    const F = { x: 34, y: 54, w: 148, h: 268 };
    rect(0, 0, W, H, '#2a2016');
    // the rooms through the door
    ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip();
    if (IMG.cardroom) ctx.drawImage(IMG.cardroom, 40, 0, 140, 176, F.x - 40, F.y, F.w + 80, F.h);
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
    if (holding) { rect(F.x + lw - 16 * door, F.y + F.h * .5 - 5, 12, 9, '#e6cdb2'); rect(F.x + lw - 16 * door, F.y + F.h * .5 - 5, 12, 2, '#f3e0c8'); }
    candleLight(t);
  }

  const cfg = {
    id: 'parlour', title: 'The Repeating Rooms', music: 'dread', amb: 'clock',
    tips: ['Each room beyond the door is the same as this one. Very nearly.',
      'Tap the THREE things that are different in the room beyond. Then the next room, and the next.',
      'Do not take too long about it.'],
    winText: 'Sir William, with many apologies to the company on the other side, shut it.',
    composureBar: false, winHold: 3.6,
    init(G) { startRound(); G.dbg = () => ({ round, diffs, found, phase, KINDS, near }); },
    update(G, dt) {
      flashT = Math.max(0, flashT - dt);
      if (phase === 'spot') {
        roundT += dt;
        nearT += dt;
        if (nearT > 9) { nearT = 0; near++; AU.sfx('creakstep', .5 + near * .1, .9); if (near === 3) pop('Sir William: \u201cA very fine house. Very... deep.\u201d', W / 2, PANE[1].y - 18, INK); if (near >= 5) { G.fail('Something stooped through the nearest door. Sir William, after a moment, asked whether it played.'); return; } }
        if (tapped()) {
          // which pane, and where in it
          const pi = PANE.findIndex(p => inp.y >= p.y && inp.y <= p.y + PH);
          if (pi >= 0) {
            const lx = inp.x, ly = inp.y - PANE[pi].y;
            const hit = diffs.find(d => !found[d] && inRect(lx, ly, { x: KINDS[d].r.x - 4, y: KINDS[d].r.y - 4, w: KINDS[d].r.w + 8, h: KINDS[d].r.h + 8 }));
            if (hit) {
              found[hit] = true; AU.sfx('ui_good', .5); if (hit === 'figure') { AU.sfx('whisper', .8); shake(1, .3); }
              pop(hit === 'figure' ? 'It was not there before. Nor had it been asked.' : 'Different.', W / 2, PANE[1].y - 6, GOLD);
              if (diffs.every(d => found[d])) {
                round++; AU.sfx('creakstep', .4, 1.2);
                if (round >= ROUNDS.length) { phase = 'door'; door = .08; AU.sfx('page', .5); }
                else setTimeout(() => startRound(), 900);
              }
            } else { AU.sfx('ui_bad', .4); nearT += 2.5; flashT = .5; flashR = { x: lx - 8, y: PANE[pi].y + ly - 8 }; pop('That is just as it was.', W / 2, PANE[1].y - 6, '#d8a080'); }
          }
        }
      } else {
        // the door: drag it shut, gently, and do not stop
        holding = inp.down;
        if (inp.tap) lastX = inp.x;
        bangT = Math.max(0, bangT - dt);
        if (inp.down && bangT <= 0) {
          const d = (inp.x - lastX) / 148; lastX = inp.x;
          const v = d / Math.max(dt, .001);
          door = clamp(door + d, .05, 1);
          if (v > 1.1) { bangT = .8; door = Math.max(.1, door - .3); AU.sfx('doorshut', 1, 1.1); shake(2.5, .4); pop('Gently! There are ladies present. On both sides.', W / 2, 40, '#d8a080'); }
          if (Math.abs(d) > .0005) still = 0; else still += dt;
        } else still += dt;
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
        txt(DEPTH[Math.min(round, 2)], 6, PANE[1].y + PH + 10, { size: 7.5, sc: true, color: DIM });
        if (flashT > 0 && flashR) { ctx.save(); ctx.strokeStyle = '#c0503c'; ctx.globalAlpha = flashT * 2; ctx.strokeRect(flashR.x, flashR.y, 16, 16); ctx.restore(); }
        if (G.state === 'play') {
          const n = diffs.filter(d => found[d]).length;
          txt(`${n} of 3 differences`, W - 6, PANE[1].y + PH + 10, { align: 'right', size: 7.5, sc: true, color: GOLD });
          txt('Tap what is different in the room beyond', W / 2, 16, { align: 'center', size: 8.5, italic: true, color: INK });
          for (let i = 0; i < 5; i++) rect(W / 2 - 22 + i * 9, 22, 6, 2, i < near ? '#c0503c' : 'rgba(239,228,204,.25)');
        }
      } else {
        drawDoor(t);
        if (G.state === 'play') {
          txt('Drag the door shut. Slowly. Do not stop.', W / 2, 30, { align: 'center', size: 9, italic: true, color: INK });
          meter(W / 2 - 40, 344, 80, door, 'The door', { color: GOLD });
          if (still > 1.4 && door < .99) txt('It is coming.', W / 2, 368, { align: 'center', size: 9, sc: true, color: '#e0a080', a: .6 + .4 * Math.sin(t * 6) });
        }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

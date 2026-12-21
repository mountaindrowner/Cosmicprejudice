// Chapter 3: The Repeating Rooms. Every room beyond the door is the same. Find the one that is not,
// before what is coming up the rooms reaches the nearest door.
'use strict';
GAMES.parlour = onWin => {
  // camera: the scene image, pushed in 2x on the enfilade
  const Z = 2, FX0 = 108, FY0 = 135, SX0 = 108, SY0 = 170;
  // the three rooms we can see into, nearest first (screen coords of the floor anchor)
  const ROOMS = [
    { x: 64, floor: 262, s: .78 },
    { x: 128, floor: 192, s: .44 },
    { x: 97, floor: 176, s: .25 },
  ];
  // where the stooping thing stands: index 3 = the dark far door, 0 = the nearest room, -1 = our door
  const SPOTS = [
    { x: 112, floor: 268, s: 1.0 },
    { x: 110, floor: 194, s: .55 },
    { x: 110, floor: 177, s: .33 },
    { x: 109, floor: 179, s: .2 },
  ];
  const NEED = 5;
  const EASY = ['gone', 'empty', 'over'];
  const HARD = ['candle', 'flip', 'turned', 'empty', 'over'];
  let sets, odd, kind, at = 3, pos = 3, moveT = 0, timer = 0, found = 0, lockT = 0, flashRoom = -1, flashOk = false, stoop = 0, hint = 0;

  function newRound(G) {
    odd = rint(0, 2);
    kind = found < 2 ? pick(EASY) : pick(HARD);
    // a base arrangement that every room repeats
    const base = { flipC: Math.random() < .5, flipL: false, candle: true, c: 'sit', lady: true };
    sets = ROOMS.map((r, i) => {
      const s = Object.assign({}, base);
      if (i === odd) {
        if (kind === 'gone') s.lady = false;
        if (kind === 'empty') s.c = 'empty';
        if (kind === 'over') s.c = 'over';
        if (kind === 'candle') s.candle = false;
        if (kind === 'flip') s.flipC = !s.flipC;
        if (kind === 'turned') s.flipL = true;
      }
      s.a = 0; return s;
    });
    timer = Math.max(3.4, 7.2 - found * .75);
    hint = 0;
  }
  function advance(G) {
    at--; moveT = 0; stoop = 1;
    AU.sfx('creakstep', .9, rnd(.85, 1)); shake(.4, .15);
    if (at < 0) { G.fail('It reached the nearest door.'); return; }
    timer = Math.max(3.4, 7.2 - found * .75);
  }
  function retreat() {
    at = Math.min(3, at + 1); moveT = 0;
  }
  function roomRect(i) {
    const r = ROOMS[i], s = r.s;
    let x0 = r.x - 32 * s, x1 = r.x + 40 * s, y0 = r.floor - 92 * s, y1 = r.floor + 6 * s;
    const pw = Math.max(0, 28 - (x1 - x0)) / 2, ph = Math.max(0, 32 - (y1 - y0)) / 2;
    return { x: x0 - pw, y: y0 - ph, w: x1 - x0 + pw * 2, h: y1 - y0 + ph * 2 };
  }

  function drawSet(i, st, t) {
    const r = ROOMS[i], s = r.s, a = st.a;
    if (a <= 0) return;
    // what darkness the thing brings to the room it stands in
    const near = clamp(1 - Math.abs(pos - i), 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    if (near > .1) ctx.filter = `brightness(${1 - near * .55})`;
    // Lady Lucas at her table, dealing
    const lx = r.x - 30 * s, ly = r.floor - 80 * s;
    if (st.lady) {
      img('lady_lucas', lx, ly, { s, flip: st.flipL });
      // her candle on the table
      const cx = st.flipL ? lx + 40 * s : lx + 2 * s, cy = ly + 30 * s;
      if (st.candle) {
        const fl = .8 + .2 * Math.sin(t * 9 + i * 2) * Math.sin(t * 3.7 + i);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(cx + 8 * s, cy + 6 * s, 0, cx + 8 * s, cy + 6 * s, 26 * s);
        g.addColorStop(0, `rgba(255,190,110,${.32 * fl})`); g.addColorStop(1, 'rgba(255,190,110,0)');
        ctx.fillStyle = g; ctx.fillRect(cx - 20 * s, cy - 20 * s, 56 * s, 56 * s); ctx.restore();
        img('candle', cx, cy - 6 * s, { s: s * .5 });
      } else {
        ctx.save(); ctx.filter = 'brightness(.45)'; img('candle', cx, cy - 6 * s, { s: s * .5 }); ctx.restore();
        ctx.save(); ctx.strokeStyle = 'rgba(200,200,200,.35)'; ctx.lineWidth = .6; ctx.beginPath();
        const sx = cx + 8 * s, sy = cy - 2 * s;
        for (let k = 0; k < 8; k++) ctx.lineTo(sx + Math.sin(t * 2 + k * .9) * 2 * s, sy - k * 3 * s);
        ctx.stroke(); ctx.restore();
      }
    }
    // Charlotte, or her chair
    const chx = r.x + 2 * s;
    if (st.c === 'sit') img('charlotte_seated', chx, r.floor - 80 * s, { s, flip: st.flipC });
    else if (st.c === 'empty') img('chair_empty', chx, r.floor - 80 * s, { s, flip: st.flipC });
    else img('chair_over', chx - 6 * s, r.floor - 50 * s, { s, flip: st.flipC });
    ctx.restore();
  }
  // the thing: a tall, stooping shape, drawn in shadow
  function drawThing(t) {
    const p = clamp(pos, 0, 3);
    const i0 = Math.floor(p), i1 = Math.min(3, i0 + 1), f = p - i0;
    const A = SPOTS[i0], B = SPOTS[i1];
    const x = lerp(A.x, B.x, f), fl = lerp(A.floor, B.floor, f), s = lerp(A.s, B.s, f);
    const h = 120 * s, sw = Math.sin(t * 1.3) * 1.5 * s;
    const bend = .25 + stoop * .35 + .05 * Math.sin(t * .9);
    ctx.save();
    ctx.globalAlpha = .92;
    ctx.fillStyle = '#050403';
    ctx.beginPath();
    ctx.moveTo(x - 12 * s, fl);
    ctx.quadraticCurveTo(x - 16 * s, fl - h * .5, x - 7 * s + sw, fl - h * .82);
    ctx.quadraticCurveTo(x + bend * 20 * s, fl - h * 1.02, x + 9 * s + bend * 16 * s, fl - h * .8);
    ctx.quadraticCurveTo(x + 14 * s, fl - h * .45, x + 12 * s, fl);
    ctx.closePath(); ctx.fill();
    // head, bowed under the lintel
    ctx.beginPath(); ctx.ellipse(x + 6 * s + bend * 22 * s + sw, fl - h * .86 + bend * 10 * s, 6 * s, 7.5 * s, .5, 0, Math.PI * 2); ctx.fill();
    // long arms
    ctx.lineWidth = 3 * s; ctx.strokeStyle = '#050403'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 8 * s, fl - h * .72); ctx.quadraticCurveTo(x - 18 * s, fl - h * .4, x - 13 * s + sw, fl - h * .12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 10 * s, fl - h * .72); ctx.quadraticCurveTo(x + 22 * s, fl - h * .4, x + 16 * s - sw, fl - h * .1); ctx.stroke();
    ctx.restore();
    // a soft dark halo
    const g = ctx.createRadialGradient(x, fl - h * .5, 0, x, fl - h * .5, h * .9);
    g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - h, fl - h * 1.4, h * 2, h * 1.8);
  }

  const cfg = {
    id: 'parlour', title: 'The Repeating Rooms', music: 'dread', amb: 'clock',
    tips: ['Every room beyond the door repeats the one before it: Lady Lucas dealing, Charlotte in her chair.',
      'Something is coming up the rooms. Each time, one room will not be quite the same. TAP THAT ROOM to drive it back.',
      'A wrong room lets it nearer. Five times, and Sir William may shut the door.'],
    winText: 'Sir William, with many apologies, shut it.',
    composureBar: false,
    init(G) { newRound(G); sets.forEach(s => s.a = 1); },
    start(G) { newRound(G); },
    update(G, dt) {
      // fade the rooms in
      for (const s of sets) s.a = Math.min(1, s.a + dt * 2.5);
      pos = lerp(pos, at, 1 - Math.pow(.02, dt));
      stoop = Math.max(0, stoop - dt * .7);
      lockT = Math.max(0, lockT - dt);
      hint += dt;
      if (lockT <= 0) {
        timer -= dt;
        if (timer <= 0) { advance(G); if (G.state !== 'play') return; }
        if (tapped()) {
          for (let i = 0; i < 3; i++) {
            if (!tapIn(roomRect(i))) continue;
            flashRoom = i; flashOk = i === odd;
            if (i === odd) {
              found++; AU.sfx('ui_good', .6); AU.sfx('candle', .6);
              retreat(); lockT = .9;
              pop(found >= NEED ? '' : ['It draws back.', 'It stops at a door.', 'It stoops, and waits.', 'One room further off.'][found % 4], W / 2, 70, GOLD);
              if (found >= NEED) { AU.sfx('doorshut', 1); flash('#000', .6); G.win(); return; }
              setTimeout(() => { if (G.state === 'play') newRound(G); }, 700);
              sets.forEach(s => s.fadeOut = true);
            } else {
              AU.sfx('ui_bad', .7); lockT = .5;
              pop('That room is like the others.', W / 2, 70, '#d08a70');
              advance(G);
            }
            break;
          }
        }
      }
      for (const s of sets) if (s.fadeOut) s.a = Math.max(0, s.a - dt * 4);
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      rect(0, 0, W, H, '#0b0907');
      const im = IMG.north_parlour2;
      if (im) {
        const dx = Math.sin(t * .1) * 1.2, dy = Math.cos(t * .08) * 1;
        ctx.drawImage(im, SX0 - FX0 * Z + dx, SY0 - FY0 * Z + dy, im.width * Z, im.height * Z);
      }
      candleLight(t);
      // deeper rooms, deeper first
      if (pos > 2.5) drawThing(t);
      for (let i = 2; i >= 0; i--) {
        if (pos <= i + .5 && pos > i - .5) drawThing(t);
        drawSet(i, sets[i], t);
      }
      // gloom thickens as it nears
      const dread = clamp(1 - pos / 3, 0, 1);
      rect(0, 0, W, H, '#000', dread * .28);
      // flash the chosen room
      if (flashRoom >= 0 && lockT > 0) {
        const r = roomRect(flashRoom);
        ctx.save(); ctx.strokeStyle = flashOk ? GOLD : '#c0503c'; ctx.globalAlpha = clamp(lockT * 2, 0, 1); ctx.lineWidth = .8;
        ctx.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1); ctx.restore();
      }
      if (G.state === 'play') {
        const band = ctx.createLinearGradient(0, 0, 0, 30); band.addColorStop(0, 'rgba(8,6,5,.85)'); band.addColorStop(1, 'rgba(8,6,5,0)');
        ctx.fillStyle = band; ctx.fillRect(0, 0, W, 30);
        const band2 = ctx.createLinearGradient(0, H - 50, 0, H); band2.addColorStop(0, 'rgba(8,6,5,0)'); band2.addColorStop(1, 'rgba(8,6,5,.85)');
        ctx.fillStyle = band2; ctx.fillRect(0, H - 50, W, 50);
        // how many rooms lie between
        txt('Rooms between', 8, 12, { size: 6.5, sc: true, color: DIM });
        for (let k = 0; k < 4; k++) rect(8 + k * 12, 15, 9, 4, k < at + 1 ? '#8fa07a' : 'rgba(0,0,0,.6)');
        meter(W - 78, 15, 70, found / NEED, 'Found', { color: GOLD });
        const tl = clamp(timer / Math.max(3.4, 7.2 - found * .75), 0, 1);
        rect(8, H - 34, (W - 16) * tl, 1.5, tl < .35 ? '#c0503c' : 'rgba(201,164,106,.7)');
        txt(lockT > 0 ? '' : 'Which room is not like the others?', W / 2, H - 20, { align: 'center', size: 9, italic: true, color: INK });
        if (at === 0) txt('It is in the next room.', W / 2, H - 42, { align: 'center', size: 8, italic: true, color: '#d8a080', a: .6 + .4 * Math.sin(t * 6) });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

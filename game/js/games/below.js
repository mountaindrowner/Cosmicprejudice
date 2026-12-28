// Chapter XVII: Immediately Below. Mrs. Bennet hears Lydia laughing under her bed. Nobody believes it. The house is seen cut open, so
// that anybody can see there is nothing under any floor but the next room; and Elizabeth goes down through it, after the laugh, with a glass.
'use strict';
DATA.scenes.push('bl_house', 'bl_walk', 'bl_kneel', 'bl_press', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'bl_pile' + i));
GAMES.below = onWin => {
  const WIDE = 256, FEET = [203, 376, 530], ROOM = [[42, 208], [222, 380], [396, 540]], Z = 112, GX = 45, HEAR = 108; // where she stands in her picture, and where she puts the glass
  const PATIENCE = 100, NEAR = 15, SPEED = 92, PRESS = { x: 150, y: 402, w: 100, h: 118 };
  const PILES = [[33, 51, 78, 56], [114, 53, 70, 54], [33, 124, 78, 66], [114, 127, 70, 63], [33, 212, 76, 58], [111, 206, 73, 64], [33, 286, 78, 73], [111, 287, 73, 72]];
  let fl, k, t, ex, dir, step, down, tx, src, at, camX, camY, seek, wrong, has, dust, rings, run, told, gone, lau, next, piles, fly, want, shake, round, seen, out, dark, taps;
  const C = Chat(), glassX = () => ex + dir * (HEAR - GX), reach = () => NEAR * G_.kind; let G_ = { kind: 1 };
  const PLACE = [[72, 226], [40, 118]]; // where she is under each floor: anywhere between these, and not close to where one begins
  function hide(f, far) { let v = 0, n = 0; do v = rnd(PLACE[f][0], PLACE[f][1]); while (Math.abs(v - glassX()) < far && ++n < 60); return v; }
  function enter(f) { fl = f; k = 'come'; t = 0; dir = 1; down = 0; ex = f === 0 ? 170 : f === 1 ? -30 : 52; tx = f === 0 ? 150 : f === 1 ? 44 : 96; if (f === 0) dir = -1; if (f < 2) src = hide(f, 40); }
  const cfg = {
    id: 'below', title: 'Immediately Below', music: 'none', amb: 'clock', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Lydia has run away with Mr. Wickham. Yet her mother hears her LAUGHING, under the floor of this very room. Nobody believes it. You are Elizabeth: go and listen, and quiet poor Mamma.', rows: [
      [(x, y, q) => { house(x, y, 176, 150); const im = IMG.bl_kneel; if (im) { const f = clamp(Math.floor((q % 3.4) * 9), 0, 16); ctx.save(); ctx.beginPath(); ctx.rect(x - 25, y - 22, 50, 44); ctx.clip(); ctx.drawImage(im, f * Z, 0, Z, Z, x - 24, y - 24, 46, 46); ctx.restore(); } }, 'TOUCH the floor. She kneels there, and puts her glass to it.'],
      [(x, y, q) => { house(x, y, 150, 176); for (let i = 0; i < 3; i++) ring(x - 8, y + 10, 3 + ((q * .9 + i / 3) % 1) * 15, 1 - (q * .9 + i / 3) % 1); txt('ha', x + 9 + (q * 12 % 8), y + 3 - (q * 20 % 14), { size: 11, italic: true, color: '#ffe6b0' }); }, 'The laugh comes from ONE side. Follow it, till it is under the glass.'],
      [(x, y, q) => { const im = IMG.bl_press; if (im) ctx.drawImage(im, 30, 112, 82, 72, x - 25, y - 22, 50, 44); const p = IMG.bl_pile2; if (p) { const s = 50 / 82; ctx.drawImage(p, x - 25 + 2 + Math.sin(q * 40) * (q % 1.4 < .7 ? 1 : 0), y - 22 + 12 * s, p.width * s, p.height * s); } tapping(x + 4, y + 4, q); }, 'In the linen-press, TOUCH the pile that SHAKES.'],
    ] },
    hint: 'Look which side of the glass the laugh comes up. Go that way, and listen again.',
    score: { hi: false, marks: [62, 44], get how() { return gone ? 'go to the side the laugh comes from.' : 'follow the side it comes from, and miss nothing in the press.'; }, get: () => ({ v: gone ? 999 : Math.round(seek), text: gone ? 'Nothing found, and her mother\u2019s patience gone' : `Nothing found, in ${Math.round(seek)} seconds` }) },
    init(G) {
      G_ = G; seek = wrong = lau = 0; has = []; dust = []; rings = 0; run = null; told = {}; gone = false; piles = PILES.map((b, i) => ({ i, b, on: true })); fly = []; want = null; round = 0; out = 0; dark = 0; taps = 0; seen = null; step = 0; shake = 0; C.clear();
      ex = 170; dir = -1; enter(0); camX = 40; camY = -20;
      G.dbg = () => ({ fl, k, src, glass: glassX(), ex, camX: Math.round(camX), camY: Math.round(camY), floor: FEET[fl], want: want && [want.b[0] + want.b[2] / 2, want.b[1] + want.b[3] / 2], tell: k === 'watch' ? t : -1, round, wrong, seek: +seek.toFixed(1), reach: reach(), press: [PRESS.x + 50 - camX, PRESS.y + 60 - camY] });
    },
    start(G) { AU.sfx('laugh', .35, 1); if (G.kind === 1) C.say('MRSB', 'There! Did you hear? She is laughing at us.', { wait: .6 }); },
    update(G, dt) {
      t += dt; C.update(dt); const tap = inp.tap && inp.grace <= 0;
      for (const h of has) { h.t += dt; h.x += h.vx * dt; h.y -= 17 * dt; } has = has.filter(h => h.t < 1.5); for (const d of dust) { d.t += dt; d.vy += 60 * dt; d.y += d.vy * dt; } dust = dust.filter(d => d.y < d.to);
      for (const f of fly) { f.t += dt; f.vy += 620 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; } fly = fly.filter(f => f.y < H + 90); rings = Math.max(0, rings - dt * .7);
      if (k !== 'down' && k !== 'end' && k !== 'open') { seek += dt; if (seek > PATIENCE * G.kind) { gone = true; FAILS.below = (FAILS.below || 0) + 1; C.clear(); return G.win('Mrs. Bennet said that she would look herself, as soon as she was well enough to be moved.'); } }
      if (fl < 3) { // through the house
        const wx = inp.x + camX, wy = inp.y + camY; if (tap && (k === 'free' || k === 'walk' || k === 'kneel' || k === 'hear')) {
          if (fl === 2) { if (wx > PRESS.x - 12 && wy > PRESS.y - 10) { k = 'walk'; t = 0; tx = 128; dir = 1; AU.sfx('ui_tap', .3); } }
          else if (wy > ROOM[fl][0]) { const g = clamp(wx, 14, WIDE - 14); let d = g > ex ? 1 : -1; if (Math.abs(g - ex) < 20) d = g > WIDE / 2 ? 1 : -1; const s = g - d * (HEAR - GX); if (s < 8 || s > WIDE - 8) d = -d; tx = g - d * (HEAR - GX); told.dir = d; k = down > 0 ? 'rise' : 'walk'; t = 0; taps++; at = g; AU.sfx('ui_tap', .3); } }
        if (k === 'rise') { down = Math.max(0, down - dt * 2.6); if (!down) { k = 'walk'; t = 0; } }
        else if (k === 'walk' || k === 'come') { const d = tx - ex, m = SPEED * dt; if (Math.abs(d) > m) { dir = Math.sign(d); ex += dir * m; const was = step; step += dt * 11; if (Math.floor(was / 6) !== Math.floor(step / 6)) AU.sfx('creakstep', .16, 1.1 + Math.random() * .2); }
          else { ex = tx; step = 0; if (k === 'come') { k = 'free'; t = 0; } else if (fl === 2) { k = 'open'; t = 0; AU.sfx('drawer', .8, .8); AU.sfx('laugh', .5, 1); } else { dir = told.dir; k = 'kneel'; t = 0; AU.sfx('rustle', .35, 1.1); } } }
        else if (k === 'kneel') { down = Math.min(1, down + dt * 1.25); if (down >= 1) { k = 'hear'; t = 0; lau = .15; AU.sfx('clink', .25, 1.5); told.judged = 0; } }
        else if (k === 'hear') listen(G, dt);
        else if (k === 'found') { if (t > 1.1 && !C.busy()) { if (fl === 0) { k = 'down'; t = 0; next = 1; AU.sfx('creakstep', .6, .8); } else { k = 'down'; t = 0; next = 2; AU.sfx('creakstep', .6, .8); } } }
        else if (k === 'down') { const u = t / 1.9; if (u >= .5 && fl !== next) { const f = next; enter(f); k = 'down'; t = 1.9 * .5; if (f === 2) { C.say('KITTY', 'I can hear her. Oh, Lizzy, I can hear her!'); } } if (u >= 1) { k = 'come'; t = 0; } }
        else if (k === 'open') { if (t > 1.5) { fl = 3; k = 'quiet'; t = 0; } }
        if (run) { run.t += dt; const u = clamp(run.t / run.dur, 0, 1); run.x = lerp(run.a, run.b, ease(u)); if (Math.random() < dt * 34) shed(run.x + rnd(-5, 5)); if (Math.random() < dt * 7) ha(run.x, FEET[fl] + 6, 8, 0); if (u >= 1) run = null; }
        if (fl === 2 && k === 'free' && (lau -= dt) <= 0) { lau = 1.5; ha(196, 470, 13, -8); ha(210, 450, 11, 6); AU.sfx('laugh', .5, 1); rings = 1; }
        if (fl > 2) return; const cx = clamp((k === 'hear' || k === 'kneel' || k === 'found' ? glassX() * .5 + ex * .5 : ex) - W / 2, 0, WIDE - W), cy = clamp(FEET[fl] - (fl === 2 ? 262 : 236), -20, 640 - H); camX = lerp(camX, cx, Math.min(1, dt * 3)); camY = lerp(camY, cy, Math.min(1, dt * (k === 'down' ? 4 : 6)));
      } else press(G, dt, tap);
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0); rect(0, 0, W, H, '#070504');
      if (fl < 3) drawHouse(G, T); else drawPress(G, T);
      if (G.state !== 'play') return;
      meter(8, 12, 70, clamp(1 - seek / (PATIENCE * G.kind), 0, 1), 'Mamma\u2019s patience', { labelColor: '#e0d2b4', back: true, size: 9 }); if (out) count(`Out: ${out * 4} pair`, 96);
      const talk = C.now && C.now.who !== 'LYDIA', calm = { fill: '#33291a', color: '#ffe6b0' }; if (talk) C.draw(8, 23, W - 16);
      const say = s => { if (!talk || H > 340) alarm(s, 346, calm); };
      if (fl === 0 && (k === 'free' || k === 'come') && !taps) { say('TOUCH the floor, to listen there.'); if (k === 'free') tapping(clamp(150 - camX, 30, W - 30), FEET[0] - camY + 4, TIME); }
      else if (fl < 2 && k === 'free') say('TOUCH the floor, to listen there.');
      else if (fl < 2 && k === 'walk' || k === 'kneel') say('Hush. Listen.');
      else if (k === 'hear' && fl < 2 && t > .5) { const d = src - glassX(); say(Math.abs(d) > 95 ? `Very faint. She is to the ${d > 0 ? 'RIGHT' : 'LEFT'}.` : Math.abs(d) > 42 ? `She is farther to the ${d > 0 ? 'RIGHT' : 'LEFT'}.` : `Close. A little to the ${d > 0 ? 'RIGHT' : 'LEFT'}.`); }
      else if (fl === 2 && k === 'free') { say('It is in the LINEN-PRESS. TOUCH it.'); tapping(200 - camX, 470 - camY, TIME); }
      else if (k === 'watch') say(ROUNDS[round].n > 1 ? 'WATCH. Where does it STOP?' : 'WATCH. One of them will SHAKE.'); else if (k === 'pick') { say(ROUNDS[round].n > 1 ? 'Which one shook LAST? TOUCH it.' : 'Which one SHOOK? TOUCH it.'); if (G.teach && round === 0 && want && t > 1.2) tapping(want.b[0] + want.b[2] / 2, want.b[1] + want.b[3] / 2, TIME); }
    },
  };
  // ---------- hearing her ----------
  function ha(x, y, s, vx) { has.push({ x: x + rnd(-3, 3), y, s, vx, t: 0 }); }
  function shed(x) { for (let i = 0; i < 4; i++) dust.push({ x: x + rnd(-6, 6), y: FEET[fl] + 12 + rnd(0, 4), vy: rnd(2, 10), t: 0, to: FEET[fl] + rnd(60, 130) }); } // what falls from the joists, into the empty room beneath
  function listen(G, dt) {
    const d = src - glassX(), a = Math.abs(d), u = clamp(1 - a / 190, .08, 1);
    if (!run && (lau -= dt) <= 0) { lau = lerp(1.35, .8, u); rings = 1; AU.sfx('laugh', .06 + .85 * u * u * u, 1); const s = Math.sign(d) || 1, n = a <= reach() ? 3 : 2; for (let i = 0; i < n; i++) ha(glassX() + (a <= reach() ? (i - 1) * 18 : s * (12 + i * 13)), FEET[fl] - 6 - i * 6, 8 + u * 8, a <= reach() ? (i - 1) * 6 : -s * 5); shed(clamp(src, glassX() - 60, glassX() + 60)); }
    if (!run && !told.judged && t > .25) { told.judged = 1;
      if (a <= reach()) { G.learned();
        if (fl === 1 && !told.ran && G.kind < 1.5) { told.ran = 1; const b = clamp(src > 80 ? src + 96 : src + 110, 150, 222); PLACE[1] = [40, 118]; run = { a: src, b, t: 0, dur: 1.5, x: src }; src = b; AU.sfx('laugh', .9, 1.06); C.say('LYDIA', 'What a good joke it will be!', { wait: .1 }); pop('She has run on!', clamp(glassX() - camX, 60, W - 60), 180, '#ffe6b0', 1.2); told.judged = 0; lau = 1.6; k = 'free'; t = 0; return; }
        k = 'found'; t = 0; rings = 1; cheer('', glassX() - camX, FEET[fl] - camY - 6, 3 + fl); AU.sfx('laugh', .9, 1); C.clear();
        if (fl === 0) { C.say('LYDIA', 'Lord! how I laughed!', { wait: .3 }); C.say('MRSB', 'Lower, Lizzy!'); } else { C.say('MRSB', 'The linen-press. I said the linen-press.'); } }
      else { wrong++; if (fl === 0 && wrong === 3 && !C.busy()) C.say('MRSB', 'Lower, Lizzy. She is lower than that.'); } }
  }
  // ---------- the press ----------
  const ROUNDS = [{ n: 1, d: .9 }, { n: 1, d: .7 }, { n: 2, d: .5 }, { n: 3, d: .42 }, { n: 4, d: .36 }]; // it shakes here, and there: where it stopped is where she is
  function press(G, dt, tap) {
    if (k === 'quiet') { if (t > (round ? .55 : 1.1)) { k = 'watch'; t = 0; const left = piles.filter(p => p.on), R = ROUNDS[round]; seen = []; let last = null; for (let i = 0; i < R.n; i++) { last = pick(left.filter(p => p !== last)); seen.push(last); } want = last; shake = -1; } }
    else if (k === 'watch') { const R = ROUNDS[round], d = R.d * G.kind + .12, i = Math.floor(t / d); if (i !== shake && i < seen.length) { shake = i; const p = seen[i]; AU.sfx('rustle', .7, 1.1 + i * .06); if (i === seen.length - 1) AU.sfx('laugh', .5 - round * .06, 1); hap(p); } if (t > d * seen.length) { k = 'pick'; t = 0; shake = -1; } }
    else if (k === 'pick') {
      if (t > 3.2 * G.kind) { shake = -2; t = 0; AU.sfx('rustle', .5, 1.2); hap(want); told.again = .5; } if (told.again > 0) told.again -= dt; // it cannot keep still for ever
      if (tap) { const p = piles.filter(p => p.on).find(p => inp.x > p.b[0] - 2 && inp.x < p.b[0] + p.b[2] + 2 && inp.y > p.b[1] - 8 && inp.y < p.b[1] + p.b[3] + 6); if (!p) return; take(p); told.again = 0;
        if (p !== want) { wrong++; seek += 3; pop('Only linen.', p.b[0] + p.b[2] / 2, Math.max(60, p.b[1]), '#ffd8b0', 1.15); if (piles.filter(q => q.on).length < 2) return finish(G); k = 'quiet'; t = 0; return; }
        G.learned(); round++; if (round >= ROUNDS.length || piles.filter(q => q.on).length < 2) return finish(G); cheer('Farther in.', p.b[0] + p.b[2] / 2, p.b[1] + 10, round); k = 'quiet'; t = 0; } }
    else if (k === 'end') { dark = clamp((t - 1.6) / 2, 0, 1); if (t > .25 && fly.length < 9) { const p = piles.find(q => q.on); if (p) { take(p); t = Math.min(t, .27); told.gap = .12; } } if (t > 4.2 && !C.busy()) return G.win(`${numberOf(out * 4)} pair of sheets lay in the passage. Behind them, as far as the candle would reach, there was more linen.`); }
  }
  function finish(G) { k = 'end'; t = 0; want = null; cheer('', 108, 190, 5); AU.sfx('laugh', .8, .95); C.clear(); C.say('LYDIA', 'I can hardly speak for laughing.', { wait: 1.2 }); }
  function hap(p) { ha(p.b[0] + p.b[2] / 2 - 8, p.b[1] + 6, 12, -6); ha(p.b[0] + p.b[2] / 2 + 10, p.b[1] + 1, 10, 6); }
  function take(p) { p.on = false; out++; fly.push({ i: p.i, x: p.b[0] + p.b[2] / 2, y: p.b[1] + p.b[3] / 2, vx: rnd(-40, 40), vy: -170, rot: 0, vr: rnd(-1.6, 1.6), t: 0 }); AU.sfx('rustle', .8, .9); AU.sfx('cardput', .5, .7); }
  const numberOf = n => ['No', 'Four', 'Eight', 'Twelve', 'Sixteen', 'Twenty', 'Twenty-four', 'Twenty-eight', 'Thirty-two'][n / 4] || String(n);
  // ---------- pictures ----------
  function house(x, y, cx, cy) { const im = IMG.bl_house; if (im) ctx.drawImage(im, cx - 25, cy + 20, 50, 44, x - 25, y - 22, 50, 44); }
  function ring(x, y, r, a, hot) { ctx.save(); ctx.globalAlpha = clamp(a, 0, 1) * .8; ctx.strokeStyle = hot ? '#ffd27a' : '#efe4cc'; ctx.lineWidth = hot ? 1.5 : 1; ctx.beginPath(); ctx.ellipse(x, y, r, r * .42, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  function drawHouse(G, T) {
    const im = IMG.bl_house, u = k === 'open' ? ease(clamp((t - .3) / 1.2, 0, 1)) : 0, z = 1 + u * 1.1; ctx.save(); if (u) { ctx.translate(108, 192); ctx.scale(z, z); ctx.translate(-108 - (PRESS.x + 50 - camX - 108) * u, -192 - (PRESS.y + 58 - camY - 192) * u); }
    const X = -Math.round(camX), Y = -Math.round(camY); if (im) ctx.drawImage(im, X, Y); const there = G.state === 'intro' ? 0 : fl;
    ROOM.forEach(([a, b], i) => { if (i !== there) rect(X, Y + a - 6, WIDE, b - a + 14, '#05060a', i === there + 1 ? .5 : .42); }); rect(X, Y + 548, WIDE, 92, '#05060a', .25);
    // the empty air under the floor, with the dust coming down in it
    for (const d of dust) rect(X + d.x, Y + d.y, 1, d.vy > 40 ? 2 : 1, '#d8c7a4', clamp(1.6 - d.t, 0, .85));
    const gx = X + glassX(), fy = Y + FEET[there], heard = k === 'hear' || k === 'found', hot = heard && fl < 2 && Math.abs(src - glassX()) <= reach();
    if (run) { softly(X + run.x, fy + 10, 22, 7, '255,226,160', .7); for (let i = 0; i < 2; i++) ring(X + run.x, fy + 9, 6 + ((T * 2 + i / 2) % 1) * 14, 1 - (T * 2 + i / 2) % 1, 1); }
    if (hot) softly(gx, fy + 9, 34, 9, '255,220,150', .55 + .2 * Math.sin(T * 9));
    // Elizabeth, and the light she carries
    const hx = down > .3 ? X + ex + dir * 72 : X + ex + dir * 34, hy = down > .3 ? fy - 10 : fy - 76; softly(hx, hy, 60, 54, '255,196,110', .17 + .02 * Math.sin(T * 11)); softly(X + ex, fy - 1, 26, 4, '0,0,0', .4);
    if (k !== 'open' || u < .5) { const sh = down > 0 ? IMG.bl_kneel : IMG.bl_walk; if (sh) { const f = down > 0 ? (down >= 1 ? 11 + Math.floor(T * 5) % 5 : Math.min(11, Math.floor(down * 11.9))) : step ? Math.floor(step) % 12 : 0; ctx.save(); ctx.translate(Math.round(X + ex), Math.round(fy - 108)); ctx.scale(dir, 1); ctx.drawImage(sh, f * Z, 0, Z, Z, -GX, 0, Z, Z); ctx.restore(); } }
    if (heard && rings > 0) for (let i = 0; i < 3; i++) { const r = (1 - rings) * 1.1 - i * .16; if (r > 0) ring(gx, fy + 1, 5 + r * 44, (1 - r) * .9, hot); }
    if (fl === 2 && rings > 0 && k !== 'down') { softly(X + 200, Y + 462, 56, 60, '255,214,140', .3 * rings); }
    for (const h of has) txt(h.s > 13.4 ? 'Ha!' : 'ha', clamp(X + h.x, 14, W - 14), Y + h.y, { size: h.s, italic: true, align: 'center', color: h.s > 13.4 ? '#ffd27a' : '#fff0d0', a: clamp(Math.min(h.t * 8, (1.5 - h.t) * 1.8), 0, 1), halo: true });
    if (C.now && C.now.who === 'LYDIA') tag(C.now.text, clamp(heard ? gx : X + src, 70, W - 70), fy + 34, { size: 11.5, color: '#ffe6b0', a: clamp(Math.min(C.now.t * 4, (C.now.dur - C.now.t) * 4), 0, 1) });
    ctx.restore(); if (u) rect(0, 0, W, H, '#0b0806', clamp((u - .55) / .45, 0, 1)); if (k === 'down') { const q = 1 - Math.abs(t / 1.9 - .5) * 2; rect(0, 0, W, H, '#0b0806', clamp(q * 1.1 - .35, 0, 1)); }
  }
  function drawPress(G, T) {
    img('linen', 0, 0); const again = told.again > 0;
    for (const p of piles) if (p.on) { const im = IMG['bl_pile' + p.i], now = (k === 'watch' && shake >= 0 && seen[shake] === p) || (again && p === want) || (k === 'end' && t < 1.4), j = now ? Math.sin(TIME * 62) * 1.7 : 0; if (now) softly(p.b[0] + p.b[2] / 2, p.b[1] + p.b[3] / 2, p.b[2] * .62, p.b[3] * .62, '255,214,140', .28); if (im) ctx.drawImage(im, p.b[0] + j, p.b[1] + (now ? Math.cos(TIME * 47) * .7 : 0)); }
    softly(108, 206, 150, 190, '255,190,100', .05 + .02 * Math.sin(T * 9)); for (const f of fly) turned('bl_pile' + f.i, f.x, f.y, { rot: f.rot });
    for (const h of has) txt('ha', h.x, h.y, { size: h.s, italic: true, align: 'center', color: '#fff0d0', a: clamp(Math.min(h.t * 8, (1.5 - h.t) * 1.8), 0, 1), halo: true });
    if (dark) { ctx.save(); const g = ctx.createRadialGradient(108, 190, 20, 108, 190, 230 - dark * 90); g.addColorStop(0, 'rgba(4,3,4,0)'); g.addColorStop(1, `rgba(4,3,4,${.9 * dark})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (C.now && C.now.who === 'LYDIA') tag(C.now.text, 108, 196, { size: 11, color: '#ffe6b0', a: clamp(Math.min(C.now.t * 4, (C.now.dur - C.now.t) * 4), 0, 1) * .75 });
    if (k === 'quiet' && !round && t < .6) rect(0, 0, W, H, '#0b0806', 1 - t / .6);
  }
  return MiniGame(cfg, onWin);
};

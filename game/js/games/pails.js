// Chapter XVI: The Number of Horses. Elizabeth must go home to Lydia, and four horses are to be got across the yard of the inn. Above it is the room where she has told
// Mr. Darcy everything. He walks up and down; he stops; he turns round; and whenever he does that, every puddle in the yard boils.
'use strict';
DATA.scenes.push('pa_horse', 'pa_horse2', 'pa_pail', 'pa_puddle0', 'pa_big', 'pa_trough', 'pa_trough_up', 'lambton');
GAMES.pails = onWin => {
  const BEAM = 112, TOP = 124, OUT = 346, SPEED = 54, CROSS = [31, 62, 93, 124, 155, 186];
  // for each horse: the lines of puddles across the yard [how far down, which of the six are dry]; how long he walks about; how long he stands before he turns
  const YARDS = [
    { rows: [[196, [2, 3]], [272, [1, 2]]], calm: [2.8, 3.6], stop: 2.3, say: 'That is one.' },
    { rows: [[180, [4]], [243, []], [306, [1]]], calm: [2.1, 3.2], stop: 1.9, grey: 1, say: 'Two. Mind the grey.' },
    { rows: [[178, []], [242, []], [306, []]], calm: [1.6, 3], stop: 1.6, say: 'Three.' },
    { rows: [[172, []], [232, []], [292, [2, 3]]], big: [108, 292], calm: [1.5, 2.7], stop: 1.5, twice: 1, say: 'And four.' },
  ];
  let n = 0, fret = 0, sent = [], P = [], old = [], oldT = 9, newT = 9, hx = 108, hy = TOP, k = 'wait', kt = 0, w = 0, going = false, back = 0, steam = [], drops = [], done = 0, first = 0, told = 0, trough = 0, bigT = 0, step = 0, cleared = 0;
  let mood = 'walk', mt = 0, len = 1, dx = 60, dd = 1, again = 0, heat = 0; // Mr. Darcy
  const C = Chat(), Yd = () => YARDS[n], limit = G => G.kind >= 1.4 ? 11 : 8, scale = y => lerp(.74, 1.12, (y - TOP) / 230);
  const puff = (x, y, m = 1, v = 1) => { for (let i = 0; i < m; i++) steam.push({ x: x + rnd(-10, 10), y: y + rnd(-3, 3), vx: rnd(-7, 7) * v, vy: rnd(-34, -16) * v, t: 0, life: rnd(.6, 1.2), r: rnd(3, 6) * v }); };
  const spit = (x, y, m) => { for (let i = 0; i < m; i++) drops.push({ x, y, vx: rnd(-46, 46), vy: rnd(-70, -24), t: 0 }); };
  const lay = () => { old = P; oldT = newT = 0; P = []; sent = []; const Y = Yd(); Y.rows.forEach(([y, dry], r) => CROSS.forEach((x, i) => { if (!dry.includes(i)) P.push({ x: x + Math.sin(i * 5 + r * 3) * 4, y: y + Math.cos(i * 4 + r) * 3, flip: (i + r) % 2, row: r, pail: 0 }); })); if (Y.big) P.push({ x: Y.big[0], y: Y.big[1], big: 1, row: Y.rows.length - 1, pail: 0 }); trough = bigT = 0; };
  const within = (p, x, y, m = 1) => Math.hypot((x - p.x) / ((p.big ? 38 : 21) * m), (y - p.y) / ((p.big ? 19 : 12) * m)) < 1, wetAt = (x, y) => P.find(p => !p.pail && within(p, x, y));
  const goal = () => [clamp(inp.x, 24, W - 24), clamp(inp.y - 24, TOP, 360)]; // a little above the finger, that the stones he is to stand on may be seen
  const boils = p => !p.pail && !done && (mood === 'turn' || p.big && !trough);
  const cfg = {
    id: 'pails', title: 'The Number of Horses', music: 'run', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Lydia is gone, and Elizabeth must go home at once. The carriage wants four horses. But nobody can say why the yard boils whenever Mr. Darcy, upstairs, is upset.', rows: [
      [(x, y, t) => { yardBit(x, y); const u = (t % 2.4) / 2.4, j = y - 2 + u * 16; ctx.save(); ctx.beginPath(); ctx.rect(x - 25, y - 22, 50, 44); ctx.clip(); turned('pa_horse', x - 5, j, { s: .42, ay: 1 }); ctx.restore(); glove(x + 9, Math.min(y + 4, j - 4), 1, .7); }, 'HOLD, and lead each horse across the yard.'],
      [(x, y, t) => { ctx.save(); ctx.beginPath(); ctx.rect(x - 25, y - 22, 50, 44); ctx.clip(); if (IMG.lambton) ctx.drawImage(IMG.lambton, 20, 120, 100, 88, x - 25, y - 22, 50, 44); const s = t % 2.6; Guests.draw('darcy', x + (s < 1.3 ? -8 + s * 9 : 4), y + 21, { tall: 38, dir: s < 1.3 ? 'E' : s < 2 ? 'N' : 'S', walk: s < 1.3 ? t * 1.6 : undefined }); if (s > 1.3 && s < 2) txt('!', x + 4, y - 16, { align: 'center', size: 13, sc: true, color: '#ffd070', halo: true }); ctx.restore(); }, 'Watch Mr. Darcy. If he STOPS, he is upset, and the puddles will BOIL.'],
      [(x, y, t) => { yardBit(x, y); const b = t % 2.6 > 1.6 ? 1 : 0; for (const q of [-17, 0, 17]) { img('pa_puddle0', x + q - 9, y + 8, { s: .58 }); if (b) bubbles(x + q, y + 15, 7, 4, 1, t + q + 20); } turned('pa_horse', x, y + 6, { s: .34, ay: 1 }); }, 'Get the horse to DRY stones, and wait till he walks again.'],
    ] },
    hint: 'When Mr. Darcy STOPS, there is still a moment. Get off the puddles, or LET GO before you come to them.',
    winText: 'The carriage was at the door in five minutes. The landlady remarked that the yard was always quietest while the gentleman was walking about.',
    score: { hi: false, marks: [2, 0], how: 'let no horse be sent in again.', get: () => ({ v: back, text: back ? `Four horses out; sent in again ${back === 1 ? 'once' : back === 2 ? 'twice' : back + ' times'}` : 'Four horses out, and none sent in again' }) },
    near: () => n ? `${['', 'One horse', 'Two horses', 'Three horses'][n]} had been got out.` : 'Not one horse had been got out.',
    init(G) { lay(); G.dbg = () => ({ n, k, hx, hy, mood, mt, len, back, going, trough, wet: P.filter(p => !p.pail).map(p => [p.x, p.y, p.big ? 1 : 0, p.row]), rows: Yd() ? Yd().rows.map(r => r[0]) : [], done }); },
    start() { C.say('HOST', 'Four horses for the gentleman, Tom.'); },
    update(G, dt) {
      C.update(dt); for (const s of steam) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; } steam = steam.filter(s => s.t < s.life); for (const d of drops) { d.t += dt; d.vy += 190 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } drops = drops.filter(d => d.t < .6);
      kt += dt; heat = lerp(heat, mood === 'turn' ? 1 : mood === 'stop' ? .4 : 0, Math.min(1, dt * 7));
      if (done) { if (dx < 150) { dx += 26 * dt; mood = 'walk'; dd = 1; } else mood = 'rest'; if (!C.busy() && kt > 1.4) G.win(); return; }
      gentleman(G, dt); for (const p of P) if (p.pail) p.pail += dt; oldT += dt; newT += dt;
      if (Yd().big && !trough) { // the large one does not wait for anybody. She sees to it
        bigT += dt; if (Math.random() < dt * 9) puff(Yd().big[0] + rnd(-18, 18), Yd().big[1] - 4, 1, 1); if (Math.floor(bigT * 5) !== Math.floor((bigT - dt) * 5)) AU.sfx('plop', .22, rnd(.8, 1.1));
        if (!told && (bigT > 2.6 || hy > 200)) { told = 1; cleared = bigT; C.say('HOST', 'That one wants the trough.', { now: 1 }); AU.sfx('chairscrape', .6, .8); } if (told && bigT > cleared + 2.4) { trough = .001; AU.sfx('land', .9, .7); AU.sfx('stamp', .6, .8); shake(1.6, .25); for (const p of P) if (p.row === Yd().rows.length - 1) p.pail = .001;  puff(108, 292, 12, 1); } }
      if (trough) trough += dt;
      horse(G, dt);
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), f = heat;
      img('nd_street', 0, 0); softly(108, 262, 150, 150, '255,226,170', .13); rect(0, BEAM, W, 22, '#0a0705', .3);
      if (oldT < .7) for (const p of old) if (!p.big) img('pa_puddle0', p.x - 17, p.y - 12, { w: 34, h: 24, flip: p.flip, a: 1 - oldT / .7 }); // the wet dries in one place, and comes in another
      ctx.save(); ctx.globalAlpha *= clamp(newT / .7, 0, 1);
      for (const p of P) { if (p.pail && !p.big) { const u = clamp(p.pail / .25, 0, 1); img('pa_puddle0', p.x - 15, p.y - 12, { flip: p.flip }); if (p.by) { softly(p.x, p.y + 7, 14, 4, '6,4,2', .5); img('pa_pail', p.x - 12.5 + (p.pail < 2 ? Math.sin(T * 47) * 1.2 * (1 - p.pail / 2) : 0), p.y - 17 - (1 - u) * 40, { a: u }); } continue; } if (p.big && trough) continue;
        const b = boils(p) ? 1 : mood === 'stop' ? clamp(mt / len, 0, 1) * .45 : 0, j = b ? Math.sin(T * 40 + p.x) * b * .9 : 0; if (b > .5) softly(p.x, p.y, p.big ? 44 : 25, p.big ? 26 : 16, '240,244,234', .34);
        if (p.big) img('pa_big', p.x - 28 * 1.3 + j, p.y - 22 * .9, { w: 73, h: 40 }); else img('pa_puddle0', p.x - 17 + j, p.y - 12, { w: 34, h: 24, flip: p.flip }); if (b) bubbles(p.x, p.y, p.big ? 24 : 12, p.big ? 11 : 7, b, T + p.x, p.big ? 16 : 8); }
      if (trough) { const u = clamp(trough / .3, 0, 1); softly(108, 306, 38, 8, '8,6,4', .5); img('pa_trough_up', 108 - 32, 292 - 20 - (1 - u) * 60 + (trough < 2 ? Math.sin(T * 31) * .8 : 0), { a: u }); }
      ctx.restore();
      Guests.draw('lady3', 14, 356, { tall: 76, dir: C.now || told && !trough ? 'NE' : 'E' }); // at the gate, counting
      // where to go, and the horse
      if (n < 4 && !C.now) { tag('To the carriage', W / 2, 375, { size: 11.5 }); }
      ctx.save(); ctx.beginPath(); ctx.rect(0, BEAM, W, H); ctx.clip();
      if (going && k === 'out') { ctx.strokeStyle = 'rgba(255,230,170,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(...goal(), 11 + Math.sin(T * 6), 6, 0, 0, Math.PI * 2); ctx.stroke(); }
      if (k !== 'wait' && !(n > 3) || G.state === 'intro') { const im = IMG[Yd() && Yd().grey ? 'pa_horse2' : 'pa_horse'], walk = going || k === 'in' || k === 'off', s = scale(hy), bob = walk ? Math.abs(Math.sin(w * 10.4)) * 1.8 : 0; if (im) { softly(hx, hy - 42 * s, 34 * s, 54 * s, '255,226,176', .34); softly(hx, hy - 1, 16 * s, 5 * s, '6,4,2', .7); ctx.save(); ctx.translate(hx + (k === 'shy' ? Math.sin(kt * 34) * 2.4 : 0), hy); ctx.rotate(k === 'shy' ? Math.sin(kt * 20) * .1 : walk ? Math.sin(w * 5.2) * .018 : 0); ctx.scale(s, s); ctx.drawImage(im, -14, -81 - bob - (k === 'shy' ? 5 * Math.abs(Math.sin(kt * 9)) : 0)); ctx.restore(); } }
      for (const s of steam) softly(s.x, s.y, s.r * (1 + s.t), s.r * (1 + s.t), '240,240,232', .5 * (1 - s.t / s.life)); for (const d of drops) rect(d.x, d.y, 1.5, 1.5, '#e8eee6', 1 - d.t / .6); ctx.restore();
      upstairs(T, f);
      if (G.state !== 'play') return;
      count(`Horses out: ${n} of 4`, 8); const y = BEAM - 10; if (C.now) C.draw(8, H - 37, W - 16);
      const say = s => alarm(s, y, { fill: '#33291a', color: '#ffe6b0' });
      if (done) return;
      if (mood === 'turn') { if (n < 2) alarm(wetAt(hx, hy) || k !== 'out' ? 'It is BOILING!' : 'Stand still...', y); }
      else if (mood === 'stop') alarm(wetAt(hx, hy) ? 'He has STOPPED! Get off!' : n < 2 ? 'He has STOPPED. Stay DRY.' : 'He has STOPPED.', y);
      else if (k === 'out' && !going && n < 2 && !C.now) { say('HOLD, and lead the horse down.'); if (G.teach && !n) glove(hx + 6, hy + 40 + (TIME * 26) % 34, 1, .7); }
    },
  };
  // up and down; he stops; he turns round
  function gentleman(G, dt) {
    mt += dt; const Y = Yd();
    if (mood === 'walk') { dx += dd * 30 * dt; if (dx > 150) { dx = 150; dd = -1; } if (dx < 62) { dx = 62; dd = 1; } if (Math.floor(mt * 2.2) !== Math.floor((mt - dt) * 2.2)) AU.sfx('bootstep', .16, .8); if (mt > len && (k === 'out' || k === 'wait' && n)) { mood = 'stop'; mt = 0; len = Y.stop * Math.min(1.35, G.kind); AU.sfx('creakstep', .5, .8); AU.sfx('ui_tap', .7, .7); } }
    else if (mood === 'stop') { if (Math.floor(mt * 7) !== Math.floor((mt - dt) * 7)) AU.sfx('plop', .1 + .15 * mt / len, 1.3 + mt / len); if (mt > len) { mood = 'turn'; mt = 0; AU.sfx('boil', .8); AU.sfx('hush', .7, .7); shake(1.6, .3); for (const p of P) if (!p.pail) { puff(p.x, p.y - 3, 2, 1); spit(p.x, p.y, 3); } if (!first) { first = 1; G.after(.9, () => C.say('HOST', 'Never mind that. It does it in wet weather.')); } } }
    else if (mood === 'turn') { for (const p of P) if (!p.pail && Math.random() < dt * 6) puff(p.x, p.y - 3, 1, .9); if (mt > 1.5) { mt = 0; if (Y.twice && !again && Math.random() < .5) { again = 1; mood = 'stop'; len = Y.stop * .9; } else { again = 0; mood = 'walk'; len = rnd(...Y.calm) * Math.min(1.3, G.kind); dd = dx > 106 ? -1 : 1; } } }
  }
  function horse(G, dt) {
    if (k === 'wait') { going = false; if (kt > .5 && mood !== 'turn') { k = 'out'; kt = 0; hx = 108; hy = TOP - 14; if (mood === 'walk' && n) mt = len - rnd(.35, .95); } return; }
    if (k === 'off') { hy += SPEED * 1.25 * dt; w += dt; if (hy > H + 90) { k = 'wait'; kt = 0; hy = TOP; } return next(G); }
    if (k === 'shy') { if (kt > .6) { k = 'in'; kt = 0; } return; }
    if (k === 'in') { hy -= 120 * dt; hx = lerp(hx, 108, dt * 3); w += dt * 1.8; if (hy < TOP - 16) { k = 'wait'; kt = -.2; hy = TOP; } return; }
    const h = inp.down && inp.grace <= 0 && inp.y > BEAM - 6, [gx, gy] = goal(); let vx = 0, vy = 0; going = false;
    if (hy < TOP + 8) { vy = 30; going = true; } else if (h) { const ax = gx - hx, ay = gy - hy, d = Math.hypot(ax, ay); if (d > 4) { const v = Math.min(SPEED, d * 5); vx = ax / d * v; vy = ay / d * v * (ay < 0 ? .7 : 1); going = true; } }
    if (h) fret = 0; else if (Yd().grey && hy >= TOP + 8 && fret < 1) { fret += dt; vy = 9 * (1 - fret); w += dt * .5; } // the grey takes a step or two more before he will stand
    hx += vx * dt; hy = Math.max(hy + vy * dt, Math.min(hy, TOP + 8)); if (going) { w += dt; if ((step -= dt) <= 0) { step = .28; AU.sfx(wetAt(hx, hy) ? 'splash1' : 'bootstep', .2, wetAt(hx, hy) ? 1.6 : .7); } }
    const p = P.find(p => boils(p) && within(p, hx, hy, .84));
    if (p && (mood !== 'turn' || mt > .38)) { k = 'shy'; kt = 0; going = false; back++; if (!p.big && (sent[p.row] || back > 4)) { p.pail = .001; p.by = 1; AU.sfx('land', .7, 1.4); const q = P.filter(q => q !== p && !q.big && !q.pail && q.row === p.row).sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx))[0]; if (q && Math.abs(q.x - hx) < 34) { q.pail = .001; q.by = 1; } } // the second time, she puts two pails there, and there is a way between sent[p.row] = 1; spit(hx, hy, 14); puff(hx, hy, 8, 1.3); AU.sfx('stamp', .8, 1.2); AU.sfx('splash1', .7, .9); shake(2, .35); pop('Too hot!', hx, Math.max(196, hy - 40), '#ffb09a', 1.3);
      if (back >= limit(G)) { C.clear(); return G.after(.9, () => G.fail('The horses would not come out again. The carriage was ordered for the morning.')); } if (back === 1 || back % 3 === 0) C.say('HOST', 'Take him in again, Tom, till it has done.', { now: 1 }); return; }
    if (hy > OUT) { k = 'off'; kt = 0; G.learned(); C.say('HOST', Yd().say, { now: 1 }); AU.sfx('good', .7, 1 + n * .1); cheer(['One', 'Two', 'Three', 'Four'][n], hx, 300, n * 2); burst(hx, 330, 12, '#ffe6a8'); }
  }
  function next(G) { if (k !== 'wait') return; n++; if (n > 3) { done = 1; kt = 0; mood = 'walk'; C.say('HOST', 'There. And not five minutes lost.'); return; } lay(); kt = -.3; again = 0; if (mood === 'walk') { mt = 0; len = rnd(...Yd().calm) * Math.min(1.3, G.kind) + .8; } }

  // ---------- the pictures ----------
  function upstairs(T, f) { // the room over the yard: his walk, and her letter
    const im = IMG.lambton; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, BEAM - 5); ctx.clip(); if (im) ctx.drawImage(im, 0, 132, W, BEAM - 5, 0, 0, W, BEAM - 5); rect(0, 0, W, BEAM - 5, '#0c0906', .16);
    softly(dx, 60, 60, 60, '140,220,190', .28 * f); const j = mood === 'turn' ? Math.sin(T * 50) * .7 : 0, y = BEAM - 8;
    Guests.draw('eliz', 34, y, { tall: 75, dir: mood === 'stop' || mood === 'turn' ? 'E' : 'SE' }); Guests.draw('darcy', dx + j, y, { tall: 82, dir: mood === 'walk' ? (dd > 0 ? 'E' : 'W') : mood === 'stop' ? 'N' : 'S', walk: mood === 'walk' ? T * 1.5 : undefined });
    if (mood === 'stop') txt('!', dx + 24, 42, { align: 'center', size: 24 + Math.sin(T * 14) * 2, sc: true, color: '#ff8a5a', halo: true }); if (mood === 'turn') { softly(dx - 2.5, y - 72, 5, 3, '190,255,220', .5); }
    ctx.restore(); rect(0, BEAM - 5, W, 5, '#2a1a10'); rect(0, BEAM - 5, W, 1, '#7a5634'); rect(0, BEAM - 1, W, 1.5, '#0a0604'); }
  function yardBit(x, y) { ctx.save(); ctx.beginPath(); ctx.rect(x - 25, y - 22, 50, 44); ctx.clip(); img('nd_street', x - 25 - 80, y - 22 - 220, {}); ctx.restore(); }
  // bubbles, rising and breaking: over an ellipse, more and larger as it gets on
  function bubbles(x, y, rx, ry, b, t, m = 8) { ctx.save(); ctx.lineWidth = .8; for (let i = 0; i < m; i++) { if (i / m > .25 + b) break; const ph = (t * (1.6 + b * 2.4) + i * .37) % 1, a = i * 2.4, bx = x + Math.cos(a) * rx * (.3 + (i * .61 % .7)), by = y + Math.sin(a) * ry * (.3 + (i * .37 % .7)), r = (1 + b * 2.2) * (.4 + ph * .8); ctx.globalAlpha = (1 - ph) * .95; ctx.strokeStyle = '#f4f8f2'; ctx.fillStyle = 'rgba(230,238,232,.35)'; ctx.beginPath(); ctx.arc(bx, by - ph * 2, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } ctx.restore(); }
  return MiniGame(cfg, onWin);
};

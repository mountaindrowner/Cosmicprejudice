// Chapter XVI: The Number of Horses. The yard of the inn at Lambton is boiling a little. The landlady has three pails, and four horses to count.
'use strict';
DATA.scenes.push('pa_horse', 'pa_horse2', 'pa_pail', 'pa_puddle0', 'pa_big', 'pa_trough', 'pa_trough_up');
GAMES.pails = onWin => {
  // where the puddles are (the third: the other way about), the large one, where the pails stand, and the trough
  const SPOTS = [[64, 136], [154, 158, 1], [54, 192, 1], [170, 266], [56, 304], [158, 322, 1]], BIG = [84, 244], HOME = [[20, 366], [47, 368], [33, 349]], TROUGH = [172, 362];
  const RATTLE = 3.1, TOP = 62, OUT = 418, STOP = 150;
  const lane = y => 106 + 38 * Math.exp(-Math.pow((y - 244) / 58, 2)); // the way out goes round the large one
  let P, pails, horse, out, over, strikes, next, big, trough, told, said1, done, steam, drops, first, bigOver;
  const C = Chat(), limit = G => G.kind >= 1.4 ? 5 : 4;
  const puff = (x, y, n = 1, v = 1) => { for (let i = 0; i < n; i++) steam.push({ x: x + rnd(-9, 9), y: y + rnd(-3, 3), vx: rnd(-7, 7) * v, vy: rnd(-34, -16) * v, t: 0, life: rnd(.6, 1.2), r: rnd(3, 6) * v }); };
  const spit = (x, y, n) => { for (let i = 0; i < n; i++) drops.push({ x, y, vx: rnd(-46, 46), vy: rnd(-70, -24), t: 0 }); };
  const free = () => pails.find(p => !p.busy);
  const send = (p, x, y, on) => { p.busy = true; p.on = on; p.fx = p.x; p.fy = p.y; p.tx = x; p.ty = y; p.t = 0; p.there = false; };
  const home = p => { p.busy = false; p.on = null; p.fx = p.x; p.fy = p.y; p.tx = p.hx; p.ty = p.hy; p.t = 0; p.there = false; };
  const cfg = {
    id: 'pails', title: 'The Number of Horses', music: 'run', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Four horses are wanted for the carriage. The yard is boiling a little.', rows: [
      [(x, y, t) => { img('nd_street', x - 25 - 50, y - 22 - 200, {}); const u = (t % 2) / 2; img('pa_puddle0', x - 15, y - 9); bubbles(x, y + 3, 12, 6, clamp(u * 2, 0, 1), t); if (u > .5) { img('pa_pail', x - 12, y - 20 + Math.max(0, .62 - u) * 90); } else tapping(x + 6, y + 2, t); }, 'When a puddle BOILS, TOUCH it. A pail goes over it.'],
      [(x, y, t) => { img('nd_street', x - 25 - 50, y - 22 - 250, {}); for (let i = 0; i < 3; i++) img('pa_pail', x - 24 + i * 12 + (i === 1 ? Math.sin(t * 40) * .8 : 0), y - 12 + (i === 1 ? -5 : 2)); }, 'There are only THREE pails. Leave the quiet puddles alone.'],
      [(x, y, t) => { img('nd_street', x - 25 - 80, y - 22 - 180, {}); const u = (t % 2.4) / 2.4; const hy = y - 26 + (u < .5 ? u * 22 : (1 - u) * 22); ctx.save(); ctx.imageSmoothingEnabled = true; img('pa_horse', x - 16, hy, { s: .5 }); ctx.restore(); img('pa_puddle0', x + 1, y + 6, { s: .7 }); if (u > .4) for (let i = 0; i < 3; i++) softly(x + 12 + i * 3, y + 10 - ((t * 20 + i * 7) % 18), 5, 5, '240,240,232', .55); }, 'If one BOILS OVER, the horse goes in again.'],
    ] },
    get hint() { return bigOver >= 2 ? 'The LARGE puddle is too large for a pail. TOUCH the TROUGH, and that goes over it.' : 'TOUCH a puddle as soon as it begins to bubble. Leave the quiet ones alone, and a pail will be free.'; },
    winText: 'The carriage was at the door in five minutes. The pails were left where they were.',
    score: { hi: false, marks: [1, 0], how: 'let nothing boil over.', get: () => ({ v: strikes, text: strikes ? `Four horses out; it boiled over ${strikes === 1 ? 'once' : strikes === 2 ? 'twice' : strikes + ' times'}` : 'Four horses out, and nothing boiled over' }) },
    near: () => out ? `${['', 'One horse', 'Two horses', 'Three horses'][out]} had been got out.` : 'Not one horse had been got out.',
    init(G) {
      P = SPOTS.map(([x, y, flip]) => ({ x, y, flip, k: 'still', t: 0, T: 4, snd: 0 })); pails = HOME.map(([x, y]) => ({ x, y, hx: x, hy: y, tx: x, ty: y, fx: x, fy: y, t: 1, busy: false, on: null, there: true }));
      horse = { i: 0, k: 'wait', y: TOP, t: -1.6, w: 0 }; out = over = strikes = told = said1 = done = first = bigOver = 0; next = 2.2; big = { k: 'still', t: 0, T: 11, snd: 0 }; trough = { k: 'home', t: 0 }; steam = []; drops = [];
      G.dbg = () => ({ out, strikes, horse: { k: horse.k, y: Math.round(horse.y), i: horse.i }, P: P.map(p => [p.x, p.y, p.k, +p.t.toFixed(2), +p.T.toFixed(2)]), free: pails.filter(p => !p.busy).length, big: { k: big.k, t: +big.t.toFixed(2) }, told, trough: trough.k, BIG, TROUGH, done });
    },
    start() { C.say('HOST', 'Four horses for the gentleman, Tom.'); },
    update(G, dt) {
      C.update(dt);
      for (const s of steam) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; } steam = steam.filter(s => s.t < s.life);
      for (const d of drops) { d.t += dt; d.vy += 190 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } drops = drops.filter(d => d.t < .6);
      for (const p of pails) if (!p.there) { p.t += dt / .2; const u = clamp(p.t, 0, 1); p.x = lerp(p.fx, p.tx, u); p.y = lerp(p.fy, p.ty, u) - Math.sin(u * Math.PI) * 16; if (u >= 1) { p.there = true; if (p.busy) landed(G, p); } }
      if (done) { if (!C.busy()) G.win(); return; }
      // a puddle begins
      const going = horse.k === 'out';
      if (going && (next -= dt) <= 0) {
        const q = P.filter(p => p.k === 'still'), boiling = P.filter(p => p.k === 'boil').length, most = [1, 2, 3, 3][out];
        if (q.length && boiling < most) { const p = pick(q); p.k = 'boil'; p.t = 0; p.snd = 0; p.T = ([4.4, 3.5, 2.9, 3][out] + (first ? 0 : 3)) * G.kind; if (!first) { first = 1; G.after(1.1, () => C.say('HOST', 'Never mind that. It does it in wet weather.')); } }
        next = [3.4, 2.3, 1.55, 1.9][out] * rnd(.8, 1.2) * (G.kind > 1 ? 1.15 : 1);
      }
      for (const p of P) {
        p.t += dt;
        if (p.k === 'boil') { const u = p.t / p.T; if ((p.snd -= dt) <= 0) { p.snd = lerp(.42, .12, u); AU.sfx('plop', .1 + .22 * u, 1.3 + u * .7); } if (Math.random() < dt * (2 + u * 9)) puff(p.x, p.y - 3, 1, .5 + u * .6); if (u >= 1) boilOver(G, p, p.x, p.y); }
        else if (p.k === 'pail') { const on = pails.find(q => q.on === p); if (on && on.there) { const u = p.t / p.len; if ((p.snd -= dt) <= 0 && p.hot) { p.snd = .13 + u * .22; AU.sfx('knock1', .2 * (1 - u), 1.9 + rnd(.4)); } if (p.hot && Math.random() < dt * 7 * (1 - u)) puff(p.x + pick([-11, 11]), p.y + 2, 1, .45); if (u >= 1) { p.k = 'still'; p.t = 0; home(on); if (p.hot) AU.sfx('cardput', .4, .8); } } else p.t = 0; }
        else if (p.k === 'over' && p.t > 1.3) { p.k = 'still'; p.t = 0; }
      }
      // the large one, when three are out
      if (big.k === 'boil') {
        // it waits while the trough is on its way
        if (trough.k === 'home') big.t += dt; const u = big.t / big.T; if ((big.snd -= dt) <= 0) { big.snd = lerp(.3, .1, u); AU.sfx('plop', .2 + .25 * u, .8 + u * .5); } if (Math.random() < dt * (5 + u * 12)) puff(BIG[0] + rnd(-16, 16), BIG[1] - 4, 1, .8 + u * .5);
        if (!told && big.t > 3.2) tell(); if (u >= 1) { boilOver(G, null, BIG[0], BIG[1], 2); big.t = 0; AU.sfx('boil', .5); }
      } else if (big.k === 'trough' && Math.random() < dt * 2.5) puff(BIG[0] + pick([-30, 30]), BIG[1] + 4, 1, .5);
      if (trough.k === 'fly') { trough.t += dt / .65; if (trough.t >= 1) { trough.k = 'on'; big.k = 'trough'; AU.sfx('land', .9, .7); AU.sfx('stamp', .6, .8); shake(1.6, .25); cheer('', BIG[0], BIG[1], 4); G.learned(); } }
      // the horse
      const h = horse; h.t += dt;
      if (h.k === 'wait') { if (h.t > 0 && !P.some(p => p.k === 'over') && over <= 0) { h.k = 'out'; h.y = TOP; h.t = 0; } }
      else if (h.k === 'out') { h.y += 31 * dt; h.w += dt; if ((h.step = (h.step || 0) - dt) <= 0) { h.step = .3; AU.sfx('bootstep', .13, .7 + (h.w * 3.3 % 2 < 1 ? .1 : 0)); }
        if (out === 3 && big.k !== 'trough' && h.y >= STOP) { h.y = STOP; h.k = 'stand'; }
        if (h.y > OUT) { out++; C.say('HOST', ['That is one.', 'Two. Mind the grey.', 'Three.', 'And four.'][out - 1], { now: 1 }); AU.sfx('good', .6, 1 + out * .1); pop(['One', 'Two', 'Three', 'Four'][out - 1], 108, 330, GOLD, 1.5);
          if (out === 4) { done = 1; C.say('HOST', 'There. And not five minutes lost.'); for (const p of P) if (p.k === 'boil') p.k = 'still'; }
          else { h.i++; h.k = 'wait'; h.t = -1.3; h.y = TOP; if (out === 3) { big.k = 'boil'; big.t = 0; big.T = 12 * G.kind; big.snd = 0; AU.sfx('boil', .5); } } } }
      else if (h.k === 'stand') { if (big.k === 'trough') h.k = 'out'; }
      else if (h.k === 'shy') { if (h.t > .55) { h.k = 'in'; h.t = 0; } }
      else if (h.k === 'in') { h.y -= 78 * dt; h.w += dt * 1.6; if (h.y <= TOP - 6) { h.k = 'wait'; h.t = -1.2; } }
      over = Math.max(0, over - dt);
      // a touch
      if (tapped() && !(inp.y < 22 && inp.x > W - 30)) touch(G, inp.x, inp.y);
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), intro = G.state === 'intro';
      img('nd_street', 0, 0);
      Guests.draw('lady3', 21, 152, { tall: 50, dir: C.now ? 'SE' : 'E' });
      // puddles
      for (const p of P) {
        const b = p.k === 'boil' ? p.t / p.T : 0, j = b ? Math.sin(T * 40) * b * .8 : 0;
        if (b) softly(p.x, p.y, 24, 16, '236,240,230', .12 + .2 * b);
        img('pa_puddle0', p.x - 15 + j, p.y - 12, { flip: p.flip });
        if (p.k === 'boil') { bubbles(p.x, p.y, 12, 7, b, T + p.x); arc(p.x, p.y, 19, b); }
        if (p.k === 'over') { const u = p.t / 1.3; softly(p.x, p.y - 8 - u * 22, 22 + u * 12, 18 + u * 12, '244,244,236', .75 * (1 - u)); }
      }
      { const b = big.k === 'boil' ? big.t / big.T : 0, j = b ? Math.sin(T * 36) * (.4 + b * .8) : 0;
        if (big.k !== 'trough' && trough.k !== 'on') { img('pa_big', BIG[0] - 28 + j, BIG[1] - 22); if (big.k === 'boil') { bubbles(BIG[0], BIG[1], 22, 13, .5 + b * .5, T, 16); arc(BIG[0], BIG[1], 33, b); } } }
      const tu = trough.k === 'fly' ? ease(clamp(trough.t, 0, 1)) : trough.k === 'on' ? 1 : 0;
      if (trough.k !== 'home') { const x = lerp(TROUGH[0], BIG[0], tu), y = lerp(TROUGH[1], BIG[1], tu) - Math.sin(tu * Math.PI) * 30, r = trough.k === 'on' ? Math.sin(T * 31) * .7 : 0; if (tu > .4) softly(BIG[0], BIG[1] + 14, 34, 7, '8,6,4', .5 * tu); img(tu > .45 ? 'pa_trough_up' : 'pa_trough', x - 32 + r, y - 17); }
      // the horse, and the boy on him
      const h = horse;
      if (intro || h.k !== 'wait') {
        const y = intro ? 214 : h.y, x = lane(y) + (h.k === 'shy' ? Math.sin(h.t * 34) * 2 : 0), walking = h.k === 'out' || h.k === 'in', bob = walking ? Math.abs(Math.sin(h.w * 10.4)) * 1.6 : 0, a = clamp((y - TOP + 8) / 16, 0, 1), im = IMG[h.i === 1 ? 'pa_horse2' : 'pa_horse'];
        if (im) { softly(x, y - 1, 13, 4, '6,4,2', .5 * a); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (h.k === 'shy') ctx.rotate(Math.sin(h.t * 20) * .09); ctx.drawImage(im, -14, -80 - bob - (h.k === 'shy' ? 4 : 0)); ctx.restore(); }
      }
      // the pails, the nearer over the farther
      for (const p of [...pails].sort((a, b) => a.y - b.y)) { const on = p.busy && p.there && p.on && p.on.k === 'pail' && p.on.hot, u = on ? 1 - p.on.t / p.on.len : 0; if (!p.there || p.busy) softly(p.tx, p.ty + 9, 12, 3.5, '6,4,2', .4); img('pa_pail', p.x - 12.5 + (on ? Math.sin(T * 47) * 1.5 * u : 0), p.y - 15 - (on ? Math.abs(Math.sin(T * 23)) * 2.4 * u : 0)); }
      if (trough.k === 'home') { const lit = told && big.k === 'boil'; if (lit) softly(TROUGH[0], TROUGH[1], 44, 26, '255,214,130', .3 + .2 * Math.sin(T * 6)); img('pa_trough', TROUGH[0] - 32, TROUGH[1] - 17); }
      for (const s of steam) softly(s.x, s.y, s.r * (1 + s.t), s.r * (1 + s.t), '240,240,232', .5 * (1 - s.t / s.life));
      for (const d of drops) rect(d.x, d.y, 1.5, 1.5, '#e8eee6', 1 - d.t / .6);
      if (G.state !== 'play') return;
      count(`Horses out: ${out} of 4`, 8); if (strikes) count(`Boiled over: ${strikes}`, 112);
      if (C.now) C.draw(8, 23, W - 16);
      const say = (s, o) => alarm(s, C.now ? 62 : 28, o || { fill: '#33291a', color: '#ffe6b0' });
      const lit = told && big.k === 'boil' && trough.k === 'home';
      if (lit) { say('TOUCH the TROUGH.'); tapping(TROUGH[0], TROUGH[1] - 4, TIME); }
      else if (G.teach) { const p = P.find(p => p.k === 'boil'); if (p) { say('TOUCH the puddle that is boiling.'); tapping(p.x + 4, p.y + 2, TIME); } }
    },
  };
  // bubbles, rising and breaking: n of them over an ellipse, more and larger as it gets on
  function bubbles(x, y, rx, ry, b, t, n = 8) {
    ctx.save(); ctx.lineWidth = .8;
    for (let i = 0; i < n; i++) { if (i / n > .25 + b) break; const ph = (t * (1.6 + b * 2.4) + i * .37) % 1, a = i * 2.4, bx = x + Math.cos(a) * rx * (.3 + (i * .61 % .7)), by = y + Math.sin(a) * ry * (.3 + (i * .37 % .7)), r = (1 + b * 2.2) * (.4 + ph * .8);
      ctx.globalAlpha = (1 - ph) * .95; ctx.strokeStyle = '#f4f8f2'; ctx.fillStyle = 'rgba(230,238,232,.35)'; ctx.beginPath(); ctx.arc(bx, by - ph * 2, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  // how long it has: a ring that closes
  function arc(x, y, r, u) { ctx.save(); ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * .62, 0, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = u > .7 ? (Math.sin(TIME * 18) > 0 ? '#ff6a50' : '#ffb09a') : '#ffd070'; ctx.beginPath(); ctx.ellipse(x, y, r, r * .62, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(u, 0, 1)); ctx.stroke(); ctx.restore(); }
  function tell() { if (told) return; told = 1; C.say('HOST', 'That one wants the trough.', { now: 1 }); }
  function boilOver(G, p, x, y, v = 1) {
    strikes++; over = 1.3; if (p) { p.k = 'over'; p.t = 0; } else bigOver++; puff(x, y, 9 * v, 1.3 * v); spit(x, y, 12 * v); AU.sfx('hush', .8, .7); AU.sfx('splash1', .7, .9); shake(1.6 * v, .35); pop('It has boiled over!', clamp(x, 60, W - 60), y - 22, '#ffb09a', 1.2);
    const h = horse, back = h.k === 'out' || h.k === 'stand'; if (back) { h.k = 'shy'; h.t = 0; AU.sfx('stamp', .7, 1.2); }
    if (strikes >= limit(G)) { C.clear(); return G.after(.9, () => G.fail('The horses would not come out again. The carriage was ordered for the morning.')); }
    if (back && (!said1 || (strikes === 3 && !C.busy()))) { said1 = 1; C.say('HOST', 'Take him in again, Tom, till it has done.', { now: 1 }); }
  }
  function landed(G, p) {
    const s = p.on;
    if (s === big) { AU.sfx('land', .7, 1.3); G.after(.28, () => { home(p); p.fy = p.y; spit(BIG[0], BIG[1], 8); AU.sfx('splash2', .5, 1.2); pop('Too large for a pail.', BIG[0] + 20, BIG[1] - 26, '#ffd8b0', 1.2); tell(); }); return; }
    AU.sfx('land', .7, 1.5); AU.sfx('cardput', .6, .7); s.t = 0; s.snd = 0;
    if (s.hot) { cheer('', s.x, s.y - 4, clamp(Math.round(4 - s.left * 4), 0, 5)); G.learned(); }
  }
  function touch(G, x, y) {
    const d = (p, q) => Math.hypot(p[0] - x, (p[1] - y) * 1.2);
    if (trough.k === 'home' && Math.abs(x - TROUGH[0]) < 40 && Math.abs(y - TROUGH[1]) < 24) {
      if (big.k === 'boil') { trough.k = 'fly'; trough.t = 0; AU.sfx('chairscrape', .7, .8); tell(); } else pop('The trough is not wanted yet.', 150, 330, '#ffd8b0'); return;
    }
    if (big.k !== 'trough' && trough.k === 'home' && Math.abs(x - BIG[0]) < 30 && Math.abs(y - BIG[1]) < 23 && !P.some(p => p.k === 'boil' && d([p.x, p.y]) < 20)) {
      if (big.k === 'still') return pop('That one is quiet.', BIG[0] + 16, BIG[1] - 24, '#ffd8b0');
      const q = free(); if (!q || pails.some(q => q.on === big)) return tell(); return send(q, BIG[0], BIG[1] - 4, big);
    }
    const near = P.map(p => [d([p.x, p.y]) - (p.k === 'boil' ? 8 : 0), p]).sort((a, b) => a[0] - b[0])[0]; if (near[0] > 23) return; const p = near[1];
    if (p.k === 'pail' || p.k === 'over') return;
    const q = free(); if (!q) { pop('No pail to spare!', clamp(p.x, 56, W - 56), p.y - 20, '#ffb09a', 1.15); AU.sfx('ui_bad', .5); return; }
    const hot = p.k === 'boil'; p.left = hot ? 1 - p.t / p.T : 0; p.k = 'pail'; p.hot = hot; p.len = hot ? RATTLE : 2.2; p.t = 0; send(q, p.x, p.y - 3, p);
    if (!hot) pop('Nothing under that one.', clamp(p.x, 62, W - 62), p.y - 20, '#ffd8b0');
  }
  return MiniGame(cfg, onWin);
};

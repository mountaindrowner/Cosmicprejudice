// Chapter XIV: The Sea Stood Up. Kitty was not there, and goes over it in her own way: how far she would have gone, and what she would have brought back.
'use strict';
GAMES.sea = onWin => {
  const Y0 = 152, Y1 = 356, OUT = .15, BACK = .37; // the far end of the street, and the beach; how fast she goes, and how fast she comes back
  const WALKS = [8.5, 5.4, 7.2, 4.4, 6.2], CROWD = [0, 1.06, .84, .58, .30]; // how long it stands (more or less); and how far off somebody is
  const LOOT = [[1, ['gr_cup', 'lu_spoon', 'gr_bell']], [2, ['k_teacoffee', 'rl_shoe', 'k_yesmama']], [3, ['teapot', 'k_reel', 'lm_lamp']], [5, ['k_meadow', 'k_yesmama', 'teapot']], [8, ['k_everybody', 'k_ceremonies', 'k_everybody']]];
  const sizeOf = { gr_cup: 30, lu_spoon: 34, gr_bell: 32, rl_shoe: 30, teapot: 42, lm_lamp: 40 };
  let n = 0, k = 'stand', t = 0, u = 0, face = 1, carry = [], total = 0, lost = 0, walks = 0, items = [], T0 = 0, sign = 0, front = Y0, homeT = 0, knock = 0, knocked = 0, step = 0, gent = 1.2, drips = [], shade = 0, wet = 0, bigk = 0, bob = 0, moved = 0, far = 0, seen = 0;
  const C = Chat(), py = v => Y0 + (Y1 - Y0) * Math.pow(1 - v, 1.45), ps = v => lerp(.27, 1, Math.pow(1 - v, 1.45)), px = (v, side) => lerp(108, 113, v) + side * lerp(52, 11, 1 - Math.pow(1 - v, 1.3));
  const worth = () => carry.reduce((s, c) => s + c.v, 0), LEAN = G => 2.1 * G.kind;
  function lay(G) { T0 = WALKS[n] + (n ? rnd(-.6, .6) : 0); sign = 0; t = 0; k = 'stand'; front = Y0; shade = 0; carry = []; knocked = 0; knock = 0; homeT = 0; moved = far = 0; gent = CROWD[n] || 9; items = LOOT.map(([v, p], i) => ({ v, pic: p[(n + i) % p.length], u: .2 + i * .16, side: (i + n) % 2 ? 1 : -1, got: 0 })); }
  const cfg = {
    id: 'sea', title: 'The Sea Stood Up', music: 'meadow', amb: 'wind', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Kitty was not there. This is how she would have done it.', rows: [
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#26403e'); Guests.draw('kitty', x - 6, y + 20 - (q % 2) * 8, { tall: 36 - (q % 2) * 6, dir: 'N', walk: q * 1.6 }); glove(x + 13, y - 2, 1, .6); }, 'HOLD to walk out and pick things up. Farther out, they are BETTER.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#26403e'); Guests.draw('kitty', x - 6, y + 12 + (q % 1.2) * 9, { tall: 30 + (q % 1.2) * 7, dir: 'S', walk: q * 3 }); glove(x + 13, y + 2 + Math.abs(Math.sin(q * 2.4)) * 5); }, 'LET GO, and she runs back with them.'],
      [(x, y, q) => { const im = IMG.se_wall; if (im) ctx.drawImage(im, 40, 0, 150, 130, x - 25, y - 24, 50, 44 + Math.sin(q * 2) * 5); }, 'When the sea DRIPS, it is going to sit down. Be back before it does.'],
    ] },
    hint: 'Turn back when you hear the bells.',
    winText: 'Kitty went over it again that night, and brought back a great deal more. She could not account for the gentleman.',
    score: { hi: true, marks: [48, 88], how: 'go nearly to the yellow house, and turn back when the bells ring.', get: () => ({ v: total, text: `${total} worth of things out of the sea` }) },
    init(G) { lay(G); G.dbg = () => ({ n, k, t, u, sign, T0, total, carry: worth(), front, lean: LEAN(G), knocked }); },
    start() { C.say('LYDIA', 'Come along! It is only the sea.'); },
    update(G, dt) {
      C.update(dt); const held = inp.down && inp.grace <= 0; bob += dt; bigk = Math.max(0, bigk - dt * 2.5); wet = Math.max(0, wet - dt);
      for (const d of drips) { d.v += 170 * dt; d.y += d.v * dt; } drips = drips.filter(d => d.y < d.to || (AU, false));
      if (k === 'stand' || k === 'lean') {
        // the first time, the sea waits for her; and once she is home again nobody is kept waiting
        if (moved || n) t += dt; far = Math.max(far, u); const safe = moved && u <= 0; if (safe) homeT += dt; if (safe && homeT > .7 && t < T0 + 1) t = T0 + 1;
        if (held && !(safe && homeT > .05)) { const was = u; u = Math.min(.965, u + OUT * dt); moved = 1; face = 1; if (u < .965) step += dt; if (was < .2 && u >= .2) G.learned(); }
        else if (u > 0) { u = Math.max(0, u - BACK * dt); face = -1; step += dt * 1.9; if (u <= 0) bank(G); }
        if ((face > 0 ? held && u < .965 : u > 0) && Math.floor(step * 3.2) !== Math.floor((step - dt * (face > 0 ? 1 : 1.9)) * 3.2)) AU.sfx('splash1', .16, rnd(1.4, 1.8));
        for (const q of items) if (!q.got && Math.abs(q.u - u) < .02 && u > .05) { q.got = 1; carry.push(q); AU.sfx('good', .5, 1 + carry.length * .12); burst(px(q.u, q.side), py(q.u) - 10, 9, '#ffe6a8'); pop(`+${q.v}`, px(u, 0), Math.max(100, py(u) - 86 * ps(u) - 18) - 20, GOLD, 1.2); bigk = 1; }
        if (u >= .96 && held && !knocked) { knock += dt; if (knock > .35 && knock - dt <= .35) { AU.sfx('knock3', .9); } if (knock > 1.15) { knocked = 1; carry.push({ v: 12, pic: null }); pop('Nobody came. +12', W / 2, 142, GOLD, 1.3); if (!seen) { seen = 1; C.say('KITTY', 'And there was the yellow house.', { now: 1 }); } } }
        if (sign < 1 && t > T0) { sign = 1; AU.sfx('plop', .9, 1.3); }
        if (sign < 2 && t > T0 + 1.25) { sign = 2; for (const q of [0, .42, .84]) G.after(q, () => AU.sfx('clink', .8, .55)); }
        if (sign < 3 && t > T0 + 2.4) { sign = 3; k = 'lean'; AU.sfx('rumble', .5); if (u > .1) C.say('LYDIA', 'La! It is sitting down!', { now: 1 }); }
        if (sign && Math.random() < dt * (sign > 1 ? 34 : 15)) { const x = rnd(8, W - 8); drips.push({ x, y: rnd(20, 60), v: 0, to: Y0 + rnd(4, 60) }); }
        shade = lerp(shade, k === 'lean' ? 1 : sign > 1 ? .35 : 0, Math.min(1, dt * 1.6)); if (k === 'lean') shake(.6, .1);
        if (t > T0 + 2.4 + LEAN(G)) { k = 'down'; t = 0; AU.sfx('splash2', 1, .6); AU.sfx('thunder', .7, .8); shake(3, .7); }
        gent -= dt * .012;
      } else if (k === 'down') {
        t += dt; front = lerp(Y0, H + 40, easeOut(clamp(t / .75, 0, 1))); if (u > 0 && front > py(u) && !wet) { wet = 9; walks++; const w = worth(); lost += w; carry = []; u = 0; moved = 0; AU.sfx('ui_bad', .8); if (w) pop('Everything is wet.', W / 2, 220, '#ffc8b0', 1.3); C.say('KITTY', 'I should not have minded the bonnet.', { now: 1 }); }
        if (t > 1.5) { k = 'up'; t = 0; } }
      else if (k === 'up') { t += dt; front = lerp(H + 40, Y0, ease(clamp(t / 1.1, 0, 1))); if (t > 1.15) { wet = 0; n++; if (n >= WALKS.length) { n = 4; k = 'end'; return total ? G.win() : G.fail('Kitty came home from Brighton with nothing whatever. She had not been there, and it was still thought very careless of her.'); } u = 0; face = 1; lay(G); if (n === 1) C.say('KITTY', 'I should have gone a great deal farther than Lydia.', { now: 1 }); if (n === 3) C.say('LYDIA', 'Denny says it never does it twice.', { now: 1 }); } }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), lean = k === 'lean' ? ease(clamp((t - T0 - 2.4) / LEAN(G), 0, 1)) : 0;
      rect(0, 0, W, H, '#c3cdc6'); sea(T, lean, Y0 + 4, false);
      img('se_street', 0, Y0 - 62 + 60, { w: W, h: H }); // the street, from where the stalls are
      { const g = ctx.createLinearGradient(0, Y0 - 4, 0, Y0 + 70); g.addColorStop(0, 'rgba(38,84,86,.85)'); g.addColorStop(1, 'rgba(38,84,86,0)'); ctx.fillStyle = g; ctx.fillRect(0, Y0 - 4, W, 80); }
      const im = IMG.se_house; if (im) { softly(113, Y0 + 6, 54, 9, '4,12,14', .7); ctx.save(); ctx.filter = 'saturate(.85) brightness(.92)'; ctx.drawImage(im, 113 - im.width * .29, Y0 + 7 - im.height * .58, im.width * .58, im.height * .58); ctx.restore(); if (knock > .3) softly(107, Y0 - 3, 7, 9, '255,220,120', .5); }
      for (let i = 0; i < 9; i++) { const v = .05 + i * .1, y = py(v), a = .12 + .12 * Math.sin(T * 1.7 + i * 2); rect(px(v, i % 2 ? .6 : -.5) - 9 * ps(v), y, 20 * ps(v), 1, '#cfe8e0', a); } // it is still wet
      const all = items.filter(q => !q.got).map(q => ({ y: py(q.u), f: () => thing(q, T) })); all.push({ y: py(u) + .1, f: () => kitty(T) });
      if (gent < .97 && gent > -.2) all.push({ y: py(Math.max(0, gent)), f: () => { const v = Math.max(0, gent); Guests.draw('nobody', px(v, .42), py(v), { tall: 92 * ps(v), dir: 'S', walk: T * .5, filter: `brightness(${lerp(.75, .35, v)}) saturate(.4)` }); } });
      if (k !== 'down' || front < H) all.sort((a, b) => a.y - b.y).forEach(o => o.f());
      if (shade > .01) { const g = ctx.createLinearGradient(0, Y0 - 30, 0, H); g.addColorStop(0, `rgba(4,18,22,${.72 * shade})`); g.addColorStop(clamp(.25 + lean * .7, 0, 1), `rgba(4,18,22,${.5 * shade})`); g.addColorStop(1, 'rgba(4,18,22,0)'); ctx.fillStyle = g; ctx.fillRect(0, Y0 - 30, W, H); }
      if (lean > 0) sea(T, lean, Y0 + 4 + lean * 26, true);
      if (front > Y0 + 2) sea(T, 1, front, true);
      for (const d of drips) rect(d.x, d.y, 1.4, 4, '#e4f4ee', .85);
      if (k !== 'down') Guests.draw('lydia', 30, 374, { tall: 88, dir: lean > 0 ? 'S' : 'NE' });
      if (G.state !== 'play') return;
      count(`Walk ${n + 1} of 5`, 8); { const s = `Brought back: ${total}`, w = measure(s, { size: 10.5 }); count(s, W - 40 - w); }
      if (C.now) C.draw(8, 24, W - 16); const say = (s, bad) => alarm(s, C.now ? 62 : 32, bad ? {} : { fill: '#1f3634', color: '#d8f0e6' });
      if (k === 'lean' && u > 0) say(held() ? 'It is LEANING! LET GO!' : 'RUN!', 1); else if (k === 'lean') say('Safe. It is sitting down.');
      else if (k === 'stand' && knocked && face > 0 && u > .9) say('Nobody is in. LET GO, and run!', 1); else if (k === 'stand' && sign === 2 && u > 0) say('The bells are ringing under it.', n < 1); else if (k === 'stand' && sign === 1 && u > 0) say('It is DRIPPING.');
      else if (k === 'stand' && !moved) say(n ? 'It has stood up again. HOLD to go.' : 'HOLD to walk out.'); else if (k === 'stand' && u > 0 && n === 0) say(carry.length ? 'Farther out, or LET GO and run back?' : 'Keep holding...');
      if (carry.length && u > 0) { const y = py(u) - 86 * ps(u) - 18; tag(`${worth()} in her apron`, px(u, 0), Math.max(100, y), { size: 11.5 + bigk * 2, color: '#ffe0a0' }); }
      if (G.teach && !moved && !inp.down && k === 'stand') coachHold(150, 300);
    },
  };
  const held = () => inp.down && inp.grace <= 0;
  function coachHold(x, y) { glove(x, y + Math.max(0, Math.sin(TIME * 3)) * 3, 1, .5 + .5 * Math.sin(TIME * 6)); }
  function bank(G) { if (!moved) return; if (far < .19) { moved = far = 0; face = 1; return; } // she only put her foot out: that was not a walk
    walks++; homeT = 0; const w = worth(); if (w) { total += w; if (w >= 19) grand('Much admired!', `${w} in one walk`, 240); else cheer(`+${w}`, 108, 262, Math.min(6, carry.length)); if (n === 0) C.say('KITTY', 'I should have come back directly.', { now: 1 }); } carry = []; }
  function thing(q, T) { const s = ps(q.u), im = IMG[q.pic]; if (!im) return; const h = (sizeOf[q.pic] || 40) * s, k2 = h / Math.max(im.width, im.height), x = px(q.u, q.side), y = py(q.u); softly(x, y, 13 * s, 4 * s, '2,10,10', .6); softly(x, y - h * .4, 17 * s, 15 * s, '255,236,170', .16 + .1 * Math.sin(T * 3 + q.v)); turned(q.pic, x, y + 1, { s: k2, ay: 1, rot: q.pic === 'lu_spoon' ? .9 : 0 }); }
  function kitty(T) { if (wet && k !== 'stand') return; const s = ps(u), run = u > 0 && (face < 0 || held()); Guests.draw('kitty', px(u, 0), py(u), { tall: 90 * s, dir: u <= 0 ? (moved ? 'S' : 'N') : face > 0 ? 'N' : 'S', walk: run ? step * 1.6 : undefined }); }
  function sea(T, lean, bot, over) { // the sea, upright. When it leans it is nearer, and darker underneath
    const im = IMG.se_wall; if (!im) return; const top = 14 + Math.sin(T * .7) * 1.5 - lean * 14, h = bot - top; ctx.save();
    for (let j = 0; j < h; j += 3) { const v = j / h, sy = Math.min(184, v * 184), dx = Math.sin(j * .06 + T * 1.1) * 3 + Math.sin(j * .13 - T * 1.9) * 1.5; ctx.drawImage(im, 60 + ((T * 2.2) % 60), sy, 200, 3, -8 + dx - lean * 10, top + j, W + 16 + lean * 20, 3.6); }
    if (!over) { for (let i = 0; i < 6; i++) { const x = ((i * 53 + T * (6 + i * 2)) % 280) - 32, y = 44 + ((i * 37) % 84); turned('fi_trout', x, y + Math.sin(T + i) * 3, { s: .13 + (i % 3) * .06, flip: true, a: .34, filter: 'brightness(.1)' }); }
      if (n >= 2 && IMG.run_eye) { const o = clamp(Math.sin(T * .5 + n) * 1.6 - .5, 0, 1); if (o > 0) turned('run_eye', 58, 74, { s: 1.2, ky: o, a: .30 }); } }
    if (over) { const g = ctx.createLinearGradient(0, bot - 26, 0, bot + 8); g.addColorStop(0, 'rgba(226,240,232,0)'); g.addColorStop(.8, 'rgba(226,240,232,.75)'); g.addColorStop(1, 'rgba(226,240,232,0)'); ctx.fillStyle = g; ctx.fillRect(0, bot - 26, W, 34); for (let i = 0; i < 150; i++) { const r = Math.sin(i * 127.1) * 43758.5, a = r - Math.floor(r), r2 = Math.sin(i * 311.7) * 9631.3, b = r2 - Math.floor(r2), x = (a * W + Math.sin(T * 2 + i) * 5 + W) % W, y = bot - 5 + Math.sin(x * .07 + T * 3) * 4 + Math.sin(x * .19 - T * 5) * 2 - b * b * 20; rect(x, y, 2 + b * 3, 1.4 + a, a > .4 ? '#eef8f2' : '#a8ccc4', .9 - b * .5); } }
    ctx.restore();
  }
  return MiniGame(cfg, onWin);
};

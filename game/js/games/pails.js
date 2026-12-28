// Chapter XVI: The Number of Horses. Elizabeth must go home to Lydia, and four horses are to be got across the yard of the inn to the carriage. Over the yard is the long
// window of the room where she has told Mr. Darcy everything. He walks up and down; he stops; he turns round; and whenever he does that, every puddle in the yard boils.
// Everything is seen from the side: the lit window above, the wet stones below, and the horse between them. The last horse has had enough of it, and will not stop at all.
'use strict';
DATA.scenes.push('hy_yard', 'hy_bars', 'hy_boil', 'hy_bay', 'hy_grey', 'hy_dark', 'hy_chest');
// ---------- the yard, which the story uses as well ----------
const Yard = (() => {
  const PUD = [[180, 350, 30], [335, 352, 31], [490, 350, 30]], WIDE = 600, LANE = 354, LIFT = [[0, 137]]; // where the water lies: across, down, half as wide
  const FR = { stand: [0], trot: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], gallop: [1, 2, 3, 4, 5, 6, 7, 8] }, REAR = { hy_chest: 17 };
  // kind: which horse; act: what he is doing; u: how far through it (once round is 1)
  function horse(kind, act, u, x, y, o = {}) {
    const im = IMG[kind]; if (!im) return; let f = 0, up = o.up || 0; const s = o.s || .92;
    if (act === 'rear') f = (REAR[kind] || 13) + Math.min(10, Math.floor(clamp(u, 0, .999) * 11)); else if (act === 'jump') f = 9 + Math.min(7, Math.floor(clamp(u, 0, .999) * 8)); else { const L = FR[act] || FR.stand; f = L[Math.floor((u % 1 + 1) % 1 * L.length)]; }
    softly(x, y + 1, 58 * s * (1 - up / 130), 7 * s, '6,5,8', .55 * (o.a === undefined ? 1 : o.a) * (1 - up / 90));
    ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(x, y - up); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.drawImage(im, f % 8 * 160, Math.floor(f / 8) * 144, 160, 144, -80, -138, 160, 144); ctx.restore();
  }
  // heat: 0 quiet, to .5 thinking about it, to 1 boiling. t: the clock
  const HOT = [4, 5, 6, 7, 8, 6];
  function boil(cam, heat, t, only) {
    const im = IMG.hy_boil; if (!im || heat < .04) return;
    PUD.forEach(([x, y, r], i) => { if (only !== undefined && only !== i) return; const X = x - cam; if (X < -90 || X > W + 90) return; const f = heat > .75 ? HOT[Math.floor(t * 9 + i * 2) % 6] : Math.floor(clamp(heat * 7, 0, 3.9));
      if (heat > .75) softly(X, y - 2, 52, 22, '226,236,240', .3); ctx.drawImage(im, f * 128, i * 64, 128, 64, X - 64, y - 38, 128, 64);
      if (heat > .3) for (let k = 0; k < 7; k++) { const u = (t * (.5 + k % 3 * .12) + k * .37 + i * .2) % 1, w = (6 + u * 15) * (heat > .75 ? 1 : .6); softly(X + Math.sin(k * 2.4) * 25 + Math.sin(t * 1.3 + k) * 5 * u, y - 8 - u * 66 * heat, w, w * .8, '228,232,232', .26 * heat * Math.sin(Math.PI * Math.min(1, u * 1.15 + .02))); } });
  }
  // what is behind the glass is drawn by inside(), in the yard's own measure, between the wall and the window-bars
  function draw(cam, t, inside) {
    const im = IMG.hy_yard, bars = IMG.hy_bars; if (!im) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.drawImage(im, -cam, 0);
    if (inside && bars) { ctx.save(); ctx.beginPath(); ctx.rect(0, 18, W, 75); ctx.clip(); inside(); ctx.restore(); ctx.drawImage(bars, -cam, 0); }
    const fl = .5 + .12 * Math.sin(t * 7.3) * Math.sin(t * 3.1); for (const [x, y, r] of [[115, 191, 30], [514, 200, 20], [570, 200, 20]]) softly(x - cam, y, r, r, '255,190,90', fl * .55);
    for (let i = 0; i < 34; i++) { const z = .5 + (i * .618 % 1) * .7, x = ((i * 53.7 - t * 34 * z - cam * (z - .4)) % 250 + 250) % 250 - 14, y = (i * 91.3 + t * 330 * z) % 404 - 12; rect(x, y, .7, 7 * z, '#b8c8d4', .2 * z); } // it has not left off raining
    ctx.restore();
  }
  // somebody in the room above. x: in the yard's measure
  const upstairs = (id, x, cam, o = {}) => Guests.draw(id, x - cam, 124, { tall: id === 'darcy' ? 96 : 90, shadow: false, ...o });
  // the same yard, in the story: it boils; the horse will have nothing to do with it; and there is somebody at the window. lt: how long the line has been going
  let was = '', since = 0;
  function story(t, lt) {
    const id = window.CUT_LINE || '', n = +id.slice(5) || 18; if (id !== was) { was = id; since = t; } const z = .77, cam = 206, y0 = -5, u = lt; rect(0, 0, W, H, '#0b0907');
    const heat = n < 18 ? 0 : n === 18 ? clamp((u - .9) * .8, 0, 1) : 1, w = (W / z), c = cam - (w - W) / 2; ctx.save(); ctx.translate(0, y0); ctx.scale(z, z); const W0 = w;
    ctx.beginPath(); ctx.rect(0, 0, W0, H + 40); ctx.clip(); const im = IMG.hy_yard, bars = IMG.hy_bars; if (im) ctx.drawImage(im, -c, 0);
    const walk = n < 21 && !(n === 20 && u > 1.2), dx = walk ? 292 + 34 * Math.sin(t * .6) : 292 + 34 * Math.sin(since * .6), d = Math.cos(t * .6) > 0 ? 'E' : 'W'; ctx.save(); ctx.beginPath(); ctx.rect(0, 18, W0, 75); ctx.clip(); softly(dx - c, 62, 74, 70, '150,230,196', .3 * heat); upstairs('darcy', dx, c, walk ? { dir: d, walk: t * 1.4 } : { dir: n === 21 && u > .9 ? 'S' : 'N' }); ctx.restore(); if (bars) ctx.drawImage(bars, -c, 0);
    Guests.draw('lady3', 384 - c, 311, { tall: 94, dir: n === 19 || n === 21 ? 'SE' : 'SW' }); Guests.draw('eliz', 414 - c, 313, { tall: 92, dir: n === 21 ? 'NW' : n > 18 ? 'SW' : 'W' });
    PUD.forEach(([x], i) => { if (x - c > -60 && x - c < W0 + 60) boil(c, heat, t, i); });
    if (n >= 19) { const k = n === 19 ? u : 9, x = n === 19 && u < 1.1 ? lerp(90, 246, ease(clamp(u / 1.1, 0, 1))) : 246, r = (k - 1.1) / 1.2; horse('hy_bay', k < 1.1 ? 'trot' : r < 1 ? 'rear' : 'stand', k < 1.1 ? t * 1.7 : r, x - c, LANE); }
    ctx.restore(); for (let i = 0; i < 30; i++) { const q = .5 + (i * .618 % 1) * .7; rect(((i * 53.7 - t * 34 * q) % 250 + 250) % 250 - 14, (i * 91.3 + t * 330 * q) % 300 - 12, .7, 6 * q, '#b8c8d4', .2 * q); }
  }
  return { story, PUD, WIDE, LANE, horse, boil, draw, upstairs };
})();
GAMES.pails = onWin => {
  const { PUD, LANE } = Yard, STEP = 64, FROM = 78, OUT = 668, HIND = 46, FORE = 17, BACKS = [FROM, 262, 416]; // his hind hoofs and his fore hoofs, from the middle of him; where he goes back to
  // for each horse: how long Mr. Darcy walks about; how long he stands before he turns; whether he may do it twice; whether the horse takes some stopping
  const RIDES = [
    { im: 'hy_bay', calm: [3, 3.8], stop: 2.5, say: 'That is one.' },
    { im: 'hy_grey', calm: [2.4, 3.4], stop: 2.1, slow: .55, say: 'Two. Mind the grey.' },
    { im: 'hy_dark', calm: [1.7, 3], stop: 1.8, twice: 1, say: 'Three.' },
    { im: 'hy_chest', wild: 1, say: 'And four.' },
  ];
  const AIR = .74, UP = 36, FAST = 138;
  let n = 0, k = 'in', kt = 0, hx = -90, act = 'stand', gait = 0, v = 0, roll = 0, back = 0, home = FROM, steam = [], spray = [], done = 0, first = 0, camx = 0, step = 0, heat = 0, dir = 1, laps = 0, jt = 0, hit = {}, dash = 0, wet0 = 0, cue = 0, fade = 0;
  let mood = 'walk', mt = 0, len = 3.4, dx = 150, dd = 1, again = 0; // Mr. Darcy
  const C = Chat(), R = () => RIDES[Math.min(n, 3)], limit = G => G.kind >= 1.4 ? 12 : 9;
  const wetAt = x => PUD.findIndex(([p, , r]) => x + FORE > p - r + 5 && x - HIND < p + r - 5), boiling = () => mood === 'turn' || mood === 'rage';
  const splash = (x, m, w = 1) => { for (let i = 0; i < m; i++) spray.push({ x: x + rnd(-16, 16), y: LANE - 3, vx: rnd(-60, 60) * w, vy: rnd(-120, -40) * w, t: 0 }); };
  const cfg = {
    id: 'pails', title: 'The Number of Horses', music: 'run', amb: 'rain', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Lydia is gone, and Elizabeth must go home at once. The carriage wants four horses. But whenever Mr. Darcy, in the room upstairs, is upset, the puddles boil. Nobody can say why.', rows: [
      [(x, y, t) => { card(x, y, 112, 305, .34); ctx.save(); clipCard(x, y); Yard.horse('hy_bay', 'trot', t * 1.5, x - 8 + (t % 2.6) * 8, y + 19, { s: .3 }); ctx.restore(); glove(x + 17, y + 6, 1, .7); }, 'HOLD to ride across the yard. LET GO to stand still.'],
      [(x, y, t) => { card(x, y, 212, 56, .56); const s = t % 2.8; ctx.save(); clipCard(x, y); Guests.draw('darcy', x + (s < 1.4 ? -9 + s * 9 : 4), y + 30, { tall: 52, shadow: false, dir: s < 1.4 ? 'E' : s < 2.1 ? 'N' : 'S', walk: s < 1.4 ? t * 1.6 : undefined }); if (s > 1.4) txt('!', x + 17, y - 5, { align: 'center', size: 17, sc: true, color: '#ff8a5a', halo: true }); ctx.restore(); }, 'Watch Mr. Darcy at the window. When he STOPS, the puddles are going to BOIL.'],
      [(x, y, t) => { card(x, y, 245, 330, .34); ctx.save(); clipCard(x, y); ctx.translate(x, y); ctx.scale(.36, .36); const h = t % 2.6 > 1.1 ? 1 : .45; ctx.translate(-335 + 78, -330); Yard.boil(0, h, t, 1); ctx.restore(); ctx.save(); clipCard(x, y); Yard.horse('hy_bay', 'stand', 0, x - 8, y + 19, { s: .3 }); ctx.restore(); }, 'Stand on DRY stones till he walks again.'],
    ] },
    hint: 'When Mr. Darcy STOPS there is still a moment. Ride on out of the water, or LET GO before you come to it.',
    winText: 'The carriage was at the door in five minutes. The landlady remarked that the yard was always quietest while the gentleman was walking about.',
    score: { hi: false, marks: [2, 0], how: 'let no horse take fright.', get: () => ({ v: back, text: back ? `Four horses out; frightened ${back === 1 ? 'once' : back === 2 ? 'twice' : back + ' times'}` : 'Four horses out, and not one frightened' }) },
    near: () => n ? `${['', 'One horse', 'Two horses', 'Three horses'][n]} had been got out.` : 'Not one horse had been got out.',
    init(G) { G.dbg = () => ({ n, k, hx, mood, mt, len, back, dir, jt, wild: !!R().wild, wet: wetAt(hx), done, laps, left: mood === 'stop' ? len - mt : mood === 'walk' ? len - mt + 1.8 : 0, next: nextPud(), edge: Math.min(999, ...PUD.map(([p, , r]) => p - r + 5 - FORE - hx).filter(q => q >= 0)) }); },
    start() { C.say('HOST', 'Four horses for the gentleman, Tom.'); },
    update(G, dt) {
      C.update(dt); kt += dt; cue = Math.max(0, cue - dt); for (const d of spray) { d.t += dt; d.vy += 330 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } spray = spray.filter(d => d.t < .7 && d.y < LANE + 14);
      heat = lerp(heat, boiling() ? 1 : mood === 'stop' ? .12 + .5 * clamp(mt / len, 0, 1) : 0, Math.min(1, dt * (boiling() ? 12 : 5)));
      if (done) { mood = 'walk'; dd = 1; dx += 34 * dt; if (!C.busy() && kt > 2.2) G.win(); return; }
      gentleman(G, dt); if (R().wild) wild(G, dt); else ride(G, dt);
      const want = clamp(hx - (R().wild ? 108 - dir * 26 : 84), 0, Yard.WIDE - W); camx += (want - camx) * Math.min(1, dt * (R().wild ? 6 : 4)); if (k === 'in' && kt < .1) camx = want;
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), sit = boiling() ? Math.sin(T * 46) * .8 : 0;
      if (G.state === 'intro') { dx = 66 + 46 * Math.sin(T * .55); dd = Math.cos(T * .55) > 0 ? 1 : -1; }
      Yard.draw(camx, T, () => { softly(dx - camx, 62, 74, 70, '150,230,196', .34 * heat * (boiling() ? 1 : .6)); Yard.upstairs('darcy', dx + sit, camx, { dir: mood === 'walk' ? (dd > 0 ? 'E' : 'W') : mood === 'stop' ? 'N' : 'S', walk: mood === 'walk' ? T * 1.5 : undefined }); });
      // at the kitchen door: the landlady, counting, and Elizabeth
      Guests.draw('lady3', 352 - camx, 311, { tall: 94, dir: 'SW' }); Guests.draw('eliz', 384 - camx, 313, { tall: 92, dir: hx < 360 ? 'W' : 'SE' });
      Yard.boil(camx, heat, T);
      if (k !== 'gone') { const up = jt > 0 ? UP * 4 * (1 - jt / AIR) * (jt / AIR) : 0; Yard.horse(R().im, G.state === 'intro' ? 'stand' : jt > 0 ? 'jump' : act, act === 'rear' ? kt / (R().wild ? .8 : 1.05) : jt > 0 ? 1 - jt / AIR : gait, hx - camx, LANE, { up, flip: dir < 0 }); }
      for (const d of spray) rect(d.x - camx, d.y, 1.6, 1.6, '#dfeaf0', .9 * (1 - d.t / .7));
      rect(0, 0, W, H, '#10141c', .1);
      if (mood === 'stop' || boiling()) { const X = clamp(dx - camx + 25, 14, W - 14), j = Math.sin(T * 13) * 1.6; txt('!', X, 58 + j, { align: 'center', size: 32, sc: true, color: boiling() ? '#ff6a4a' : '#ffc070', halo: true }); }
      if (G.state !== 'play') return;
      count(`Horses out: ${n} of 4`, 8); const y = 101; if (C.now) C.draw(8, 133, W - 16); if (done) return;
      const say = s => alarm(s, y, { fill: '#33291a', color: '#ffe6b0' }), w = k === 'ride' && wetAt(hx) >= 0;
      if (R().wild) { if (k === 'wild' || k === 'in') alarm(laps === 0 && hx < 300 ? 'He will NOT stop! TAP to jump!' : 'TAP to jump!', y); const q = nextPud(); if (k === 'wild' && q < 96 && q > 30 && jt <= 0 && (G.teach || G.kind > 1 || laps === 0)) glove(W / 2, 258, 1, q < 72 ? 1 : 0); return; }
      if (k === 'shy') alarm(back === limit(G) - 1 ? 'ONE more fright, and they will not come.' : 'Too hot! He takes fright.', y);
      else if (mood === 'turn') alarm(w ? 'It is BOILING!' : 'BOILING. Stand still...', y);
      else if (mood === 'stop') alarm(w ? 'He has STOPPED! Get out of the water!' : 'He has STOPPED! Stay on the DRY.', y);
      else if (k === 'ride' && v < 4 && !C.now) { say(n ? 'He is walking. RIDE!' : 'HOLD to ride. LET GO to stand.'); if ((G.teach && !n || n < 1 && kt > 4)) glove(hx - camx + 30, 290, 1, .7); }
    },
  };
  const nextPud = () => { let m = 999; PUD.forEach(([p], i) => { const d = (p - hx) * dir; if (d > -8 && d < m && !hit[laps + '.' + i]) m = d; }); return m; };
  const trot = (dt, s) => { gait += dt * s; const a = Math.floor(gait * 4); if (a !== step) { step = a; const w = wetAt(hx) >= 0; AU.sfx(w ? 'splash1' : 'hoof', w ? .2 : .3, (w ? 1.5 : .92) + a % 2 * .12); if (w) splash(hx + (a % 2 ? FORE : -HIND) * dir, 3, .6); } };
  // up and down; he stops; he turns round
  function gentleman(G, dt) {
    mt += dt; const Y = R(), at = clamp(camx + 108, 90, 520); if (Y.wild) { if (mood !== 'rage' && k === 'in' && kt > .2) { mood = 'rage'; mt = 0; AU.sfx('boil', .9); AU.sfx('hush', .7, .6); shake(2, .4); } dx = lerp(dx, at, dt * 2.4); if (mood === 'rage' && Math.floor(mt / 1.9) !== Math.floor((mt - dt) / 1.9)) AU.sfx('boil', .35, 1.1); return; }
    if (mood === 'walk') { const lo = Math.max(28, camx + 58), hi = Math.min(572, camx + 186); dx += dd * 34 * dt * (dx < lo - 8 || dx > hi + 8 ? 3 : 1); if (dx > hi) dd = -1; if (dx < lo) dd = 1; if (Math.floor(mt * 2.2) !== Math.floor((mt - dt) * 2.2)) AU.sfx('bootstep', .14, .8); if (mt > len && k === 'ride' && dx - camx > 104) { // and he is where he will be seen for as long as it lasts
      mood = 'stop'; mt = 0; len = Y.stop * Math.min(1.35, G.kind); AU.sfx('creakstep', .5, .8); AU.sfx('ui_tap', .7, .7); } }
    else if (mood === 'stop') { if (Math.floor(mt * 7) !== Math.floor((mt - dt) * 7)) AU.sfx('plop', .1 + .15 * mt / len, 1.3 + mt / len); if (mt > len) { mood = 'turn'; mt = 0; AU.sfx('boil', .8); AU.sfx('hush', .7, .7); shake(1.6, .3); if (!first) { first = 1; G.after(.9, () => C.say('HOST', 'Never mind that. It does it in wet weather.')); } } }
    else if (mt > 1.5) { mt = 0; if (Y.twice && !again && Math.random() < .5) { again = 1; mood = 'stop'; len = Y.stop * .9; } else { again = 0; mood = 'walk'; len = rnd(...Y.calm) * Math.min(1.3, G.kind); if (k === 'ride' && wetAt(hx) < 0) { AU.sfx('good', .35, .8); G.learned(); } } }
  }
  function ride(G, dt) {
    if (k === 'in') { act = 'trot'; hx += 92 * dt; trot(dt, 1.6); if (hx >= home) { hx = home; k = 'ride'; kt = 0; v = 0; act = 'stand'; if (mood === 'walk') mt = Math.min(mt, len - 1.6); } return; }
    if (k === 'shy') { act = 'rear'; if (kt > 1.05) { k = 'back'; kt = 0; dir = -1; } return; }
    if (k === 'back') { act = 'trot'; hx -= 104 * dt; trot(dt, 1.9); if (hx <= home) { hx = home; dir = 1; k = 'ride'; kt = 0; v = 0; act = 'stand'; } return; }
    if (k === 'off') { act = 'trot'; hx += 96 * dt; trot(dt, 1.7); if (hx > OUT + 40) next(G); return; }
    if (k !== 'ride') return; const h = inp.down && inp.grace <= 0 && inp.y > 24;
    if (h) roll = R().slow || 0; else roll -= dt; const go = h || roll > 0 && v > 6; v = lerp(v, go ? (h ? STEP : STEP * .55) : 0, Math.min(1, dt * (go ? 7 : 11))); hx += v * dt; // the grey takes a step or two more before he will stand
    if (v > 7) { act = 'trot'; trot(dt, .55 + v / STEP * .75); } else act = 'stand';
    const p = wetAt(hx); if (p < 0) { for (const b of BACKS) if (hx > b + 6) home = Math.max(home, b); wet0 = 0; } if (p >= 0 && !wet0) { wet0 = 1; splash(hx + FORE, 6, .7); }
    if (p >= 0 && mood === 'turn' && mt > .32) { k = 'shy'; kt = 0; v = 0; home = BACKS[p]; back++; splash(hx, 18, 1.2); AU.sfx('stamp', .8, 1.2); AU.sfx('splash1', .7, .9); shake(2, .35); if (back >= limit(G)) { C.clear(); return G.after(1.1, () => G.fail('The horses would not come out again. The carriage was ordered for the morning.')); } if (back === 1 || back % 3 === 0) C.say('HOST', 'Take him in again, Tom, till it has done.', { now: 1 }); return; }
    if (hx > 596) { k = 'off'; kt = 0; G.learned(); out(); }
  }
  function out() { C.say('HOST', R().say, { now: 1 }); AU.sfx('good', .7, 1 + n * .1); cheer(['One', 'Two', 'Three', 'Four'][n], 168, 236, n * 2); burst(178, 330, 12, '#ffe6a8'); }
  // the chestnut, who has seen the other three come back. Down the yard, up the yard, and down it again
  function wild(G, dt) {
    if (k === 'in') { act = 'gallop'; hx += FAST * dt; pound(dt); if (hx > 50) { k = 'wild'; kt = 0; } return; }
    if (k === 'shy') { act = 'rear'; if (kt > .8) { k = 'wild'; act = 'gallop'; } return; }
    if (k === 'about') { act = 'rear'; if (kt > .8) { dir = -dir; laps++; hit = {}; k = 'wild'; kt = 0; act = 'gallop'; } return; }
    if (k === 'off') { act = 'gallop'; hx += FAST * 1.1 * dt; pound(dt); if (hx > OUT + 60) next(G); return; }
    if (k !== 'wild') return; act = 'gallop'; hx += dir * FAST * dt * (jt > 0 ? 1.08 : 1);
    if (jt > 0) { jt -= dt; if (jt <= 0) { AU.sfx('hoof', .6, .8); AU.sfx('stamp', .3, 1.2); splash(hx + FORE * dir, 2, .5); } } else { pound(dt); if ((tapped() || inp.hit.Space) && inp.grace <= 0 && !cue) { jt = AIR; cue = .1; AU.sfx('leap', .6); } }
    PUD.forEach(([p], i) => { const key = laps + '.' + i; if (hit[key]) return; const d = (hx - p) * dir; if (Math.abs(d) < 15 && jt <= 0) { hit[key] = 1; k = 'shy'; kt = 0; back++; splash(p, 20, 1.3); AU.sfx('stamp', .8, 1.2); AU.sfx('splash1', .8, .9); shake(2, .35); } else if (d > 16) { hit[key] = 1; if (jt > 0) { dash++; AU.sfx('good', .4, 1 + Math.min(8, dash) * .06); pop(['Over!', 'Again!', 'Good!'][dash % 3], hx - camx, 236, '#ffe6a8', .8); } } });
    if (k !== 'wild' || jt > 0) return; if (laps < 2 && (dir > 0 ? hx > 548 : hx < 62)) { k = 'about'; kt = 0; AU.sfx('stamp', .5, 1.1); } else if (laps >= 2 && hx > 590) { k = 'off'; kt = 0; out(); }
  }
  const pound = dt => { gait += dt * 1.9; const a = Math.floor(gait * 3); if (a !== step) { step = a; AU.sfx('hoof', .42, .82 + a % 3 * .1); } };
  function next(G) { n++; home = FROM; if (n > 3) { done = 1; k = 'gone'; kt = 0; mood = 'walk'; mt = 0; C.say('HOST', 'There. And not five minutes lost.'); return; } hx = -96; k = 'in'; kt = 0; dir = 1; again = 0; camx = 0; roll = 0; if (mood === 'walk') { mt = 0; len = R().wild ? 99 : rnd(...R().calm) + 1.4; } dx = clamp(dx, 60, 170); }
  // ---------- on the card ----------
  function clipCard(x, y) { ctx.beginPath(); ctx.rect(x - 25, y - 22, 50, 44); ctx.clip(); }
  function card(x, y, fx, fy, s) { ctx.save(); clipCard(x, y); const im = IMG.hy_yard; if (im) ctx.drawImage(im, fx - 25 / s, fy - 22 / s, 50 / s, 44 / s, x - 25, y - 22, 50, 44); ctx.restore(); }
  return MiniGame(cfg, onWin);
};

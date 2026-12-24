// Chapter XV: Mr. Gardiner Goes Fishing. Two gentlemen, one rod, and a very fine piece of water. The last of them is a large one.
'use strict';
GAMES.fishing = onWin => {
  const SH = 146, TIP = [120, 262], HAND = [84, 322], BANK = [112, 316];
  // what is in the lake, in the order in which it comes. pull: how hard; heavy: it only has to be wound in
  const FISH = [
    { pic: 'fi_trout', name: 'A trout', note: 'One pound and a half.', s: .62, pull: .8, n: 3, say: [['GARD', 'Ah! There he is.']] },
    { pic: 'fi_trout2', name: 'A better trout', note: 'Three pounds. Mr. Gardiner is quite silent.', s: .86, pull: 1.05, n: 4, say: [['GARD', 'Gently, now. Gently.']] },
    { pic: 'fi_hat', name: 'A hat', note: 'It is a very good one.', s: .9, heavy: 1, say: [['GARD', 'Somebody has lost a hat.']] },
    { pic: 'fi_odd', name: 'Mr. Gardiner does not know this one', note: 'It was put back.', s: .92, pull: 1.2, n: 4, say: [['GARD', 'I do not know this one. Do you put them back?'], ['DARCY', 'We generally do.']] },
    { big: 1, name: 'A large one' },
  ];
  let i = 0, k = 'aim', t = 0, fx = 108, fy = 230, from = [0, 0], to = [108, 230], wait = 0, nib = 0, dip = 0, d = 1, ten = 0, mode = 'tired', left = 0, turns = 0, broke = 0, missed = 0, rings = [], drops = [], near = 0, told = 0, said = 0, let_ = 0, freed = 0, wind = 0, bend = 0, tick = 0;
  const C = Chat(), sh = [0, 1, 2].map(n => ({ x: 50 + n * 60, y: 200 + n * 24, a: n * 2, v: 9 + n * 3, f: n % 2 })), F = () => FISH[i];
  const ring = (x, y) => { rings.push([x, y, 0]); if (rings.length > 6) rings.shift(); };
  const splash = (x, y, n = 8) => { for (let q = 0; q < n; q++) drops.push({ x, y, vx: rnd(-22, 22), vy: rnd(-52, -18), t: 0 }); ring(x, y); };
  const go_ = q => { k = q; t = 0; };
  const near_ = () => ease(clamp(near, 0, 1));
  const cfg = {
    id: 'fishing', title: 'Mr. Gardiner Goes Fishing', music: 'longbourn', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Help Mr. Gardiner to land whatever is in Mr. Darcy\u2019s lake.', rows: [
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#3c4a46'); const p = (q % 2) / 2, by = y + (p > .5 ? 5 : Math.sin(q * 3)); floatAt(x, by, p > .5 ? .8 : 0); if (p > .5) { ctx.strokeStyle = '#e8f0e4'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(x, y + 4, 5 + (p - .5) * 24, 2 + (p - .5) * 8, 0, 0, Math.PI * 2); ctx.stroke(); tapping(x + 8, y + 2, q); } }, 'When the float goes UNDER, TAP at once.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#3c4a46'); img('fi_trout', x - 22, y - 12, { s: .3 }); glove(x + 4, y + 2, 1, .6); }, 'HOLD to wind him in.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#4a2a22'); ctx.save(); ctx.translate(x, y - 5); ctx.rotate(Math.sin(q * 14) * .2); img('fi_trout', -22, -7, { s: .3 }); ctx.restore(); glove(x + 4, y + 8 + Math.abs(Math.sin(q * 2)) * 4); }, 'When he PULLS, LET GO, or the line will break.'],
    ] },
    hint: 'HOLD while he is quiet. The moment he splashes, LET GO, and wait for him to be tired.',
    winText: 'The opposite shore went back to where it had been. Both gentlemen agreed that the evenings were drawing in.',
    score: { hi: false, marks: [2, 0], how: 'do not let him break the line.', get: () => ({ v: broke, text: broke ? `Five things caught, and the line broken ${broke === 1 ? 'once' : broke === 2 ? 'twice' : broke + ' times'}` : 'Five things caught, and the line never broken' }) },
    near: () => `There were ${['', 'one', 'two', 'three', 'four', 'five'][5 - i]} still to come.`,
    init(G) { face128('GARD', 'fi_gard'); G.dbg = () => ({ i, k, t, d, ten, mode, left, near, let_, broke, missed, fx, fy, sh: sh.map(s => [s.x, s.y]), dip }); },
    start() { C.say('GARD', 'A very fine piece of water, sir.'); C.say('DARCY', 'Pray make use of my rod, sir.'); },
    update(G, dt) {
      t += dt; C.update(dt); for (const r of rings) r[2] += dt; rings = rings.filter(r => r[2] < 2.4); for (const p of drops) { p.t += dt; p.vy += 130 * dt; p.x += p.vx * dt; p.y += p.vy * dt; } drops = drops.filter(p => p.t < .75);
      for (const s of sh) { s.a += dt * .35; s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a * 1.7) * s.v * .4 * dt; s.x = clamp(s.x, 24, W - 24); s.y = clamp(s.y, 178, 268); }
      const held = inp.down && inp.grace <= 0, tap = tapped();
      if (k === 'aim') { if (i === 4 && !told) { told = 1; }
        if (tap && inp.y > SH + 12) { to = [clamp(inp.x, 18, W - 18), clamp(inp.y, SH + 26, 272)]; from = [...TIP]; go_('fly'); AU.sfx('hush', .5, 1.6); G.cast = true; } }
      else if (k === 'fly') { const u = clamp(t / .6, 0, 1); fx = lerp(from[0], to[0], u); fy = lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 54; if (u >= 1) { splash(fx, fy, 6); AU.sfx('plop', .8, 1.2); const q = sh.map(s => Math.hypot(s.x - fx, (s.y - fy) * 1.6)).sort((a, b) => a - b)[0]; wait = i === 4 ? 2.2 : q < 40 ? rnd(1.1, 2) : rnd(2.4, 4); nib = i ? wait * rnd(.4, .6) : 99; go_('wait'); } }
      else if (k === 'wait') { dip = Math.max(0, dip - dt * 3); if (t > nib) { nib = 99; dip = .45; ring(fx, fy); AU.sfx('plop', .25, 1.8); }
        const s = sh.map(s => [Math.hypot(s.x - fx, s.y - fy), s]).sort((a, b) => a[0] - b[0])[0][1], u = clamp(dt * 1.6, 0, 1); s.x = lerp(s.x, fx + 6, u); s.y = lerp(s.y, fy + 7, u);
        if (tap && t > .3) { if (t < wait) { missed++; pop('Too soon. He has gone.', W / 2, 196, '#ffd8b0', 1.2); AU.sfx('ui_bad', .5); go_('aim'); } }
        else if (t > wait) { go_('bite'); splash(fx, fy, 5); AU.sfx('plop', 1, .7); } }
      else if (k === 'bite') { dip = 1; if (Math.random() < dt * 8) ring(fx + rnd(-3, 3), fy);
        if (tap) { d = 1; ten = 0; turns = 0; mode = 'tired'; left = i === 0 ? 2.4 : rnd(1.2, 1.9); from = [fx, fy]; go_('reel'); cheer(i === 4 ? '' : 'Hooked!', fx, fy - 16, i); if (i === 0) C.say('GARD', 'Ah! There he is.'); if (i === 1) C.say('GARD', 'Gently, now. Gently.', { now: 1 }); }
        else if (t > 1.25 * G.kind + (i ? 0 : .8)) { missed++; C.say('GARD', 'He has thought better of it.', { now: !(C.now && C.now.who === 'DARCY') }); dip = 0; go_('aim'); } }
      else if (k === 'reel') reel(G, dt, held);
      else if (k === 'land') { if (t > 1.1 && (tap || t > 4.6 && !C.busy())) { i++; d = 1; dip = 0; go_('aim'); fx = TIP[0]; fy = TIP[1] + 26; } }
      else if (k === 'back') { near = Math.max(0, near - dt * .55); if (Math.random() < dt * 5) ring(rnd(30, 186), rnd(200, 300)); if (near <= 0 && !freed) { freed = 1; C.say('GARD', 'Very good sport. Very good sport indeed.'); } if (freed && !C.busy()) return G.win(); }
      bend = lerp(bend, k === 'reel' ? (held ? .45 : .15) + ten * .55 : 0, Math.min(1, dt * 9)); wind += (k === 'reel' && held ? dt : 0);
      if (k === 'reel' && held && (tick -= dt) <= 0) { tick = .13; AU.sfx('cardturn', .28, 2.1); }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), n = near_(), big = F().big && (k === 'reel' || k === 'back'), z = 1 + n * 1.75, sy = SH + n * 64;
      water('fi_shore', sy, T, { near: z, cx: 108, rings, sky: '#626b66', dip: 0 });
      if (n > .02) { const u = clamp(n * 1.6 - .25, 0, 1); for (const q of [-30, 0, 30]) softly(108 + q * z * .5, sy - 34 * z, 3 * z, 4 * z, '255,190,90', .75 * u); } // three windows, of a room where there is somebody
      for (const s of sh) if (!big && k !== 'land') turned('fi_trout', s.x, s.y, { s: .24, flip: Math.cos(s.a) > 0, a: .42, filter: 'brightness(.12)' });
      // the line, the float, and what is on it
      const tx = TIP[0] - bend * 12, ty = TIP[1] + bend * 22;
      if (k !== 'land') { const hang = k === 'aim', ex = hang ? tx + Math.sin(T * 1.4) * 3 : fx, ey = hang ? ty + 28 : fy + dip * 3, slack = k === 'reel' ? (1 - bend) * 12 : hang ? 0 : 16;
        if (k !== 'back') { ctx.save(); ctx.strokeStyle = ten > .6 ? '#ff9a80' : '#efe8d4'; ctx.globalAlpha = .9; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo((tx + ex) / 2 + (ten > .6 ? rnd(-1, 1) : 0), (ty + ey) / 2 + slack, ex, ey); ctx.stroke(); ctx.restore(); if (!(k === 'reel' && big)) floatAt(ex, ey, k === 'reel' ? .4 : dip); } }
      if (k === 'reel' && !big && F().pic) { const w = mode === 'pull', s = .2 + (1 - d) * .14; turned(F().pic, fx + 10, fy + 9, { s, rot: w ? Math.sin(T * 17) * .3 : Math.sin(T * 3) * .06, a: .8, filter: 'brightness(.55) saturate(.7)' }); }
      for (const p of drops) rect(p.x, p.y, 1.6, 1.6, '#e6f0ea', 1 - p.t / .75);
      if (IMG.run_reeds0) { img('run_reeds0', -14, 292 + Math.sin(T * .8) * .8, { s: 1.05 }); img('run_reeds1', W - 44, 288 + Math.sin(T * .7 + 1) * .8, { s: 1.1 }); }
      img('fi_bank', 0, H - 36, { w: W, h: 38 });
      Guests.draw('darcy', 154, 374, { tall: 86, dir: big && n > .3 ? 'N' : k === 'land' ? 'W' : 'NW' }); Guests.draw('goulding', 76, 376, { tall: 82, dir: k === 'land' ? 'E' : 'NE' });
      { ctx.save(); ctx.lineCap = 'round'; const cx = lerp(HAND[0], tx, .55) - 4 - bend * 5, cy = lerp(HAND[1], ty, .55) - 6 - bend * 6; for (const [w, c] of [[2.8, '#20140c'], [1.5, '#8a5e34']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(HAND[0] - 4, HAND[1] + 8); ctx.quadraticCurveTo(cx, cy, tx, ty); ctx.stroke(); } ctx.restore(); }
      if (k === 'land') { const u = easeOut(clamp(t * 2.2, 0, 1)), f = F(); rect(0, 0, W, H, '#060806', .6 * u); box(14, 96, W - 28, 132, { a: u }); softly(108, 146, 84, 40, '255,220,150', .22 * u); turned(f.pic, 108, 146 - (1 - u) * 30, { s: f.s * (.7 + .3 * u), rot: -.05 + Math.sin(T * 2) * .03, a: u }); txt(f.name, W / 2, 194, { align: 'center', size: Math.min(17, 17 * 176 / measure(f.name, { size: 17, italic: true })), italic: true, color: GOLD, a: u }); txt(f.note, W / 2, 212, { align: 'center', size: Math.min(12, 12 * 176 / measure(f.note, { size: 12 })), color: INK, a: u }); if (t > 1.1) txt('Tap to go on', W / 2, 246, { align: 'center', size: 12, sc: true, color: DIM, a: .6 + .4 * Math.sin(TIME * 4) }); }
      if (G.state !== 'play') return;
      count(`Caught ${i + (k === 'land' ? 1 : 0)} of 5`, 8);
      if (k === 'reel' && !big) { meter(100, 12, 62, 1 - d, 'Wound in', { back: true, size: 9 }); }
      if (C.now) C.draw(8, k === 'land' ? 256 : 23, W - 16);
      const say = (s, y = C.now ? 62 : 32) => { alarm(s, y, { fill: '#33291a', color: '#ffe6b0' }); };
      if (k === 'aim') { if (!C.now || C.now.t > .8) say(i || G.cast ? 'TAP the water to cast again.' : 'TAP the water, near a fish.'); if (!G.cast && !C.now) { const s = sh[1]; tapping(s.x, s.y, TIME); } }
      else if (k === 'wait' && !G.hooked) say('Wait for the float to go UNDER...');
      else if (k === 'bite') alarm('NOW! TAP!', C.now ? 62 : 32);
      else if (k === 'reel') { G.hooked = 1; if (big) { if (let_) alarm('LET GO!', C.now ? 62 : 32); else say(held() ? 'Keep winding...' : 'HOLD to wind him in.'); } else if (mode === 'pull') alarm(held() ? 'He PULLS! LET GO!' : 'Good. Let him pull.', C.now ? 62 : 32, held() ? {} : { fill: '#3a2a16', color: '#ffe0a0' }); else say(held() ? 'Good. Keep winding.' : 'HOLD to wind him in.'); if (!held() && (i === 0 || big) && mode !== 'pull' && !let_) glove(108, 214, 1, .5 + .5 * Math.sin(TIME * 6)); }
      if (k === 'reel' && ten > .05) { const x = clamp(fx, 30, W - 30), y = fy - 20; ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = ten > .55 ? '#ff6a50' : '#ffd070'; ctx.beginPath(); ctx.arc(x, y, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ten); ctx.stroke(); ctx.restore(); }
    },
  };
  const held = () => inp.down && inp.grace <= 0;
  function floatAt(x, y, under) { ctx.save(); ctx.beginPath(); ctx.rect(x - 12, y - 14, 24, 15 - under * 9 + 0); ctx.clip(); const q = y + under * 8; rect(x - .6, q - 12, 1.2, 5, '#2a1c12'); rect(x - 2.5, q - 8, 5, 4, '#c8402c'); rect(x - 2.5, q - 8, 1.6, 4, '#ee7a58'); rect(x - 2, q - 4, 4, 4, '#f0e6cc'); rect(x + .8, q - 4, 1.2, 4, '#b8a888'); ctx.restore(); }
  function snap(G, text) { broke++; AU.sfx('drycrack', .9); shake(2, .3); oops('', fx, fy); splash(fx, fy, 14); pop(text, W / 2, 150, '#ffb09a', 1.2); ten = 0; dip = 0; go_('aim'); if (broke >= 5) G.fail('Mr. Gardiner had no more line. Mr. Darcy offered to send to Lambton for some, and they went in to tea.'); }
  function reel(G, dt, held) {
    const f = F(); left -= dt;
    if (f.big) { // it does not come in. The other side does
      if (held) { near = Math.min(near + dt * .115 * (1.1 - near * .3), let_ > 1.6 ? 1 : .97); ten = clamp(near * .9, 0, .95); if (Math.random() < dt * 3) { ring(rnd(30, 186), rnd(210, 300)); shake(.5 + near, .2); } if (Math.random() < dt * 1.2) AU.sfx('rumble', .4 + near * .4, .8); } else { near = Math.max(0, near - dt * .10); ten = Math.max(0, ten - dt); }
      fx = lerp(from[0], 108, clamp(near * 2, 0, 1)); fy = lerp(from[1], SH + near_() * 64 + 6, clamp(near * 2, 0, 1));
      // he remarks on it, he remarks on it again, and Mr. Darcy advises him. Not before that is it to be let go
      if (said < 1 && near > .05) { said = 1; C.say('GARD', 'This is a large one. I cannot see the end of him.', { now: !(C.now && C.now.who === 'DARCY') }); } if (said < 2 && near > .4) { said = 2; C.say('GARD', 'I believe, sir, I have got hold of the other side.'); C.say('DARCY', 'Then I should let it go, sir.'); }
      if (let_ || said > 1 && C.now && C.now.who === 'DARCY') let_ += dt;
      if (let_ && !held) { go_('back'); AU.sfx('deep', .9); shake(3, .8); splash(fx, fy, 24); near = Math.min(near, .98); cheer('', 108, 200, 5); return; }
      if (near >= 1) { broke++; AU.sfx('drycrack', 1); shake(3, .6); go_('back'); pop('The line broke, which settled it.', W / 2, 150, '#ffd8b0', 1.2); } return;
    }
    if (left <= 0 && !f.heavy) { if (mode === 'tired') { mode = 'warn'; left = .38 * G.kind; splash(fx, fy, 8); AU.sfx('splash1', .6, 1.3); } else if (mode === 'warn') { mode = 'pull'; left = rnd(.9, 1.5) * (i === 3 ? 1.2 : 1); turns++; } else { mode = 'tired'; left = rnd(1.2, 2.2); } }
    const pull = mode === 'pull', p = f.pull || 0;
    if (pull) { if (held) { ten += dt * .85 * p / G.kind; d = Math.max(.04, d - dt * .02); } else { ten = Math.max(0, ten - dt * 1.4); d = Math.min(1, d + dt * .04); } if (Math.random() < dt * 9) splash(fx + rnd(-4, 4), fy, 2); }
    else { ten = Math.max(0, ten - dt * .9); if (held) { d -= dt * (f.heavy ? .3 : .19) / Math.max(1, p * .95); if (mode === 'tired') G.wound = 1; } else d = Math.min(1, d + dt * .015); }
    const w = pull ? Math.sin(t * 9) * 9 : Math.sin(t * 2.2) * 4; fx = lerp(BANK[0], from[0], d) + w; fy = lerp(BANK[1] - 16, from[1], d) + (pull ? Math.sin(t * 13) * 2 : 0);
    if (ten >= 1) return snap(G, 'The line is broken!');
    if (d <= .03) { AU.sfx('splash2', .8); AU.sfx('good', .7, 1 + i * .12); go_('land'); C.clear(); f.say.slice(i < 2 ? 1 : 0).forEach(([who, s]) => C.say(who, s)); G.learned(); burst(108, 146, 18, '#ffe6a8'); }
  }
  return MiniGame(cfg, onWin);
};

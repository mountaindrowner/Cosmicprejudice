// Chapter XIX: Mr. Bingley Shoots. He aims where he is told, and hits somewhere else: always as far off, and always on the same side.
'use strict';
DATA.scenes.push('sg_field', 'sh_sit', 'sh_bird0', 'sh_bird1', 'sg_man0', 'sg_man1', 'sg_man2', 'sg_man3', 'sg_dog0', 'sg_dog1', 'sg_dog2', 'sg_dog3');
GAMES.shoot = onWin => {
  const NEED = 5, CHARGES = 12, MAN = [108, 350], SHOULDER = [110, 262], POSTS = [[41, 243], [180, 243]], DOG = [170, 344], MISS = [26, 31, 36, 41, 46];
  const side = Math.random() < .5 ? -1 : 1, SIDE = side > 0 ? 'RIGHT' : 'LEFT', OTHER = side > 0 ? 'LEFT' : 'RIGHT';
  let n = 0, left = CHARGES, shots = 0, flown = 0, misses = 0, reload = 0, bird = null, next = 1.2, aim = null, mark = null, kick = 0, pleased = 0, told = {}, feathers = [], smoke = [], fallen = [], done = 0, lastHit = -9;
  const C = Chat(), off = () => [side * MISS[Math.min(n, 4)], -MISS[Math.min(n, 4)] * .3];
  // Mr. Bingley, painted with his gun in his hands: at ease, and aiming four ways. foot: where he stands in the picture; tip: the end of his gun in it; a: which way it points
  const POSE = { rest: { im: 'sg_man3', foot: [95, 126], tip: [28, 92] }, left: { im: 'sg_man0', foot: [82, 126], tip: [27, 17], a: -2.78 }, upL: { im: 'sg_man1', foot: [66, 126], tip: [35, 3], a: -2.12 }, upR: { im: 'sg_man1', flip: 1, foot: [62, 126], tip: [93, 3], a: -1.02 }, right: { im: 'sg_man2', foot: [38, 126], tip: [96, 4], a: -.5 } };
  let pose = 'rest', dog = { st: 'sit', t: 0, x: DOG[0] };
  const facing = (x, y) => { const a = Math.atan2(Math.min(-8, y - SHOULDER[1]), x - SHOULDER[0]); return ['left', 'upL', 'upR', 'right'].sort((p, q) => Math.abs(POSE[p].a - a) - Math.abs(POSE[q].a - a))[0]; };
  const tip = () => { const p = POSE[pose]; return [MAN[0] - p.foot[0] + p.tip[0], MAN[1] - p.foot[1] + p.tip[1] + kick * 3]; };
  const sky = (x, y) => { const im = IMG.sg_field; if (im) ctx.drawImage(im, 20, 78, 50, 44, x - 25, y - 22, 50, 44); };
  const once = (key, who, text, o) => { if (told[key]) return false; told[key] = 1; C.say(who, text, o); return true; };
  // the birds, in the order in which they come. They mind him less and less
  function rise(G) {
    const b = { t: 0, x: 0, y: 0, s: 1, mode: 'fly', alive: true, vx: 0, life: 0 };
    if (n === 0) { b.mode = 'hang'; b.x0 = rnd(84, 132); b.y0 = 96; b.life = 8 * G.kind; }
    else if (n === 1 || n === 2) { const d = Math.random() < .5 ? 1 : -1; b.vx = d * (n === 1 ? 20 : 27) / G.kind; b.x0 = d > 0 ? -14 : W + 14; b.y0 = rnd(74, 104); b.life = 99; }
    else if (n === 3) { b.mode = 'post'; const p = POSTS[side > 0 ? 1 : 0]; b.x0 = p[0]; b.y0 = p[1]; b.life = 12 * G.kind; }
    else { b.mode = 'gun'; b.life = 13 * G.kind; }
    bird = b; place(b, 0); AU.sfx('rustle', .5, 1.5);
  }
  function place(b, dt) {
    b.t += dt; const u = b.t;
    if (b.mode === 'hang') { const up = easeOut(clamp(u / 1.6, 0, 1)); b.x = b.x0 + Math.sin(u * .9) * 13 * clamp(u / 2, 0, 1); b.y = lerp(252, b.y0, up) + Math.sin(u * 2.3) * 3; b.s = lerp(1.15, .9, up); }
    else if (b.mode === 'fly') { b.x = b.x0 + b.vx * u; b.y = b.y0 + Math.sin(u * 1.7) * (n === 2 ? 9 : 4); b.s = .9; }
    else if (b.mode === 'post') { const d = easeOut(clamp(u / 1.1, 0, 1)); b.x = lerp(b.x0 + side * 60, b.x0, d); b.y = lerp(b.y0 - 46, b.y0 - 8, d) + (d >= 1 ? 0 : -Math.sin(d * Math.PI) * 10); b.s = .95; b.sat = d >= 1; }
    else if (b.mode === 'gun') { const d = easeOut(clamp(u / 1.3, 0, 1)), q = tip(); b.x = lerp(q[0] - side * 70, q[0], d); b.y = lerp(q[1] - 60, q[1] - 8, d); b.s = 1.05; b.sat = d >= 1; }
    else if (b.mode === 'off') { b.x += b.vx * dt; b.y -= 26 * dt; b.s = Math.max(.3, b.s - dt * .22); }
  }
  function fire(G, x, y) {
    const [dx, dy] = off(), sx = x + dx, sy = y + dy; left--; shots++; reload = .75; kick = 1; G.fired = 1;
    if (!(bird && bird.mode === 'gun' && bird.sat)) pose = facing(x, y); const pa = POSE[pose].a || -1.5, gun = [Math.cos(pa), Math.sin(pa)];
    AU.sfx('gun', .9); AU.sfx('stamp', .5, .7); shake(1.6, .16); const q = tip(); for (let i = 0; i < 9; i++) smoke.push({ x: q[0], y: q[1], vx: gun[0] * rnd(8, 30) + rnd(-7, 7), vy: gun[1] * rnd(8, 30) + rnd(-6, 4), t: 0, life: rnd(.7, 1.3), r: rnd(3, 6) });
    for (let i = 0; i < 5; i++) smoke.push({ x: sx + rnd(-3, 3), y: sy + rnd(-3, 3), vx: rnd(-6, 6), vy: rnd(-9, -2), t: 0, life: rnd(.9, 1.5), r: rnd(2.5, 4.5) });
    mark = { ax: x, ay: y, sx, sy, t: 0 };
    const b = bird, R = (n === 0 ? 17 : 14) * G.kind, d = b && b.alive ? Math.hypot(b.x - sx, b.y - sy) : 99, direct = b && b.alive ? Math.hypot(b.x - x, b.y - y) : 99;
    if (d < R) { // he has hit one
      b.alive = false; fallen.push({ x: b.x, y: b.y, vy: -30, t: 0, s: b.s, rot: 0 }); for (let i = 0; i < 16; i++) feathers.push({ x: b.x, y: b.y, vx: rnd(-30, 30), vy: rnd(-40, 6), t: 0, life: rnd(1, 2.2), w: rnd(6) });
      bird = null; n++; next = 1.9; pleased = 2.6; mark.hit = 1; lastHit = G.t; dog.st = 'wait'; dog.t = 0; G.learned(); cheer(['One!', 'Two!', 'Three!', 'Four!', 'Five!'][n - 1], sx, Math.max(40, sy - 6), n - 1);
      if (n === 1) C.say('BINGLEY', 'I say! I have hit one.', { now: 1 });
      if (n >= NEED) { done = 1; C.say('MRB', 'Five. Mrs. Bennet will be able to offer you some.', { now: n !== 1 }); }
      else if (left <= 0) G.after(2.2, () => G.fail('Mr. Bingley had no more powder. Mrs. Bennet sent to the butcher.'));
      return;
    }
    misses++; if (dog.st === 'sit') { dog.st = 'hide'; dog.t = 0; }
    if (direct < 13 && !told.aim) { told.aim = 1; C.say('BINGLEY', 'I am sure I aimed straight at him.', { now: 1 }); C.say('DARCY', 'You did aim straight at him. I should try aiming somewhere else.'); }
    else if (sy > 226 && sy < 262 && !C.busy()) once('hedge', 'BINGLEY', 'I believe that was the hedge.');
    else if (d < R + 14 && !C.busy()) once('near', 'BINGLEY', 'I nearly had him, Darcy. Upon my word I did.');
    if (left <= 0 && !done) G.after(1.3, () => !done && G.fail('Mr. Bingley had no more powder. Mrs. Bennet sent to the butcher.'));
  }
  const cfg = {
    id: 'shoot', title: 'Mr. Bingley Shoots', music: 'meadow', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Mr. Bingley is come back, and would like to be asked to dinner, for Jane\u2019s sake. Mrs. Bennet wants five birds for it. He has twelve charges.', rows: [
      [(x, y, q) => { sky(x, y); const f = Math.floor(q * 8) % 2; img('sh_bird' + f, x - 3, y - 14, { s: .8 }); tapping(x - 2, y - 4, q); }, 'TAP where Mr. Bingley is to aim.'],
      [(x, y, q) => { sky(x, y); const u = (q % 2) / 2; finger(x - 12, y + 6, 1); if (u > .4) { dots(x - 12, y + 6, x + 12, y - 2, 1); puff(x + 12, y - 2, clamp((u - .4) * 3, 0, 1)); } }, 'He always misses the SAME way. See where the smoke is.'],
      [(x, y, q) => { sky(x, y); const u = (q % 2) / 2; img('sh_bird0', x + 2, y - 14, { s: .8 }); finger(x - 14, y + 2, 1); if (u > .4) { dots(x - 14, y + 2, x + 10, y - 6, 1); puff(x + 10, y - 6, clamp((u - .4) * 3, 0, 1)); } }, 'So aim to ONE SIDE of the bird.'],
    ] },
    hint: 'Look where the smoke is. He always misses on the SAME side. TAP as far on the OTHER side of the bird.',
    winText: 'Five birds. Mr. Bingley was asked to stay to dinner, and Mr. Darcy with him.',
    score: { hi: false, marks: [9, 7], how: 'five birds with seven charges.', get: () => ({ v: shots, text: `Five birds with ${['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][shots] || shots} charges` }) },
    near: () => n ? `He had ${['', 'one', 'two', 'three', 'four'][n]} of the five.` : 'The birds were not at all alarmed.',
    init(G) { G.dbg = () => ({ n, left, shots, flown, misses, reload, side, off: off(), done, bird: bird && { x: bird.x, y: bird.y, mode: bird.mode, alive: bird.alive, sat: !!bird.sat, vx: bird.mode === 'fly' ? bird.vx : 0, t: bird.t } }); },
    start() { },
    update(G, dt) {
      C.update(dt); reload = Math.max(0, reload - dt); kick = Math.max(0, kick - dt * 5); pleased = Math.max(0, pleased - dt); if (mark) { mark.t += dt; if (mark.t > 2.6) mark = null; }
      for (const p of smoke) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy = p.vy * .96 - 2 * dt; } smoke = smoke.filter(p => p.t < p.life);
      for (const p of feathers) { p.t += dt; p.vy += 26 * dt; p.vx *= .97; p.x += p.vx * dt + Math.sin(p.t * 5 + p.w) * 10 * dt; p.y += Math.min(p.vy, 16) * dt; } feathers = feathers.filter(p => p.t < p.life);
      for (const f of fallen) { f.t += dt; f.vy += 150 * dt; f.y += f.vy * dt; f.rot += dt * 7; if (f.y > 268 && !f.down) { f.down = 1; AU.sfx('land', .5); } } fallen = fallen.filter(f => f.y < 274);
      if (done) { if (!C.busy() && G.t - lastHit > 1.4) G.win(); return; }
      if (bird && bird.mode === 'gun') { if (pose === 'rest' || !bird.sat && pose !== 'upR') pose = 'upR'; } else if (reload <= 0 && !aim) pose = 'rest'; // it settles on the end of his gun, held up
      // the dog has opinions. It fetches what falls, and would rather not see the rest
      dog.t += dt; if (dog.st === 'hide' && dog.t > 1.5) dog.st = 'sit'; else if (dog.st === 'wait' && dog.t > .9) { dog.st = 'run'; dog.x = -40; AU.sfx('drywalk', .4, 1.5); } else if (dog.st === 'run') { dog.x += 105 * dt; if (dog.x >= DOG[0]) { dog.x = DOG[0]; dog.st = 'sit'; } }
      // the bird of the moment
      if (!bird) { next -= dt; if (next <= 0 && left > 0) rise(G); }
      else { const b = bird; place(b, dt);
        if (b.mode === 'post' && b.sat) once('post', 'MRB', 'They take you for part of the hedge, sir.');
        if (b.mode === 'gun' && b.sat) once('gun', 'MRB', 'The birds are very much obliged to you, Mr. Bingley.');
        if (b.mode !== 'off' && (b.t > b.life || b.mode === 'fly' && (b.x < -20 || b.x > W + 20))) { if (b.mode === 'fly') gone(G); else { b.mode = 'off'; b.vx = side * -30; b.alive = false; AU.sfx('rustle', .5, 1.7); } }
        else if (b.mode === 'off' && (b.y < -20 || b.s <= .32)) gone(G); }
      // his orders
      if (aim) { aim.t -= dt; if (aim.t <= 0) { const a = aim; aim = null; fire(G, a.x, a.y); } }
      else if (tapped() && left > 0 && inp.y > 22) { if (inp.y > 262) pop('TAP in the field, or the sky.', W / 2, 250, '#ffd8b0', 1.1); else if (reload <= 0) { aim = { x: inp.x, y: inp.y, t: .2 }; if (!(bird && bird.mode === 'gun' && bird.sat)) pose = facing(inp.x, inp.y); AU.sfx('ui_tap', .4, 1.3); } }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0);
      { const live = Live.get('sg_field', T); if (live) ctx.drawImage(live, 0, 0, W, H); else img('sg_field', 0, 0); }
      for (const f of fallen) turned('sh_bird1', f.x, f.y, { s: f.s, rot: f.rot });
      if (bird) { const b = bird, sat = b.sat && b.mode !== 'off'; if (b.mode === 'gun') { /* drawn with the gun */ } else if (sat) turned('sh_sit', b.x, b.y + Math.sin(T * 3) * .5, { s: b.s * .8, ay: .5 }); else turned('sh_bird' + (Math.floor(T * 9) % 2), b.x, b.y, { s: b.s, flip: (b.vx || 0) < 0 }); }
      for (const p of feathers) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.t * 5 + p.w) * .9); rect(-2, -.6, 4, 1.2, p.w > 3 ? '#8a7458' : '#d9cdb2', clamp((p.life - p.t) * 2, 0, 1)); ctx.restore(); }
      // where the finger was, and where the shot went
      if (mark) { const a = clamp((2.6 - mark.t) * 2, 0, 1), show = !mark.hit && (G.teach || shots <= 3 || !n); finger(mark.ax, mark.ay, a); dots(mark.ax, mark.ay, mark.sx, mark.sy, a * clamp(mark.t * 6, 0, 1)); ring(mark.sx, mark.sy, a);
        if (show && mark.t > .25) { tag('your finger', mark.ax, mark.ay + 17, { a, size: 9.5 }); tag('his shot', mark.sx, mark.sy - 11, { a, size: 9.5, color: '#ffd9b0' }); } }
      if (aim) finger(aim.x, aim.y, 1);
      for (const p of smoke) softly(p.x, p.y, p.r * (1 + p.t), p.r * (1 + p.t), '236,232,220', .5 * (1 - p.t / p.life));
      // the gentlemen
      { const q = dog.st, f = q === 'hide' ? 'sg_dog2' : q === 'run' ? 'sg_dog3' : 'sg_dog1', im = IMG[f]; softly(dog.x, DOG[1] - 1, q === 'sit' || q === 'wait' ? 15 : 28, 4, '60,40,14', .4); if (im) { const hop = q === 'run' ? Math.abs(Math.sin(T * 11)) * 3 : 0, sc = .62, base = q === 'hide' ? 113 : q === 'run' ? 118 : 123; ctx.drawImage(im, dog.x - 64 * sc, DOG[1] - base * sc - hop, 128 * sc, 128 * sc); } }
      { const p = POSE[pose], q = tip(); softly(MAN[0], MAN[1] - 2, 24, 5, '60,40,14', .45); img(p.im, MAN[0] - p.foot[0], MAN[1] - p.foot[1] + kick * 2, { flip: !!p.flip });
        if (kick > .5) { softly(q[0], q[1], 12, 12, '255,220,140', kick); softly(q[0], q[1], 4, 4, '255,250,220', kick); } }
      img('sg_dog0', -8, H - 128); // Mr. Darcy, who is nearer to us, and does not help
      if (bird && bird.mode === 'gun') { const b = bird; if (b.sat) turned('sh_sit', b.x, b.y + Math.sin(T * 3) * .5, { s: .8 }); else turned('sh_bird' + (Math.floor(T * 9) % 2), b.x, b.y, { s: b.s }); }
      if (G.state !== 'play') return;
      count(`Birds ${n} of ${NEED}`, 8); { const s = left === 1 ? '1 charge' : left ? left + ' charges' : 'No charges', f = { size: 10.5 }, w = measure(s, f); rect(96, 1, w + 8, 19, left <= 3 ? '#5a160c' : '#0b0806', .72); txt(s, 100, 14, { ...f, color: left <= 3 ? '#ffd0c0' : '#e0d2b4' }); }
      if (C.now) C.draw(8, 23, W - 16);
      const say = (s, o) => alarm(s, 352, o || { fill: '#33291a', color: '#ffe6b0' });
      if (done) return;
      if (!shots) { say('TAP where he is to aim.'); if (bird && bird.alive && G.teach && bird.t > 1.6) tapping(bird.x + 2, bird.y + 6, TIME); }
      else if (shots && flown === roost(G) - 1 && T % 5 < 2.4) say('If ONE more flies off, they all go.', { fill: '#5a160c', color: '#ffe0d0' });
      else if (!n) { say(Math.floor(T / 3) % 2 ? `So TAP to the ${OTHER} of the bird.` : `He shoots to the ${SIDE} of your finger.`); if (bird && bird.alive && misses >= 2 && (G.teach || misses >= 4) && reload <= 0) { const [dx, dy] = off(); ring(bird.x - dx, bird.y - dy, .5 + .5 * Math.sin(TIME * 6), '#ffe6a8'); tapping(bird.x - dx + 2, bird.y - dy + 4, TIME); } }
      else if (!left) say('He has no more powder.', { fill: '#5a160c', color: '#ffe0d0' });
      else if (pleased > 0) say('He is pleased. He will miss by MORE.');
      else if (bird && bird.mode === 'gun' && bird.sat) say('It is on his gun.');
      else if (left <= 3) say(left === 1 ? 'The last charge.' : `Only ${left} charges left.`, { fill: '#5a160c', color: '#ffe0d0' });
      else say(`He misses to the ${SIDE}. TAP to the ${OTHER}.`);
    },
  };
  function roost(G) { return Math.round(4 * G.kind); } // so many may get away
  function gone(G) { bird = null; flown++; next = 1.4; if (!C.busy()) once('cap', 'BINGLEY', 'Capital! Did you see him go?'); if (flown >= roost(G) && !done) G.fail(shots ? 'The birds went home to roost. Mr. Bingley thought it capital sport.' : 'Mr. Bingley did not like to fire without being told. The birds went home to roost.'); }
  // marks upon the air: where the finger was (a ring and a cross), a dotted line, and where the shot went
  function finger(x, y, a) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#1a120c'; ctx.lineWidth = 2.6; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.moveTo(x - 9, y); ctx.lineTo(x - 3, y); ctx.moveTo(x + 3, y); ctx.lineTo(x + 9, y); ctx.moveTo(x, y - 9); ctx.lineTo(x, y - 3); ctx.moveTo(x, y + 3); ctx.lineTo(x, y + 9); ctx.stroke(); ctx.strokeStyle = '#fff4d8'; ctx.lineWidth = 1.1; } ctx.restore(); }
  function dots(x0, y0, x1, y1, a) { const l = Math.hypot(x1 - x0, y1 - y0), k = Math.floor(l / 5); for (let i = 1; i < k; i++) { const u = i / k; rect(lerp(x0, x1, u) - 1.1, lerp(y0, y1, u) - 1.1, 2.2, 2.2, '#1a120c', a * .8); rect(lerp(x0, x1, u) - .6, lerp(y0, y1, u) - .6, 1.2, 1.2, '#ffd27a', a); } }
  function ring(x, y, a, c = '#ffb09a') { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#1a120c'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  function puff(x, y, u) { softly(x, y, 5 + u * 6, 5 + u * 6, '246,242,230', .9 * (1 - u * .6)); ring(x, y, 1 - u * .3); }
  return MiniGame(cfg, onWin);
};

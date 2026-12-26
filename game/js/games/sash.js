// Chapter 4 (night): The Sash. Turn the catch, then walk a heavy sash up its frame, one side and then the other.
// The window really slides: what is outside stays outside, and is seen through the glass, and then without it.
'use strict';
GAMES.sash = onWin => {
  const MAX = 134;                                   // how far the lower sash goes up
  const SX = 32, SY = 172, SW = 152, SILL = 350;     // the lower sash at rest (its catch stands ten pixels above it), and the sill
  const PIV = { x: 84, y: 219 }, FREE_AT = 52;       // the catch, close to: its pivot, and the turn (in degrees) at which its own spring takes it
  const HX = [80, 144], GRIP = 34;                   // the two brass lifts, and how far she can heave at one grasp
  const lv = [0, 0];                                 // how high each side stands
  let phase = 'catch', cam = 0, hold = 0, turn = 0, gave = false, rest = 0, px = 0, py = 0;
  let side = -1, got = [0, 0], last = -1, chain = 0, jam = 0, jamFor = [0, 0], jammed = [false, false], why = '', rise = 0, done = 0, fin = 0, note = null, vh = null;
  let roots = [], due = [44, 92], reach = [0, 0], swat = [0, 0], freed = false, bits = [], puff = 0, windAt = [40, 90], creak = 0, sank = 0;
  const A = () => (lv[0] + lv[1]) / 2, at = x => Math.round(lerp(lv[0], lv[1], clamp((x - SX) / (SW - 1), 0, 1)));
  const say = (s, sec = 2.4) => { note = { s, t: sec }; };
  const lead = () => 13 + Math.min(chain, 6) * 2.5;  // how far one side may go before the other; more, once she has the way of it
  const bit = (x, y, o = {}) => bits.push({ x, y, vx: rnd(-14, 14), vy: rnd(-6, 10), g: 90, t: 0, life: rnd(.5, 1.1), c: pick(['#8d9288', '#6d726c', '#b7b9ac']), s: 1, ...o });
  const dust = n => { for (let i = 0; i < n; i++) bit(rnd(70, 178), pick([36, 182 - A()]) + rnd(4), { vx: rnd(-4, 4), vy: rnd(0, 8), g: 40, life: rnd(.8, 1.6) }); };
  const earth = (x, y, n) => { for (let i = 0; i < n; i++) bit(x + rnd(-12, 12), y + rnd(-6, 6), { vx: rnd(-30, 30), vy: rnd(-46, -8), g: 150, c: pick(['#26301f', '#3a4a34', '#171a16', '#5d6f58']) }); };
  const rootAt = r => ({ x: HX[r.side], y: SILL - 2 - lv[r.side] });
  let shadow = null;                                 // the lever's own shape, dark, laid under it

  function raise(k, d, dt) {
    const o = 1 - k, held = roots.some(r => r.side === k && r.up > .5), cap = held ? lv[k] : Math.min(MAX, Math.max(lv[k], lv[o] + lead())), to = Math.min(cap, lv[k] + Math.min(d, GRIP - got[k]));
    got[k] += to - lv[k]; lv[k] = to;
    if (got[k] >= 7 && !jammed[k] && last !== k) {   // a good heave, and on the other side from the last
      last = k; chain++; AU.sfx('sash', .38, .86 + Math.min(chain, 8) * .05); AU.sfx('clink', .16, .7 + Math.min(chain, 8) * .07);
      if (A() > 6) { const was = rise; rise = Math.max(0, rise - .011); sank = Math.min(1, sank + (was - rise) * 80); } // a little air, and the lawn thinks better of it
    }
    if (d > 0 && to < MAX && (to >= cap || got[k] >= GRIP)) { // it is too crooked to go further, or she has come to the end of her reach
      jam = .16; why = to >= cap ? 'side' : 'grip'; jamFor[k] += dt;
      if (!jammed[k]) { jammed[k] = true; if (why === 'side') { AU.sfx('chairscrape', .3, 1.5); shake(.7, .14); dust(5); } }
      if (jamFor[k] > .9 && !held && why === 'side') { jamFor[k] = .3; chain = Math.max(0, chain - 1); AU.sfx('crack', .3, 1.3); }
    }
  }
  function strike(r) {
    r.hp--; r.hit = .22; swat[r.side] = .26; AU.sfx('rustle', .7, 1.2); AU.sfx('stumble', .25, 1.7); const p = rootAt(r); earth(p.x, p.y + 6, 6);
    if (r.hp <= 0) { r.gone = true; cheer('', p.x, p.y, roots.filter(q => q.gone).length - 1); AU.sfx('squelch', .5, 1.3); earth(p.x, p.y + 14, 14); if (!roots.some(q => !q.gone)) say('It went back. Nobody remarked upon it.', 2.2); G0.learned(); }
  }
  const begin = k => { got[k] = 0; jamFor[k] = 0; jammed[k] = false; };
  const key = k => { const r = roots.find(r => !r.gone && r.up > .3 && r.side === k); if (r) return strike(r); begin(k); raise(k, 14, 0); };
  let G0 = null;

  const cfg = {
    id: 'sash', title: 'The Sash', music: 'moon', amb: 'wind',
    how: { goal: 'The lawn is rising against the house, and Mr. Darcy is holding it off. You are Elizabeth, and the room is very close. Open the window: let in the air, and it will sink.', rows: [
      [(x, y, t) => { const im = IMG.sash_lever, n = Math.min(10, Math.floor((t * 7) % 16)); img('sash_plate', x - 22, y - 16, { s: .7 }); if (im) ctx.drawImage(im, n % 5 * 172, Math.floor(n / 5) * 172, 172, 172, x - 60, y - 56, 120, 120); const a = -1.2 + n * .09; glove(x + Math.cos(a) * 20 - 2, y + Math.sin(a) * 18, 1, .5); }, 'TURN the brass catch with your finger.'],
      [(x, y, t) => { const k = Math.floor(t / .8) % 2, u = (t % .8) / .8, L = k ? 6 : u * 12, R = k ? u * 12 : 6; img('sash_handle', x - 25, y - 2 - L, { s: .5 }); img('sash_handle', x, y - 2 - R, { s: .5 }); glove(x + (k ? 13 : -12), y + 12 - (k ? R : L) * 1.4, 1, 1 - u); }, 'Push UP on the LEFT, then the RIGHT, by turns.'],
      [(x, y, t) => { img('sash_root', x - 38, y - 18, { s: .8 }); tapping(x + 2, y + 6, t); }, 'If the lawn comes in, TAP it until it goes.'],
    ] },
    hint: 'Short pushes. LEFT, RIGHT, LEFT, RIGHT, and do not stop for long.',
    winText: 'She raised the sash. He drew a long breath, and the lawn sank.',
    composureBar: false,
    score: { hi: false, marks: [32, 18], how: 'short heaves, left and right by turns, without a pause.',
      get: G => ({ v: Math.round((done || G.t) * 10) / 10, text: `Open in ${(done || G.t).toFixed(1)} seconds` }) },
    near: () => A() > MAX * .5 ? 'The window was more than half open.' : '',
    init(G) { G0 = G; G.dbg = () => ({ phase, turn, lift: A(), L: lv[0], R: lv[1], next: lv[0] <= lv[1] ? 0 : 1, lead: lead(), chain, roots: roots.filter(r => !r.gone && r.up > .6).map(r => ({ side: r.side, ...rootAt(r) })) }); },
    update(G, dt) {
      for (const k of [0, 1]) { swat[k] = Math.max(0, swat[k] - dt); const away = roots.some(r => r.side === k && !r.gone); reach[k] = clamp(reach[k] + (phase === 'lift' && !away ? dt : -dt) * 4, 0, 1); }
      jam = Math.max(0, jam - dt); sank = Math.max(0, sank - dt * 1.6); if (note && (note.t -= dt) <= 0) note = null;
      if (phase === 'open') { finale(G, dt); return; }
      rise = Math.min(1, rise + dt / (rise < .55 ? 62 : 112) / G.kind); // the nearer it comes, the more it takes its time: a slow hand still gets there
      if (!vh && G.t > 3.4) vh = AU.say('c4b_20');
      if (rise >= 1) { G.fail('The lawn came up to the top of the window. Miss Bingley said it wanted cutting.'); return; }
      if (phase === 'catch') { cam = Math.min(1, cam + dt / .8); catchTurn(dt); return; }
      if (turn < 95) { turn = Math.min(95, turn + dt * 520); if (turn === 95) { AU.sfx('clink', .9, .75); AU.sfx('knock1', .35, 1.5); shake(1.2, .16); hold = .45; } return; }
      if (hold > 0) { hold -= dt; return; }
      cam = Math.max(0, cam - dt / .75);
      heave(G, dt);
    },
    draw(G) {
      const t = TIME, play = G.state === 'play', e = ease(cam);
      if (e < .98) {                                 // the whole window; it comes close as the catch is wanted
        const z = lerp(1, 2.6, e), fx = 112, fy = 178, tx = lerp(fx, PIV.x + 6, e), ty = lerp(fy, PIV.y, e);
        ctx.save(); ctx.translate(tx, ty); ctx.scale(z, z); ctx.translate(-fx, -fy); whole(G, t); ctx.restore();
      }
      if (e > .5) {
        const a = clamp((e - .5) / .24, 0, 1), z = lerp(.62, 1, e);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(PIV.x, PIV.y); ctx.scale(z, z); ctx.translate(-PIV.x, -PIV.y); close(t); ctx.restore();
      }
      for (const b of bits) if (b.leaf) { const f = Math.floor(b.t * 7 + b.x) & 1; rect(Math.round(b.x), Math.round(b.y), f ? 3 : 2, f ? 1 : 2, b.c); } else rect(Math.round(b.x), Math.round(b.y), b.s, b.s, b.c, clamp((b.life - b.t) * 4, 0, 1));
      if (play) words(G, e);
    },
  };

  function catchTurn(dt) {
    if (inp.tap) { px = inp.x; py = inp.y; rest = .9; if (inp.kb || Math.hypot(inp.x - PIV.x - 20, inp.y - PIV.y + 30) < 66) { swing(18, dt); AU.sfx('clink', .3, 1.2); } }
    if (inp.down) {
      const a0 = Math.atan2(py - PIV.y, px - PIV.x), a1 = Math.atan2(inp.y - PIV.y, inp.x - PIV.x); let da = (a1 - a0) * 57.3; if (da > 180) da -= 360; if (da < -180) da += 360;
      const near = Math.hypot(px - PIV.x, py - PIV.y) < 14 ? 0 : da * 1.25, d = Math.abs(near) > Math.abs(inp.x - px) * 1.5 ? near : (inp.x - px) * 1.5; px = inp.x; py = inp.y; swing(d, dt); if (d) rest = .35;
    } else { rest -= dt; if (rest < 0) turn = Math.max(gave ? 9 : 0, turn - dt * 70); }
    if (turn >= FREE_AT) { phase = 'lift'; G0.learned(); for (let i = 0; i < 10; i++) bit(PIV.x + rnd(-24, 24), PIV.y + rnd(-24, 24)); cheer('Click.', PIV.x + 24, PIV.y - 40, 1); }
  }
  function swing(d, dt) {
    const was = turn; turn = Math.max(0, turn + (turn < 12 ? d * .6 : d));
    if (Math.floor(turn / 9) !== Math.floor(was / 9)) AU.sfx('clink', .14, .9 + turn / 160);
    if (!gave && turn >= 12) { gave = true; AU.sfx('crack', .6, 1.2); shake(.8, .12); for (let i = 0; i < 16; i++) { const a = rnd(6.3); bit(PIV.x + Math.cos(a) * 28, PIV.y + Math.sin(a) * 28, { c: pick(['#9a9c92', '#b9baae', '#7b7e78']), s: pick([1, 1, 2]) }); } }
    else if (!gave && d > 0 && (creak -= dt) < 0) { creak = .3; AU.sfx('chairscrape', .18, 1.8); bit(PIV.x + rnd(-20, 20), PIV.y - 26); }
  }
  function heave(G, dt) {
    if (inp.hit.ArrowLeft || inp.hit.KeyA) key(0); if (inp.hit.ArrowRight || inp.hit.KeyD) key(1);
    if (inp.tap && inp.kb) key(lv[0] <= lv[1] ? 0 : 1);
    else for (const q of inp.pts.filter(q => q.tap)) {
      const hit = roots.find(r => !r.gone && r.up > .3 && Math.abs(q.x - HX[r.side]) < 34 && q.y > rootAt(r).y - 24);
      if (hit) { q.side = -1; strike(hit); } else { q.side = q.x < W / 2 ? 0 : 1; begin(q.side); q.py = q.y; raise(q.side, 3, 0); }
    }
    side = -1;
    for (const q of inp.pts) if (q.side >= 0) { side = q.side; const d = q.py - q.y; q.py = q.y; if (d > 0) raise(q.side, d, dt); }
    // some of the lawn
    if (due.length && Math.min(...lv) >= due[0]) {
      due.shift(); const k = lv[0] <= lv[1] ? 1 : 0; roots.push({ side: k, up: 0, hp: 3, hit: 0 }); if (!due.length) roots.push({ side: 1 - k, up: -.8, hp: 3, hit: 0 });
      AU.sfx('rustle', .8, .7); AU.sfx('deep', .35, 1.3); say('Some of the lawn has come in. Put it out.', 3.4);
    }
    for (const r of roots) {
      r.hit = Math.max(0, r.hit - dt);
      if (r.gone) r.up -= dt * 3.4; else { const was = r.up; r.up = Math.min(1, r.up + dt * 2.6); if (was < 1 && r.up === 1) { AU.sfx('knock1', .4, .8); shake(.6, .1); } if (r.up === 1) lv[r.side] = Math.max(due.length ? 32 : 78, lv[r.side] - dt * 2.5); }
    }
    roots = roots.filter(r => !r.gone || r.up > 0);
    if (!freed && A() > 66) { freed = true; cheer('', W / 2, 150, 4); AU.sfx('hush', .4); say('Mr. Darcy has his hands back. He does not offer them.', 3.2); }
    if (windAt.length && A() > windAt[0]) { windAt.shift(); AU.sfx('wind', .7); }
    blow(dt, A() / MAX);
    if (lv[0] >= MAX && lv[1] >= MAX) { phase = 'open'; done = G.t; AU.sfx('sash', .8, 1.15); AU.sfx('doorshut', .5, 1.3); AU.sfx('wind', .9); shake(2, .3); dust(26); note = null; }
  }
  function blow(dt, k) { // night air, and what comes in with it
    puff -= dt * (.4 + k * (phase === 'open' ? 26 : 7)); if (puff < 0 && k > .12) { puff = 1; bit(rnd(50, 178), rnd(SILL - A(), SILL - 6), { leaf: 1, vx: rnd(-46, -12), vy: rnd(-34, -4), g: -6, life: rnd(1.4, 2.6), c: pick(['#5f7f8c', '#8fa9a8', '#3d5866', '#a9bdb6']) }); }
  }
  function finale(G, dt) {
    fin += dt; blow(dt, 1); rise = Math.max(0, rise - dt * (.12 + fin * .3)); if (fin > 2.5) G.win();
  }

  // ---------- pictures ----------
  function outside(t, dx = 0) {
    const y = Math.round(lerp(312, 40, rise)) - 130;
    img(Live.get('sash_sky', t), 26 - dx, 0); img(Live.get('sash_elm', t), 34 - dx, 84); img(Live.get('sash_lawn', t), 0, y);
  }
  function whole(G, t) {
    outside(t);
    img('sash_upper', 36, 34);
    const b = .55 + .45 * Math.sin(t * 1.4), fr = Math.round(8 * clamp((A() - 34) / 32, 0, 1)), D = -67; // his breath on the glass, and where his hands have been
    ctx.save(); ctx.beginPath(); ctx.rect(45, 45, 59, 137); ctx.rect(112, 45, 61, 137); ctx.clip();
    img('sash_mist', 58, 22, { a: fr > 3 ? .3 : .35 + b * .4 }); if (fr > 2) img('sash_prints', D, 0, { a: .8 }); ctx.restore();
    // the lower sash, a little crooked if she has left it so
    const im = IMG.sash_lower, jx = jam > 0 && side >= 0 ? (Math.floor(t * 30) & 1) : 0;
    if (im) for (let x = 0; x < SW;) { const o = at(SX + x); let n = 1; while (x + n < SW && at(SX + x + n) === o) n++; ctx.drawImage(im, x, 0, n, 178, SX + x + jx, SY - o, n, 178); x += n; }
    img('sash_frame', 0, 0);
    for (const k of [0, 1]) img('sash_handle', HX[k] - 25 + jx, 329 - at(HX[k]));
    ctx.save(); ctx.beginPath(); ctx.rect(37, 34, 144, SILL - 33); ctx.clip();
    for (const r of roots) if (r.up > 0) { const p = rootAt(r), u = ease(clamp(r.up, 0, 1)), y = p.y - 34 + (1 - u) * 96 + (r.hit > 0 ? 5 : 0), x = p.x - 48 + (r.hit > 0 ? (Math.floor(t * 40) & 1) * 3 - 1 : Math.round(Math.sin(t * 2.2 + r.side * 2))); img('sash_rootarm', x - 16, Math.round(y), { flip: r.side === 0 }); }
    ctx.restore();
    const breath = phase === 'open' ? -Math.round(2 * Math.sin(clamp(fin / 2, 0, 1) * Math.PI)) : 0;
    img('sash_darcy', D + 52, breath, { sx: fr * 164, sy: 0, sw: 164, sh: 384, w: 164, h: 384 });
    if (G.state !== 'intro' && G.state !== 'lose') for (const k of [0, 1]) {
      const holds = inp.pts.some(q => q.side === k), s = swat[k] > 0 ? Math.sin(swat[k] / .26 * Math.PI) : 0, w = Math.max(ease(reach[k]), s), pull = holds ? 1 : 0; if (w <= 0) continue;
      const r = roots.find(q => q.side === k), y = s > 0 && r ? rootAt(r).y + 18 - s * 26 : 347 - at(HX[k]) - pull + (1 - w) * 130; img('sash_eliz', HX[k] - 30 + jx, Math.round(y), { flip: k === 0 }); // thumbs to the middle
    }
  }
  function close(t) {
    outside(t, 26); img('sash_close2', 0, 0);
    if (!shadow && IMG.sash_lever) { shadow = document.createElement('canvas'); shadow.width = IMG.sash_lever.width; shadow.height = IMG.sash_lever.height; const g = shadow.getContext('2d'); g.drawImage(IMG.sash_lever, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, shadow.width, shadow.height); }
    const n = clamp(Math.round(turn / 5), 0, 19), cell = { sx: n % 5 * 172, sy: Math.floor(n / 5) * 172, sw: 172, sh: 172, w: 172, h: 172 };
    img('sash_plate', PIV.x - 30, PIV.y - 28);
    if (shadow) img(shadow, PIV.x - 83, PIV.y - 82, { ...cell, a: .4 });
    img('sash_lever', PIV.x - 86, PIV.y - 86, cell);
    img('sash_keeper', PIV.x - 12, PIV.y - 96);
  }
  function words(G, e) {
    const b = W / 2 - 6, low = lv[0] <= lv[1] ? 0 : 1, live = roots.filter(r => !r.gone && r.up > .6);
    if (phase !== 'open') meter(W - 92, 12, 84, rise, sank > .1 ? 'The lawn sinks' : 'The lawn', { color: rise > .75 ? '#c0503c' : '#7d9a6a', labelColor: sank > .1 ? '#c8e0a8' : '#e0d2b4', back: true });
    if (vh && !vh.done()) tag('\u201cPray make haste.\u201d', W / 2 + 26, 44, { size: 12 });
    else if (note) even(note.s, 132, { size: 11.5, italic: true }).forEach((l, i) => tag(l, W / 2 + 34, 44 + i * 15.5, { size: 11.5 }));
    else if (rise > .62 && phase !== 'open') { tag('Miss Bingley, from the sofa:', W / 2 + 30, 42, { size: 10 }); tag('\u201cIs somebody letting in a draught?\u201d', W / 2 + 30, 56.5, { size: 10.5 }); }
    if (phase === 'open') return;
    if (phase === 'catch') { if (e > .9) { tag('TURN the catch', b, 330, { size: 14 }); if (turn < 14) coach('drag', PIV.x + 32, PIV.y - 66, PIV.x + 76, PIV.y - 20); } return; }
    if (e > .1) return;
    if (live.length) { tag('TAP it until it goes', b, 374, { size: 14, color: '#ffd890' }); const p = rootAt(live[0]); if (G.teach || inp.idle > 1.5) coach('tap', p.x + 12, p.y + 20); return; }
    const stuck = jam > 0 && (why === 'side' || Math.max(...jamFor) > .3);
    tag(stuck && why === 'grip' ? 'Let go, and push again' : stuck ? `Now the ${low ? 'RIGHT' : 'LEFT'}` : A() < 3 ? 'Push UP: first left, then right' : low ? 'Up, on the RIGHT' : 'Up, on the LEFT', b, 374, { size: A() < 3 && !stuck ? 12.5 : 14, color: stuck ? '#f0c890' : INK });
    if (chain < 4 || (!inp.down && inp.idle > 2)) coach('drag', HX[low], 352 - at(HX[low]), HX[low], 312 - at(HX[low]));
  }
  const base = cfg.update;
  cfg.update = (G, dt) => { inp.idle = inp.down ? 0 : (inp.idle || 0) + dt; for (const b of bits) { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt + (b.leaf ? Math.sin(b.t * 5 + b.life * 9) * 12 * dt : 0); b.y += b.vy * dt; } bits = bits.filter(b => b.t < b.life); base(G, dt); };
  return MiniGame(cfg, onWin);
};

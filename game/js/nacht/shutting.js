// shutting.js: "Shutting Up the House", a game that is only in this version. Chapter XIX: a place has been laid at dinner, for a week together, for nobody; and the last person down stairs has the house to shut up.
// There is somebody on the far side of the field. While a thing is being shut he comes nearer; and the longer it takes, the faster he comes. Everything he does depends on `slow` (how long this one has been about) and nothing else.
// Five things to shut, each done with one finger. Being reached costs time and never the game. Pictures: tools/nacht_shutting.py, all out of those we have. See design/NACHT.md, "As built (the house shut up)"
'use strict';
GAME_LIST.push(['shutup', 'XIX', 'Shutting Up the House']);
KEEPS.shutup = ['The Garden-Door Key', 'It was turned twice, and tried once.', 'There are two of them. He has the other.'];
KEEP_IDS.splice(KEEP_IDS.indexOf('list'), 0, 'shutup'); KEEP_GAMES.push('shutup');

// ---------- the gentleman, at any distance ----------
// p is how far across he has come: 0 at the gate, 1 at the glass. Half way across he is still very small; it is the last of it that is quick
const Comer = {
  FAR: 15, NEAR: 300, small: [],
  tall: p => 1 / lerp(1 / Comer.FAR, 1 / Comer.NEAR, clamp(p, 0, 1)),
  feet: h => 248 + .66 * h,
  // small copies of him, made once and properly: a man fifteen pixels high cannot be got by leaving out seventeen rows in eighteen
  make() {
    const im = IMG.n_runner; if (!im || Comer.small.length) return;
    let src = im, k = 1; const half = q => { const c = canvasOf(Math.round(q.width / 2), Math.round(q.height / 2)), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(q, 0, 0, c.width, c.height); return c; };
    for (let h = 128; h >= 13; h *= .91) { while (256 * k > h * 2) { src = half(src); k /= 2; } const s = h / 256, cw = Math.max(5, Math.round(80 * s)), ch = Math.round(268 * s), c = canvasOf(cw * 6, ch * 2), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(src, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) a[i + 3] = a[i + 3] > 120 ? 255 : 0; g.putImageData(d, 0, 0); Comer.small.push({ h, cw, ch, c }); }
  },
  // o: run, ph (steps taken), x, still, a
  draw(h, dx, dy, o = {}) {
    Comer.make(); const im = IMG.n_runner; if (!im) return; const f = o.still ? 0 : ((Math.floor(o.ph * 6) % 6) + 6) % 6, r = o.run ? 1 : 0, y = Comer.feet(h) + dy, x = 107 + (o.x || 0) + dx;
    softly(x, y, h * .24, h * .045, '4,6,12', .55);
    const m = h <= 128 && Comer.small.reduce((b, q) => Math.abs(q.h - h) < Math.abs(b.h - h) ? q : b, Comer.small[0]);
    ctx.save(); ctx.globalAlpha *= o.a === undefined ? 1 : o.a; ctx.imageSmoothingEnabled = false;
    if (m) ctx.drawImage(m.c, f * m.cw, r * m.ch, m.cw, m.ch, Math.round(x - m.cw / 2), Math.round(y - m.ch), m.cw, m.ch);
    else { const s = h / 256; ctx.drawImage(im, f * 80, r * 268, 80, 268, Math.round(x - 40 * s), Math.round(y - 267 * s), Math.round(80 * s), Math.round(268 * s)); }
    ctx.restore();
  },
};

GAMES.shutup = onWin => {
  // ---------- the five things. p0: where he is when she gets there; fast: how he comes on; head: seconds he has been about it already ----------
  const ROOMS = [
    { id: 'sash', name: 'The drawing-room', p0: .1, fast: 1.05, line: 'The window was open. There was somebody at the far gate.' },
    { id: 'lights', name: 'The dining-room', p0: .16, fast: .94, line: 'He could see the lights. Somebody had left them for him.' },
    { id: 'bolts', name: 'The kitchen door', p0: .26, fast: 1, line: 'He had come round by the kitchen, to be no trouble.' },
    { id: 'again', name: 'The drawing-room', p0: .32, fast: 1, head: 2.5, line: 'She had shut that window. It was open.' },
    { id: 'key', name: 'The garden door', p0: .42, fast: 1.1, head: 5, line: 'There was only the garden door. He was a great way nearer.' }];
  const REACHED = [ // said of him afterwards, as the thing is begun again
    'He had come to say that he could not stay.', 'He begged that nobody would get up.', 'He wished to know if he was late.', 'He had been told that there was a place.'];
  const FACES = ['n_face', 'n_atglass'];
  if (!IMG.n_atglass && IMG.n_peep) { const c = IMG.n_atglass = canvasOf(W, H), g = c.getContext('2d'); g.fillStyle = '#040406'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.drawImage(IMG.n_peep, -20, 62, 256, 256); } // the man himself, with his face against it
  const CARD = 2.3; let i = 0, phase = 'enter', u = 0, p = 0, slow = 0, v = 0, ph = 0, gear = 0, S = {}, reached = 0, here = 0, easier = 1, work = 0, said = null, bits = [], beat = 0, G0 = null, py = 0, px = 0, idle = 0, fin = null, card = '', left = 0, lastStep = 0, fog = 1;
  const room = () => ROOMS[i], tell = (s, sec = 2.6) => { said = { s, t: sec, of: sec }; }, smoke = (x, y) => { for (let k = 0; k < 9; k++) bits.push({ x: x + rnd(-1, 1), y: y - k * 1.5, vx: rnd(-3, 3), vy: rnd(-16, -8), t: -k * .05, life: rnd(1, 1.7), c: '#9a9890', s: 1 }); };
  const chips = (x, y, n, c) => { for (let k = 0; k < n; k++) bits.push({ x: x + rnd(-8, 8), y: y + rnd(-4, 4), vx: rnd(-26, 26), vy: rnd(-30, 4), g: 120, t: 0, life: rnd(.4, .9), c: pick(c || ['#8d9288', '#6d726c', '#b7b9ac']), s: 1 }); };

  function enter(n, line) {
    i = n; card = line || room().line; phase = 'enter'; u = 0; p = here ? room().p0 * .35 : Math.max(room().p0, left * .5); // the nearer she let him come to the last, the nearer he is to this
    slow = here ? 0 : room().head || 0; v = 0; gear = 0; said = null; idle = 0; fog = 1;
    S = { sash: () => ({ up: 134, got: 0, turn: 95, cam: 0, k: 'pull' }), again: () => ({ up: 134, got: 0, turn: 95, cam: 0, k: 'pull', hands: [2, 2], in: 0, away: [0, 0] }),
      lights: () => ({ c: [44, 76, 108, 140, 172].map(x => ({ x, on: 1, hold: 0, back: 0 })), relit: 0 }),
      bolts: () => ({ b: [0, 0, 0], shut: [false, false, false], y: [216, 256, 296], hold: -1, slot: 0, slip: false }),
      key: () => ({ x: 170, y: 286, home: true, inn: 0, turn: 0, base: 0, hold: false, back: 0 }) }[room().id]();
  }
  const note = r => { (G0.log = G0.log || []).push(`${room().id} ${r} ${slow.toFixed(1)}s ${p.toFixed(2)}`); }; // for the test players
  function done() { note('shut'); left = p; phase = 'shut'; u = 0; said = null; G0.learned(); AU.sfx('ui_good', .5, .8); cheer('', W / 2, 200, i + 1); here = 0; easier = 1; }
  // he is at the glass
  function caught() {
    note('reached'); phase = 'caught'; u = 0; said = null; reached++; here++; HA.silence(2.2); AU.stopVoice();
  }
  function after() {
    const line = REACHED[(reached - 1) % REACHED.length], n = i;
    if (here > 2) { here = 0; easier = 1; return n < 4 ? enter(n + 1, 'That one had been shut for her. She did not ask by whom.') : ending(); } // nobody is kept at one window for ever
    easier = Math.max(.6, easier - .16); enter(n, line);
  }

  // ---------- each of them, by hand ----------
  const near = (x, y, r) => Math.hypot(inp.x - x, inp.y - y) < r;
  const PIV = { x: 84, y: 219 }, HX = [80, 144], SILL = 350;
  const DO = {
    sash(dt) {
      if (S.k === 'pull') {
        if (inp.tap) { S.got = 0; py = inp.y; if (inp.kb) lower(16); } if (inp.down) { const d = inp.y - py; py = inp.y; if (d > 0) lower(d * .8); }
        const held = S.hands && S.in > .5 && (S.hands[0] > 0 || S.hands[1] > 0), low = held ? 20 : 0; if (S.hands && S.up < 46 && !S.in) { S.in = .01; AU.sfx('knock1', .5, .7); HA.sfx('nb_scratch', { vol: .8 }); tell('There were fingers under the sash. He was still only half way.', 3.8); }
        if (S.in && S.in < 1) S.in = Math.min(1, S.in + dt * 3); if (S.hands) S.hands.forEach((h, k) => { if (h <= 0) S.away[k] = Math.min(1, S.away[k] + dt * 3); });
        if (held && inp.tap) for (const k of [0, 1]) if (S.hands[k] > 0 && near(k ? 146 : 70, 352, 36)) { S.hands[k]--; shake(.8, .1); HA.sfx('nb_wet', { vol: .9, rate: 1 + k * .15 }); if (!S.hands[k]) { cheer('', k ? 146 : 70, 345, 1); if (S.hands[1 - k] <= 0) tell('They were withdrawn, with an apology.', 2.2); } }
        if (S.up < low) S.up = low;
        if (S.up <= 0) { S.k = 'catch'; AU.sfx('doorshut', .6, 1.3); AU.sfx('sash', .5, .8); shake(1.6, .2); chips(108, 344, 14); }
        return;
      }
      S.cam = Math.min(1, S.cam + dt / .55); if (S.k === 'catch') turnCatch(dt);
    },
    again(dt) { DO.sash(dt); },
    lights(dt) {
      const lit = S.c.filter(c => c.on);
      for (const c of S.c) {
        if (c.on) { if (inp.down && Math.abs(inp.x - c.x) < 17 && inp.y > 270 && !S.c.some(q => q !== c && q.on && q.hold > c.hold)) { c.hold += dt; if (c.hold > .3) { c.on = 0; c.hold = 0; c.back = rnd(2.4, 3.4); HA.sfx('nb_snuff', { vol: .7 }); smoke(c.x + 1, 306); G0.learned(); } } else c.hold = Math.max(0, c.hold - dt * 2); }
        else if (S.relit < 3 && lit.length && (c.back -= dt) <= 0) { c.on = 1; S.relit++; HA.sfx('nb_strike', { vol: .7, pan: (c.x - 108) / 80 }); if (S.relit === 1) tell('That one was out.', 2); if (S.relit === 3) tell('Somebody was lighting them again.', 2.4); return; }
      }
      if (!S.c.some(c => c.on)) done();
    },
    bolts(dt) {
      const all = S.shut.every(Boolean), D = 76;
      if (inp.tap) { px = inp.x; S.hold = -1; if (!all) { const q = S.y.findIndex((y, k) => !S.shut[k] && Math.abs(inp.y - y) < 21); S.hold = q; if (q >= 0 && inp.kb) S.b[q] = D; } }
      if (inp.down && S.hold >= 0) { const k = S.hold, d = inp.x - px; px = inp.x; if (d) { const was = S.b[k]; S.b[k] = clamp(S.b[k] + (k === 1 ? clamp(d, -9, dt * 95) : d), 0, D); if (k === 1 && d > dt * 95) px -= d - dt * 95; if (Math.floor(was / 11) !== Math.floor(S.b[k] / 11)) AU.sfx('chairscrape', k === 1 ? .28 : .16, 1.7 + k * .1); }
        if (S.b[k] >= D - 2) { S.b[k] = D; S.shut[k] = true; S.hold = -1; AU.sfx('clink', .7, .6); AU.sfx('knock1', .5, 1.3); shake(1, .12); chips(196, S.y[k], 7); cheer('', 170, S.y[k], S.shut.filter(Boolean).length); G0.learned(); } }
      for (const k of [0, 1, 2]) if (!S.shut[k] && !(inp.down && S.hold === k)) S.b[k] = Math.max(0, S.b[k] - dt * 70);
      if (!S.slip && p > .5 && S.shut[0]) { S.slip = true; S.shut[0] = false; HA.sfx('nb_scratch', { vol: .9 }); tell('The first bolt was drawn back. Nobody had touched it.', 3.2); }
      if (all) { if (inp.tap) px = inp.x; if (inp.down && inp.y < 200) { S.slot = clamp(S.slot + Math.max(0, px - inp.x) / 62, 0, 1); px = inp.x; if (inp.kb) S.slot = 1; } else S.slot = Math.max(0, S.slot - dt * .8); if (S.slot >= .97) { S.slot = 1; AU.sfx('knock1', .8, 1); AU.sfx('doorshut', .5, 1.4); shake(1.4, .16); done(); } }
    },
    key(dt) {
      const HOLE = [108, 163];
      if (!S.inn) {
        if (inp.tap && near(S.x, S.y, 44)) { S.hold = true; AU.sfx('clink', .4, 1.4); if (inp.kb) { S.x = HOLE[0]; S.y = HOLE[1]; } }
        if (S.hold && inp.down) { S.x = lerp(S.x, inp.x, Math.min(1, dt * 22)); S.y = lerp(S.y, inp.y - 16, Math.min(1, dt * 22)); if (inp.kb) { S.x = HOLE[0]; S.y = HOLE[1]; } } else { S.hold = false; S.x = lerp(S.x, 170, Math.min(1, dt * 7)); S.y = lerp(S.y, 286, Math.min(1, dt * 7)); }
        if (Math.hypot(S.x - HOLE[0], S.y - HOLE[1]) < 26) { S.inn = .01; S.hold = false; px = inp.x; py = inp.y; AU.sfx('clink', .8, .7); shake(.6, .1); tell('Now she could not see him.', 2.6); }
        return;
      }
      S.inn = Math.min(1, S.inn + dt * 5); let d = 0;
      if (inp.tap) { px = inp.x; py = inp.y; if (inp.kb || near(...HOLE, 90)) d = 14; }
      if (inp.down) { let a = (Math.atan2(inp.y - HOLE[1], inp.x - HOLE[0]) - Math.atan2(py - HOLE[1], px - HOLE[0])) * 57.3; if (a > 180) a -= 360; if (a < -180) a += 360; if (Math.hypot(px - HOLE[0], py - HOLE[1]) > 12) d += clamp(a, -40, 40); px = inp.x; py = inp.y; }
      const was = S.turn, push = S.base >= 180 ? (p > .7 ? 46 : 26) : 0; S.turn = clamp(S.turn + d - (inp.down ? push * .5 : 70) * dt, S.base, 361); // let go, and it goes back to the last click; and there is somebody at the other side of it
      if (push && !S.told) { S.told = true; tell('It was being turned from the other side as well.', 3); HA.sfx('nb_scratch', { vol: .5 }); }
      if (Math.floor(was / 24) !== Math.floor(S.turn / 24)) AU.sfx('clink', .16, .7 + S.turn / 500);
      if (S.base < 180 && S.turn >= 180) { S.base = 180; AU.sfx('clink', .9, .75); AU.sfx('knock1', .5, 1.5); shake(1, .12); cheer('Once.', 108, 100, 1); G0.learned(); }
      if (S.turn >= 359) { S.turn = 360; AU.sfx('clink', 1, .6); AU.sfx('knock1', .8, 1.1); shake(1.6, .2); cheer('Twice.', 108, 100, 3); done(); }
    },
  };
  function lower(d) { const e = Math.min(d, 46 - S.got); S.got += e; const was = S.up; S.up = Math.max(0, S.up - e); if (Math.floor(was / 20) !== Math.floor(S.up / 20)) { AU.sfx('sash', .4, .8 + (134 - S.up) / 300); chips(pick([44, 172]), 190 - S.up, 3); } if (S.up < 70) G0.learned(); }
  function turnCatch(dt) {
    if (S.cam < .7) { px = inp.x; py = inp.y; return; } let d = 0;
    if (inp.tap) { px = inp.x; py = inp.y; if (inp.kb || near(PIV.x + 30, PIV.y - 20, 74)) { d = -16; AU.sfx('clink', .3, 1.2); } }
    if (inp.down) { let a = (Math.atan2(inp.y - PIV.y, inp.x - PIV.x) - Math.atan2(py - PIV.y, px - PIV.x)) * 57.3; if (a > 180) a -= 360; if (a < -180) a += 360; const e = Math.hypot(px - PIV.x, py - PIV.y) < 14 ? 0 : a, w = (inp.y - py) * 1.1; d += Math.abs(e) > Math.abs(w) ? e : w; px = inp.x; py = inp.y; }
    const was = S.turn; S.turn = clamp(S.turn + (S.turn > 84 ? d * .6 : d), 0, 95); if (Math.floor(was / 9) !== Math.floor(S.turn / 9)) AU.sfx('clink', .15, 1.5 - S.turn / 160);
    if (S.turn <= 34) { S.turn = 0; S.k = 'fast'; AU.sfx('clink', .9, .75); AU.sfx('knock1', .4, 1.5); shake(1, .14); done(); }
  }

  // ---------- out there ----------
  const run = () => gear > 1;
  function come(dt) {
    slow += dt; const r = room(), B = 5.6; v = .0115 * r.fast * easier / G0.kind * (1 + (slow / B) ** 2); p += v * dt;
    const g = v > .040 ? 2 : v > .021 ? 1 : 0; if (g > gear) { gear = g; if (g === 1 && i < 2) tell('He is walking faster.', 2.2); if (g === 2) { tell(i ? 'He is running.' : 'He has begun to run.', 2.4); HA.sfx('nb_breath', { vol: .5 }); } }
    const cad = gear === 2 ? 1.75 + v * 7 : gear ? 1.25 : .85; ph += dt * cad; const st = Math.floor(ph * 2); if (st !== lastStep) { lastStep = st; const k = Math.pow(clamp(p, 0, 1), 1.7), blind = room().id === 'key' && S.inn; AU.sfx(st & 1 ? 'bootstep' : 'drywalk', clamp(.05 + k * .75 + (blind ? .18 : 0), 0, .95), .82 + (st & 1) * .1 + v); }
    if (p > .5 && (beat -= dt) < 0) { beat = lerp(1.15, .5, (p - .5) * 2); HA.sfx('nb_heart', { vol: .35 + (p - .5) * 1.1 }); }
    if (p >= 1) { p = 1; caught(); }
  }
  // the two lights of the farm: they are put out as he goes by
  function outside(dx = 0, dy = 0, o = {}) {
    if (dy > 0) rect(0, 0, W, dy + 1, '#29304a'); img('n_stubble', dx, dy); if (dx < 0) img('n_stubble', dx + W, dy, { flip: true }); const t = TIME, lit = i === 0 ? 2 : i === 1 ? 1 : 0;
    if (lit > 0) rect(181 + dx, 219 + dy, 2, 3, '#e8b45c', .85 + .1 * Math.sin(t * 5)); if (lit > 1) rect(191 + dx, 219 + dy, 2, 3, '#d8a04c', .8);
    if (o.none) return;
    for (let k = 0; k < 4; k++) softly(((t * (3 + k) + k * 73) % 300) - 40 + dx, 238 + k * 4 + dy, 46, 5, '150,170,200', .10);
    const h = Comer.tall(p); Comer.draw(h, dx, dy, { ph, run: run(), still: phase === 'shut' || phase === 'caught' || phase === 'enter' && u < .9, x: Math.sin(ph * 6.28) * h * .012 });
    for (let k = 0; k < 2; k++) softly(((t * (4 + k * 2) + k * 140) % 320) - 50 + dx, 252 + k * 9 + dy, 60, 6, '150,170,200', .08 * clamp(1.4 - h / 60, 0, 1));
  }
  const HAND = (k, y, w) => img('sash_eliz', HX[k] - 30, Math.round(y + (1 - w) * 130), { flip: k === 0 });
  const LOOK = {
    sash() {
      const e = ease(S.cam); if (e < .98) { const z = lerp(1, 2.6, e), fx = 112, fy = 178, tx = lerp(fx, PIV.x + 6, e), ty = lerp(fy, PIV.y, e); ctx.save(); ctx.translate(tx, ty); ctx.scale(z, z); ctx.translate(-fx, -fy); sashWhole(); ctx.restore(); }
      if (e > .5) { ctx.save(); ctx.globalAlpha = clamp((e - .5) / .24, 0, 1); sashClose(); ctx.restore(); }
    },
    again() { LOOK.sash(); },
    lights() {
      const lit = S.c.reduce((s, c) => s + (c.on ? 1 - c.hold * 1.6 : 0), 0) / 5, t = TIME; outside(17, -14);
      // the candles are in the glass as well, and make it hard to see through; put out, they show him
      ctx.save(); ctx.beginPath(); ctx.rect(48, 52, 122, 276); ctx.clip(); rect(48, 52, 122, 276, '#3a2412', .34 * lit); for (const c of S.c) if (c.on) softly(108 + (c.x - 108) * .84, 262, 13, 22, '255,190,96', .3 + .04 * Math.sin(t * 9 + c.x)); ctx.restore();
      img('n_sash', 0, 0); rect(0, 0, W, H, '#05060c', .42 * (1 - lit)); for (const c of S.c) if (c.on) softly(c.x, 306, 50, 60, '255,176,88', .13);
      for (const c of S.c) { const wob = c.hold > 0 ? Math.round(Math.sin(t * 50)) : 0; softly(c.x, 352, 13, 3, '0,0,0', .5); img(c.on ? 'cnd_on' : 'cnd_off', c.x - 12, 308, {}); if (c.on) softly(c.x + wob, 309, 9 - c.hold * 14, 12 - c.hold * 20, '255,206,120', .6); }
    },
    bolts() {
      const x = 71, y = 66, h = Comer.tall(p); ctx.save(); ctx.beginPath(); ctx.rect(x - 2, y - 1, 80, 58); ctx.clip(); outside(0, -154 + .15 * h);
      const g = ctx.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, 'rgba(3,3,8,.75)'); g.addColorStop(1, 'rgba(3,3,8,0)'); ctx.fillStyle = g; ctx.fillRect(x - 2, y - 1, 80, 17);
      img('mc_shut', x - 14 + (1 - S.slot) * 70, y - 6, { w: 112, h: 66 }); ctx.restore(); img('n_planks', 0, 0);
      softly(4, 104, 60, 70, '255,170,80', .12 + .02 * Math.sin(TIME * 8));
      S.y.forEach((by, k) => { const bx = 36 + S.b[k] + (S.hold === k && k === 1 ? Math.floor(TIME * 24) % 2 : 0); rect(bx + 2, by + 6, 88, 5, '#000', .4); img('n_bolt', bx, by - 8); img('n_loop', 112, by - 9); img('n_loop', 152, by - 9); img('n_staple', 192, by - 17); });
    },
    key() {
      ctx.save(); ctx.beginPath(); ctx.rect(86, 140, 46, 90); ctx.clip(); if (S.inn) rect(86, 140, 46, 90, '#030306'); else outside(0, -86 + .15 * Comer.tall(p));
      if (S.eye) theEye(S.eye); ctx.restore();
      door5(); img('n_escut', 60, 90);
      if (S.inn && !S.eye) { ctx.save(); ctx.translate(108, 163); ctx.rotate(S.turn / 57.3); ctx.imageSmoothingEnabled = false; if (IMG.n_keyend) ctx.drawImage(IMG.n_keyend, -8, -36 * lerp(1.3, 1, S.inn), 16, 72 * lerp(1.3, 1, S.inn)); ctx.restore(); for (let k = 0; k < 2; k++) drawPip(98 + k * 20, 298, S.base >= 180 * (k + 1) || S.turn >= 360); }
      else if (!S.eye) { if (!S.hold) { rect(168, S.y - 41, 3, 5, '#191310'); rect(168, S.y - 41, 2, 2, '#8a7050'); } softly(S.x, S.y + 38, 12, 4, '0,0,0', .3); img('n_key', S.x - 15, S.y - 38); }
    },
  };
  const drawPip = (x, y, on) => { rect(x - 4, y - 4, 8, 8, '#0b0806', .8); rect(x - 2.5, y - 2.5, 5, 5, on ? '#ffd890' : '#5c4a34'); };
  let plank5 = null; const door5 = () => { // the same sort of door, hung the other way, without its candle or its slot; the hole is cut out of it
    if (!plank5 && IMG.n_planks) { const c = canvasOf(W, H), g = c.getContext('2d'), P = IMG.n_planks; g.translate(W, 0); g.scale(-1, 1); g.drawImage(P, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(P, 12, 204, 204, 112, 12, 46, 204, 112); g.drawImage(P, 12, 204, 7, 112, 0, 46, 13, 112); g.drawImage(P, 0, 0, 216, 46, 0, 0, 216, 46); if (IMG.n_batten) for (const y of [40, 154, 262]) g.drawImage(IMG.n_batten, 0, y); g.restore(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(10,14,30,.42)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(90, 145, 36, 80); plank5 = c; }
    if (plank5) ctx.drawImage(plank5, 0, 0); };
  function theEye(t) { rect(86, 140, 46, 90, '#0a0808'); const open = t < .6 ? 0 : t > 2 && t < 2.14 ? .1 : clamp((t - .6) * 5, 0, 1); if (open <= 0 || !IMG.n_eye) return; const s = 1.7, w = 60 * s, h = 31 * s * open, cy = 166; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(IMG.n_eye, 108 - w / 2, cy - h / 2, w, h); if (open > .6 && IMG.n_pupil) { const q = t > 1.4 ? 0 : Math.sin(t * 9) * 5; ctx.drawImage(IMG.n_pupil, 108 - 14 + q, cy - 13, 28, 28); } ctx.restore(); }
  function sashWhole() {
    outside(14, 26); img('sash_upper', 36, 34); const im = IMG.sash_lower, y = 172 - Math.round(S.up); if (im) ctx.drawImage(im, 32, y); img('sash_frame', 0, 0); for (const k of [0, 1]) img('sash_handle', HX[k] - 25, 329 - Math.round(S.up));
    if (S.hands && S.in) for (const k of [0, 1]) if (S.away[k] < 1) img(k ? 'n_grip_r' : 'n_grip_l', (k ? 146 : 70) - 36, Math.round(SILL - 12 + (1 - S.in) * 26 + S.away[k] * 40) + (S.hands[k] === 1 ? Math.round(Math.sin(TIME * 40)) : 0), { a: S.in * (1 - S.away[k]) });
    if (phase === 'work' && S.k === 'pull') { const w = ease(clamp(u * 2, 0, 1)), g = inp.down ? 3 : 0; if (!(S.hands && S.in && (S.hands[0] > 0 || S.hands[1] > 0))) for (const k of [0, 1]) HAND(k, 347 - S.up + g, w); }
  }
  let shade = null; function sashClose() {
    outside(-26, 48); img('sash_close2', 0, 0); const n = clamp(Math.round(S.turn / 5), 0, 19), cell = { sx: n % 5 * 172, sy: Math.floor(n / 5) * 172, sw: 172, sh: 172, w: 172, h: 172 };
    if (!shade && IMG.sash_lever) { shade = canvasOf(IMG.sash_lever.width, IMG.sash_lever.height); const g = shade.getContext('2d'); g.drawImage(IMG.sash_lever, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, shade.width, shade.height); }
    rect(0, 0, W, H, '#070a16', .28); img('sash_plate', PIV.x - 30, PIV.y - 28); if (shade) img(shade, PIV.x - 83, PIV.y - 82, { ...cell, a: .4 }); img('sash_lever', PIV.x - 86, PIV.y - 86, cell); img('sash_keeper', PIV.x - 12, PIV.y - 96);
  }

  // ---------- afterwards: he goes home ----------
  function ending() { phase = 'end'; u = 0; said = null; fin = { t: 0, p: .84 }; AU.sfx('stairs', .5); }
  function drawEnd() { // from the window over the stairs. There were fingers under the sash, when he was half way over the field; so there are two of them to go home
    const t = fin.t, q = clamp((t - 2.6) / 5.2, 0, 1), pp = lerp(.84, 0, ease(q)), h = Comer.tall(pp) * (1 - clamp((t - 7.9) / 1.2, 0, 1) * .3), go = t > 2.6; outsideEmpty(17, -14);
    const gone = clamp((t - 8) / .9, 0, 1); if (t > 3.6) { const h2 = Comer.tall(lerp(.9, 0, ease(clamp((t - 3.2) / 4.8, 0, 1)))); Comer.draw(h2, 17, -14, { ph: t * .9 + .3, x: h2 * -.34 - 16 * (1 - clamp((t - 3.6) / 3, 0, 1)), a: clamp((t - 3.6) * 3, 0, 1) * (1 - gone) }); }
    Comer.draw(h, 17, -14, { ph: t * .9, still: !go, x: go ? h * .16 * clamp(t - 2.6, 0, 1) : 0, a: 1 - gone }); img('n_sash', 0, 0); rect(0, 0, W, H, '#05060c', .4);
  }
  const outsideEmpty = (dx, dy) => { const k = i; i = 4; outside(dx, dy, { none: true }); i = k; };

  const cfg = {
    id: 'shutup', title: 'Shutting Up the House', music: 'dread', amb: 'wind', composureBar: false,
    how: { goal: 'All that week a place was laid at dinner for nobody. You are Elizabeth, the last down stairs, and somebody is coming across the field to it. Shut up the house.', rows: [
      [(x, y, t) => { ctx.save(); ctx.translate(x - 107, y - 252); outsideCard(t); ctx.restore(); }, 'He comes nearer all the time. The LONGER you take, the FASTER he comes.'],
      [(x, y, t) => { const k = (t % 1.6) / 1.6, d = ease(clamp(k * 1.5, 0, 1)) * 26; rect(x - 25, y - 22, 50, 44, '#1b2236'); img('n_bolt', x - 58 + d, y - 8); img('n_loop', x + 8, y - 9); glove(x - 40 + d + 2, y + 1, 1, 1 - k); }, 'Shut each thing with ONE finger. The hand will show you how.'],
      [(x, y, t) => { const lit = (t % 2.4) < 1.2; img(lit ? 'cnd_on' : 'cnd_off', x - 13, y - 24); if (lit) softly(x, y - 22, 12, 14, '255,206,120', .5); }, 'If he gets there, he looks in, and you must begin that one again.'],
    ] },
    hint: '', winText: 'Nobody came in. The place was laid again on the Thursday.',
    score: { hi: false, marks: [66, 40], how: 'do not stop to look at him.', get: () => { const s = Math.round(work); return { v: s + reached * 12, text: `Shut in ${s} seconds. ${['He never reached the house', 'He looked in once', 'He looked in twice'][reached] || `He looked in ${reached} times`}` }; } },
    init(G) { G0 = G; enter(0); G.dbg = () => ({ i, id: room().id, phase, p, v, gear, slow, reached, work, want: want(), S }); G.at = (n, q, s) => { if (n !== null) { enter(n); phase = 'work'; u = 3; fog = 0; } if (q !== undefined) p = q; if (s !== undefined) { slow = s; } }; /* for the pictures of it */ },
    start() { left = 0; enter(0); HA.sfx('nb_door', { vol: .3 }); },
    update(G, dt) {
      u += dt; if (said && (said.t -= dt) <= 0) said = null; for (const b of bits) { b.t += dt; if (b.t > 0) { b.vy += (b.g || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt; } } bits = bits.filter(b => b.t < b.life); idle = inp.down || inp.tap ? 0 : idle + dt;
      if (phase === 'enter') { fog = 1 - clamp((u - CARD + .4) / .4, 0, 1); if (u > CARD) { phase = 'work'; u = 0; fog = 0; py = inp.y; px = inp.x; if (S.hold !== undefined && typeof S.hold === 'number') S.hold = -1; } return; }
      if (phase === 'work') { work += dt; const n = i; DO[room().id](dt); if (phase === 'work' && n === i) come(dt); return; }
      if (phase === 'shut') { const last = i === 4; if (last && u > .9 && !S.knocked) { S.knocked = true; HA.sfx('nb_door', { vol: 1 }); shake(1.2, .5); } if (last ? !S.eye && u > 6.5 : u > 1.7) last ? ending() : enter(i + 1); if (S.eye) { S.eye += dt; if (S.eye > .6 && !S.saw) { S.saw = true; HA.sfx('nb_wet', { vol: .6 }); } if (S.eye > 3.4) ending(); } return; }
      if (phase === 'caught') { if (u > .95 && !S.shocked) { S.shocked = true; fog = 1; const mild = HA.soft() || reached > 4; if (mild) HA.black(.9); else HA.shock(FACES[(reached - 1) % FACES.length], .5, { dark: .7 }); } if (u > 1.15) after(); return; }
      if (phase === 'end') { fin.t += dt; if (fin.t > 9.6) G.win(); }
    },
    draw(G) {
      if (phase === 'end') { drawEnd(); words(G); rect(0, 0, W, H, '#040405', clamp(1 - fin.t * 1.6, 0, 1)); return; }
      const jolt = phase === 'caught' ? Math.sin(TIME * 60) * .6 : 0; ctx.save(); ctx.translate(jolt, 0); LOOK[room().id](); ctx.restore();
      for (const b of bits) if (b.t > 0) rect(Math.round(b.x), Math.round(b.y), b.s, b.s, b.c, clamp((b.life - b.t) * 2, 0, 1) * .8);
      const close = clamp((p - .55) / .45, 0, 1); if (close > 0 && phase !== 'shut') { const g = ctx.createRadialGradient(108, 190, 90, 108, 190, 240), a = close * (.55 + .2 * Math.sin(TIME * lerp(5, 11, close))); g.addColorStop(0, 'rgba(8,2,4,0)'); g.addColorStop(1, `rgba(8,2,4,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      if (G.state !== 'intro') words(G);
      if (fog > 0 && G.state !== 'intro') { rect(0, 0, W, H, '#050406', fog); if (phase === 'enter' && G.state === 'play') { const a = clamp(Math.min(u * 4, (CARD - u) * 4), 0, 1), l = even(card, 176, { size: 13.5, italic: true }); txt(room().name, W / 2, 168, { align: 'center', size: 15, sc: true, color: GOLD, a }); l.forEach((s, k) => txt(s, W / 2, 190 + k * 17, { align: 'center', size: 13.5, italic: true, color: INK, a })); } }
    },
  };
  const outsideCard = t => { const p0 = p, ph0 = ph, g0 = gear, k = (t % 4) / 4; p = lerp(.1, .86, k * k); ph = t * (k > .5 ? 2 : 1); gear = k > .5 ? 2 : 0; const f = phase; phase = 'work'; outside(); phase = f; p = p0; ph = ph0; gear = g0; };

  // what is to be done, in so many words; and the hand, until it has been done, or when it is a while since anything was
  function want() {
    if (phase !== 'work') return null; const id = room().id;
    if (id === 'sash' || id === 'again') { if (S.k === 'pull') { if (S.hands && S.in > .5) { const k = S.hands.findIndex(h => h > 0); if (k >= 0) return { k: 'tap', at: [k ? 146 : 70, 350], s: 'TAP the fingers' }; } const y = clamp(340 - S.up, 210, 330); return { k: 'drag', a: [144, y], b: [144, Math.min(372, y + 56)], s: S.got >= 45 ? 'Let go, and pull again' : 'Pull it DOWN' }; } return { k: 'drag', turn: [PIV.x, PIV.y], a: [PIV.x + 64, PIV.y + 4], b: [PIV.x + 34, PIV.y - 60], s: 'TURN the catch' }; }
    if (id === 'lights') { const c = S.c.filter(c => c.on).sort((a, b) => b.hold - a.hold || a.x - b.x)[0]; return c && { k: 'hold', at: [c.x, 316], s: 'HOLD each flame until it is out' }; }
    if (id === 'bolts') { const k = S.shut.findIndex(q => !q); return k >= 0 ? { k: 'drag', a: [54 + S.b[k], S.y[k]], b: [54 + 84, S.y[k]], s: k === 1 && S.hold === 1 ? 'It is stiff. Keep PULLING' : 'Slide the bolts ACROSS' } : { k: 'drag', a: [140, 96], b: [70, 96], s: 'Now shut the SLOT' }; }
    return S.inn ? { k: 'circle', at: [108, 163], r: 44, s: S.base ? 'Once more ROUND' : 'TURN the key, right ROUND' } : { k: 'drag', a: [S.x, S.y - 10], b: [108, 178], s: 'Put the KEY in the lock' };
  }
  function words(G) {
    if (phase === 'end') { const t = fin.t, s = t < 2.8 ? 'He stood there for some time.' : t < 5 ? 'Then he went home, without turning round.' : t < 9.4 ? 'There were two of them.' : ''; if (s && t > .7) tag(s, W / 2, 370, { size: 13.5, color: '#fff2d8' }); return; }
    if (phase === 'shut') { if (i === 4) { if (!S.eye) { if (u > 1.8 && G.state === 'play' && button({ x: 12, y: 316, w: 192, h: 36 }, 'LOOK THROUGH THE KEYHOLE', { size: 10.8, pulse: true })) { S.eye = .01; AU.sfx('clink', .5, 1.2); HA.silence(3); } if (u > 1.1) tag('It was tried, once. Then it was quiet.', W / 2, 60, { size: 12.5 }); } else if (S.eye > 1.7) tag('He had had the same idea.', W / 2, 60, { size: 12.5 }); } else if (u > .25) tag(['It was shut. He stopped where he was.', 'He stopped. He had lost his way.', 'He could be heard to go away.', 'It was shut. He was not at all offended.'][i], W / 2, 60, { size: 12.5 }); return; }
    for (let k = 0; k < 5; k++) drawPip(12 + k * 11, 12, k < i);
    if (phase !== 'work') return; const w = want(); if (said) even(said.s, 172, { size: 12.5, italic: true }).forEach((l, k) => tag(l, W / 2, 36 + k * 16.5, { size: 12.5, a: clamp(Math.min(said.t * 3, (said.of - said.t) * 5), 0, 1) }));
    if (!w) return; const low = w.k === 'tap' ? 339 : room().id === 'lights' ? 374 : room().id === 'key' ? 372 : S.k === 'pull' ? 376 : 372; tag(w.s, W / 2 - 6, low, { size: 14.5, color: '#ffe6b4' });
    if (G.state !== 'play' || !(G.teach && idle > .15 || idle > 1.6 || u < 2.2)) return;
    if (w.k === 'tap') coach('tap', w.at[0], w.at[1]); else if (w.k === 'hold') { if (!inp.down) glove(w.at[0], w.at[1] + 2, .95, .7); } else if (w.k === 'circle') coach('circle', w.at[0], w.at[1], w.r); else if (S.cam === undefined || S.k === 'pull' || S.cam > .8) coach('drag', w.a[0], w.a[1], w.b[0], w.b[1]);
  }
  return MiniGame(cfg, onWin);
};
fixed('shutup', 'XIX. Shutting Up the House: he is coming to it', { game: 'shutup' }, { tip: 'Be slow, once, and see how he runs. When the key is turned, look through the keyhole' });

// Chapter XXI: Wholly Inattentive. They walk, and settle what has passed between them, and look at nothing.
// It is The Lower Meadows the other way about: then everything was in her way; now the country gets out of it, when it is asked.
'use strict';
DATA.scenes.push('wi_sky', 'au_tree0', 'au_tree1', 'au_tree2', 'au_tree3', 'in_ground', 'in_bridge', 'in_post');
GAMES.inattentive = onWin => {
  const HY = 112, PY = 304, D = PY - HY, F = 170, K = .7, SPEED = 124, B0 = 9300, BL = 256 * K, MID = B0 + BL * .5, LIMIT = 3;
  const Z = r => (r + F) / F, SY = r => HY + D / Z(r), SX = (x, r) => W / 2 + x / Z(r);
  // what is in their way, and where. self: it gets out of the way without being asked (they are near the end)
  // From the half way it is the same company that stood in her way in The Lower Meadows. They are upon better terms with her now, and she does not see them
  const COURSE = [['gate', 900], ['sheep', 1480], ['log', 2020], ['bough', 2560], ['gate', 3100], ['sheep', 3560, -20], ['sheep', 3740, 22], ['up', 4520], ['bough', 4960], ['gate', 5360], ['hand', 5720],
    ['log', 6020], ['gate', 6360], ['scare', 6640], ['bough', 7040], ['hand', 7420, -16], ['gent', 7700, 8], ['gate', 8010], ['up', 8300, 0, 1], ['gate', 8660, 0, 1]];
  const KITTY = [4130, 7060], NAME = { gate: 'the gate', sheep: 'a sheep', log: 'a log', bough: 'a bough', up: 'a sheep in a waistcoat', hand: 'a hand', scare: 'a scarecrow', gent: 'a gentleman' }, CIVIL = { up: 'It begged their pardon.', hand: 'It drew itself in.', scare: 'He stood aside.', gent: 'He took off his hat to them.' }, NOISE = { gate: 'creakstep', sheep: 'sheep', up: 'sheep', log: 'land', hand: 'plop', gent: 'curtsey' }, NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
  const MAY = Math.round(LIMIT * (1 + .2 * Math.min(3, FAILS.inattentive || 0))); // what the frame will make of it: a little more is forgiven each time it is lost
  let dist = 0, k = 'walk', t = 0, step = 0, noticed = 0, streak = 0, ents = [], kit = null, kitN = 0, told = 0, tex = null, btex = null, foot = 0, rings = [], cleared = 0, firstKit = true, facing = 0;
  const C = Chat();
  const mips = c => { const o = [c]; for (let i = 0; i < 2; i++) { const a = o[i], n = document.createElement('canvas'); n.width = a.width >> 1; n.height = Math.max(1, a.height >> 1); const g = n.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(a, 0, 0, n.width, n.height); o.push(n); } return o; };
  function lay() {
    ents = COURSE.map(([kind, at, x, self]) => ({ k: kind, at, x: x || 0, self, v: rint(0, 2), side: Math.random() < .5 ? -1 : 1, u: 0, seed: Math.random() * 9 }));
    for (let y = 260; y < B0 + 900; y += rnd(120, 230)) for (const s of [-1, 1]) { if (Math.random() < .25 || (y > B0 - 90 && y < B0 + BL + 90)) continue; const big = Math.random() < .28; ents.push({ k: big ? 'elm' : 'bush', decor: 1, at: y + rnd(60), x: s * (big ? rnd(190, 420) : rnd(108, 250)), v: rint(0, 1), seed: Math.random() * 40, flip: Math.random() < .5, s: big ? rnd(1.1, 1.5) : rnd(1, 1.5) }); }
    for (let j = 0; j <= 4; j++) for (const s of [-1, 1]) ents.push({ k: 'post', decor: 1, at: B0 + 3 + j * (BL - 6) / 4, x: s * 46, j, s });
  }
  // where a thing is on the glass: the middle of its foot, how large, and the box it fills
  const SIZE = { gate: [94, 49], sheep: [41, 39], log: [47, 25], bough: [150, 70], up: [38, 78], hand: [17, 36], scare: [58, 88], gent: [32, 88] };
  function place(e) { const r = e.at - dist, z = Z(r), [w, h] = SIZE[e.k], x = SX(e.x, r), y = SY(r); return { r, z, x, y, box: e.k === 'bough' ? { x: x - w * .55 / z, y: y - 104 / z, w: w / z, h: h / z } : { x: x - w / 2 / z, y: y - h / z, w: w / z, h: h / z } }; }
  const inWay = e => !e.decor && !e.cleared && !e.seen && e.at - dist > 4 && e.at - dist < 1150;
  function clear(G, e, by) { e.cleared = true; e.by = by; const p = place(e), cx = p.box.x + p.box.w / 2, cy = p.box.y + p.box.h / 2;
    AU.sfx(NOISE[e.k] || 'rustle', e.k === 'sheep' || e.k === 'up' ? .5 : .7, e.k === 'gate' ? .8 : e.k === 'up' ? .72 : e.k === 'hand' ? .6 : 1);
    if (CIVIL[e.k] && by === 'hand') pop(CIVIL[e.k], W / 2, clamp(p.box.y - 12, 84, 190), '#e8f0d8', 1.5);
    if (by === 'hand') { cleared++; cheer(streak > 1 && streak % 4 === 3 ? 'Unobserved.' : '', clamp(cx, 30, W - 30), clamp(cy, 80, 300), streak++); G.learned(); } }
  function notice(G, what) { noticed++; streak = 0; k = 'stop'; t = 0; AU.sfx('ui_bad', .6); shake(1, .2); pop(what, W / 2, 206, '#ffb09a', 1.2);
    if (noticed >= Math.round(LIMIT * G.kind)) G.after(1.3, () => G.fail('They were obliged to look where they were going, and came home by the road, which is half a mile shorter.')); }
  const KBOX = () => kit && ({ x: kit.x - 26, y: kit.y - 92, w: 52, h: 100 });
  const cfg = {
    id: 'inattentive', title: 'Wholly Inattentive', music: 'meadow', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Elizabeth and Mr. Darcy are engaged at last, and walking home so happy that they look at nothing. The ground hereabouts wants looking at. Clear the way before them.', rows: [
      [(x, y, q) => { { const im = IMG.in_ground; if (im) ctx.drawImage(im, 206, 60, 100, 88, x - 25, y - 22, 50, 44); } const u = (q % 2.2) / 2.2, o = ease(clamp(u * 3 - 1.2, 0, 1)); gate(x, y + 14, .46, o); tapping(x + 6, y + 2, q); }, 'TAP whatever is IN THEIR WAY, before they come to it.'],
      [(x, y, q) => { { const im = IMG.in_ground; if (im) ctx.drawImage(im, 206, 60, 100, 88, x - 25, y - 22, 50, 44); } Guests.draw('darcyw', x + 7, y + 21, { tall: 36, dir: 'S' }); Guests.draw('elizw', x - 7, y + 21, { tall: 36, dir: 'S' }); txt('!', x + 18, y - 6, { size: 16, color: '#ffb09a' }); }, `If they have to NOTICE ${NUM[MAY]} things, they will go home by the road.`],
    ] },
    hint: 'TAP each thing in the path while it is still a long way off.',
    winText: 'A mile and a half, by the fields. Neither of them could afterwards have said which fields.',
    score: { hi: false, marks: [1, 0], how: 'let them notice nothing at all.', get: () => ({ v: noticed, text: noticed ? `They noticed ${noticed === 1 ? 'one thing' : (NUM[noticed] || noticed) + ' things'}` : 'They noticed nothing whatever' }) },
    near: () => { const u = dist / MID; return u > .8 ? 'They were very nearly at the water.' : u > .45 ? 'They had come rather more than half way.' : 'They had not come half way.'; },
    init(G) { lay(); G.dbg = () => ({ dist, k, noticed, cleared, water: dist > B0 - 1150, ents: ents.filter(inWay).map(e => { const p = place(e); return { k: e.k, r: Math.round(p.r), x: p.box.x + p.box.w / 2, y: p.box.y + p.box.h / 2, self: !!e.self }; }).sort((a, b) => a.r - b.r), kit: kit && kit.st, kx: kit && kit.x, ky: kit && kit.y - 40 }); },
    update(G, dt) {
      t += dt; C.update(dt); for (const r of rings) r[2] += dt; rings = rings.filter(r => r[2] < 1.6);
      const water = dist > B0 - 1150;
      if (k === 'walk') { dist += SPEED * dt; step += dt * 1.45; if ((foot -= dt) <= 0) { foot = .52; AU.sfx('drywalk', .16, rnd(.9, 1.1)); }
        if (dist >= MID) { dist = MID; k = 'end'; t = 0; AU.sfx('grand', .5); } }
      else if (k === 'stop') { if (t > 1.5) { k = 'walk'; t = 0; } }
      else if (k === 'end') { if (t > 3) return G.win(); }
      // a touch: the nearest thing in their way that it falls upon, or Kitty
      if (tapped() && k !== 'end') {
        const kb = KBOX(); let hit = null;
        if (kit && kit.st === 'ask' && (inp.kb || inRect(inp.x, inp.y, grow(kb, 8)))) { kit.st = 'go'; kit.t = 0; C.say('KITTY', 'Oh! Very well.', { now: 1 }); cheer('', kit.x, kit.y - 60, streak++); cleared++; G.learned(); }
        else { for (const e of ents.filter(inWay).sort((a, b) => a.at - b.at)) { const b = place(e).box, m = { x: b.x + b.w / 2 - Math.max(b.w + 20, 46) / 2, y: b.y + b.h / 2 - Math.max(b.h + 20, 46) / 2, w: Math.max(b.w + 20, 46), h: Math.max(b.h + 20, 46) }; if (inp.kb || inRect(inp.x, inp.y, m)) { hit = e; break; } }
          if (hit) clear(G, hit, 'hand');
          else if (water && inp.y > HY + 6 && inp.y < 300) { rings.push([inp.x, inp.y, 0]); AU.sfx('plop', .3, 1.3); if (!told) { told = 1; pop('It does not need you.', W / 2, 180, '#e8f0e4', 1.2); } } }
      }
      for (const e of ents) { if (e.decor) continue; const r = e.at - dist; if (e.cleared) { e.u = Math.min(1, e.u + dt / (e.k === 'gent' ? 2.2 : e.k === 'up' || e.k === 'scare' ? 1.7 : e.k === 'sheep' ? 1.4 : .6)); continue; }
        if (e.self && r < 560) { clear(G, e, 'self'); const b = place(e).box; pop(e.k === 'gate' ? 'It opened of its own accord.' : 'It got up of its own accord.', W / 2, clamp(b.y - 8, 90, 200), '#e8f0d8', 1.1); }                    // it knows them by now
        else if (r <= (e.k === 'bough' ? 34 : 40) && k === 'walk' && !e.seen) { e.seen = true; notice(G, `They noticed ${NAME[e.k]}.`); G.after(.6, () => clear(G, e, 'them')); } }
      // Kitty, who had gone, and has come back to ask
      if (!kit && kitN < KITTY.length && dist > KITTY[kitN] && k === 'walk') { kitN++; kit = { st: 'come', t: 0, x: 34, y: H + 70 }; }
      if (kit) { kit.t += dt; const hx = W / 2 - 54, hy = PY + 16;
        if (kit.st === 'come') { const u = ease(clamp(kit.t / 1.5, 0, 1)); kit.x = lerp(34, hx, u); kit.y = lerp(H + 70, hy, u); if (u >= 1) { kit.st = 'ask'; kit.t = 0; C.say('KITTY', 'Lizzy, may I go now?', { now: 1 }); } }
        else if (kit.st === 'ask') { if (kit.t > 5.2 * G.kind && k === 'walk') { notice(G, 'Elizabeth was obliged to answer her.'); facing = 1.4; kit.st = 'go'; kit.t = -.7; C.say('KITTY', 'Oh! Very well.', { now: 1 }); } }
        else if (kit.st === 'go' && kit.t > 0) { kit.x -= dt * 62; kit.y += dt * 12; if (kit.x < -30) { kit = null; firstKit = false; } } }
      facing = Math.max(0, facing - dt);
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0); if (!tex && IMG.in_ground) { tex = mips(wide(IMG.in_ground)); btex = mips(wide(IMG.in_bridge)); }
      world(T);
      const list = ents.filter(e => e.at - dist < 2100 && e.at - dist > -F * .8).sort((a, b) => b.at - a.at); let drawn = false;
      for (const e of list) { if (!drawn && e.at - dist < 0) { pair(G, T); drawn = true; } thing(e, T); } if (!drawn) pair(G, T);
      { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,206,130,.2)'); g.addColorStop(1, 'rgba(255,220,150,.04)'); ctx.save(); ctx.globalCompositeOperation = 'soft-light'; rect(0, HY, W, H - HY, '#ff9a3a', .62); ctx.restore(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      pair(G, T, 'sepia(.2) saturate(1.1)'); // the evening is upon them as upon everything; but his coat is still blue, and hers green
      for (let i = 0; i < 16; i++) { const sp = 9 + i % 5 * 4, y = (i * 53 + T * sp) % (H + 30) - 15, x = ((i * 71 + Math.sin(T * .8 + i) * 16 + T * (4 + i % 3 * 3)) % (W + 30)) - 15, q = Math.sin(T * 3 + i); rect(x, y, 1 + 2 * Math.abs(q), 1.6, ['#e8b04a', '#c9782e', '#f0cf74'][i % 3], .85); } // the leaves are coming down // a fine afternoon, getting on
      if (G.state !== 'play') return;
      count(noticed ? `Noticed: ${noticed} of ${Math.round(LIMIT * G.kind)}` : 'Noticed: nothing', 8); meter(W - 40 - 78, 13, 78, clamp(dist / MID, 0, 1), 'The walk', { back: true, size: 9 });
      if (C.now) C.draw(8, 23, W - 16);
      const calm = { fill: '#33291a', color: '#ffe6b0' }, y = C.now ? 62 : 32, way = ents.filter(inWay).sort((a, b) => a.at - b.at)[0];
      if (k === 'end') { }
      else if (kit && kit.st === 'ask') { if (firstKit || kit.t > 2.6) alarm('TAP Kitty, to answer her.', y, calm); if (firstKit && kit.t > .8) tapping(kit.x + 6, kit.y - 46, TIME); }
      else if (dist > B0 - 1150) { if (!way) alarm('Nothing to touch now. Let them walk.', y, calm); }
      else if (G.teach && way && way.at - dist < 900 && k === 'walk') { alarm(`TAP ${NAME[way.k]}, before they come to it.`, y, calm); const p = place(way); tapping(p.box.x + p.box.w / 2 + 3, p.box.y + p.box.h / 2, TIME); }
    },
  };
  // ---------- the picture ----------
  // the fields go on either side of the track, a long way: the outer edges of the painting, laid again and again, each the other way about from the last
  function wide(im) { const c = document.createElement('canvas'), S = 128, N = 6; c.width = im.width + S * N * 2; c.height = im.height; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, S * N, 0);
    for (let i = 0; i < N; i++) for (const right of [0, 1]) { const x = right ? S * N + im.width + i * S : S * (N - 1 - i), sx = right ? im.width - S : 0, flip = i % 2 === 0; g.save(); g.translate(flip ? x + S : x, 0); g.scale(flip ? -1 : 1, 1); g.drawImage(im, sx, 0, S, im.height, 0, 0, S, im.height); g.restore(); }
    return c; }
  function world(T) {
    const sky = IMG.wi_sky; rect(0, 0, W, H, '#f0b878'); if (sky) ctx.drawImage(sky, -84 + Math.sin(T * .02) * 6, HY - 149);
    if (!tex) return; rect(0, HY, W, H - HY, '#93a04c'); ctx.save(); ctx.imageSmoothingEnabled = false;
    for (let y = HY + 2; y < H; y++) {
      const z = D / (y - HY), r = z * F - F, w = dist + r, m = z > 5 ? 2 : z > 2.4 ? 1 : 0, br = w >= B0 && w < B0 + BL, Tm = (br ? btex : tex)[m], kk = K * (1 << m), q = kk / z, wd = Tm.width * q, x0 = W / 2 - wd / 2;
      const row = br ? clamp(Math.floor((B0 + BL - w) / kk), 0, Tm.height - 1) : ((Tm.height - 1 - Math.floor(w / kk) % Tm.height) + Tm.height) % Tm.height;
      const a = clamp(Math.floor(-x0 / q), 0, Tm.width - 1), n = Math.min(Tm.width - a, Math.ceil(W / q) + 2); ctx.drawImage(Tm, a, row, n, 1, x0 + a * q, y, n * q, 1.02);
      if (x0 > 0) { ctx.drawImage(Tm, Tm.width - Math.min(Tm.width, Math.ceil(x0 / q) + 1), row, Math.min(Tm.width, Math.ceil(x0 / q) + 1), 1, x0 - Math.min(Tm.width, Math.ceil(x0 / q) + 1) * q, y, Math.min(Tm.width, Math.ceil(x0 / q) + 1) * q, 1.02); ctx.drawImage(Tm, 0, row, Math.min(Tm.width, Math.ceil(x0 / q) + 1), 1, x0 + wd, y, Math.min(Tm.width, Math.ceil(x0 / q) + 1) * q, 1.02); } // the fields go on, either side
    }
    ctx.restore();
    // the water runs very quietly
    for (let i = 0; i < 14; i++) { const wz = B0 + BL * (.18 + .64 * ((i * .381) % 1)), r = wz - dist; if (r < -F * .7 || r > 1500) continue; const wx = (((i * 97 + T * (9 + i % 4 * 3)) % 420) - 210); if (Math.abs(wx) < 50) continue; const z = Z(r); rect(SX(wx, r), SY(r), 12 / z, Math.max(.6, 1.4 / z), '#e8f6f4', .32 + .2 * Math.sin(T * 2 + i)); }
    for (const [x, y, a] of rings) { ctx.save(); ctx.strokeStyle = `rgba(236,246,240,${.6 * (1 - a / 1.6)})`; ctx.lineWidth = .9; ctx.beginPath(); ctx.ellipse(x, y, 4 + a * 16, 1.5 + a * 5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    { const g = ctx.createLinearGradient(0, HY - 20, 0, HY + 46); g.addColorStop(0, 'rgba(232,178,104,0)'); g.addColorStop(.4, 'rgba(232,178,104,.9)'); g.addColorStop(.55, 'rgba(232,178,104,.75)'); g.addColorStop(1, 'rgba(232,178,104,0)'); ctx.fillStyle = g; ctx.fillRect(0, HY - 20, W, 66); }
  }
  function spr(name, x, y, s, o = {}) { const im = IMG[name]; if (!im) return; ctx.save(); ctx.imageSmoothingEnabled = s < .7; if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale((o.flip ? -1 : 1) * s, s); ctx.drawImage(im, -im.width * (o.ax === undefined ? .5 : o.ax), -im.height * (o.ay === undefined ? 1 : o.ay)); ctx.restore(); }
  // a gate of two leaves: each has its post, which stays, and the rest goes back upon it
  function gate(x, y, s, open) { const L = IMG.run_gateL, R = IMG.run_gateR; if (!L || !R) return; const f = lerp(1, .22, open), P = 24, lw = 76 - P; ctx.save(); ctx.imageSmoothingEnabled = s < .45; ctx.translate(x, y); ctx.scale(s, s);
    ctx.drawImage(L, P, 0, lw, 79, -76 + P, -79, lw * f, 79); ctx.drawImage(L, 0, 0, P, 79, -76, -79, P, 79); ctx.drawImage(R, 0, 0, lw, 79, 76 - P - lw * f, -79, lw * f, 79); ctx.drawImage(R, lw, 0, P, 79, 76 - P, -79, P, 79); ctx.restore(); }
  function thing(e, T) {
    const r = e.at - dist, z = Z(r), x = SX(e.x, r), y = SY(r), s = 1 / z, far = clamp((r - 900) / 900, 0, 1), a = 1 - far * .75; if (z <= .2) return;
    ctx.save(); ctx.globalAlpha = a;
    if (!e.decor && !e.cleared && !e.seen && !e.self && r < 900 && r > 0) { const b = place(e).box, hot = r < 240; softly(b.x + b.w / 2, b.y + b.h / 2, b.w * .75 + 9, b.h * .75 + 9, hot ? '255,150,110' : '255,236,150', (hot ? .5 : .4) * (.62 + .38 * Math.sin(TIME * (hot ? 10 : 5))) / a);
      const q = .5 + .5 * Math.sin(TIME * (hot ? 10 : 4.5)), R = Math.max(b.w, b.h * 1.2) * .58 + 5 + q * 1.5; ctx.save(); ctx.globalAlpha = 1; ctx.strokeStyle = hot ? `rgba(255,176,130,${.6 + .3 * q})` : `rgba(255,246,206,${.34 + .3 * q})`; ctx.lineWidth = hot ? 1.3 : 1; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, R, R * .78, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } // a ring of light about whatever may be touched: a log on a brown track is not easily seen
    if (e.k === 'gate') gate(x, y, s * .62, ease(e.u));
    else if (e.k === 'sheep') { const u = e.u, go_ = e.side * u * 150; spr('run_sheep' + e.v, SX(e.x + go_, r), y + (u > 0 && u < 1 ? -Math.abs(Math.sin(u * 16)) * 3 * s : 0), s * .8, { flip: u > 0 ? e.side > 0 : e.v === 1 }); }
    // these three only step to the side of the path, and pay their respects as the two go by
    else if (e.k === 'up') { const go_ = ease(clamp(e.u * 1.3, 0, 1)), pass = e.cleared ? Math.sin(clamp((430 - r) / 330, 0, 1) * Math.PI) : 0; spr('run_sheepup', SX(e.x + e.side * go_ * 92, r), y - Math.abs(Math.sin(go_ * 15)) * 2.5 * s, s * .49, { rot: -pass * .3 * e.side, flip: e.side < 0 }); }
    else if (e.k === 'gent') { const go_ = ease(clamp(e.u * 1.3, 0, 1)); spr(e.cleared && r < 430 ? 'run_hat' : 'run_gent', SX(e.x + e.side * go_ * 92, r), y, s * .53); }
    else if (e.k === 'scare') { const u = ease(e.u), pass = e.cleared ? Math.sin(clamp((430 - r) / 330, 0, 1) * Math.PI) : 0; spr('run_scaref', SX(e.x + e.side * u * 96, r), y - Math.abs(Math.sin(u * 12)) * 7 * s, s * .5, { rot: Math.sin(u * 12) * .09 - pass * .22 * e.side }); }
    else if (e.k === 'hand') { const im = IMG.run_hand, u = ease(e.u), h = im ? im.height * (1 - u) : 0; if (h > 1) { softly(x, y, 13 * s, 4 * s, '40,26,14', .7); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 1.7 + e.at) * .07); ctx.drawImage(im, 0, 0, im.width, h, -im.width * .19 * s, -h * .38 * s, im.width * .38 * s, h * .38 * s); ctx.restore(); } }
    else if (e.k === 'log') { const u = ease(e.u); spr('run_log', SX(e.x + e.side * u * 140, r), y - 12 * s, s * .9, { rot: e.side * u * 7, ay: .5 }); }
    else if (e.k === 'bough') { const u = ease(e.u), r1 = r + 6, s1 = 1 / Z(r1); spr('au_tree0', SX(e.x + 132, r1), SY(r1) + 5 * s1, s1 * .84); spr('run_bough', SX(e.x + 118, r), y - 34 * s, s * .8, { ax: 1, ay: .82, rot: u * .95, a: 1 - u * .35 }); }
    else if (e.k === 'bush') spr('run_bush' + e.v, x, y + 2 * s, s * e.s, { flip: e.flip });
    else if (e.k === 'elm') { softly(x, y, 46 * s * e.s, 8 * s * e.s, '40,30,10', .35); spr('au_tree' + (Math.floor(e.seed) % 4), x, y + 5 * s, s * e.s * .82, { flip: e.flip }); }
    else if (e.k === 'post') { spr('in_post', x, y, s * .92);
      if (e.j < 4) { const r2 = r + (BL - 6) / 4, z2 = Z(r2), x2 = SX(e.x, r2), y2 = SY(r2); if (z > .25) for (const [h, wd] of [[35, 3.4], [19, 2.4]]) { ctx.lineCap = 'round'; for (const [c, o] of [['#2a2016', 1.3], ['#8c7654', 0]]) { ctx.strokeStyle = c; ctx.lineWidth = (wd + o) / Math.min(z, 4) + .3; ctx.beginPath(); ctx.moveTo(x, y - h / z); ctx.lineTo(x2, y2 - h / z2); ctx.stroke(); } } } }
    ctx.restore();
  }
  function pair(G, T, filter) {
    const end = k === 'end', turn = end && t > .7, walk = k === 'walk' && G.state !== 'intro' ? step : undefined, look = k === 'stop' && t > .15;
    if (kit && kit.y <= PY) lady();
    softly(W / 2, PY - 1, 30, 5, '20,24,10', .32);
    const near = lerp(14, 9.5, ease(clamp(dist / MID * 1.15, 0, 1))); // they were a yard apart when they set out
    Guests.draw('elizw', W / 2 - near, PY, { tall: 80, dir: turn ? 'E' : facing > 0 ? 'SW' : look ? 'NE' : 'N', walk: turn || look || facing > 0 ? undefined : walk, filter });
    Guests.draw('darcyw', W / 2 + near, PY, { tall: 80, dir: turn ? 'W' : look ? 'NW' : 'N', walk: turn || look ? undefined : walk, filter });
    if (kit && kit.y > PY) lady();
    if (look && t < 1.3) txt('!', W / 2, PY - 84, { align: 'center', size: 20, color: '#ffb09a', halo: true });
  }
  function lady() { const going = kit.st === 'go' && kit.t > 0; Guests.draw('kitty', kit.x, kit.y, { tall: 84, dir: going ? 'W' : kit.st === 'come' ? 'N' : 'NE', walk: kit.st === 'ask' || (kit.st === 'go' && !going) ? undefined : kit.t * 1.8 }); }
  return MiniGame(cfg, onWin);
};

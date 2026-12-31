// Chapter 5: Original Readings. The old leaves of the Devotions have been cut out and left about the house. Elizabeth goes down in the night to
// find them for Mary (he has been making notes upon them, which are nobody's business), and Mr. Collins is walking about with a candle. Hold to walk; let go to stand still. Keep out of his light, and be still when he listens.
'use strict';
GAMES.devotions = onWin => {
  // each room: how tall a gentleman is in it, where the walls and furniture stand on the floor, the door, the leaf, and Mr. Collins's walk
  const ROOMS = [
    { bg: 'hs_hall', name: 'The hall', tall: 52, r: 33, speed: 25, box: [50, 88, 170, 338], solid: [], door: [109, 334], leaf: [152, 98],
      walk: [[74, 130], [74, 290], [138, 290], [138, 130]], loop: true, boards: [],
      head: 'Of Noises', now: 'When he is heard beneath the floor, the family shall be silent and attend.',
      was: 'When he is heard beneath the floor, the family shall speak of other things. They shall not count the footsteps.',
      note: ['Five cousins, and all of them handsome.', 'I am to bring one home.'] },
    { bg: 'hs_drawing', name: 'The drawing-room', tall: 50, r: 29, speed: 29, box: [62, 100, 186, 372], solid: [[56, 96, 90, 126], [120, 118, 172, 162], [142, 158, 181, 262], [112, 226, 150, 266], [92, 176, 132, 210], [50, 270, 82, 298], [142, 304, 190, 372]], door: [104, 368], leaf: [110, 108],
      walk: [[92, 142], [76, 160], [76, 240], [98, 286], [174, 288]], boards: [[73, 214], [97, 306]],
      head: 'Of Cheerfulness', now: 'He is never to be laughed at.',
      was: 'He cannot abide laughter. He will come to see which mouth it was.',
      note: ['Jane: the eldest, and the prettiest.', 'Compliments prepared: six. Used: two.'] },
    { bg: 'hs_dining', name: 'The dining-room', tall: 44, r: 26, speed: 30, box: [36, 82, 178, 372], solid: [[58, 90, 158, 332], [94, 330, 124, 346], [0, 316, 38, 364]], door: [108, 368], leaf: [150, 85],
      walk: [[47, 86], [47, 348], [168, 348], [168, 86]], loop: true, turns: true, boards: [[47, 200]],
      head: 'Of Debts', now: 'A debt may not be paid by a friend. It only encourages interference.',
      was: 'A debt may be paid by a friend. It is not to be asked what was owed.',
      note: ['Her fortune: a thousand pounds.', 'Say nothing of it until we are married. Then say it once.'] },
    { bg: 'hs_library', name: 'The library', tall: 58, r: 24, speed: 30, box: [42, 122, 188, 326], solid: [[68, 100, 156, 169], [57, 140, 69, 169], [32, 176, 58, 226], [20, 206, 41, 250], [80, 222, 136, 281], [130, 180, 178, 246], [126, 260, 180, 318], [174, 130, 200, 172]], door: [108, 323], leaf: [163, 132],
      walk: [[94, 296], [76, 280], [76, 182], [112, 176], [156, 176]], boards: [[70, 250]],
      head: 'Of Visitors', now: 'No stranger may sit down at table until he has introduced himself.',
      was: 'No stranger may sit down at table until the family has asked him to stay.',
      note: ['I am come to Longbourn to MARRY.', 'First, it is right in a clergyman. Secondly, I shall like it. Thirdly, Lady Catherine has told me to, twice.', 'I have fixed upon Jane. If Jane is not to be had, the next.'] }];
  const EL = 54, STRIKES = 3; let lost = 0, room = 0, me = { x: 0, y: 0, dir: 'N', w: 0, on: false }, he = {}, phase = 'enter', T = 0, got = false, caught = 0, seen = 0, route = [], routeT = 0, flash = 0, flashIn = 5, flashes = 0, remark = null, rings = [], leaves = 0, dark = null, toldBoard = false, told = 0, out = 0, near = 0, lift = 0;
  const R = () => ROOMS[room];
  // may a foot go there?
  const inside = (q, x, y) => x > q[0] && x < q[2] && y > q[1] && y < q[3], free = (x, y, r = R()) => inside(r.box, x, y) && !r.solid.some(q => inside(q, x, y));
  const clear = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 2); for (let i = 1; i <= n; i++) if (!free(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))) return false; return true; };
  // the way round the furniture to where the finger is, or as near as a person could get to it
  function way(a, b) {
    if (free(b[0], b[1]) && clear(a, b)) return [b]; const S = 4, gw = Math.ceil(W / S), key = (i, j) => j * gw + i, at = (i, j) => [i * S + 2, j * S + 2], from = new Map(), q = []; let best = null, bd = 1e9;
    const i0 = Math.floor(a[0] / S), j0 = Math.floor(a[1] / S); for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) { const p = at(i0 + di, j0 + dj); if (free(p[0], p[1]) && clear(a, p)) { q.push([i0 + di, j0 + dj]); from.set(key(i0 + di, j0 + dj), null); } }
    for (let h = 0; h < q.length; h++) { const [i, j] = q[h], p = at(i, j), d = Math.hypot(p[0] - b[0], p[1] - b[1]); if (d < bd) { bd = d; best = [i, j]; } if (d < 3) break; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + di, j + dj), n = at(i + di, j + dj); if (!from.has(k) && free(n[0], n[1])) { from.set(k, [i, j]); q.push([i + di, j + dj]); } } }
    const out = []; for (let c = best; c; c = from.get(key(c[0], c[1]))) out.unshift(at(c[0], c[1])); if (free(b[0], b[1]) && bd < 4) out.push(b);
    const straight = []; let c = a, i = 0; while (i < out.length) { let k = out.length - 1; while (k > i && !clear(c, out[k])) k--; straight.push(c = out[k]); i = k + 1; } return straight;
  }
  function enter() {
    const r = R(); me = { x: r.door[0], y: r.door[1], dir: 'N', w: 0, on: false }; he = { x: r.walk[0][0], y: r.walk[0][1], i: 1, d: 1, dir: 'S', w: 0, mode: 'walk', t: 0, next: room ? rnd(3.5, 5) : 4.5, path: [] };
    seen = 0; got = false; route = []; phase = 'enter'; T = 0; flash = 0; flashIn = rnd(4, 6); flashes = 0; rings = []; out = 0; near = 0;
  }
  function along(o, path, sp, dt) { if (!path.length) return false; const [x, y] = path[0], dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d < sp * dt + .4) { o.x = x; o.y = y; path.shift(); } else { o.x += dx / d * sp * dt; o.y += dy / d * sp * dt; } if (d > .5) o.dir = Guests.quarter(dx, dy); o.w += dt * sp / 26; return true; }
  function heard(what) { AU.sfx('stairs', .35, 1.3); he.mode = 'come'; he.t = 0; he.path = way([he.x, he.y], [me.x, me.y]); if (AU.voice && AU.voice.id === 'g_or_who') return; AU.say('g_or_who'); shake(.6, .15); pop(what, me.x, me.y - R().tall - 6, '#ffb09a', true); }
  // with the last page in her hand, somebody blows out his candle. It is not Elizabeth
  function blowOut() { out = .01; AU.sfx('candle', .9); AU.say('g_or_candle'); flashIn = 2.6; he.step = 0; const walk = R().walk, on = he.mode === 'walk' || he.mode === 'stop' || he.mode === 'listen', close = Math.hypot(he.x - me.x, he.y - me.y) < 60;
    if (on && !close) { he.mode = 'walk'; return; } // he goes on with his round; or, if he is at her elbow, takes himself off, about the furniture
    he.i = walk.map((p, i) => [Math.hypot(p[0] - me.x, p[1] - me.y), i]).sort((a, b) => b[0] - a[0])[0][1]; he.mode = 'back'; he.path = way([he.x, he.y], walk[he.i]); }
  // Mr. Collins walks his round; stops, and listens; and if he hears anything, comes to see
  function collins(G, dt) {
    const r = R(); he.t += dt; if (out) { out += dt; he.next = 9; if (he.mode === 'listen' || he.mode === 'stop') he.mode = 'walk'; const s = Math.floor(he.w * 2); if (s !== he.step) { he.step = s; const d = Math.hypot(me.x - he.x, me.y - he.y); AU.sfx('creakstep', clamp(.75 - d / 320, .15, .75), .8); rings.push({ x: he.x, y: he.y, t: .1, his: true }); } if (out > 4.4 && out - dt <= 4.4) AU.say('g_or_room'); }
    if (he.mode === 'walk') {
      he.next -= dt; if (!he.path.length) he.path = [r.walk[he.i]]; along(he, he.path, r.speed, dt);
      if (!he.path.length) { const n = r.walk.length; if (r.loop) he.i = (he.i + he.d + n) % n; else { if (he.i + he.d < 0 || he.i + he.d >= n) he.d = -he.d; he.i += he.d; } }
      if (he.next <= 0) { he.mode = 'stop'; he.t = 0; AU.sfx('creakstep', .5, .8); }
    } else if (he.mode === 'stop' && he.t > .9) { he.mode = 'listen'; he.t = 0; he.mx = me.x; he.my = me.y; AU.sfx('clock', .3); }
    else if (he.mode === 'listen') {
      if (he.t > .35 && me.on) { heard('He heard that.'); return; } if (he.t < .35) { he.mx = me.x; he.my = me.y; }
      if (he.t > 1.7) { he.mode = 'walk'; he.next = rnd(4.5, 7.5); G.learned(); cheer('', me.x, me.y - r.tall * .6, 0); if (r.turns && Math.random() < .35) { const n = r.walk.length; he.d = -he.d; he.i = (he.i + he.d + n) % n; he.path = []; } }
    } else if (he.mode === 'come') { if (!along(he, he.path, r.speed * 1.35, dt) || he.t > 6) { he.mode = 'look'; he.t = 0; } }
    else if (he.mode === 'look' && he.t > 1.5) { AU.say('g_or_house'); he.mode = 'back'; let k = 0, bd = 1e9; r.walk.forEach((p, i) => { const d = Math.hypot(p[0] - he.x, p[1] - he.y); if (d < bd) { bd = d; k = i; } }); he.i = k; he.path = way([he.x, he.y], r.walk[k]); }
    else if (he.mode === 'back') { if (!along(he, he.path, r.speed, dt)) { he.mode = 'walk'; he.path = []; he.next = rnd(4, 6); } }
  }
  // the leaf, held up to the light. Mr. Collins has written upon it, and pinned what he wrote over what was printed: his part can be read first, and lifted off
  const PR = { size: 14.5 }, NW = { size: 12, italic: true }, HAND = { size: 13.5, italic: true };
  function leafUp(r, t) {
    const a = clamp(T * 4, 0, 1), w = even(r.was, 160, PR), n = even(r.now, 160, NW), hand = (r.note || []).map(p => wrap(p, 142, HAND)), nh = hand.reduce((s, p) => s + p.length * 15.5 + 6, 0) + 13;
    const plain = nh > 130, h = Math.max(74 + w.length * 18 + n.length * 15, plain ? nh + 62 : 0) + 30, x = 14, y = Math.round(196 - h / 2 + (1 - easeOut(a)) * 16), up = r.note ? ease(clamp(lift, 0, 1)) : 1, ink = (s, q, o) => txt(s, W / 2, q, { align: 'center', shadow: false, ...o });
    rect(0, 0, W, H, '#040308', .74 * a); ctx.save(); ctx.globalAlpha = a;
    ctx.save(); ctx.shadowColor = '#000'; ctx.shadowBlur = 14; paper(x, y, W - 28, h); ctx.restore(); rect(x + 6, y + 6, W - 40, .7, '#7a4a2a', .5); rect(x + 6, y + h - 7, W - 40, .7, '#7a4a2a', .5);
    let q = y + 24; ink(r.head, q, { size: 13, sc: true, color: '#8a2a1a' }); rect(W / 2 - 18, q + 5, 36, .7, '#8a2a1a', .6); q += 26; w.forEach(l => { ink(l, q, { ...PR, color: '#1c1008' }); q += 18; });
    if (up > 0) { const b = clamp(up * 2 - 1, 0, 1); q += 8; ink('Her book has it now', q, { size: 11, sc: true, color: '#6a4a2a', a: b }); q += 15; n.forEach((l, i) => { ink(l, q, { ...NW, color: '#3c4658', a: b }); const lw = measure(l, NW); rect(W / 2 - lw / 2, q - 4, lw * clamp(lift * 1.6 - 1.6 - i * .5, 0, 1), 1, '#8a2a1a', .8); q += 15; }); }
    if (r.note && up < 1) {   // his note
      ctx.save(); const nx = 24, nw = W - 48, ny = plain ? y + 38 : y + 60; ctx.translate(nx + nw / 2 + up * 30, ny + nh / 2 + up * 330); ctx.rotate(-.035 + up * .5); ctx.save(); ctx.shadowColor = 'rgba(20,8,0,.75)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 3; ctx.fillStyle = '#f6efdc'; ctx.fillRect(-nw / 2, -nh / 2, nw, nh); ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(110,80,50,.45)'; ctx.lineWidth = .75; ctx.strokeRect(-nw / 2 + .5, -nh / 2 + .5, nw - 1, nh - 1); ctx.restore();
      let v = -nh / 2 + 19; hand.forEach(p => { p.forEach(l => { txt(l, -nw / 2 + 12, v, { ...HAND, color: '#22305c', shadow: false }); v += 15.5; }); v += 6; }); ctx.restore();
    }
    ctx.restore();
    if (T > .9 && (lift === 0 || lift >= 1)) tag(lift ? 'TAP to go on' : 'TAP to lift his note', W / 2, Math.min(y + h + 24, 372), { size: 13, color: '#ffe8c0', a: .7 + .3 * Math.sin(t * 5) });
  }
  const REMARKS = ['There was somebody on the stairs. It was not Mr. Collins.', 'The curtains had hands. She supposed they had come with the house.', ['Somebody was sitting at the table.', 'There were three of them now.', 'Every place was taken. Hill would be so pleased.'], 'The books were looking at her. It was a very complete collection.'];
  // what the lightning shows. It is always gone by the next
  function apparition(a) {
    const n = flashes - 1, ghost = (x, y, tall, s = 0) => { ctx.save(); ctx.globalAlpha = a; Guests.draw('nobody', x, y, { tall, dir: 'S', walk: (s % 6) / 6 + .01, filter: 'brightness(.34) saturate(.3) contrast(1.2)' }); ctx.restore(); };
    if (room === 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 130); ctx.clip(); ghost(112, 118, 78, n); ctx.restore(); }
    if (room === 1) for (const [x, y, f] of [[199, 122, 1], [203, 160, 1], [197, 196, 1]]) { ctx.save(); ctx.globalAlpha = a; ctx.filter = 'brightness(.62)'; ctx.translate(x, y); ctx.rotate(-1.45); img('run_hand', -9, -34, { w: 19, h: 38 }); ctx.restore(); }
    if (room === 2) { const seats = [[108, 104], [64, 142], [152, 142], [64, 178], [152, 178], [64, 212], [152, 212], [64, 246], [152, 246], [64, 284], [152, 284]].slice(0, n === 0 ? 1 : n === 1 ? 3 : 11); seats.forEach(([x, y], i) => { ctx.save(); ctx.beginPath(); ctx.rect(x - 14, y - 40, 28, 38); ctx.clip(); ghost(x, y + 12, 46, i); ctx.restore(); }); }
    if (room === 3) for (const [x, y] of [[44, 34], [66, 47], [92, 33], [118, 60], [139, 34], [152, 62], [52, 74], [84, 76]]) { ctx.save(); ctx.globalAlpha = a; img('so_eye', x - 6, y - 5, { s: .8 }); img('so_eye', x + 6, y - 5, { s: .8 }); ctx.restore(); }
  }
  // the dark, with a hole in it for every light
  function night(t, bright) {
    if (!dark) { dark = document.createElement('canvas'); dark.width = W; dark.height = H; } const c = dark.getContext('2d'), r = R(); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.fillStyle = `rgba(3,4,12,${.72 * (1 - bright)})`; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out';
    const hole = (x, y, q, k) => { const g = c.createRadialGradient(x, y, q * .25, x, y, q); g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(.7, `rgba(0,0,0,${k * .7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); };
    hole(me.x, me.y - r.tall * .4, 58, .85); if (!out) hole(he.x, he.y - r.tall * .3, r.r + 24, 1); if (!got) hole(r.leaf[0], r.leaf[1], 22 + Math.sin(t * 2) * 2, .9); else hole(r.door[0], r.door[1] - 4, 34, .9); if (room === 1) hole(108, 72, 46 + Math.sin(t * 9) * 2, .7); ctx.drawImage(dark, 0, 0);
  }

  const cfg = {
    id: 'devotions', title: 'Original Readings', music: 'night', amb: 'rain', pauseAt: [W - 15, 3],
    how: { goal: 'Mr. Collins has cut four pages out of Mary\u2019s book, and written on them instead. You are Elizabeth. The household is in bed, and he is walking about with a candle. Find Mary\u2019s pages.', rows: [
      [(x, y, t) => { Guests.draw('eliz', x - 6 + (t % 2) * 5, y + 19, { tall: 38, dir: 'E', walk: t * 1.3, shadow: false }); glove(x + 12, y + 8, 1, .7); }, 'HOLD where you want her to walk. LET\u00a0GO to stand still.'],
      [(x, y, t) => { ctx.save(); const gr = ctx.createRadialGradient(x, y + 14, 1, x, y + 14, 24); gr.addColorStop(0, 'rgba(255,190,90,.75)'); gr.addColorStop(1, 'rgba(220,140,50,.1)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(x, y + 14, 23, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); Guests.draw('collins', x, y + 20, { tall: 38, dir: 'S', shadow: false }); if (Math.sin(t * 4) > -.3) { ctx.save(); ctx.fillStyle = '#c03a24'; ctx.beginPath(); ctx.arc(x + 15, y - 14, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); txt('!', x + 15, y - 10.5, { align: 'center', size: 11, shadow: false }); } }, 'Keep out of Mr. Collins\u2019s LIGHT. If he listens, STAND STILL.'],
      [(x, y, t) => { ctx.save(); ctx.shadowColor = '#ffe6a0'; ctx.shadowBlur = 8 + 4 * Math.sin(t * 4); img('hs_leaf', x - 12, y - 16, { w: 24, h: 32 }); ctx.restore(); }, 'Take the shining PAGE back to the door.'],
    ] },
    hint: 'Let him walk PAST you first. The moment he stops, LET\u00a0GO.',
    winText: 'There. That is what it said before.', composureBar: false,
    score: { hi: false, marks: [150, 112], how: 'do not be read to, and do not dawdle.', get: G => ({ v: Math.round(G.t + caught * 20), text: `Four pages in ${Math.round(G.t)} seconds${caught ? `, and was read to ${caught === 1 ? 'once' : caught + ' times'}` : ', and nobody woke'}` }) },
    near: () => leaves ? `She had found ${leaves} of the 4 pages.` : '',
    init(G) { enter(); phase = 'start'; G.dbg = n => { if (n !== undefined) { room = n; enter(); } return { room, me, he, phase, got, caught, seen, T, r: out ? { ...R(), r: 15 } : R(), out, free, way, leaves, flashNow() { flashIn = 0; } }; }; },
    start() { enter(); },
    update(G, dt) {
      T += dt; const r = R(); flash = Math.max(0, flash - dt); rings.forEach(q => q.t += dt); rings = rings.filter(q => q.t < .7); if (remark && (remark.t += dt) > 3.6) remark = null;
      if (phase === 'read') { if (lift > 0) lift += dt * 1.4; if (lift === 0 && T > .8 && tapped()) { lift = .01; AU.sfx('page', .7, 1.2); return; } if (lift > 1 && tapped()) { phase = 'play'; T = 0; AU.sfx('page', .6); told = 0; if (room === ROOMS.length - 1) blowOut(); } return; }
      if (phase === 'caught') { if (T > 3.2 || T > 1.2 && tapped()) { if (lost >= STRIKES) { phase = 'over'; G.fail('Mr. Collins read to her until it was light. He was very much gratified by her attention.'); } else { const had = got; enter(); got = had; if (had && room === ROOMS.length - 1) blowOut(); } } return; }
      if (phase === 'gone') { if (T > 1.9) { if (room + 1 >= ROOMS.length) { phase = 'over'; AU.say('g_mary_thanks'); G.win(); return; } room++; lost = 0; enter(); AU.sfx('creakstep', .5); } return; }
      if (phase === 'over') return; if (phase === 'enter' && T > .9) { phase = 'play'; T = 0; }
      // Elizabeth
      let to = null; const k = inp.keys, kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowDown || k.KeyS ? 1 : 0) - (k.ArrowUp || k.KeyW ? 1 : 0); if (kx || ky) to = [me.x + kx * 9, me.y + ky * 9]; else if (inp.down && !inp.kb && inp.y > 40) to = [inp.x, inp.y];
      const px = me.x, py = me.y; me.on = false;
      if (to && Math.hypot(to[0] - me.x, to[1] - me.y) > 4) { routeT -= dt; if (routeT <= 0 || !route.length || kx || ky) { route = way([me.x, me.y], to); routeT = .1; } along(me, route, EL, dt); me.on = Math.hypot(me.x - px, me.y - py) > .15; } else route = [];
      if (me.on) { if (Math.floor(me.w * 2) !== Math.floor((me.w - dt * EL / 26) * 2)) AU.sfx('rustle', .07, 1.5); }
      // a board that speaks
      r.boards.forEach((b, i) => { const on = Math.abs(me.x - b[0]) < 11 && Math.abs(me.y - b[1]) < 5; if (on && me.on && he['b' + i] !== 1) { he['b' + i] = 1; AU.sfx('creakstep', .9, 1.1); rings.push({ x: b[0], y: b[1], t: 0 }); toldBoard = true; if (he.mode !== 'come') heard('Creak.'); } if (!on) he['b' + i] = 0; });
      collins(G, dt);
      // his light
      const d = Math.hypot(me.x - he.x, (me.y - he.y) * 1.12); const reach = out ? 15 : r.r; if (out && out < 1.6) seen = 0; else seen = d < reach ? seen + dt * (d < reach * .55 || out ? 3 : 1) : Math.max(0, seen - dt * 1.5);
      if (seen > .65 * G.kind) { caught++; lost++; phase = 'caught'; T = 0; AU.stopVoice(); AU.say('g_or_caught'); AU.sfx('wrong', .9); shake(1.4, .3); me.on = false; return; }
      // he goes by, near enough to touch
      if (!out && he.mode === 'walk' && d < r.r + 12) near = Math.max(near, me.on ? .1 : 1); else if (near && d > r.r + 24) { if (near === 1 && he.mode === 'walk') { pop('He went straight by.', me.x, me.y - r.tall - 6, GOLD); AU.sfx('good', .3); G.learned(); } near = 0; }
      // weather
      flashIn -= dt; if (flashIn <= 0) { flashIn = out ? rnd(2.2, 3) : rnd(7, 10); flash = .9; flashes++; AU.sfx('thunder', .5); const m = REMARKS[room]; if (flashes <= (Array.isArray(m) ? m.length : 1)) remark = { s: Array.isArray(m) ? m[flashes - 1] : m, t: -.7 }; }
      if (!got && Math.hypot(me.x - r.leaf[0], me.y - r.leaf[1]) < 11) { got = true; leaves++; phase = 'read'; lift = r.note ? 0 : 1.01; T = 0; AU.sfx('page', .9); cheer('', r.leaf[0], r.leaf[1], leaves + 1); return; }
      if (got && Math.hypot(me.x - r.door[0], me.y - r.door[1]) < 11) { phase = 'gone'; T = 0; grand(`${leaves} of 4`, room < 3 ? 'On to ' + ROOMS[room + 1].name.replace('The', 'the') + '.' : 'And so to bed.'); AU.sfx('doorshut', .3, 1.2); }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), r = R(), im = Live.get(r.bg, t), fl = flash > .72 ? 1 : flash > .62 ? .15 : flash > .4 ? .9 : flash / .4 * .6, play = G.state === 'play'; if (im) ctx.drawImage(im, 0, 0, W, H);
      if (fl > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; rect(0, 0, W, H, '#5a6a94', .34 * fl); ctx.restore(); if (flash > .3) apparition(clamp(fl * 1.1, 0, 1)); }
      // loose boards, a little raised
      for (const [x, y] of r.boards) { ctx.save(); ctx.translate(x, y); rect(-11, -3.5, 22, 7, '#1a0e08', .75); rect(-10, -3, 20, 5, room === 1 || room === 2 ? '#5a4a50' : '#7a5634'); rect(-10, -3, 20, 1, '#c09a70', .6); rect(-10, 1, 20, 1, '#20120a', .6); rect(-8, -1, 1.2, 1.2, '#140a06'); rect(7, -1, 1.2, 1.2, '#140a06'); ctx.restore(); }
      if (!got) { ctx.save(); ctx.translate(r.leaf[0], r.leaf[1] + Math.sin(t * 2.4) * .8); ctx.shadowColor = '#ffe6a0'; ctx.shadowBlur = 7 + 4 * Math.sin(t * 4); img('hs_leaf', -6, -8); ctx.restore(); if (Math.sin(t * 3) > .7) { rect(r.leaf[0] - 4, r.leaf[1] - 4, 9, .8, '#fff'); rect(r.leaf[0] - .2, r.leaf[1] - 8, .8, 9, '#fff'); } }
      if (got && phase !== 'gone' || phase === 'enter') { ctx.save(); ctx.globalAlpha = .4 + .3 * Math.sin(t * 5); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(r.door[0], r.door[1], 13, 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      // his light upon the floor: this, and no more, is where he can see
      const hx = he.x, hy = he.y, listen = he.mode === 'listen' || he.mode === 'stop', hot = he.mode === 'come' || seen > .05; if (!out) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, r.r); g.addColorStop(0, hot ? 'rgba(255,130,70,.5)' : 'rgba(255,190,90,.46)'); g.addColorStop(.8, hot ? 'rgba(220,80,40,.26)' : 'rgba(220,140,50,.22)'); g.addColorStop(1, 'rgba(200,120,40,.12)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(hx, hy, r.r, r.r / 1.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      const him = () => { Guests.draw('collins', hx, hy, { tall: r.tall, dir: listen || he.mode === 'look' ? 'S' : he.dir, walk: listen || he.mode === 'look' || phase === 'caught' ? undefined : he.w }); const cx = hx + (he.dir === 'W' ? -1 : 1) * r.tall * .17, cy = hy - r.tall * .56, f = Math.sin(t * 17) * .5; if ((he.dir !== 'N' || listen) && !out) { rect(cx - 1.2, cy, 2.6, 6, '#e8dcc0'); rect(cx - 2.4, cy + 6, 5, 1.4, '#b08a4a'); rect(cx - .8, cy - 3.6 + f * .4, 1.8, 3.4, '#ffd070'); rect(cx - .3, cy - 2.4, .9, 2, '#fff6d8'); } };
      const her = () => { if (phase === 'gone') return ctx.save(), ctx.globalAlpha = clamp(1 - T * 2, 0, 1), Guests.draw('eliz', me.x, me.y, { tall: r.tall, dir: 'S', walk: t * 2 }), ctx.restore(); Guests.draw('eliz', me.x, me.y, { tall: r.tall, dir: me.dir, walk: me.on ? me.w * 1.3 : undefined }); };
      me.y < he.y ? (her(), him()) : (him(), her()); night(t, clamp(fl, 0, .9));
      // where a board has spoken, and where he has stepped
      for (const q of rings) { ctx.save(); ctx.globalAlpha = 1 - q.t / .7; ctx.strokeStyle = q.his ? '#e8ddb8' : '#ffb080'; ctx.lineWidth = 1.5; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(q.x, q.y, (q.his ? 3 : 6) + q.t * (q.his ? 26 : 50) + i * 7, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); }
      if (!play) return;
      const head = r.tall + 9;
      if (listen) { const on = he.mode === 'listen', b = .5 + .5 * Math.sin(t * 12); ctx.save(); ctx.fillStyle = on ? '#c03a24' : '#d09a30'; ctx.beginPath(); ctx.arc(hx, hy - head, 7.5 + (on ? b : 0), 0, Math.PI * 2); ctx.fill(); ctx.restore(); txt(on ? '!' : '?', hx, hy - head + 4, { align: 'center', size: 13, color: '#fff4dc', shadow: false }); if (on) for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * .6; ctx.strokeStyle = '#ff9a70'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hx, hy - r.tall * .8, 60 * (1 - k) + 8, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }
      if (seen > 0 && phase === 'play') { rect(me.x - 11, me.y - head - 3, 22, 4, '#120a08'); rect(me.x - 10, me.y - head - 2, 20 * clamp(seen / (.65 * G.kind), 0, 1), 2, '#ff7a4a'); }
      rect(0, 0, W, 38, '#0b0907', .86); txt(r.name, 8, 14, { size: 11, sc: true, color: GOLD }); for (let i = 0; i < 4; i++) img('hs_leaf', 104 + i * 11, 3, { w: 9.5, h: 13, a: i < leaves ? 1 : .2 });
      const candle = STRIKES - lost; txt(candle < 2 ? 'Last chance' : `${candle} chances`, 193, 14, { align: 'right', size: 10, sc: true, color: candle < 2 ? '#ffb09a' : '#d0c2a4' });
      const stop = he.mode === 'stop' || he.mode === 'listen'; if (stop && phase === 'play') { const b = .5 + .5 * Math.sin(t * 10); rect(0, 19, W, 20, he.mode === 'listen' ? '#6a180e' : '#5a4010', .85 + .15 * b); }
      txt(phase !== 'play' ? '' : out && he.mode !== 'come' && he.mode !== 'look' ? 'His candle is out! Listen for him.' : he.mode === 'listen' ? 'He is LISTENING. Stand still!' : he.mode === 'stop' ? 'He has stopped. LET GO!' : he.mode === 'come' ? 'He heard that. Move away!' : he.mode === 'look' ? 'He is having a look.' : got ? 'Take the page back to the door' : 'Find the shining page', 8, 33, { size: 13, italic: true, color: stop ? '#fff0d8' : '#ffe8c0' });
      if (phase === 'play' && G.t < 9 && room === 0 && !got && !stop) { if (!me.on) coach('drag', me.x, me.y - 14, lerp(me.x, r.leaf[0], .6), lerp(me.y, r.leaf[1], .5)); tag('HOLD to walk. LET GO to stand still.', W / 2, 368, { size: 13, color: '#ffe8c0' }); }
      else if (phase === 'play' && room === 1 && !toldBoard && T < 7) tag('Mind the loose boards. They creak.', W / 2, 374, { size: 12.5, color: '#ffe8c0' });
      if (remark && remark.t > 0 && phase === 'play') { const a = clamp(Math.min(remark.t * 3, (3.6 - remark.t) * 2), 0, 1), ls = even(remark.s, 194, { size: 11.5, italic: true }), y = me.y > 270 ? 46 : 350 - ls.length * 14; rect(0, y - 2, W, ls.length * 14 + 9, '#0b0907', .74 * a); ls.forEach((l, i) => txt(l, W / 2, y + 11 + i * 14, { align: 'center', size: 11.5, italic: true, color: '#dce4f4', a })); }
      if (phase === 'enter') rect(0, 36, W, H, '#000', clamp(1 - T * 2, 0, 1)); if (phase === 'gone') rect(0, 36, W, H, '#000', clamp((T - 1.4) * 2, 0, 1));
      if (phase === 'read') leafUp(r, t);
      if (phase === 'caught') { const a = clamp(T * 5, 0, 1); rect(0, 36, W, H, '#1a0804', .45 * a); bubble('COLLINS', 'Ah, cousin! You could not sleep. Allow me to read to you.', 6, 158, { w: 168, size: 12, a }); const left = STRIKES - lost; tag(left > 0 ? `He read for an hour. ${left} chance${left > 1 ? 's' : ''} left.` : 'He read until morning.', W / 2, 238, { size: 13, color: '#ffc8b0', a }); }
    }
  };
  return MiniGame(cfg, onWin);
};

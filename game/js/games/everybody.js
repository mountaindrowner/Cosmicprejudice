// Bonus: Where Is Everybody? The Meryton assembly from the gallery, much bigger than the screen, and nobody in it standing still:
// a set of seven couples dancing, and the rest hurrying about between the wall, the punch and the card tables.
// Drag to look about; tap the people on the list. Twenty-nine came in. There are thirty.
'use strict';
GAMES.everybody = onWin => {
  const WW = 448, WH = 600, BAR = 50;           // world size; list bar at the bottom
  const VH = H - BAR;                            // visible height of the room
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const GOSSIP = ['\u201cFive thousand a year!\u201d', '\u201cIs the floor quite safe?\u201d', '\u201cI never dance before supper.\u201d',
    '\u201cTolerable, he said. Tolerable!\u201d', '\u201cMrs. Long had very good cards.\u201d', '\u201cWho is that by the wall?\u201d',
    '\u201cThe punch is quite warm.\u201d', '\u201cTwice! He danced with her twice!\u201d', null, '\u201cMind the carpet.\u201d'];
  // how tall a gentleman is at that place on the floor: the room's own chairs are 22 high under the gallery and 45 at the front
  const tall = y => 37 + 36 * clamp((y - 230) / 330, 0, 1);
  const people = [], BEAT = .62;                 // seconds to a step of the dance
  const add = (id, o) => { const p = { id, x: 0, y: 0, dir: 'S', ph: Math.random(), walk: false, ...o }; people.push(p); return p; };

  // ---------- the dance: ladies along the top of the set, gentlemen along the bottom ----------
  const couple = rint(1, 5);                     // which couple in the set is Jane and Mr. Bingley
  const LADIES = shuffle(['partner', 'missb', 'lydia', 'lady1', 'lady4', 'lady1b', 'lady3b', 'partnerb', 'lady1c']), GENTS = shuffle(['officer', 'officer', 'gent1', 'gent2', 'gent3', 'gent1b', 'gent2b', 'gent3b']);
  const set = [];
  for (let i = 0; i < 7; i++) { const me = i === couple; set.push([add(me ? 'jane' : LADIES.pop(), { set: i }), add(me ? 'bingley' : GENTS.pop(), { set: i })]); }
  const MIDY = 338, GAP = 25;
  // sixteen beats: forward and back; both hands round; along the set and back again
  function danceTo(T) {
    const b = (T / BEAT) % 16;
    set.forEach(([l, g], i) => {
      const cx = 250 + (i - 3) * GAP; let half = 21, a = -Math.PI / 2, ld = 'S', gd = 'N', mv = true, dx = 0;
      if (b < 2) half = lerp(21, 9, ease(b / 2)); else if (b < 4) half = lerp(9, 21, ease((b - 2) / 2));
      else if (b < 5) half = lerp(21, 11, b - 4);
      else if (b < 9) { half = 11; a += ease((b - 5) / 4) * Math.PI * 2 * (i % 2 ? 1 : -1); }
      else if (b < 10) half = lerp(11, 21, b - 9);
      else if (b < 12) { dx = ease((b - 10) / 2) * GAP / 2; ld = 'E'; gd = 'W'; } else if (b < 13) { dx = GAP / 2; mv = false; }
      else if (b < 15) { dx = (1 - ease((b - 13) / 2)) * GAP / 2; ld = 'W'; gd = 'E'; } else mv = false;
      const px = l.x, py = l.y, qx = g.x, qy = g.y;
      l.x = cx + Math.cos(a) * half * .95 + dx; l.y = MIDY + Math.sin(a) * half; g.x = cx - Math.cos(a) * half * .95 - dx; g.y = MIDY - Math.sin(a) * half;
      if (b >= 5 && b < 9) { ld = Guests.quarter(l.x - px, l.y - py); gd = Guests.quarter(g.x - qx, g.y - qy); }
      l.dir = ld; g.dir = gd; l.walk = g.walk = mv; l.hop = g.hop = mv ? Math.abs(Math.sin(b * Math.PI)) * 1.6 : 0;
      if (!mv) { l.dir = 'S'; g.dir = 'N'; if (b >= 15 || b < 13) l.dip = g.dip = Math.sin(clamp(b >= 15 ? b - 15 : b - 12, 0, 1) * Math.PI) * 2; } else l.dip = g.dip = 0;
    });
  }

  // ---------- everybody else: from place to place round the edge of the dance, in a hurry ----------
  const N = [[196, 268], [246, 258], [300, 256], [352, 268], [352, 318], [350, 372], [346, 426], [300, 414], [246, 412], [192, 410], [134, 396], [112, 372], [138, 330], [168, 296], [262, 452], [318, 470], [290, 520], [334, 552], [272, 566], [108, 424], [252, 494]];
  const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 0], [7, 14], [8, 14], [6, 15], [14, 15], [15, 16], [16, 17], [16, 18], [17, 18], [10, 19], [11, 19], [14, 20], [20, 16], [20, 15], [9, 14]];
  const NEXT = N.map((_, i) => E.filter(e => e.includes(i)).map(e => e[0] === i ? e[1] : e[0]));
  const starts = shuffle(N.map((_, i) => i));
  function roam(p, at, speed, o = {}) { Object.assign(p, { at, from: at, x: N[at][0] + rnd(-6, 6), y: N[at][1] + rnd(-5, 5), speed, wait: rnd(0, 1.5), roam: true, ...o }); aim(p); return p; }
  function aim(p) { const c = NEXT[p.at].filter(n => n !== p.from && (!p.keep || p.keep.includes(n))), n = c.length ? pick(c) : p.from; p.from = p.at; p.at = n; p.tx = N[n][0] + rnd(-9, 9); p.ty = N[n][1] + rnd(-7, 7); }
  const CROWD = ['footman', 'footman', 'footman', 'lady2', LADIES.pop(), LADIES.pop(), GENTS.pop(), GENTS.pop(), 'hurst', 'eliz', 'lady1d', 'lady3'];
  CROWD.forEach((id, i) => roam(add(id), starts[i], id === 'footman' ? rnd(46, 54) : id.startsWith('lady3') || id === 'hurst' ? rnd(17, 21) : rnd(25, 36), { rest: id === 'footman' ? .3 : 1.4 }));
  const sirw = roam(add('sirw'), pick([14, 15, 16, 20]), 38, { rest: 1.1, bows: true }), darcy = roam(add('darcy'), pick([3, 0, 11]), 16, { rest: 5, keep: [2, 3, 4, 0, 1, 13, 12, 11] }), long = roam(add('lady3c'), pick([9, 10, 19]), 21, { rest: 1, keep: [8, 9, 10, 19, 11, 14], looks: true });
  // the one who did not come in: he does not dance, and he does not hurry
  const EAR = pick([[116, 566], [250, 582], [330, 574], [126, 446], [356, 340]]), STOOL = pick([[206, 246], [262, 244], [372, 262]]);
  const LURK = shuffle([[222, 236], [334, 242], [378, 282], [94, 402], [330, 512], [228, 442], [300, 440], [160, 312]].filter(([x, y]) => Math.abs(x - STOOL[0]) > 28 || y < STOOL[1] || y - STOOL[1] > 70)); // but never before the footstool, which could then not be seen
  const him = add('nobody', { x: LURK[0][0], y: LURK[0][1], extra: true, k: 0, gone: 0 });
  const stool = { item: true, x: STOOL[0], y: STOOL[1] }, ear = { earring: true, x: EAR[0], y: EAR[1] };
  const FIND = [
    { id: 'jane', name: 'Jane', p: set[couple][0] }, { id: 'bingley', name: 'Mr. Bingley', p: set[couple][1] },
    { id: 'darcy', name: 'Mr. Darcy', p: darcy }, { id: 'sirw', name: 'Sir William', p: sirw }, { id: 'long', name: 'Mrs. Long', p: long },
    { id: 'stool', name: 'Sir William\u2019s footstool', p: stool }, { id: 'earring', name: 'Mrs. Long\u2019s lost earring', p: ear },
    { id: 'extra', name: 'The one who did not come in', p: him, last: true },
  ];
  const height = p => p.earring ? 6 : p.item ? 13 : Guests.height(p.id, tall(p.y)), width = p => p.earring ? 8 : p.item ? 18 : tall(p.y) * .42;
  let camX = WW / 2 - W / 2, camY = 200, found = {}, lastX = 0, lastY = 0, moved = 0, hintT = 0, hint = null, hints = 0, idle = 0, bubbles = [];
  const count = () => FIND.filter(f => found[f.id]).length, unlocked = () => FIND.filter(f => !f.last).every(f => found[f.id]);
  const seen = p => p.x > camX - 20 && p.x < camX + W + 20 && p.y > camY - 5 && p.y - 60 < camY + VH;
  function move(T, dt) {
    const hurry = 1 + count() * .07; danceTo(T);
    for (const p of people) {
      p.ph += dt * (p.set !== undefined ? 1.55 : (p.speed || 0) / 21) * (p.roam ? hurry : 1);
      if (!p.roam) continue;
      if (p.wait > 0) {
        p.wait -= dt; p.walk = false; p.look = (p.look || 0) - dt;
        if (p.look <= 0) { p.look = rnd(.35, 1); p.dir = pick(p.looks ? ['S', 'SE', 'SW', 'E', 'W'] : ['S', 'SE', 'SW', 'S', 'E', 'W']); }
        p.dip = p.bows ? Math.max(0, Math.sin(p.wait * 7)) * 2.4 : 0; continue;
      }
      p.dip = 0; const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy * 1.4), v = p.speed * hurry * (.75 + .5 * (p.y - 230) / 330) * dt;
      if (d < Math.max(2, v)) { aim(p); if (Math.random() < .55 || p.rest > 3) p.wait = rnd(.4, 1) * p.rest; continue; }
      // round anybody who has stopped in the way
      let ox = 0; for (const q of people) if (q !== p && q.roam && Math.abs(q.y - p.y) < 13 && Math.abs(q.x - p.x) < 20) ox += (p.x > q.x || p.x === q.x && people.indexOf(p) > people.indexOf(q) ? 1 : -1) * 30 * dt;
      p.x += dx / d * v + ox; p.y += dy / d * v; p.walk = true; p.dir = Guests.quarter(dx, dy);
    }
    // he is never seen to move. But if nobody is looking he has moved
    him.gone = seen(him) ? 0 : him.gone + dt; if (him.gone > 2.5 && !unlocked()) { him.gone = 0; him.k = (him.k + 1) % LURK.length; [him.x, him.y] = LURK[him.k]; }
  }
  function hitPerson(wx, wy) {
    // somebody on the list, if the finger is on them at all: they are moving, and the dancers stand shoulder to shoulder
    const on = (p, m) => Math.abs(wx - p.x) < Math.max(p.earring ? 11 : 9, width(p) * .5) + m && wy > p.y - height(p) - 4 - m && wy < p.y + (p.earring ? 11 : 4) + m;
    for (const m of [0, 5]) { const c = FIND.filter(f => !found[f.id] && (!f.last || unlocked()) && on(f.p, m)); if (c.length) return c.sort((a, b) => Math.abs(wx - a.p.x) - Math.abs(wx - b.p.x))[0].p; }
    return people.filter(p => on(p, 1)).sort((a, b) => b.y - a.y)[0] || null;
  }
  function drawEarring(x, y, t) {
    const g = Math.pow(Math.max(0, Math.sin(t * 2.6)), 6);
    rect(x - 1.5, y - .5, 4, 1.4, '#0a0503', .4); rect(x - 1, y - 3, 2, 1, '#8a6428'); rect(x - 1.5, y - 2, 1, 1, '#e8c070'); rect(x + .5, y - 2, 1, 1, '#b88838'); rect(x - .5, y - 1, 1, 1, '#f0d890'); rect(x - 1, y, 2, 2, '#e8ecf4'); rect(x - 1, y, 1, 1, '#ffffff'); rect(x, y + 1, 1, 1, '#a8b0c4');
    if (g > .05) { rect(x - 3, y, 7, .7, '#fff8e0', g); rect(x, y - 3.5, .7, 7.5, '#fff8e0', g); }
  }
  function drawPerson(p, t) {
    if (p.earring) return; if (p.item) return img('s_footstool', p.x - 9, p.y - 13, { w: 18, h: 13 });
    const T = tall(p.y), y = p.y - (p.hop || 0) + (p.dip || 0);
    if (p.extra) return Guests.draw('nobody', p.x, p.y, { tall: T, walk: Math.floor(t * 7) / 6 + .01, dir: 'S' });        // six drawings of nothing but his face
    Guests.draw(p.id, p.x, y, { tall: T, dir: p.dir, walk: p.walk ? p.ph : undefined });
  }
  function icon(f, x, y, sz, t) {
    const now = next() === f; rect(x, y, sz, sz, now ? '#3a2a1a' : '#1c150f'); ctx.save(); ctx.strokeStyle = found[f.id] || now ? GOLD : 'rgba(201,164,106,.4)'; ctx.lineWidth = now ? 1.25 : .75; ctx.strokeRect(x + .5, y + .5, sz - 1, sz - 1); ctx.restore();
    if (f.last && !unlocked()) { txt('?', x + sz / 2, y + sz / 2 + 4, { align: 'center', size: 11, color: DIM }); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(x + 1, y + 1, sz - 2, sz - 2); ctx.clip();
    if (f.p.earring) { ctx.translate(x + sz / 2 - 1, y + sz / 2 - 1); ctx.scale(2.2, 2.2); drawEarring(0, 0, t); }
    else if (f.p.item) img('s_footstool', x + 2, y + 6, { w: 18, h: 13 });
    else Guests.draw(f.p.id, x + sz / 2, y + sz + 24, { tall: 44, shadow: false, ...(f.p.extra ? { walk: Math.floor(t * 7) / 6 + .01 } : {}) });         // head and shoulders, in a frame
    ctx.restore();
    if (found[f.id]) { rect(x, y, sz, sz, '#000', .5); txt('\u2713', x + sz / 2, y + sz / 2 + 4, { align: 'center', size: 12, color: '#ffe0a0' }); }
  }
  const next = () => FIND.find(f => !found[f.id] && (!f.last || unlocked()));
  const HINT_BTN = { x: W - 62, y: 5, w: 57, h: 24 };

  const cfg = {
    id: 'everybody', title: 'Where Is Everybody?', music: 'assembly', amb: 'murmur',
    how: { goal: 'Mrs. Long counted twenty-nine people into the assembly, and nobody else has come in by the door. Now she makes it thirty. Find them all for her.', rows: [
      [(x, y, t) => { [0, 1, 4].forEach((n, i) => { ctx.save(); ctx.translate(x - 24 + i * 16.5, y - 8); ctx.scale(.7, .7); icon(FIND[n], 0, 0, 22, t); ctx.restore(); }); }, 'Find everybody in the PICTURES along the bottom.'],
      [(x, y, t) => { const a = Math.sin(t * 1.5) * 12, im = IMG.assembly_wide; if (im) { ctx.drawImage(im, 180 - a * 2, 300, 60, 53, x - 25, y - 22, 50, 44); } glove(x + a, y + 6, 1, .6); }, 'DRAG to look round. The room is bigger than the screen.'],
      [(x, y, t) => { Guests.draw('jane', x - 5, y + 20, { tall: 41, dir: 'SE', shadow: false }); tapping(x + 5, y + 2, t); }, 'TAP them when you see them. They will not stand still.'],
    ] },
    winText: 'Everybody was accounted for, including one more than came in. Mrs. Long had her earring back, and was quite satisfied.',
    composureBar: false, pauseAt: [W - 15, VH + 34],
    score: { hi: false, marks: [90, 50], how: 'find them faster, without a hint.',
      get: G => ({ v: Math.round(G.t + hints * 15), text: `${Math.round(G.t)} seconds${hints ? `, and ${hints} hint${hints > 1 ? 's' : ''}` : ', without a hint'}` }) },
    init(G) { G.cam = (x, y) => { camX = x; camY = y; }; for (let i = 0; i < 60; i++) move(i * .05, .05); G.dbg = () => ({ found, camX, camY, n: people.length, FIND: FIND.map(f => ({ id: f.id, x: f.p.x, y: f.p.y, h: height(f.p), last: !!f.last })), unlocked: unlocked() }); },
    update(G, dt) {
      idle += dt; hintT = Math.max(0, hintT - dt); move(3 + G.t, dt); bubbles.forEach(b => b.t += dt); bubbles = bubbles.filter(b => b.t < 2.4);
      if (inp.tap) { lastX = inp.x; lastY = inp.y; moved = 0; }
      if (inp.down) {
        const dx = inp.x - lastX, dy = inp.y - lastY; moved += Math.abs(dx) + Math.abs(dy); if (moved > 40) G.learned(); if (moved > 6) hint = null;
        camX = clamp(camX - dx, 0, WW - W); camY = clamp(camY - dy, 0, WH - VH); lastX = inp.x; lastY = inp.y;
      }
      const kx = (inp.keys.ArrowRight ? 1 : 0) - (inp.keys.ArrowLeft ? 1 : 0), ky = (inp.keys.ArrowDown ? 1 : 0) - (inp.keys.ArrowUp ? 1 : 0); if (kx || ky) { G.learned(); camX = clamp(camX + kx * dt * 170, 0, WW - W); camY = clamp(camY + ky * dt * 170, 0, WH - VH); }
      if (hint && hintT > 1.2) { camX = lerp(camX, clamp(hint.x - W / 2, 0, WW - W), dt * 4); camY = lerp(camY, clamp(hint.y - VH / 2, 0, WH - VH), dt * 4); }
      if (inp.rel && moved < 8 && inp.sy < VH && !inRect(inp.sx, inp.sy, grow(HINT_BTN, 4)) && inp.grace <= 0) {
        const p = hitPerson(inp.x + camX, inp.y + camY), f = p && FIND.find(f => f.p === p);
        if (f && !found[f.id] && (!f.last || unlocked())) {
          found[f.id] = true; idle = 0; hint = null; cheer(f.name + '!', inp.x, inp.y, count() - 1); if (p.roam) p.wait = 1.2;
          if (f.last) AU.sfx('knock1', .6);
          if (count() === FIND.length) G.after(.9, () => G.win());
          else if (unlocked()) G.after(1, () => { if (!found.extra) grand('One more.', 'Twenty-nine came in. There are thirty here.'); });
        } else if (f && f.last && !found.extra) { bubbles.push({ p, text: '\u201cHe is not on anybody\u2019s list.\u201d', t: 0 }); AU.sfx('hush', .5); }
        else if (p && !p.item && !p.earring && !bubbles.some(b => b.p === p)) { let gi = rint(0, GOSSIP.length - 1); if (!GOSSIP[gi]) gi = 0; bubbles.push({ p, text: GOSSIP[gi], t: 0 }); AU.say('g_gos_' + gi); if (p.roam) p.wait = Math.max(p.wait, 1.2); }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0); if (G.state === 'intro') move(3 + G.st % 600, 1 / 60);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, VH); ctx.clip();
      ctx.translate(-Math.round(camX), -Math.round(camY));
      if (IMG.assembly_wide) ctx.drawImage(Live.get('assembly_wide', t), 0, 0, WW, WH); else rect(0, 0, WW, WH, '#3a2a1a');
      drawEarring(ear.x, ear.y, t);
      people.concat([stool]).sort((a, b) => a.y - b.y).forEach(p => drawPerson(p, t));
      for (const f of FIND) if (found[f.id] && !f.p.earring) { const y = f.p.y - height(f.p) - 5 + Math.sin(t * 3) * .8; txt('\u2713', f.p.x, y, { align: 'center', size: 9, color: '#ffe0a0', halo: true }); }
      if (hint && hintT > 0) { const a = .5 + .5 * Math.sin(t * 8), q = hint.p; ctx.save(); ctx.strokeStyle = `rgba(255,226,150,${a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(q.x, q.y - height(q) / 2, 22, Math.max(18, height(q) * .62), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); hint.x = q.x; hint.y = q.y; }
      for (const b of bubbles) { const y = b.p.y - height(b.p) - 9, a = clamp(Math.min(b.t * 8, (2.4 - b.t) * 3), 0, 1), w = measure(b.text, { size: 11.5, italic: true }) / 2 + 7; tag(b.text, clamp(b.p.x, camX + w, camX + W - w), y, { a, size: 11.5, free: true }); }
      ctx.restore();
      // the list
      rect(0, VH, W, BAR, '#0d0a08', .95); rect(0, VH, W, .75, GOLD, .6);
      FIND.forEach((f, i) => icon(f, 7 + i * 25.5, VH + 6, 22, t)); const nx = next();
      txt(nx ? 'Find ' + nx.name : '', W / 2 - 8, VH + 43, { align: 'center', size: Math.min(13.5, nx ? 13.5 * 176 / measure('Find ' + nx.name, { size: 13.5, italic: true }) : 9), italic: true, color: '#ffe8c0' });
      if (G.state === 'play') {
        tag(count() + ' of ' + FIND.length, 0, 16, { size: 13, sc: true, color: '#ffe0a0' });
        if (G.teach && G.t > 1) coach('drag', 150, 190, 80, 150);
        if (idle > 10 && nx && button(HINT_BTN, 'HINT', { size: 13, pulse: true, pad: 4 })) { hint = { p: nx.p, x: nx.p.x, y: nx.p.y }; hintT = 3.5; idle = 0; hints++; }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

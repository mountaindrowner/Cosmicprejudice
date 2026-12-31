// Chapter XIII: The Third Sheet. A plan of the ground floor, in which the lines are not all at the same depth. There is a way down it.
'use strict';
GAMES.plan = onWin => {
  const INK = '#4a3420', WET = '#1c2a3a', CX = 108, CY = 176;
  // where the paper has to be for each: [x, y]; and what the architect has written in the margin
  const SHEETS = [
    { at: [-34, 16], see: 'A door.', rooms: [['Breakfast-room', 16, 74, 74, 42], ['China', 138, 74, 62, 40], ['Mr. Darcy\u2019s boots', 16, 232, 74, 38], ['Not a cupboard', 128, 232, 72, 32]], note: 'The door is to be kept shut.' },
    { at: [44, -26], see: 'A stair, behind the wall.', rooms: [['Music-room', 16, 74, 58, 40], ['Coals', 156, 74, 44, 34], ['Carpet to here only', 34, 238, 74, 34]], note: 'The stair is not to scale.' },
    { at: [-58, -34], see: 'It goes down from this side.', false_: [34, 22], rooms: [['Cellar', 16, 74, 48, 34], ['Cellar', 152, 74, 48, 34], ['Cellar', 40, 236, 48, 32], ['Not on the plan', 104, 236, 72, 32]], note: 'Damp.' },
    { at: [30, 48], see: 'Somebody has been down before.', rooms: [['', 16, 74, 48, 34], ['', 152, 74, 48, 34]], note: 'Here I put down my pen.' },
  ];
  let n = 0, k = 'look', t = 0, d = [0, 0], v = [0, 0], from = null, wrong = 0, layers = [], close = 0, dwell = 0, idle = 0, deep = 0, big = 0, moved = 0, tick = 0, order = 0, fooled = 0, held_ = 0;
  const S = () => SHEETS[n], C = Chat();
  // ---- drawing with a pen. Every sheet is made once, a layer to each depth
  function pen(f) { const c = document.createElement('canvas'); c.width = (W + 160) * 2; c.height = (H + 160) * 2; const g = c.getContext('2d'); g.scale(2, 2); g.translate(80, 80); g.lineCap = 'round'; f(g); return c; }
  const shade = c => { const s = document.createElement('canvas'); s.width = c.width / 2; s.height = c.height / 2; const g = s.getContext('2d'); g.drawImage(c, 0, 0, s.width, s.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, s.width, s.height); return s; }; // what it throws on the paper
  let grove = null; const GROVE = () => { const im = IMG.hs_grove; if (grove || !im) return grove; let a = im, w = 180, h = 320, x = 20, y = 60; for (const k of [90, 45, 23, 60]) { const c = document.createElement('canvas'), H2 = Math.round(k * 16 / 9); c.width = k; c.height = H2; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(a, x, y, w, h, 0, 0, k, H2); a = c; x = y = 0; w = k; h = H2; } return grove = a; }; // the trees she is walking under, too near the eye to be sharp
  const wob = (g, x1, y1, x2, y2, w = 1, c = INK, a = 1) => { const m = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 9)); g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); for (let q = 0; q <= m; q++) { const u = q / m, j = q && q < m ? .45 : 0; g[q ? 'lineTo' : 'moveTo'](lerp(x1, x2, u) + rnd(-j, j), lerp(y1, y2, u) + rnd(-j, j)); } g.stroke(); g.globalAlpha = 1; };
  const poly = (g, p, fill, w = 1, c = INK) => { if (fill) { g.fillStyle = fill; g.beginPath(); p.forEach(([x, y], q) => g[q ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); } if (w) p.forEach((a, q) => { const b = p[(q + 1) % p.length]; wob(g, a[0], a[1], b[0], b[1], w, c); }); };
  const hatch = (g, x, y, w, h, s = 4, a = .4) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let q = -h; q < w; q += s) wob(g, x + q, y + h, x + q + h, y, .6, INK, a); g.restore(); };
  function room(g, name, x, y, w, h) { for (const o of [0, 3]) poly(g, [[x + o, y + o], [x + w - o, y + o], [x + w - o, y + h - o], [x + o, y + h - o]], null, o ? .5 : 1.3); if (name) { g.fillStyle = INK; g.font = 'italic 10.5px Fell, serif'; g.textAlign = 'center'; const L = wrap(name, w - 9, { size: 10.5, italic: true }); L.forEach((l, q) => g.fillText(l, x + w / 2, y + h / 2 + 3.5 + (q - (L.length - 1) / 2) * 11)); } }
  // step s of N, going down to the right and into the paper: each is darker, and wetter
  const UN = N => 58 / N, iso = (N, a, b, z) => { const u = UN(N), w = N * .62; return [CX + (a - (b - w / 2) - N / 2) * u * .92, CY + 6 + (a + b - (N + w) / 2) * u * .5 - (z - N / 2) * u * .78]; };
  function step(g, s, N, wet) { const I = (a, b, z) => iso(N, a, b, z), w = N * .62, z = N - s, u = s / N, ink = wet ? WET : INK, c = (l, k = 1) => `rgb(${Math.round((l - u * 120) * k)},${Math.round((l - 14 - u * 116) * k)},${Math.round((l - 46 - u * 84) * k)})`;
    poly(g, [I(s, w, z), I(s + 1, w, z), I(s + 1, w, -.4), I(s, w, -.4)], c(196), .8, ink); poly(g, [I(s + 1, 0, z), I(s + 1, w, z), I(s + 1, w, z - 1), I(s + 1, 0, z - 1)], c(164), .9, ink); poly(g, [I(s, 0, z), I(s + 1, 0, z), I(s + 1, w, z), I(s, w, z)], c(240), 1.1, ink);
    for (let q = .5; q < w; q += .42) { const [x1, y1] = I(s + 1, q, z), [x2, y2] = I(s + 1, q, z - 1); wob(g, x1, y1, x2, y2, .5, ink, .4); } const [mx, my] = I(s + .5, w / 2, z); g.fillStyle = `rgba(24,16,16,${.10 + u * .14})`; g.beginPath(); g.ellipse(mx, my, UN(N) * 1.05, UN(N) * .34, 0, 0, 7); g.fill(); } // much worn in the middle
  function doorPart(g, part) { const x = CX - 24, y = CY - 46, w = 48, h = 92;
    if (part === 0) { poly(g, [[x - 8, y + h], [x - 8, y - 6], [x, y - 6], [x, y + h]], '#d8c69c', 1.2); hatch(g, x - 8, y - 6, 8, h + 6, 3); }
    if (part === 1) { poly(g, [[x + w, y + h], [x + w, y - 6], [x + w + 8, y - 6], [x + w + 8, y + h]], '#d8c69c', 1.2); hatch(g, x + w, y - 6, 8, h + 6, 3); }
    if (part === 2) { poly(g, [[x - 13, y - 6], [x + w + 13, y - 6], [x + w + 9, y - 16], [CX, y - 27], [x - 9, y - 16]], '#d8c69c', 1.3); hatch(g, x - 6, y - 14, w + 12, 7, 4, .5); }
    if (part === 3) { poly(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#7c6242', 1.2); for (const [a, b, c, e] of [[6, 7, 15, 30], [27, 7, 15, 30], [6, 45, 15, 38], [27, 45, 15, 38]]) poly(g, [[x + a, y + b], [x + a + c, y + b], [x + a + c, y + b + e], [x + a, y + b + e]], '#8d7150', .9); g.fillStyle = '#d8b450'; g.beginPath(); g.arc(x + w - 4, y + h / 2 + 2, 2.4, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = .7; g.stroke(); } }
  const PRINT = (() => { const c = document.createElement('canvas'); c.width = 60; c.height = 96; const g = c.getContext('2d'); g.translate(28, 46); g.scale(2.5, 2.5); g.fillStyle = '#16324c'; const o = (a, b, rx, ry, r = 0) => { g.beginPath(); g.ellipse(a, b, rx, ry, r, 0, 7); g.fill(); };
    o(0, 11, 4.2, 5.2); o(2.2, 3.4, 2.2, 7.4, .12); o(.6, -4.6, 5.9, 4.8, -.25); o(-4.2, -13, 2.3, 2.9, -.1); o(-.4, -14.2, 1.6, 2.1); o(2.6, -13.2, 1.4, 1.8, .2); o(5, -11.4, 1.2, 1.6, .3); o(6.9, -9, 1, 1.3, .4);
    const d = g.getImageData(0, 0, 60, 96); for (let q = 0; q < 60 * 96; q++) { const a = d.data[q * 4 + 3], x = q % 60, y = q / 60 | 0; d.data[q * 4 + 3] = a > 130 ? ((x + y) % 2 ? 235 : 200) : 0; } g.putImageData(d, 0, 0); return c; })();
  function print(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.imageSmoothingEnabled = false; g.scale(s / 2.5, s / 2.5); g.drawImage(PRINT, -28, -46); g.restore(); } // a wet mark, and nothing but a mark
  function make() { // [depth, picture, is it part of what is to be found]
    const s = S(), L = [], put = (z, f, part = 1) => { const c = pen(f); L.push({ z, c, part, sh: part && shade(c) }); };
    put(0, g => { poly(g, [[8, 66], [W - 8, 66], [W - 8, 290], [8, 290]], null, 2); poly(g, [[12, 70], [W - 12, 70], [W - 12, 286], [12, 286]], null, .7); s.rooms.forEach(r => room(g, ...r)); }, 0);
    if (n === 0) { put(.35, g => doorPart(g, 3)); put(-.45, g => doorPart(g, 0)); put(.95, g => doorPart(g, 1)); put(-.95, g => doorPart(g, 2)); }
    if (n === 1) { const N = 6; for (const [z, q] of [[1.05, 2], [.7, 1], [.4, 0]]) put(z, g => { for (let i = 0; i < N; i++) if (i % 3 === q) step(g, i, N); }); put(-.75, g => { const a = CX - 40, b = CX + 46, y = CY - 52, h = 98; for (const [x, w] of [[a - 38, 38], [b, 38]]) { poly(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#d2c096', 1.4); hatch(g, x, y, w, h, 5, .5); } poly(g, [[a - 38, y - 15], [b + 38, y - 15], [b + 38, y], [a - 38, y]], '#d2c096', 1.4); hatch(g, a - 38, y - 15, b - a + 76, 15, 5, .5); }); }
    if (n === 2) { const N = 8, z = [1.0, -.7, .5, -1.05, .8, -.4, 1.15, -.85]; for (const q of [0, 1, 2, 3, 4, 5, 6, 7]) put(z[q], g => step(g, q, N, q > 3)); }
    if (n === 3) { const N = 5; for (const [z, q] of [[.55, 1], [-.5, 0]]) put(z, g => { for (let i = 0; i < N; i++) if (i % 2 === q) step(g, i, N, 1); }); put(1.1, g => { g.save(); g.beginPath(); g.rect(0, 0, W, 253); g.clip(); print(g, CX + 26, 252, 1.0, .16); g.restore(); }); put(-1.0, g => { g.save(); g.beginPath(); g.rect(0, 253, W, 100); g.clip(); print(g, CX + 26, 252, 1.0, .16); g.restore(); }); }
    layers = L; }
  const off = () => Math.hypot(d[0] - S().at[0], d[1] - S().at[1]);
  // the sheet is held by its two lower corners: the arms come up from below, the fingers are behind it and the thumbs before
  const hands = n => { img(n, -14, 270, { s: .8 }); img(n, W + 14 - (IMG[n] ? IMG[n].width : 96) * .8, 270, { s: .8, flip: true }); };
  const cfg = {
    id: 'plan', title: 'The Third Sheet', music: 'collins', amb: 'wind', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Mr. Darcy has sent Elizabeth a plan of his house. There is a room drawn under it. Find the way down.', rows: [
      [(x, y, q) => { iconPaper(x, y); const u = Math.sin(q * 1.6) * 6; ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 1; for (let j = 0; j < 4; j++) ctx.strokeRect(x - 13 + j * 4 + u * (j % 2 ? 1 : -1), y - 12 + j * 6, 16, 4); ctx.restore(); glove(x + 10 + u, y + 6, 1, .5); }, 'DRAG the paper about. Some of the lines are DEEPER than others.'],
      [(x, y) => { iconPaper(x, y); ctx.save(); ctx.translate(x - CX * .42, y - CY * .42); ctx.scale(.42, .42); for (let j = 0; j < 6; j++) step(ctx, j, 6); ctx.restore(); }, 'Find the place where the pieces make one thing.'],
      [(x, y, q) => { iconPaper(x, y); ctx.save(); ctx.fillStyle = '#241c18'; ctx.fillRect(x - 9, y - 14, 18, 26); ctx.strokeStyle = INK; ctx.strokeRect(x - 9, y - 14, 18, 26); ctx.restore(); tapping(x + 2, y + 2, q); }, 'Then TAP it, and go down.'],
    ] },
    hint: 'Move the paper slowly. The pieces come together from all sides at once.',
    winText: 'She turned it over. The back was dry and smooth. She turned it back again, and there was only the ground floor.',
    score: { hi: false, marks: [4, 1], how: 'do not tap what is not there.', get: () => ({ v: wrong, text: wrong ? `Four sheets down, and ${wrong === 1 ? 'one step' : wrong + ' steps'} that ${wrong === 1 ? 'was' : 'were'} not there` : 'Four sheets down, and never a false step' }) },
    init(G) { make(); G.dbg = () => ({ n, k, t, d: [...d], at: S().at, off: off(), wrong }); },
    update(G, dt) {
      const held = inp.down && inp.grace <= 0; if (inp.tap) held_ = 0; else if (held) held_ += dt; t += dt; tick -= dt; close = lerp(close, clamp(1 - off() / 26, 0, 1), Math.min(1, dt * 8)); C.update(dt);
      if (k === 'look') { idle += dt;
        if (inp.tap || !from && held) from = [inp.x, inp.y, d[0], d[1], G.t]; if (!held && !inp.rel) from = null;
        const kx = inp.keys ? (inp.keys.ArrowRight ? 1 : 0) - (inp.keys.ArrowLeft ? 1 : 0) : 0, ky = inp.keys ? (inp.keys.ArrowDown ? 1 : 0) - (inp.keys.ArrowUp ? 1 : 0) : 0;
        if (from && held) { const nx = from[2] + (inp.x - from[0]) * .8, ny = from[3] + (inp.y - from[1]) * .8; v = [(nx - d[0]) / Math.max(dt, .008), (ny - d[1]) / Math.max(dt, .008)]; d = [nx, ny]; if (Math.hypot(inp.x - from[0], inp.y - from[1]) > 6) moved = 1; }
        else { if (kx || ky) { d[0] += kx * 34 * dt; d[1] += ky * 34 * dt; moved = 1; } v = v.map(q => q * Math.exp(-dt * 7)); d = [d[0] + v[0] * dt, d[1] + v[1] * dt]; }
        d = [clamp(d[0], -74, 74), clamp(d[1], -64, 64)]; if (Math.hypot(...v) > 40 && tick <= 0) { tick = .24; AU.sfx('rustle', .16, 1.3); }
        const o = off(), slow = Math.hypot(...v) < 60; if (o < 11 && slow) { const u = Math.min(1, dt * 5); d = [lerp(d[0], S().at[0], u), lerp(d[1], S().at[1], u)]; if (from) from = [inp.x, inp.y, d[0], d[1], from[4]]; dwell += dt; if (dwell > .3) { d = [...S().at]; v = [0, 0]; k = 'found'; t = 0; from = null; AU.sfx('good', .9, 1 + n * .1); AU.sfx('creakstep', .7, .8); cheer(S().see, W / 2, 96, n + 2); burst(CX, CY, 18, '#ffe0a0'); G.learned(); } } else dwell = 0;
        const F = S().false_; if (F && !fooled && Math.hypot(d[0] - F[0], d[1] - F[1]) < 8) { fooled = 1; pop('That one goes up.', W / 2, 96, '#ffe0a0', 1.2); }
        if (inp.rel && Math.hypot(inp.x - inp.sx, inp.y - inp.sy) < 6 && inp.y > 64 && inp.y < 292 && moved && close < .2 && held_ < .4 && Math.hypot(...v) < 20) { wrong++; pop(pick(['Only ink.', 'That is the floor.', 'Not there.']), clamp(inp.x, 40, W - 40), inp.y - 12, '#7a2a1a', 1.1); AU.sfx('ui_bad', .5); } }
      else if (k === 'found') { if (tapped() && t > .35 || t > 9) { k = 'down'; t = 0; AU.sfx(n ? 'stairs' : 'hatch', .9); AU.sfx('deep', .6, 1 + n * -.08); } else if (t > 1 && n === 3 && !order) { order = 1; G.after(.6, () => { AU.sfx('squelch', .9, .6); shake(1.5, .3); }); } }
      else if (k === 'down') { if (n === 3) { if (t > .2) { k = 'other'; t = 0; } } else if (t > 1.25) { n++; make(); d = [0, 0]; v = [0, 0]; k = 'look'; t = 0; idle = 0; dwell = 0; close = 0; if (n === 2) C.say('ELIZ', 'It goes a good deal farther than the paper does.'); } }
      else if (k === 'other') { if (t > .9 && !big) { big = 1; AU.sfx('squelch', 1, .5); AU.sfx('deep', .9); shake(2, .4); C.say('ELIZ', 'And somebody came up.'); } if (t > 4.4) return G.win(); }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), fnd = k !== 'look', w = k === 'down' && n < 3 ? ease(clamp(t / 1.2, 0, 1)) : 0;
      rect(0, 0, W, H, '#2a2f22'); const gr = GROVE(); if (gr) { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(gr, 0, 0, W, H); ctx.restore(); rect(0, 0, W, H, '#141a10', .42); } for (let q = 0; q < 9; q++) softly((q * 57 + 20) % W, (q * 91) % H + Math.sin(T * .6 + q) * 5, 34, 22, '210,220,140', .07); // leaves over her head, moving
      const px = d[0] * .10, py = d[1] * .10; ctx.save(); ctx.translate(px, py);
      softly(CX + 6, 184, 130, 170, '0,0,0', .5); hands('pl_hold'); paper(3, 34, W - 6, 280); ctx.fillStyle = 'rgba(120,90,50,.16)'; ctx.fillRect(3, 126, W - 6, 1); ctx.fillRect(3, 220, W - 6, 1); ctx.fillRect(CX - .5, 34, 1, 280); if (n) { ctx.fillStyle = `rgba(60,80,96,${n * .055})`; ctx.fillRect(3, 34, W - 6, 280); }
      ctx.save(); ctx.beginPath(); ctx.rect(3, 34, W - 6, 280); ctx.clip();
      if (w) { ctx.translate(CX, CY); ctx.scale(1 + w * w * 5, 1 + w * w * 5); ctx.translate(-CX - w * 6, -CY - w * 6); }
      const at = S().at, sh = .5 + .5 * Math.sin(TIME * 5); if (fnd) softly(CX, CY + 4, 78, 80, '255,200,110', .28 + .12 * sh);
      for (const L of layers) { const o = L.part ? [(d[0] - at[0]) * L.z, (d[1] - at[1]) * L.z] : [0, 0], a = L.part ? 1 : fnd ? .3 : .62; ctx.save(); ctx.globalAlpha = a; if (L.part && !fnd) { ctx.save(); ctx.globalAlpha = .13; ctx.drawImage(L.sh, -80 + o[0] + 1.5 + L.z * 2.5, -80 + o[1] + 3 + L.z * 1.5, W + 160, H + 160); ctx.restore(); } ctx.drawImage(L.c, -80 + o[0], -80 + o[1], W + 160, H + 160); ctx.restore(); }
      if (n === 3 && fnd) footmarks(T);
      if (S().note) txt(S().note, CX, 304, { align: 'center', size: 12, italic: true, color: n > 1 ? WET : INK, a: .85 });
      ctx.restore(); hands('pl_thumb'); if (w) rect(-10, -10, W + 20, H + 20, '#0b0b10', clamp(w * 1.7 - .7, 0, 1)); ctx.restore();
      if (k === 'look' && t < .5 && n) rect(0, 0, W, H, '#0b0b10', 1 - t * 2);
      if (G.state !== 'play') return; count(`Sheet ${n + 1} of 4`, 8);
      if (C.now) C.draw(8, H - 42, W - 16); const say = s => alarm(s, 32, { fill: '#33291a', color: '#ffe6b0' });
      if (k === 'found') { say(n === 3 ? 'TAP the foot-print.' : n ? 'TAP the stair, and go down.' : 'TAP the door, and go in.'); if (t > .7) tapping(n === 3 ? CX + 28 : CX + 4, n === 3 ? 252 : CY + 6, TIME); }
      else if (k === 'look') { if (close > .2) { say(close > .62 ? 'There... hold it there.' : 'Nearly. Slowly, now...'); } else if (!moved) { say('DRAG the paper about.'); coach('drag', CX - 30, 200, CX + 34, 178); } else if (idle < 5 || n === 0) say(['Make the pieces into a DOOR.', 'Make the pieces into a STAIR.', 'Make the pieces into a STAIR.', 'Make the pieces into a FOOT-PRINT.'][n]);
        if (moved && idle > 16 / G.kind && close < .2 && !inp.down) { const a = Math.atan2(at[1] - d[1], at[0] - d[0]); coach('drag', CX - Math.cos(a) * 26, CY - Math.sin(a) * 26, CX + Math.cos(a) * 34, CY + Math.sin(a) * 34); } }
    },
  };
  function footmarks(T) { const x = CX + 26, y = 252; if (k === 'other') { const u = clamp((t - .9) * 1.4, 0, 1); if (u > 0) { ctx.save(); ctx.globalAlpha = u * .85; print(ctx, CX - 34, 236, 2.5, Math.PI + .1); ctx.restore(); } } softly(x, y, 16, 24, '190,220,240', .12 + .1 * Math.sin(T * 3)); }
  function iconPaper(x, y) { paper(x - 25, y - 22, 50, 44); }
  return MiniGame(cfg, onWin);
};

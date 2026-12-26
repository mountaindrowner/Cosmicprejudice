// Bonus: Lady Lucas Deals. She lays a card; you answer it with one of your three. The better card wins; two wins out of three and you go through to the
// next room, where better means something else. Her next card is always to be seen in the bowl of the spoon, so there is something to plan.
'use strict';
GAMES.lucas = onWin => {
  const ROOMS = [
    { name: 'The nearest room', rule: 'The HIGHER card wins.', news: ['The higher card wins.', 'A 9 beats a 6.'], ex: [{ v: 9, s: 0 }, { v: 6, s: 2 }], mode: 'high' },
    { name: 'The next room', rule: 'HIGHER wins. The RIBBON beats all.', news: ['The higher card wins.', 'But the RIBBON beats every other card.'], ex: [{ v: 'R', s: 0 }, { v: 10, s: 2 }], mode: 'high', ribbon: true },
    { name: 'The room after that', rule: 'In here the LOWER card wins.', news: ['Everything is the other way about.', 'In here the LOWER card wins.'], ex: [{ v: 2, s: 1 }, { v: 9, s: 3 }], mode: 'low' },
    { name: 'The furthest room', rule: 'HIGHER wins. Play an 8 FIRST.', news: ['The higher card wins again.', 'If you have an 8, you must play it first.'], ex: [{ v: 8, s: 3 }], mode: 'high', eight: true },
  ];
  const SUITS = ['\u2665', '\u2666', '\u2660', '\u2663'], CW = 48, CH = 64;
  let voicedRoom = -1, room = 0, candles = 2, hand = [], hers = [], trick = 0, mine = 0, theirs = 0, shown = null, played = null, phase = 'news', T = 0, smoke = [], counters = 0, verdict = null, results = [], flying = [], run = 0;
  let easy = 1; // after a loss, kinder hands
  const beats = (a, b, r) => { if (r.ribbon && a.v === 'R') return true; if (r.ribbon && b.v === 'R') return false; return r.mode === 'low' ? a.v < b.v : a.v > b.v; };
  const card = (v, s) => ({ v, s: s === undefined ? rint(0, 3) : s }), nm = c => c.v === 'R' ? 'The ribbon' : c.v === 8 ? 'An 8' : 'A ' + c.v, low = c => c.v === 'R' ? 'the ribbon' : c.v === 8 ? 'an 8' : 'a ' + c.v;
  // a fair deal: some way of playing wins the first two, and some way loses the room
  function deal() {
    const r = ROOMS[room];
    for (let tries = 0; tries < 400; tries++) {
      const vals = []; while (vals.length < 6) { const v = rint(1, 10); if (!vals.includes(v)) vals.push(v); }
      hers = vals.slice(0, 3).map(v => card(v)); hand = vals.slice(3).map(v => card(v));
      if (r.ribbon) { hers[rint(0, 2)] = card(10); hand[rint(0, 2)] = card('R', 0); }
      if (r.eight && !hand.some(c => c.v === 8) && !hers.some(c => c.v === 8)) hand[rint(0, 2)] = card(8);
      if (new Set(hers.concat(hand).map(c => c.v)).size < 6) continue; // no two cards alike, or neither would be the better
      let win = false, lose = false, ways = 0;
      for (const perm of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
        const e = hand.findIndex(c => c.v === 8); if (r.eight && e >= 0 && perm[0] !== e) continue;
        const w = perm.map((h, i) => beats(hand[h], hers[i], r)); if (w.filter(Boolean).length > 1) ways++; if (w[0] && w[1]) win = true; else if (w.filter(Boolean).length < 2) lose = true;
      }
      if (win && lose && (easy <= 1 || ways >= (easy > 1.3 ? 4 : 3))) break;
    }
    trick = mine = theirs = 0; shown = played = null; results = []; T = 0; hand.forEach(c => { c.used = false; });
  }
  const handRect = i => ({ x: W / 2 - 1.5 * CW - 10 + i * (CW + 10), y: 300, w: CW, h: CH }), HERS = { x: 78, y: 176 }, YOURS = { x: 150, y: 176 };
  function drawCard(c, x, y, o = {}) {
    ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a; ctx.translate(x + CW / 2, y + CH / 2); if (o.rot) ctx.rotate(o.rot); if (o.flip !== undefined) ctx.scale(Math.max(.03, Math.abs(1 - o.flip * 2)), 1); if (o.s) ctx.scale(o.s, o.s);
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = o.lift ? 5 : 2;
    if (o.back || o.flip < .5) { if (IMG.lu_back) ctx.drawImage(IMG.lu_back, -CW / 2, -CH / 2, CW, CH); ctx.restore(); return; }
    paper(-CW / 2, -CH / 2, CW, CH); ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(80,60,40,.65)'; ctx.lineWidth = .75; ctx.strokeRect(-CW / 2 + .5, -CH / 2 + .5, CW - 1, CH - 1); ctx.strokeStyle = 'rgba(120,90,50,.3)'; ctx.strokeRect(-CW / 2 + 3, -CH / 2 + 3, CW - 6, CH - 6);
    if (c.v === 'R') { img('lu_ribbon', -14, -17, {}); txt('Ribbon', 0, 25, { align: 'center', size: 9.5, sc: true, color: '#7a1828', shadow: false }); }
    else { const col = c.s < 2 ? '#a02828' : '#1e1810'; txt(String(c.v), 0, 5, { align: 'center', size: 30, color: col, shadow: false }); txt(SUITS[c.s], 0, 24, { align: 'center', size: 14, color: col, shadow: false }); txt(SUITS[c.s], -CW / 2 + 6, -CH / 2 + 12, { size: 8, color: col, shadow: false }); txt(SUITS[c.s], CW / 2 - 6, -CH / 2 + 12, { align: 'right', size: 8, color: col, shadow: false }); }
    if (o.dim) rect(-CW / 2, -CH / 2, CW, CH, '#0b0907', .5); ctx.restore();
    if (o.glow) { ctx.save(); ctx.strokeStyle = o.glow; ctx.lineWidth = 2; ctx.shadowColor = o.glow; ctx.shadowBlur = 8; ctx.strokeRect(x - 1, y - 1, CW + 2, CH + 2); ctx.restore(); }
  }
  // a real tablespoon on the baize, with her next card held up in the bowl of it
  function drawSpoon(c, t) {
    const x = 5, y = 166; ctx.save(); ctx.globalAlpha = .4; ctx.filter = 'brightness(0)'; img('lu_spoon', x + 3, y + 3, { w: 41, h: 160 }); ctx.restore(); img('lu_spoon', x, y, { w: 41, h: 160 }); if (!c) return;
    // seen in the silver: the card bends to the bowl, takes its light and its scratches, and is lost towards the rim
    const m = mirrored(c), cx = x + 20.5, cy = y + 26.5; ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 15.6, 22, 0, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx + Math.sin(t * .9) * .5, cy + Math.cos(t * .7) * .3); ctx.imageSmoothingEnabled = true; ctx.drawImage(m, -15.6, -22, 31.2, 44); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 16.5, 23, 0, 0, Math.PI * 2); ctx.clip(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .5; img('lu_spoon', x, y, { w: 41, h: 160 });
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = .55; const g = ctx.createRadialGradient(cx - 6, cy - 13, 0, cx - 6, cy - 13, 9); g.addColorStop(0, '#f6f4ea'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 17, cy - 24, 34, 48); ctx.restore();
  }
  const MIR = {}; // card -> its picture in the bowl
  function mirrored(c) {
    const key = c.v + '/' + c.s; if (MIR[key]) return MIR[key];
    const w = 96, h = 136, a = document.createElement('canvas'), o = document.createElement('canvas'); a.width = o.width = w * 2; a.height = o.height = h * 2;
    const g = a.getContext('2d'), col = c.v === 'R' ? '#8a1828' : c.s < 2 ? '#8e1a1c' : '#15110c';
    g.scale(2, 2); g.fillStyle = 'rgba(38,40,30,.5)'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe6d0'; g.fillRect(13, 14, w - 26, h - 28); g.strokeStyle = 'rgba(110,84,50,.7)'; g.lineWidth = 1.5; g.strokeRect(18, 19, w - 36, h - 38);
    if (c.v === 'R') { if (IMG.lu_ribbon) g.drawImage(IMG.lu_ribbon, 23, 38, 50, 58); } else { g.fillStyle = col; g.textAlign = 'center'; g.font = '62px Fell, Georgia, serif'; g.fillText(String(c.v), w / 2, 78); g.font = '30px Fell, Georgia, serif'; g.fillText(SUITS[c.s], w / 2, 110); }
    const s = g.getImageData(0, 0, w * 2, h * 2), q = o.getContext('2d'), d = q.createImageData(w * 2, h * 2);
    for (let y = 0; y < h * 2; y++) for (let x = 0; x < w * 2; x++) {
      const nx = (x + .5) / w - 1, ny = (y + .5) / h - 1, r = nx * nx + ny * ny; if (r > 1) continue;
      const k = .78 + .42 * r, sx = Math.floor((nx * k + 1) * w), sy = Math.floor((ny * k + 1) * h); if (sx < 0 || sy < 0 || sx >= w * 2 || sy >= h * 2) continue;
      const i = (y * w * 2 + x) * 4, j = (sy * w * 2 + sx) * 4, lum = 1 - .34 * clamp(nx * .5 + ny * .7 + .2, 0, 1); d.data[i] = s.data[j] * lum; d.data[i + 1] = s.data[j + 1] * lum; d.data[i + 2] = s.data[j + 2] * lum * 1.02; d.data[i + 3] = s.data[j + 3] * .74 * clamp((1 - r) * 2.6, 0, 1);
    }
    q.putImageData(d, 0, 0); return MIR[key] = o;
  }
  const spoken = id => AU.say(id);

  const cfg = {
    id: 'lucas', title: 'Lady Lucas Deals', music: 'cards', amb: 'clock', pauseAt: [W - 15, 3],
    how: { goal: 'Lady Lucas is dealing at four tables, in four rooms, one beyond another. You are Elizabeth, asked to make up the game. Beat her in every room, and you may go home.', rows: [
      [(x, y, t) => { const c = (v, s, X, Y, o) => { ctx.save(); ctx.translate(X, Y); ctx.scale(.56, .56); drawCard(card(v, s), -CW / 2, -CH / 2, o); ctx.restore(); }; c(6, 2, x - 11, y - 2, { dim: true }); c(9, 0, x + 11, y - 2, {}); tapping(x + 14, y + 8, t); }, 'She plays a card. TAP one of yours that BEATS it.'],
      [(x, y) => { for (let i = 0; i < 3; i++) { ctx.save(); ctx.fillStyle = i < 2 ? '#d8a840' : '#2a2018'; ctx.strokeStyle = 'rgba(240,226,190,.7)'; ctx.beginPath(); ctx.arc(x - 15 + i * 15, y, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); if (i < 2) txt('\u2713', x - 15 + i * 15, y + 3.6, { align: 'center', size: 10, color: '#fff4dc', shadow: false }); } }, 'Win TWO out of three to pass. Each room has its own RULE.'],
      [(x, y, t) => { ctx.save(); ctx.translate(x - 25, y - 22); ctx.beginPath(); ctx.rect(0, 0, 50, 44); ctx.clip(); ctx.translate(4 - 5 * .85 + 3, -166 * .85 + 1); ctx.scale(.85, .85); drawSpoon(card(7, 1), t); ctx.restore(); }, 'The SPOON shows the card she will play next.'],
    ] },
    hint: 'Look in the SPOON before you play. Save your best card for her best card.',
    winText: 'Elizabeth rose from the table four rooms ahead of the company. In the nearest room, Lady Lucas said it had been a very pleasant rubber.',
    composureBar: false,
    score: { hi: true, marks: [10, 14], how: 'win the first two cards in every room.', get: () => ({ v: counters, text: `${counters} counters won, of 16` }) },
    near: () => `She had got as far as room ${room + 1} of 4.`,
    init(G) { easy = G.kind; deal(); G.dbg = r => { if (r !== undefined) { room = r; deal(); phase = 'news'; voicedRoom = -1; } return { room, candles, hand, hers, trick, phase, shown, mode: ROOMS[room].mode, ribbon: !!ROOMS[room].ribbon, eight: !!ROOMS[room].eight, handAt: hand.map((_, i) => [handRect(i).x + CW / 2, handRect(i).y + CH / 2]) }; }; },
    update(G, dt) {
      T += dt; smoke.forEach(s => { s.t += dt; s.y -= dt * 10; }); smoke = smoke.filter(s => s.t < 2); flying.forEach(f => { f.t += dt; if (f.t > .55 && !f.in) { f.in = true; AU.sfx('counter', .5, 1 + (f.i || 0) * .08); } }); flying = flying.filter(f => f.t < .6);
      const r = ROOMS[room];
      if (phase === 'news') { if (voicedRoom !== room && T > .25) { voicedRoom = room; spoken('g_ll_' + (room + 1)); AU.sfx('page', .5); } if (T > .6 && tapped()) { phase = 'her'; T = 0; AU.sfx('ui_tap', .4); } }
      else if (phase === 'her' && T > .3) { shown = hers[trick]; AU.sfx('cardput', .7); phase = 'you'; T = 0; }
      else if (phase === 'you' && T > .3 && tapped()) {
        const forced = r.eight ? hand.findIndex(c => !c.used && c.v === 8) : -1;
        hand.forEach((c, i) => {
          if (c.used || played || !inRect(inp.x, inp.y, grow(handRect(i), 4))) return;
          if (forced >= 0 && i !== forced) { oops('Your 8 first', W / 2, 270); return; }
          c.used = true; played = c; c.from = handRect(i); AU.sfx('cardturn', .8); phase = 'judge'; T = 0;
        });
      } else if (phase === 'judge' && T > .45) {
        const won = beats(played, shown, r), a = won ? played : shown, b = won ? shown : played; results.push(won); trick++; phase = 'after'; T = 0;
        const why = a.v === 'R' ? `The ribbon beats ${low(b)}.` : `${nm(a)} ${r.mode === 'low' ? 'is lower than' : 'beats'} ${low(b)}.`;
        verdict = { won, why }; AU.sfx('cardput', .6, .8);
        if (won) { mine++; G.learned(); const n = mine === 2 && !theirs ? 3 : 1; counters += n; cheer('', YOURS.x + CW / 2, YOURS.y + CH / 2, run++); for (let i = 0; i < n; i++) flying.push({ x: YOURS.x + CW / 2, y: YOURS.y + 30, t: -i * .12, i }); if (n > 1) verdict.why += ' Two at once: a prize!'; }
        else { theirs++; run = 0; AU.sfx('wrong', .8); shake(.6, .15); if (theirs === 1) spoken('g_ll_lose'); }
      } else if (phase === 'after' && (T > (verdict.won ? 1.5 : 2.3) || T > .5 && tapped())) {
        shown = played = null; verdict = null;
        if (mine >= 2) {
          if (room + 1 >= ROOMS.length) { phase = 'done'; spoken('g_ll_win'); G.win(); return; }
          phase = 'go'; T = 0; grand('You win the room.', 'On to the next.', 214); spoken(room ? 'g_ll_win' : 'g_ll_on');
        } else if (theirs >= 2) {
          candles--; counters = Math.max(0, counters - 2); smoke.push({ x: candles === 1 ? W - 42 : W - 22, y: 104, t: 0 }); AU.sfx('candle', .8);
          if (candles <= 0) { phase = 'done'; G.fail('The last candle went out. Lady Lucas went on dealing, by feel.'); return; }
          phase = 'again'; T = 0;
        } else { phase = 'her'; T = 0; }
      } else if (phase === 'go' && T > 2.2) { room++; AU.sfx('doorshut', .5, .8); deal(); phase = 'news'; T = 0; }
      else if (phase === 'again' && T > .6 && tapped()) { deal(); phase = 'her'; T = 0; }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), r = ROOMS[room], TY = 122, play = G.state === 'play', talk = speaking('LADYL');
      // the room behind her, then Lady Lucas across the table, then the near part of the table, which runs down towards Elizabeth
      const back = IMG.hs_drawing || IMG.hall; rect(0, 0, W, TY + 10, '#1a120c'); if (back) { ctx.save(); ctx.globalAlpha = .55; ctx.drawImage(back, 20, 20 + room * 14, 176, 110, 0, 0, W, TY + 14); ctx.restore(); }
      ctx.save(); if (room >= 2) ctx.filter = `brightness(${1 - (room - 1) * .13})`; const lim = IMG['port/LADYL_' + (talk || 'rest')] || IMG['port/LADYL'];
      if (lim) ctx.drawImage(lim, W / 2 - 56, 30 + (talk ? Math.sin(t * 9) * .5 : Math.sin(t * 1.2) * .4), 112, 112); else img('lucas_bust', W / 2 - 51, 30, { s: .8 }); ctx.restore();
      if (IMG.baize_plain) ctx.drawImage(Live.get('baize_plain', t), 0, TY - 8, W, H); else rect(0, TY, W, H, '#1e3a24');
      rect(0, 0, W, H, '#050403', .06 + room * .09);
      if (talk) speakRings(W / 2 + 20, 92, 14);
      drawCandle(W - 42, 106, candles >= 2, t); drawCandle(W - 22, 106, candles >= 1, t); smoke.forEach(s => rect(s.x - 1, s.y, 2, 2, '#bbb', .5 * (1 - s.t / 2)));
      rect(0, 0, W, 35, '#0b0907', .88); txt(`Room ${room + 1} of 4`, 8, 13, { size: 10.5, sc: true, color: GOLD }); img('lu_counter', 122, 2, { w: 19, h: 13 }); txt(counters + ' won', 145, 13, { size: 10.5, sc: true, color: '#ffe0a0' });
      txt(r.rule, 8, 29, { size: Math.min(13, 13 * 202 / measure(r.rule, { size: 13, italic: true })), italic: true, color: '#fff0d0' });
      if (G.state === 'intro') return;
      // the last thing she said
      const line = AU.voice && /^g_ll/.test(AU.voice.id || '') ? ((DATA.script.game_lines || {})[AU.voice.id] || [])[1] : ''; if (line) { const ls = even('\u201c' + line + '\u201d', 194, { size: 11, italic: true }); rect(6, 124, W - 12, ls.length * 13 + 6, '#0b0907', .78); ls.forEach((l, i) => txt(l, W / 2, 136 + i * 13, { align: 'center', size: 11, italic: true, color: '#ffeccc' })); }
      // best of three, and who has had them
      const lab = (s, x) => txt(s, x, 172, { align: 'center', size: 11, sc: true, color: '#e8dcc0', halo: true }); lab('Hers', HERS.x + CW / 2); lab('Yours', YOURS.x + CW / 2);
      for (const p of [HERS, YOURS]) { ctx.save(); ctx.strokeStyle = 'rgba(240,226,190,.28)'; ctx.setLineDash([3, 3]); ctx.lineWidth = .8; ctx.strokeRect(p.x + .5, p.y + .5, CW - 1, CH - 1); ctx.restore(); }
      txt('First to win two', W / 2 + 30, 253, { align: 'center', size: 10.5, sc: true, color: '#e8dcc0', halo: true });
      for (let i = 0; i < 3; i++) { const x = W / 2 + 10 + i * 18, y = 265, v = results[i]; ctx.save(); ctx.fillStyle = v === undefined ? 'rgba(10,8,6,.5)' : v ? '#d8a840' : '#7a3a2c'; ctx.strokeStyle = 'rgba(240,226,190,.6)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); if (v !== undefined) txt(v ? '\u2713' : '\u2717', x, y + 3.4, { align: 'center', size: 9, color: '#fff4dc', shadow: false }); }
      const after = phase === 'after' && verdict;
      if (shown) { const k = phase === 'you' ? clamp(T / .3, 0, 1) : 1; drawCard(shown, lerp(W / 2 - CW / 2, HERS.x, easeOut(k)), lerp(100, HERS.y, easeOut(k)), { flip: k, dim: after && verdict.won, glow: after && !verdict.won ? '#ff9a80' : 0 }); }
      if (played) { const k = phase === 'judge' ? easeOut(clamp(T / .22, 0, 1)) : 1, f = played.from; drawCard(played, lerp(f.x, YOURS.x, k), lerp(f.y, YOURS.y, k), { rot: (1 - k) * .3, dim: after && !verdict.won, glow: after && verdict.won ? '#ffe080' : 0 }); }
      if (shown && !played && phase === 'you') txt('?', YOURS.x + CW / 2, YOURS.y + 42, { align: 'center', size: 26, italic: true, color: '#ffe8b0', a: .4 + .3 * Math.sin(t * 5) });
      // the spoon, and what is in it
      if (phase !== 'news' && phase !== 'done' && phase !== 'go') { const k = trick + (phase === 'you' || phase === 'judge' ? 1 : 0), nx = phase === 'again' ? null : hers[k]; drawSpoon(k < 3 && nx, t); if (k < 3 && nx) { rect(3, 226, 48, 28, '#0b0907', .85); txt('Her next', 27, 238, { align: 'center', size: 11, italic: true, color: '#ffe8c0' }); txt('card', 27, 250, { align: 'center', size: 11, italic: true, color: '#ffe8c0' }); } }
      // your three
      const forced = r.eight ? hand.findIndex(c => !c.used && c.v === 8) : -1, teach = phase === 'you' && shown && (G.teach || trick === 0 && mine + theirs === 0 && room < 3), choose = phase === 'you';
      if (phase !== 'news' && phase !== 'go' && phase !== 'again') hand.forEach((c, i) => { if (c.used) return; const q = handRect(i), good = teach && beats(c, shown, r) && (forced < 0 || i === forced), hot = inp.down && inRect(inp.x, inp.y, q); drawCard(c, q.x, q.y - (choose ? (hot ? 6 : good ? 2 + Math.sin(t * 5) * 2 : 0) : 0), { dim: forced >= 0 && i !== forced && choose, lift: hot, glow: good ? `rgba(255,224,128,${.55 + .35 * Math.sin(t * 5)})` : 0 }); });
      if (!play) return;
      if (phase === 'you') {
        const any = hand.some(c => !c.used && beats(c, shown, r)), say = forced >= 0 ? 'You have the 8. Play it first.' : teach ? any ? `Tap a card ${r.mode === 'low' ? 'LOWER' : 'HIGHER'} than ${low(shown)}` + (r.ribbon && hand.some(c => c.v === 'R' && !c.used) ? ', or the ribbon' : '') : 'None of yours can win. Lose your worst.' : any ? 'Tap a card to answer hers' : 'None of yours can win. Lose your worst.';
        tag(say, W / 2, 291, { size: 12, color: '#ffe8c0' }); if (G.teach) { const i = hand.findIndex(c => !c.used && beats(c, shown, r)); if (i >= 0) { const q = handRect(i); coach('tap', q.x + CW / 2, q.y + 30); } }
      }
      if (after) { const v = verdict, a = clamp(T * 8, 0, 1), s = 1 + .4 * Math.pow(1 - a, 2), col = v.won ? '#a8dc90' : '#ff9a80'; rect(0, 276, W, 44, v.won ? '#10180d' : '#210d09', .94 * a); rect(0, 276, W, 1, col, a); rect(0, 319, W, 1, col, a); ctx.save(); ctx.translate(W / 2, 294); ctx.scale(s, s); txt(v.won ? '\u2713 You win this one' : '\u2717 She wins this one', 0, 0, { align: 'center', size: 15, italic: true, color: col, a }); ctx.restore(); txt(v.why, W / 2, 311, { align: 'center', size: 11.5, italic: true, color: '#fff0d4', a }); }
      for (const f of flying) { if (f.t < 0) continue; const k = ease(clamp(f.t / .55, 0, 1)); img('lu_counter', lerp(f.x, 142, k) - 15, lerp(f.y, 8, k) - 11 - Math.sin(k * Math.PI) * 20, { s: 1 - k * .4 }); }
      // the rule of the room, before anything else
      const sheet = (h, y) => { rect(0, 0, W, H, '#060403', .5 * clamp(T * 5, 0, 1)); ctx.save(); ctx.shadowColor = '#000'; ctx.shadowBlur = 12; paper(14, y, W - 28, h); ctx.restore(); };
      if (phase === 'news') {
        const y = 164 - (1 - easeOut(clamp(T * 4, 0, 1))) * 12; sheet(172, y); txt(r.name, W / 2, y + 19, { align: 'center', size: 11, sc: true, color: '#8a2a1a', shadow: false });
        const n = r.ex.length, x0 = W / 2 - (n > 1 ? CW + 22 : CW / 2); r.ex.forEach((c, i) => drawCard(c, x0 + i * (CW + 44), y + 30 + (i ? 5 : 0), { dim: i > 0, glow: i ? 0 : '#e0a030' })); if (n > 1) txt('beats', W / 2, y + 66, { align: 'center', size: 11, italic: true, color: '#5a3a1a', shadow: false });
        r.news.forEach((l, i) => txt(l, W / 2, y + 119 + i * 16, { align: 'center', size: Math.min(13.5, 13.5 * 174 / measure(l, { size: 13.5, italic: true })), italic: true, color: '#24160a', shadow: false })); if (T > .6) txt('Tap to play', W / 2, y + 161, { align: 'center', size: 12, sc: true, color: '#6a4a2a', shadow: false, a: .6 + .4 * Math.sin(t * 5) });
      }
      if (phase === 'again') { sheet(106, 172); txt('She wins the room', W / 2, 194, { align: 'center', size: 14, sc: true, color: '#8a2a1a', shadow: false }); even('One of your two candles has gone out. Lady Lucas did not seem to notice. Try this room again.', 172, { size: 12, italic: true }).forEach((l, i) => txt(l, W / 2, 213 + i * 14.5, { align: 'center', size: 12, italic: true, color: '#24160a', shadow: false })); txt('Tap to deal again', W / 2, 267, { align: 'center', size: 12, sc: true, color: '#6a4a2a', shadow: false, a: .6 + .4 * Math.sin(t * 5) }); }
    }
  };
  return MiniGame(cfg, onWin);
};

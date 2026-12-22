// Bonus: Lady Lucas Deals. High card with Lady Lucas, one room further in each time,
// and each room has its own way of doing things. Two candles; lose a room and one goes out.
'use strict';
GAMES.lucas = onWin => {
  const ROOMS = [
    { name: 'The nearest room', rule: 'The highest card takes the trick.', say: 'Shall we have a little game, Miss Eliza? Only for counters.', mode: 'high' },
    { name: 'The room beyond', rule: 'The highest card takes the trick. The ribbon beats all.', say: 'In this room the ribbon beats all. Everybody knows that.', mode: 'high', ribbon: true },
    { name: 'The room beyond that', rule: 'The LOWEST card takes the trick.', say: 'Here the low card wins. It always has. Your mother knew.', mode: 'low' },
    { name: 'The furthest room', rule: 'The highest card takes the trick. You may not hold the eight.', say: 'You may not hold the eight, my dear. It is not done.', mode: 'high', eight: true },
  ];
  const SUITS = ['\u2665', '\u2666', '\u2660', '\u2663'];
  const CW = 40, CH = 58;
  let voicedRoom = -1, room = 0, candles = 2, hand = [], hers = [], trick = 0, mine = 0, theirs = 0, shown = null, played = null, phase = 'deal', T = 0, msg = '', msgT = 0, saidT = 0, smoke = [];
  const beats = (a, b, r) => { // does card a beat card b in room r?
    if (r.ribbon && a.v === 'R') return true; if (r.ribbon && b.v === 'R') return false;
    return r.mode === 'low' ? a.v < b.v : a.v > b.v;
  };
  const card = (v, s) => ({ v, s: s === undefined ? rint(0, 3) : s });
  // a fair deal: some way of playing wins two tricks, and some way loses
  function deal() {
    const r = ROOMS[room];
    for (let tries = 0; tries < 400; tries++) {
      const vals = []; while (vals.length < 6) { const v = rint(1, 10); if (!vals.includes(v)) vals.push(v); }
      hers = vals.slice(0, 3).map(v => card(v)); hand = vals.slice(3).map(v => card(v));
      if (r.ribbon) { hers[rint(0, 2)] = card(10); hand[rint(0, 2)] = card('R', 0); }
      if (r.eight && !hand.some(c => c.v === 8) && !hers.some(c => c.v === 8)) hand[rint(0, 2)] = card(8);
      let win = false, lose = false;
      for (const perm of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
        // the eight must be played first when you hold it
        const e = hand.findIndex(c => c.v === 8);
        if (r.eight && e >= 0 && perm[0] !== e) continue;
        const w = perm.filter((h, i) => beats(hand[h], hers[i], r)).length;
        if (w >= 2) win = true; else lose = true;
      }
      if (win && lose) break;
    }
    trick = 0; mine = 0; theirs = 0; shown = null; played = null; phase = 'her'; T = 0;
    hand.forEach((c, i) => { c.used = false; c.slot = i; });
  }
  const handRect = i => ({ x: W / 2 - 1.5 * CW - 8 + i * (CW + 8), y: 292, w: CW, h: CH });
  function drawCard(c, x, y, o = {}) {
    ctx.save(); if (o.a !== undefined) ctx.globalAlpha *= o.a;
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
    if (o.back) { rect(x, y, CW, CH, '#5a2020'); ctx.restore(); ctx.save(); ctx.strokeStyle = 'rgba(230,200,150,.5)'; ctx.strokeRect(x + 3.5, y + 3.5, CW - 7, CH - 7); ctx.restore(); return; }
    rect(x, y, CW, CH, o.dim ? '#a89c86' : '#efe6d2'); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(80,60,40,.6)'; ctx.lineWidth = .75; ctx.strokeRect(x + .5, y + .5, CW - 1, CH - 1); ctx.restore();
    if (c.v === 'R') {
      // the ribbon card
      ctx.save(); ctx.fillStyle = '#a02838';
      ctx.beginPath(); ctx.moveTo(x + CW / 2, y + CH / 2); ctx.lineTo(x + 6, y + 14); ctx.lineTo(x + 6, y + CH / 2 + 4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + CW / 2, y + CH / 2); ctx.lineTo(x + CW - 6, y + 14); ctx.lineTo(x + CW - 6, y + CH / 2 + 4); ctx.closePath(); ctx.fill();
      rect(x + CW / 2 - 3, y + CH / 2 - 3, 6, 6, '#c03848'); rect(x + CW / 2 - 4, y + CH / 2 + 2, 3, 16, '#a02838'); rect(x + CW / 2 + 1, y + CH / 2 + 2, 3, 14, '#a02838');
      ctx.restore(); txt('Ribbon', x + CW / 2, y + CH - 4, { align: 'center', size: 6.5, sc: true, color: '#7a1828', shadow: false }); return;
    }
    const red = c.s < 2, col = red ? '#a02828' : '#1e1810', lab = c.v === 1 ? 'A' : String(c.v);
    txt(lab, x + 4, y + 10, { size: 9, sc: true, color: col, shadow: false });
    txt(SUITS[c.s], x + 4, y + 18, { size: 7, color: col, shadow: false });
    txt(SUITS[c.s], x + CW / 2, y + CH / 2 + 7, { align: 'center', size: 18, color: col, shadow: false });
    txt(lab, x + CW - 4, y + CH - 5, { align: 'right', size: 9, sc: true, color: col, shadow: false });
  }
  function drawCandle(x, y, lit, t) {
    rect(x - 3, y, 6, 22, '#e8dcc0'); rect(x - 6, y + 22, 12, 3, '#a8884a');
    if (lit) {
      const f = 1 + Math.sin(t * 13 + x) * .15;
      const g = ctx.createRadialGradient(x, y - 4, 0, x, y - 4, 22); g.addColorStop(0, 'rgba(255,200,120,.35)'); g.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 24, y - 26, 48, 48);
      ctx.save(); ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.ellipse(x, y - 4, 2.2, 4.5 * f, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } else rect(x - .5, y - 3, 1, 3, '#222');
  }

  const cfg = {
    id: 'lucas', title: 'Lady Lucas Deals', music: 'cards', amb: 'clock',
    tips: ['High card with Lady Lucas. She plays a card; TAP one of yours to answer it. Take two tricks of three to go on.',
      'Each room further in, she plays by its own rules. You have two candles. Lose a room, and one goes out.'],
    winText: 'Elizabeth rose from the table four rooms ahead of the company. In the nearest room, Lady Lucas said it had been a very pleasant rubber.',
    composureBar: false, winHold: 4.2,
    init(G) { deal(); saidT = 0; G.dbg = () => ({ room, candles, hand, hers, trick, phase, shown, mode: ROOMS[room].mode, ribbon: !!ROOMS[room].ribbon, eight: !!ROOMS[room].eight }); },
    update(G, dt) {
      if (voicedRoom !== room && saidT < .1) { voicedRoom = room; AU.say('g_ll_' + (room + 1)); }
      T += dt; msgT = Math.max(0, msgT - dt); saidT += dt;
      smoke.forEach(s => { s.t += dt; s.y -= dt * 10; }); smoke = smoke.filter(s => s.t < 2);
      const r = ROOMS[room];
      if (phase === 'her' && T > .9) { shown = hers[trick]; AU.sfx('cards', .5, rnd(.95, 1.1)); phase = 'you'; T = 0; }
      else if (phase === 'you' && tapped()) {
        const forced = r.eight ? hand.findIndex(c => !c.used && c.v === 8) : -1;
        hand.forEach((c, i) => {
          if (c.used || !inRect(inp.x, inp.y, handRect(i))) return;
          if (forced >= 0 && i !== forced) { pop('You may not hold the eight.', W / 2, 282, '#e0b090'); AU.sfx('ui_bad', .4); return; }
          c.used = true; played = c; AU.sfx('cards', .6, 1.2); phase = 'judge'; T = 0;
        });
      } else if (phase === 'judge' && T > .7) {
        if (beats(played, shown, r)) { mine++; msg = 'Your trick.'; AU.sfx('ui_good', .4); }
        else { theirs++; msg = ['Lady Lucas takes the trick.', 'Lady Lucas takes it, very graciously.', 'Hers. She did not seem surprised.'][rint(0, 2)]; AU.sfx('clink', .4, .8); }
        msgT = 1.4; trick++; phase = 'after'; T = 0;
      } else if (phase === 'after' && T > 1.4) {
        shown = null; played = null;
        if (mine >= 2) {
          room++; AU.sfx('doorshut', .5, .8);
          if (room >= ROOMS.length) { room = ROOMS.length - 1; phase = 'done'; G.win(); return; }
          msg = 'Lady Lucas rose and went through to the next room. She was there already.'; msgT = 3; deal(); saidT = 0; phase = 'her'; T = -1.6;
        } else if (theirs >= 2) {
          candles--; smoke.push({ x: candles === 1 ? W - 22 : W - 40, y: 118, t: 0 }); AU.sfx('candle', .8);
          if (candles <= 0) { G.fail('The last candle went out. Lady Lucas went on dealing, by feel.'); return; }
          msg = 'A candle went out. Lady Lucas did not seem to notice the dark.'; msgT = 3; deal(); phase = 'her'; T = -1.6;
        } else { phase = 'her'; T = 0; }
      }
    },
    draw(G) {
      const TABLE_Y = 108;
      const t = G.t + (G.state === 'intro' ? G.st : 0), r = ROOMS[room];
      // the room behind her, then Lady Lucas across the table (head and shoulders, the table edge hides the rest),
      // then the near part of the table, which runs off the bottom of the screen towards Elizabeth
      const g = ctx.createLinearGradient(0, 0, 0, TABLE_Y + 10); g.addColorStop(0, '#0a0806'); g.addColorStop(1, '#2a1e14');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, TABLE_Y + 10);
      ctx.save(); if (room >= 2) ctx.filter = `brightness(${1 - room * .18})`;
      img('lucas_bust', W / 2 - 51, 20, { s: .8 }); ctx.restore();
      if (room === 3) { const a = .5 + .5 * Math.sin(t * 3); rect(102, 52, 3, 1.5, '#e8d090', a); rect(114, 52, 3, 1.5, '#e8d090', a); }
      if (IMG.baize_plain) ctx.drawImage(IMG.baize_plain, 0, TABLE_Y - 8, W, H); else rect(0, TABLE_Y, W, H, '#1e3a24');
      // further in, darker
      rect(0, 0, W, H, '#050403', .12 + room * .14);
      // the candles: lives
      drawCandle(W - 40, 118, candles >= 2, t); drawCandle(W - 22, 118, candles >= 1, t);
      smoke.forEach(s => rect(s.x - 1, s.y, 2, 2, '#bbb', .5 * (1 - s.t / 2)));
      // the room and its rule
      rect(0, 0, W, 26, '#0b0907', .75);
      txt(r.name, 8, 11, { size: 9, sc: true, color: GOLD });
      txt('Room ' + (room + 1) + ' of 4', W - 8, 11, { align: 'right', size: 7, sc: true, color: DIM });
      txt(r.rule, 8, 21, { size: 7.5, italic: true, color: INK });
      if (saidT < 4 && G.state === 'play') {
        const a = clamp(Math.min(saidT * 3, (4 - saidT) * 2), 0, 1); const ls = wrap('\u201c' + r.say + '\u201d', 150, { size: 8, italic: true });
        ls.forEach((l, i) => txt(l, 12, 147 + i * 10, { size: 8, italic: true, color: '#f0e0c0', a }));
      }
      // her card, and yours
      if (shown) drawCard(shown, W / 2 - CW - 6, 168);
      else if (G.state === 'play' && phase === 'her') drawCard(null, W / 2 - CW - 6, 168, { back: true, a: .5 });
      if (played) drawCard(played, W / 2 + 6, 168);
      txt('Lady Lucas', W / 2 - CW / 2 - 6, 238, { align: 'center', size: 7, sc: true, color: '#e0d2b4', halo: true });
      txt('You', W / 2 + CW / 2 + 6, 238, { align: 'center', size: 7, sc: true, color: '#e0d2b4', halo: true });
      // the score for this room
      for (let i = 0; i < 3; i++) {
        const c = i < mine ? GOLD : i < mine + theirs ? '#7a4a3a' : 'rgba(239,228,204,.2)';
        ctx.save(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(W / 2 - 14 + i * 14, 258, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      // your hand
      const forced = r.eight ? hand.findIndex(c => !c.used && c.v === 8) : -1;
      hand.forEach((c, i) => {
        if (c.used) return; const rr = handRect(i);
        const lift = phase === 'you' && inp.down && inRect(inp.x, inp.y, rr) ? -4 : 0;
        drawCard(c, rr.x, rr.y + lift, { dim: forced >= 0 && i !== forced });
      });
      if (G.state === 'play') {
        const tip = phase === 'you' ? (forced >= 0 ? 'You hold the eight. It must be played.' : 'Tap a card to answer hers') : '';
        txt(tip, W / 2, 368, { align: 'center', size: 8.5, italic: true, color: INK, halo: true });
        if (msgT > 0) {
          const ls = wrap(msg, 190, { size: 9, italic: true }), a = clamp(msgT * 2, 0, 1);
          rect(0, 266 - ls.length * 6, W, ls.length * 12 + 6, '#0b0907', .6 * a);
          ls.forEach((l, i) => txt(l, W / 2, 275 - ls.length * 6 + i * 12, { align: 'center', size: 9, italic: true, color: '#f0e0c0', a }));
        }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

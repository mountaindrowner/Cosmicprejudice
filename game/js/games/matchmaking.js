// Chapter 2: Matchmaking. Mrs. Bennet's agreeable employment at the assembly.
// Drop the company into the room. A lady and a gentleman of the same fortune marry, and their child has twice as much. Raise a Mr. Bingley.
// Now and then a gentleman arrives whom nobody introduced: tap him to send him away.
'use strict';
GAMES.matchmaking = onWin => {
  // each generation: what they have a year, how much room they take up, and what they are called
  const TIERS = [
    { m: 'mm_m0', f: 'mm_f0', inc: '\u00a3150', r: 13, M: 'A curate', F: 'A plain girl' },
    { m: 'mm_m1', f: 'mm_f1', inc: '\u00a3300', r: 15, M: 'An officer', F: 'A merry girl' },
    { m: 'mm_m2', f: 'mm_f2', inc: '\u00a3600', r: 17.5, M: 'An attorney', F: 'A neat young lady' },
    { m: 'mm_m3', f: 'mm_f3', inc: '\u00a31,250', r: 20.5, M: 'A squire', F: 'A squire\u2019s daughter' },
    { m: 'mm_m4', f: 'mm_f4', inc: '\u00a32,500', r: 24, M: 'A baronet', F: 'A baronet\u2019s daughter' },
    { m: 'port/BINGLEY', f: 'mm_f5', inc: '\u00a35,000', r: 28, M: 'Mr. Bingley', F: 'An heiress' },
    { m: 'port/DARCY', f: 'mm_f6', inc: '\u00a310,000', r: 32, M: 'Mr. Darcy', F: 'A duchess, very nearly' },
  ];
  const BLUE = '#8ab4e0', ROSE = '#f09ab0', BOX = { x0: 14, x1: W - 14, floor: 360, line: 124 }, DROP_Y = 102, balls = [], hearts = [];
  let next = null, after = null, aimX = W / 2, cool = 0, drops = 0, best = 0, overT = 0, said = {}, banner = null, strangerIn = 8, chain = 0, chainT = 0, made = false, madeAt = 0, dull = 0;
  let snug = 1; // after a loss everybody takes up a little less room
  const pairs = (a, b) => !a.stranger && !b.stranger && a.tier === b.tier && a.sex !== b.sex, title = b => TIERS[b.tier][b.sex === 'm' ? 'M' : 'F'];
  // who comes in next: seldom anybody for whom there is nobody, so that a crowded room is the player's own arrangement
  function roll() {
    const q = Math.random(), tier = q < .5 ? 0 : q < .85 ? 1 : 2, there = balls.filter(b => !b.stranger && b.tier === tier); let sex = Math.random() < .5 ? 'm' : 'f';
    const m = there.filter(b => b.sex === 'm').length, f = there.length - m; if (m !== f && Math.random() < .5) sex = m > f ? 'f' : 'm'; return { tier, sex };
  }
  function add(o, x, y, vx = 0, vy = 0) { const b = { ...o, x, y, px: x - vx, py: y - vy, r: (o.stranger ? 15 : TIERS[o.tier].r) * snug, born: 0, sink: 0 }; balls.push(b); return b; }
  function say(text) { banner = { text, t: 0, d: 3.4 }; sayLine(text); }
  function token(b, x, y, r, o = {}) {
    if (r < 1.5) return;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip(); rect(x - r, y - r, r * 2, r * 2, '#2a2018');
    if (b.stranger) { const im = IMG.mc_smith; if (im) ctx.drawImage(im, Math.floor(TIME * 8 + x) % 6 * 64 + 4, 0, 54, 54, x - r, y - r, r * 2, r * 2); }
    else { const n = TIERS[b.tier][b.sex], im = n.startsWith('port/') ? IMG[n + '_rest'] || IMG[n] : IMG[n]; if (im) { const s = im.width; ctx.drawImage(im, s * .09, s * .03, s * .82, s * .82, x - r, y - r, r * 2, r * 2); } }
    ctx.restore();
    const col = b.stranger ? '#7a7068' : b.sex === 'm' ? BLUE : ROSE; ctx.save(); ctx.strokeStyle = '#120c08'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(x, y, r - .6, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = o.thin ? 1 : 1.8; ctx.beginPath(); ctx.arc(x, y, r - .6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    if (o.bare) return; const s = b.stranger ? '?' : TIERS[b.tier].inc, z = clamp(r * .55, 9.5, 12), w = measure(s, { size: z }) + 6; const by = y + r - z + 4; rect(x - w / 2, by - .5, w, z + 1.5, '#120c08', .92); rect(x - w / 2, by - .5, w, .8, col); txt(s, x, by + z - 1.6, { align: 'center', size: z, color: '#fff0d0', shadow: false });
  }
  const heart = (x, y, s, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'].forEach((l, j) => [...l].forEach((c, i) => { if (c === '1') rect(i - 3.5, j - 3, 1.05, 1.05, j < 1 || i === 1 && j < 3 ? '#ffc0cc' : '#e8607c'); })); ctx.restore(); };
  function step(G, dt) {
    const sub = 3, h = dt / sub;
    for (let s = 0; s < sub; s++) {
      for (const b of balls) {
        const vx = (b.x - b.px) * .995, vy = (b.y - b.py) * .995; b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + 900 * h * h; if (b.sink > 0) continue;
        if (b.x - b.r < BOX.x0) { b.x = BOX.x0 + b.r; b.px = b.x + vx * .3; } if (b.x + b.r > BOX.x1) { b.x = BOX.x1 - b.r; b.px = b.x + vx * .3; } if (b.y + b.r > BOX.floor) { b.y = BOX.floor - b.r; b.py = b.y + vy * .2; }
      }
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j]; if (a.sink || b.sink) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, m = a.r + b.r; if (d >= m) continue;
        if (pairs(a, b) && a.tier < TIERS.length - 1 && a.born > .15 && b.born > .15) { marry(G, a, b); return; }
        if (!a.stranger && !b.stranger && a.tier === b.tier && a.sex === b.sex && !a.nod && Math.min(a.born, b.born) < 1.2) { a.nod = b.nod = 1; if (++dull >= 2 && !said.dull && a.sex === 'm') { said.dull = 1; say('Two gentlemen together are of no use to anybody. Find him a lady!'); } }
        const push = (m - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      }
    }
  }
  function marry(G, a, b) {
    const t = a.tier + 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; balls.splice(balls.indexOf(a), 1); balls.splice(balls.indexOf(b), 1);
    // a son, or a daughter: whichever there is somebody waiting for. The first with five thousand a year is Mr. Bingley
    const wait = balls.filter(o => !o.stranger && o.tier === t).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
    const sex = t === 5 ? made ? 'f' : 'm' : t === 6 ? 'm' : wait ? wait.sex === 'm' ? 'f' : 'm' : Math.random() < .5 ? 'm' : 'f', c = add({ tier: t, sex }, x, y, 0, -1.2); c.born = .2;
    chain = chainT > 0 ? chain + 1 : 1; chainT = 1.2; G.learned(); best = Math.max(best, t);
    for (let i = 0; i < 5 + t * 2; i++) hearts.push({ x: x + rnd(-10, 10), y: y + rnd(-8, 8), vx: rnd(-26, 26), vy: rnd(-60, -24), s: rnd(.7, 1.3), t: 0 });
    AU.sfx('clink', .4, 1.3 - t * .08); cheer(`${title(c)}, ${TIERS[t].inc}`, x, y - 10, t - 1 + chain - 1);
    if (chain === 2) grand('One wedding makes another.'); if (chain === 3) { grand('Three! Mrs. Long will be ill.'); AU.sfx('laugh', .28, 1.1); } if (chain > 3) { grand('Four! It is hardly decent.'); shake(.6, .2); }
    if (t === 1 && !said[1]) { said[1] = 1; say('A lady and a gentleman of the same fortune, Lizzy. It is only arithmetic.'); }
    if (t === 3 && sex === 'm' && !said[3]) { said[3] = 1; say('A squire! A thousand a year, and his own hounds.'); }
    if (t === 4 && !said[4]) { said[4] = 1; say('Two thousand five hundred! I shall go distracted.'); }
    if (t === 5 && !made) { made = true; madeAt = drops; AU.sfx('laugh', .38); say('Mr. Bingley! Five thousand a year. What a fine thing for our girls!'); G.after(2.2, () => G.win()); }
    if (t === 6) { best = 6; say('Mr. Darcy! Ten thousand a year! ... But he is so very proud.'); shake(1, .4); G.after(3, () => G.win('Mr. Darcy did not dance at all, and was admired for quite half the evening.')); }
  }

  const cfg = {
    id: 'matchmaking', title: 'Matchmaking', music: 'assembly', amb: 'murmur', pauseAt: [W - 15, 3],
    how: { goal: 'Mrs. Bennet has five daughters, one evening, and no time to lose. Help her to pair off the whole assembly, before the room is too full to dance in.', rows: [
      [(x, y, t) => { const a = Math.sin(t * 1.6) * 13, k = (t % 1.2) / 1.2; token({ tier: 0, sex: 'm' }, x + a, y - 11, 10, { bare: true }); ctx.save(); ctx.strokeStyle = 'rgba(255,240,206,.6)'; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(x + a, y); ctx.lineTo(x + a, y + 22); ctx.stroke(); ctx.restore(); glove(x + a + 3, y + 5, 1, 1 - k); }, 'DRAG to aim. LET\u00a0GO, and the guest drops in.'],
      [(x, y, t) => { const k = 11 + 2 * Math.sin(t * 3); token({ tier: 1, sex: 'm' }, x - k, y - 2, 12); token({ tier: 1, sex: 'f' }, x + k, y - 2, 12); heart(x, y - 14, 1.2 + .2 * Math.sin(t * 6), 1); }, 'A lady and a gentleman with the SAME money marry when they touch.'],
      [(x, y) => token({ tier: 5, sex: 'm' }, x, y - 3, 18), 'Each match is worth more. Keep on until you get MR. BINGLEY.'],
    ] },
    hint: 'Look for the guests with a HEART. Drop the next guest on one of those.',
    winText: 'Mr. Bingley danced twice with Jane.', composureBar: false, playOn: 'Play on, and find a Mr. Darcy',
    score: { hi: false, marks: [44, 36], how: 'invite fewer guests, or play on and find a Mr. Darcy.', get: () => best >= 6 ? { v: 0, text: `A Mr. Darcy, out of ${drops} guests` } : { v: madeAt, text: `A Mr. Bingley, out of ${madeAt} guests` } },
    near: () => best >= 3 ? `She had got as far as ${TIERS[best].inc} a year.` : '',
    init(G) { snug = 1 - (G.kind - 1) * .25; next = { tier: 0, sex: 'm' }; after = { tier: 0, sex: 'f' }; G.dbg = () => ({ drops, balls, next, best, cool, made }); },
    start() { say('Now, Lizzy. Five thousand a year is a very fine thing.'); },
    update(G, dt) {
      cool = Math.max(0, cool - dt); chainT = Math.max(0, chainT - dt); hearts.forEach(h => { h.t += dt; h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 34 * dt; }); for (let i = hearts.length - 1; i >= 0; i--) if (hearts[i].t > 1.1) hearts.splice(i, 1);
      for (const b of balls) { b.born += dt; if (b.sink > 0) b.sink += dt; } for (let i = balls.length - 1; i >= 0; i--) if (balls[i].sink > 1.2) balls.splice(i, 1);
      if (banner && (banner.t += dt) > banner.d) banner = null;
      let sent = false;
      if (tapped()) for (const b of balls) if (b.stranger && !b.sink && Math.hypot(inp.x - b.x, inp.y - b.y) < b.r + 6) { b.sink = .01; sent = true; AU.sfx('doorshut', .4, 1.2); cheer('Not introduced.', b.x, b.y - 8, 0); if (!said.sunk) { said.sunk = 1; say('Nobody we know. Pass me the lemonade.'); } break; }
      if (inp.down) aimX = clamp(inp.x, BOX.x0 + TIERS[next.tier].r, BOX.x1 - TIERS[next.tier].r);
      if (inp.rel && G.t > .6 && !sent && cool <= 0 && inp.sy < BOX.floor + 20 && inp.sy > 40 && !balls.some(b => b.stranger && !b.sink && Math.hypot(inp.sx - b.x, inp.sy - b.y) < b.r + 6)) {
        add(next, aimX, DROP_Y); AU.sfx('ui_tap', .4); next = after; after = roll(); cool = .45; drops++;
        if (--strangerIn <= 0) { strangerIn = rint(6, 9); G.after(.7, () => { add({ tier: 0, stranger: true }, rnd(BOX.x0 + 20, BOX.x1 - 20), DROP_Y - 10); AU.sfx('knock1', .6); if (!said.stranger) { said.stranger = 1; say('Lizzy, that gentleman has no face. Do not stare; it is not his fault.'); } }); }
      }
      step(G, dt);
      const over = balls.some(b => !b.sink && b.born > 1 && b.y - b.r < BOX.line && Math.abs(b.y - b.py) < .5); overT = over ? overT + dt : Math.max(0, overT - dt);
      if (overT > 2.6) { if (made) G.win('The room was full. But Mr. Bingley had already danced twice with Jane.'); else G.fail('The room was full. Mrs. Bennet was obliged to sit down.'); }
      if (balls.some(b => b.stranger && !b.sink && b.born > 6) && Math.random() < dt * .5) { AU.sfx('knock1', .4); shake(.4, .1); }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), play = G.state === 'play'; if (IMG.dollhouse) ctx.drawImage(Live.get('dollhouse', t), 0, 0, W, H); else rect(0, 0, W, H, '#2a2218'); candleLight(null);
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = overT > 0 ? `rgba(240,100,70,${.5 + .5 * Math.sin(t * 10)})` : 'rgba(239,228,204,.35)'; ctx.lineWidth = overT > 0 ? 1.4 : .6; ctx.beginPath(); ctx.moveTo(BOX.x0, BOX.line); ctx.lineTo(BOX.x1, BOX.line); ctx.stroke(); ctx.restore();
      if (overT > .3) tag('The room is nearly full!', W / 2, BOX.line + 16, { size: 13, color: '#ffb09a' });
      for (const b of balls) {
        const sk = b.sink > 0 ? clamp(1 - b.sink, 0, 1) : 1, sc = b.born < .15 ? easeOut(b.born / .15) : b.born < .5 && b.tier ? 1 + .12 * Math.sin((b.born - .15) / .35 * Math.PI) : 1; if (sk <= 0) continue;
        // whoever would suit the guest in your hand
        if (play && next && !b.sink && pairs(b, next)) { const k = .5 + .5 * Math.sin(t * 5); ctx.save(); ctx.strokeStyle = '#ffe6a0'; ctx.globalAlpha = .35 + .5 * k; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 1.5 + k, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        ctx.save(); if (b.sink) ctx.globalAlpha = sk; token(b, b.x, b.y + (1 - sk) * 20, b.r * sc * (b.sink ? Math.max(.1, sk) : 1)); ctx.restore(); if (play && next && !b.sink && pairs(b, next)) heart(b.x + b.r * .72, b.y - b.r * .72, 1 + .15 * Math.sin(t * 5), .95);
      }
      hearts.forEach(h => heart(h.x, h.y, h.s, clamp((1.1 - h.t) * 2, 0, 1)));
      if (play) {
        const T = TIERS[next.tier]; ctx.save(); ctx.strokeStyle = 'rgba(255,240,206,.4)'; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(aimX, DROP_Y + T.r); ctx.lineTo(aimX, BOX.floor); ctx.stroke(); ctx.restore(); ctx.save(); ctx.globalAlpha = cool > 0 ? .35 : 1; token(next, aimX, DROP_Y, T.r); ctx.restore();
        // what is wanted, and how near
        rect(0, 0, W, 48, '#0b0907', .86); txt('Lady + gentleman, same money = wedding', 6, 13, { size: 11, italic: true, color: '#ffe8c0' });
        for (let i = 0; i < 6; i++) { const x = 14 + i * 22 + (i === 5 ? 6 : 0), y = i === 5 ? 29 : 32; token({ tier: i, sex: i === 5 || i % 2 === 0 ? 'm' : 'f' }, x, y, i === 5 ? 13 : 9.5, { bare: true, thin: true }); if (i > best && i < 5) { ctx.save(); ctx.globalAlpha = .66; ctx.fillStyle = '#0b0907'; ctx.beginPath(); ctx.arc(x, y, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } if (i < 5) txt('\u203a', x + 11.5, 35, { align: 'center', size: 10, color: i < best ? '#ffd890' : DIM }); }
        txt('Next:', 160, 36, { align: 'center', size: 10.5, sc: true, color: '#e0d2b4' }); token(after, 189, 34, 11.5, { bare: true });
      }
      if (play && G.teach && !inp.down && cool <= 0) { const m = balls.find(b => !b.sink && pairs(b, next)); coach('drag', W / 2, DROP_Y + 34, m ? m.x : W / 2 + 46, DROP_Y + 34); }
      const st = balls.find(b => b.stranger && !b.sink && b.born > 1.2); if (st && play && !said.sunk) { coach('tap', st.x, st.y); tag('TAP him to send him away', W / 2, 142, { size: 12.5, color: '#ffe8c0' }); }
      if (banner) bubble('MRSB', banner.text, 6, 51, { w: 168, size: 10.5, a: clamp(Math.min(banner.t * 4, (banner.d - banner.t) * 2), 0, 1) });
    }
  };
  return MiniGame(cfg, onWin);
};

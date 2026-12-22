// Chapter 2: Matchmaking. Mrs. Bennet's agreeable employment at the assembly.
// Drop gentlemen into the room; two of a kind make one of the next fortune. Make a Mr. Bingley.
// Now and then a gentleman arrives whom nobody introduced: tap him to decline the introduction.
'use strict';
GAMES.matchmaking = onWin => {
  const TIERS = [
    { img: 't_curate', name: 'A curate', inc: '£50', r: 10 },
    { img: 't_officer', name: 'An officer', inc: '£150', r: 12 },
    { img: 't_attorney', name: 'An attorney', inc: '£400', r: 14.5 },
    { img: 't_squire', name: 'A squire', inc: '£1,000', r: 17.5 },
    { port: 'SIRW', name: 'Sir William', inc: '£2,000', r: 21 },
    { port: 'BINGLEY', name: 'Mr. Bingley', inc: '£5,000', r: 25 },
    { port: 'DARCY', name: 'Mr. Darcy', inc: '£10,000', r: 29 },
  ];
  const BOX = { x0: 16, x1: W - 16, floor: 352, line: 118 };
  const DROP_Y = 92;
  const balls = [];
  let next = 0, after = 0, aimX = W / 2, cool = 0, drops = 0, best = 0, overT = 0, said = {}, banner = null, strangerIn = 7, chain = 0, chainT = 0, made = false, madeAt = 0;

  function roll() { const r = Math.random(); return r < .52 ? 0 : r < .86 ? 1 : 2; }
  function add(tier, x, y, vx = 0, vy = 0, stranger = false) {
    const r = stranger ? 13 : TIERS[tier].r;
    balls.push({ tier, x, y, px: x - vx, py: y - vy, r, stranger, born: 0, sink: 0 });
  }
  function say(text, who) { banner = { text, who, t: 0 }; sayLine(text); }
  function token(b, x, y, r) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    if (b.stranger) {
      const g = ctx.createRadialGradient(x, y - r * .3, 1, x, y, r); g.addColorStop(0, '#2a2420'); g.addColorStop(1, '#050403');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y + r * .55, r * .7, r * .55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * .08, y - r * .12, r * .32, r * .38, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      const T = TIERS[b.tier];
      rect(x - r, y - r, r * 2, r * 2, '#2a2018');
      if (T.img && IMG[T.img]) ctx.drawImage(IMG[T.img], 6, 2, 52, 52, x - r, y - r, r * 2, r * 2);
      else if (T.port) { const im = IMG['port/' + T.port + '_rest'] || IMG['port/' + T.port]; if (im) ctx.drawImage(im, 24, 8, 80, 80, x - r, y - r, r * 2, r * 2); }
    }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = b.stranger ? '#5a4a40' : (b.tier >= 5 ? '#f0d090' : GOLD); ctx.lineWidth = b.tier >= 5 ? 1.2 : .8;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  function step(G, dt) {
    const sub = 3, h = dt / sub;
    for (let s = 0; s < sub; s++) {
      for (const b of balls) {
        const vx = (b.x - b.px) * .995, vy = (b.y - b.py) * .995;
        b.px = b.x; b.py = b.y;
        b.x += vx; b.y += vy + 900 * h * h;
        if (b.sink > 0) continue;
        if (b.x - b.r < BOX.x0) { b.x = BOX.x0 + b.r; b.px = b.x + vx * .3; }
        if (b.x + b.r > BOX.x1) { b.x = BOX.x1 - b.r; b.px = b.x + vx * .3; }
        if (b.y + b.r > BOX.floor) { b.y = BOX.floor - b.r; b.py = b.y + vy * .2; }
      }
      for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i], b = balls[j]; if (a.sink || b.sink) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, m = a.r + b.r;
        if (d < m) {
          if (!a.stranger && !b.stranger && a.tier === b.tier && a.tier < TIERS.length - 1 && a.born > .15 && b.born > .15) { merge(G, a, b); return; }
          const push = (m - d) / 2, nx = dx / d, ny = dy / d;
          a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        }
      }
    }
  }
  function merge(G, a, b) {
    const t = a.tier + 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    balls.splice(balls.indexOf(a), 1); balls.splice(balls.indexOf(b), 1);
    add(t, x, y, 0, -1.2); balls[balls.length - 1].born = .2;
    AU.sfx('clink', .7, 1.35 - t * .08 + (chainT > 0 ? chain * .12 : 0));
    G.learned(); burst(x, y, 6 + t * 3, t >= 4 ? '#ffd890' : GOLD);
    pop(TIERS[t].name + ', ' + TIERS[t].inc + ' a year', x, y - 18, t >= 4 ? GOLD : INK);
    best = Math.max(best, t);
    // one match leads to another
    chain = chainT > 0 ? chain + 1 : 1; chainT = 1.1;
    if (chain === 2) pop('Two matches at once!', W / 2, 150, GOLD);
    if (chain >= 3) { pop(['Three! Mrs. Long will be ill.', 'Four! It is hardly decent.'][Math.min(chain - 3, 1)], W / 2, 150, GOLD); AU.sfx('laugh', .4, 1.1); shake(.6, .2); }
    if (t === 3 && !said[3]) { said[3] = 1; say('A squire! A thousand a year, and his own hounds.', 'MRSB'); }
    if (t === 4 && !said[4]) { said[4] = 1; say('Sir William! He was knighted, you know, by the King.', 'MRSB'); }
    if (t === 5 && !made) { made = true; madeAt = drops; AU.sfx('laugh', .6); say('Mr. Bingley! Five thousand a year. What a fine thing for our girls!', 'MRSB'); G.after(1.5, () => G.win()); }
    if (t === 6) { say('Mr. Darcy! Ten thousand a year! ...But he is so very proud.', 'MRSB'); shake(1, .4); G.after(2.6, () => G.win('Mr. Darcy did not dance at all, and was admired for quite half the evening.')); }
  }

  const cfg = {
    id: 'matchmaking', title: 'Matchmaking', music: 'assembly', amb: 'murmur',
    tips: ["Mrs. Bennet's arithmetic. Drag to aim, let go to drop a gentleman into the room.",
      'Two of a kind make one gentleman of a better fortune. Make a Mr. Bingley.',
      'If a gentleman arrives whom nobody has introduced, tap him. He will go back where he came from.'],
    winText: 'Mr. Bingley danced twice with Jane.', composureBar: false, playOn: 'Play on, and make a Mr. Darcy',
    score: { hi: false, marks: [34, 26], how: 'fewer gentlemen, or play on and make a Mr. Darcy.',
      get: () => best >= 6 ? { v: 0, text: `A Mr. Darcy, out of ${drops} gentlemen` } : { v: madeAt, text: `A Mr. Bingley, out of ${madeAt} gentlemen` } },
    near: () => best >= 3 ? `She had got as far as ${best === 3 ? 'a squire' : 'Sir William'}.` : '',
    init(G) { next = roll(); after = roll(); G.dbg = () => ({ drops, balls, next, best, cool }); },
    start() { say('Now, Lizzy. Five thousand a year is a very fine thing.', 'MRSB'); },
    update(G, dt) {
      cool = Math.max(0, cool - dt); chainT = Math.max(0, chainT - dt);
      for (const b of balls) { b.born += dt; if (b.sink > 0) b.sink += dt; }
      for (let i = balls.length - 1; i >= 0; i--) if (balls[i].sink > 1.2) balls.splice(i, 1);
      if (banner) { banner.t += dt; if (banner.t > 3.2) banner = null; }
      // a stranger taps to go
      let tappedStranger = false;
      if (tapped()) for (const b of balls) if (b.stranger && !b.sink && Math.hypot(inp.x - b.x, inp.y - b.y) < b.r + 6) {
        b.sink = .01; tappedStranger = true; AU.sfx('whisper', .7); pop('Not introduced.', b.x, b.y - 16, DIM); if (!said.sunk) { said.sunk = 1; say('Nobody we know. Pass me the lemonade.', 'MRSB'); } break;
      }
      if (inp.down) aimX = clamp(inp.x, BOX.x0 + TIERS[next].r, BOX.x1 - TIERS[next].r);
      if (inp.rel && G.t > .6 && !tappedStranger && cool <= 0 && inp.sy < BOX.floor + 20 && !inRect(inp.sx, inp.sy, { x: 0, y: 0, w: W, h: 40 })) {
        if (!balls.some(b => b.stranger && !b.sink && Math.hypot(inp.sx - b.x, inp.sy - b.y) < b.r + 6)) {
          add(next, aimX, DROP_Y); balls[balls.length - 1].born = 0; AU.sfx('ui_tap', .4);
          next = after; after = roll(); cool = .45; drops++;
          if (--strangerIn <= 0) {
            strangerIn = rint(5, 8);
            G.after(.7, () => { add(0, rnd(BOX.x0 + 20, BOX.x1 - 20), DROP_Y - 10, 0, 0, true); AU.sfx('knock1', .6); if (!said.stranger) { said.stranger = 1; say('Lizzy, that gentleman has no face. Do not stare; it is not his fault.', 'MRSB'); } });
          }
        }
      }
      step(G, dt);
      // a full room
      const over = balls.some(b => !b.sink && b.born > 1 && b.y - b.r < BOX.line && Math.abs(b.y - b.py) < .5);
      overT = over ? overT + dt : Math.max(0, overT - dt);
      if (overT > 2.2) {
        if (made) G.win('The room was full. But Mr. Bingley had already danced twice with Jane.'); // she played on: nothing is lost
        else G.fail('The room was full. Mrs. Bennet was obliged to sit down.');
      }
      // strangers that linger make everyone uneasy
      const lingering = balls.filter(b => b.stranger && !b.sink && b.born > 6).length;
      if (lingering && Math.random() < dt * .5) { AU.sfx('knock1', .4); shake(.4, .1); }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      if (IMG.dollhouse) ctx.drawImage(Live.get('dollhouse', t), 0, 0, W, H); else rect(0, 0, W, H, '#2a2218');
      candleLight(null);
      // the gallery line
      ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = overT > 0 ? `rgba(220,90,60,${.5 + .5 * Math.sin(t * 10)})` : 'rgba(239,228,204,.35)'; ctx.lineWidth = .6;
      ctx.beginPath(); ctx.moveTo(BOX.x0, BOX.line); ctx.lineTo(BOX.x1, BOX.line); ctx.stroke(); ctx.restore();
      // gentlemen
      for (const b of balls) {
        const sk = b.sink > 0 ? clamp(1 - b.sink, 0, 1) : 1;
        const sc = b.born < .15 ? easeOut(b.born / .15) : 1;
        ctx.save(); if (b.sink) ctx.globalAlpha = sk;
        token(b, b.x, b.y + (1 - sk) * 20, b.r * sc * (b.sink ? sk : 1));
        ctx.restore();
      }
      // the next gentleman, held above
      if (G.state === 'play') {
        const T = TIERS[next];
        ctx.save(); ctx.globalAlpha = cool > 0 ? .3 : .95;
        token({ tier: next }, aimX, DROP_Y, T.r);
        ctx.restore();
        ctx.save(); ctx.strokeStyle = 'rgba(239,228,204,.18)'; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(aimX, DROP_Y + T.r); ctx.lineTo(aimX, BOX.floor); ctx.stroke(); ctx.restore();
        tag(T.name + ' · ' + T.inc, aimX, DROP_Y + T.r + 11, { size: 7.5 });
        // header
        rect(0, 0, W, 40, '#0b0907', .7);
        txt('Next', W - 15, 9, { align: 'center', size: 6.5, sc: true, color: '#d0c2a4' });
        token({ tier: after }, W - 15, 22, 9);
        txt('Best so far', 8, 13, { size: 6.5, sc: true, color: '#d0c2a4', halo: true });
        txt(best ? TIERS[best].name + ', ' + TIERS[best].inc : 'Nobody yet', 8, 27, { size: 9, italic: true, color: best >= 4 ? GOLD : INK });
        // the ladder of fortunes
        for (let i = 0; i < 6; i++) { token({ tier: i }, 98 + i * 14.5, 21, 6); if (i > best) { ctx.save(); ctx.globalAlpha = .62; ctx.fillStyle = '#0b0907'; ctx.beginPath(); ctx.arc(98 + i * 14.5, 21, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } }
        txt('Bingley', 98 + 5 * 14.5, 35, { align: 'center', size: 5.5, sc: true, color: GOLD });
      }
      if (G.state === 'play' && G.teach && !inp.down && cool <= 0) { const m = balls.find(b => !b.stranger && b.tier === next); coach('drag', W / 2, DROP_Y + 34, m ? m.x : W / 2 + 46, DROP_Y + 34); }
      const st = balls.find(b => b.stranger && !b.sink && b.born > 1.5); if (st && G.state === 'play' && !said.sunk) coach('tap', st.x, st.y);
      if (banner) {
        const a = clamp(Math.min(banner.t * 4, (3.2 - banner.t) * 2), 0, 1);
        bubble(banner.who, banner.text, 6, 42, { w: 160, a }); // up under the header, clear of the floor where the gentlemen collect
      }
    }
  };
  return MiniGame(cfg, onWin);
};

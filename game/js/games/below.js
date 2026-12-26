// Chapter XVII: Immediately Below. Mrs. Bennet says that Lydia is in the linen-press. Elizabeth takes a glass, to oblige her.
'use strict';
DATA.scenes.push('bl_press', 'bl_pile', 'bl_pile_b', 'bl_pile_c');
GAMES.below = onWin => {
  const BG = ['char_room', 'hs_hall', 'bl_press'], WHERE = ['wall', 'floor', 'sheets'], PAT = 100, UP = 30;
  const SPOT = [[[158, 226], [74, 226]], [[166, 238], [70, 198], [150, 300]]], COLS = [64, 152], SHELF = [130, 236, 342];
  const LAUGH = ['Lord! how I laughed!', 'What a good joke it will be!', 'I can hardly speak for laughing.'];
  let st, k, t, tgt, lis, on, held, u, d, seek, pat, wrong, has, round, rows, piles, want, out, fly, tick, lau, told, gone, ever, heard;
  const C = Chat(), ok = G => (st < 2 ? 18 : 0) * G.kind;
  const centre = p => [COLS[p.c], SHELF[p.r] - 24];
  const over = (p, x, y) => Math.abs(x - COLS[p.c]) < 40 && y > SHELF[p.r] - 62 && y < SHELF[p.r] + 12;
  const aim = () => { if (st < 2) tgt = pick(SPOT[st]); else { const c = rint(0, 1); want = piles.find(p => p.r === rows[round] && p.c === c); tgt = centre(want); } };
  const cfg = {
    id: 'below', title: 'Immediately Below', music: 'none', amb: 'clock', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Lydia has run away. Yet Mamma can hear her, laughing, underneath the floor. Nobody believes it. Elizabeth puts a glass to the wall, to listen, and hears her too.', rows: [
      [(x, y, q) => { img('char_room', x - 25 - 150, y - 22 - 190); const a = Math.sin(q * 1.6) * 14; glass(x + a, y - 14, 1.1); glove(x + a + 2, y + 6); }, 'HOLD the glass, and MOVE it about to listen.'],
      [(x, y, q) => { img('char_room', x - 25 - 150, y - 22 - 190); const p = (q % 2.4) / 2.4; for (let i = 0; i < 3; i++) { const r = ((q * 1.2 + i / 3) % 1); ctx.save(); ctx.globalAlpha = (1 - r) * (.3 + p * .7); ctx.strokeStyle = p > .7 ? '#ffd27a' : '#efe4cc'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x - 4, y - 8, 4 + r * (6 + p * 10), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } glass(x - 4, y - 8, 1.1); txt(p > .7 ? 'Ha!' : 'ha', x + 9, y - 8, { size: 8 + p * 6, italic: true, color: p > .7 ? '#ffd27a' : INK }); }, 'The nearer she is, the LOUDER she laughs.'],
      [(x, y, q) => { img('char_room', x - 25 - 150, y - 22 - 190); glass(x - 2, y - 10, 1.1); const p = (q % 1.6) / 1.6; glove(x, y + 8 + (p > .5 ? 7 : 0), 1, 0); if (p > .5) { ctx.save(); ctx.globalAlpha = 1 - (p - .5) * 2; ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x - 2, y - 10, 5 + (p - .5) * 26, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }, 'LET GO where it is LOUDEST.'],
    ] },
    hint: 'Move the glass slowly, and watch the word over it. LET GO when it says LOUDEST.',
    score: { hi: false, marks: [70, 45], get how() { return gone ? 'move the glass slowly; let go when it says LOUDEST.' : 'find her sooner.'; }, get: () => ({ v: gone ? 999 : Math.round(seek), text: gone ? 'Nothing found, and her mother\u2019s patience gone' : `Nothing found, in ${Math.round(seek)} seconds` }) },
    init(G) {
      st = 0; k = 'seek'; t = 0; lis = { x: 108, y: 150 }; on = false; held = 0; u = 0; d = 999; seek = 0; pat = PAT * G.kind; wrong = 0; has = []; round = 0; rows = G.kind >= 1.4 ? [0, 1, 2, 2] : [0, 1, 2, 2, 2]; out = 0; fly = []; tick = lau = 0; told = {}; gone = false; ever = false; heard = 0;
      piles = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) piles.push({ c, r, n: 0 }); aim();
      G.dbg = () => ({ st, k, tgt, lis: [Math.round(lis.x), Math.round(lis.y)], u: +u.toFixed(2), d: Math.round(d), ok: ok(G), seek: +seek.toFixed(1), pat: +pat.toFixed(1), round, wrong, out, UP, busy: C.busy() });
    },
    update(G, dt) {
      t += dt; C.update(dt);
      for (const h of has) h.t += dt; has = has.filter(h => h.t < .9); for (const f of fly) { f.t += dt; f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; } fly = fly.filter(f => f.y < H + 60);
      if (k === 'seek') {
        seek += dt; pat = PAT * G.kind - seek; const down = inp.down && inp.grace <= 0;
        // another finger come down counts from its own beginning: one that only brushes the glass is no guess
        if (down) { if (!on || (inp.tap && !inp.rel)) held = 0; on = true; ever = true; held += dt; lis.x = clamp(inp.x, 14, W - 14); lis.y = clamp(inp.y - UP, 34, H - 70); }
        else if (on) { on = false; if (!inp.down && inp.grace <= 0 && held > .25) letGo(G); }
        d = Math.hypot(lis.x - tgt[0], lis.y - tgt[1]); u = clamp(1 - d / 160, 0, 1) * (st === 2 ? 1 - .1 * round : 1); if (st === 2 && want && over(want, lis.x, lis.y)) d = 0;
        if (on) {
          if ((tick -= dt) <= 0) { tick = lerp(.8, .13, u * u); AU.sfx('clink', .04 + .13 * u, 1.3 + u * .7); if (u > .1 && Math.abs(t - (told.ha || 0)) > .46) { told.ha = t; told.side = -(told.side || 1); has.push({ x: clamp(lis.x + told.side * 27, 18, W - 18), y: lis.y + 12, t: 0, s: 7 + u * 8, hot: d <= ok(G) }); } }
          if ((lau -= dt) <= 0 && u > .2) { lau = 1.45; AU.sfx('laugh', .03 + .9 * u * u * u, 1); }
          if (u > .6) heard += dt;
          if (st === 0 && !told.lower && held > 5 && lis.y < tgt[1] - 44) lower();
          if (st === 1 && !told.kitty && u > .62) { told.kitty = 1; C.say('KITTY', 'I can hear her. Oh, Lizzy, I can hear her!'); }
        }
        if (pat <= 0 && k === 'seek') { gone = true; FAILS.below = (FAILS.below || 0) + 1; C.clear(); return G.win('Mrs. Bennet said that she would look herself, as soon as she was well enough to be moved.'); }
      } else if (k === 'found') {
        if (t > 1.3 && !C.busy()) { if (st === 2) return G.win(`${numberOf(out * 4)} pair of sheets lay in the passage. Hill had never counted above twelve.`); k = 'fade'; t = 0; AU.sfx(st === 1 ? 'drawer' : 'creakstep', .7, .8); }
      } else if (k === 'fade') {
        if (t > .5 && st === told.next) { st++; aim(); lis = { x: 108, y: st === 2 ? 190 : 150 }; u = 0; d = 999; has = []; }
        if (t > 1) { k = 'seek'; t = 0; on = false; }
      }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0);
      img(BG[st], 0, 0);
      if (st === 2) {
        for (const p of piles) { const [cx] = centre(p), y = SHELF[p.r], back = Math.min(p.n, 4), z = 1 - .07 * back, lift = back * 3;
          if (p.n) softly(cx, y - 30, 44, 34, '0,0,0', Math.min(.92, .34 * p.n));
          for (const [name, dy, s] of [['bl_pile_c', -11, .8], ['bl_pile_b', -6, .9], [p.n < 2 ? 'bl_pile' : p.n < 4 ? 'bl_pile_b' : 'bl_pile_c', 0, 1]]) { const im = IMG[name]; if (!im) continue; const w = im.width * s * z, h = im.height * s * z; ctx.drawImage(im, Math.round(cx - w / 2), Math.round(y + 3 - h + dy * z - lift), Math.round(w), Math.round(h)); } }
        for (const f of fly) turned('bl_pile', f.x, f.y, { rot: f.rot });
      }
      const seeking = k === 'seek' && G.state === 'play', hot = seeking && on && d <= ok(G);
      // what is heard through it: rings, and her laugh written out
      if (seeking && on) for (let i = 0; i < 3; i++) { const r = (T * (.7 + u * 1.6) + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - r) * (.12 + u * .8); ctx.strokeStyle = hot ? '#ffd27a' : '#efe4cc'; ctx.lineWidth = hot ? 1.6 : 1; ctx.beginPath(); ctx.arc(lis.x, lis.y, 7 + r * (8 + u * 22), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      for (const h of has) txt(h.hot || h.s > 13.4 ? 'Ha!' : 'ha', h.x, h.y - h.t * 22, { size: h.s, italic: true, align: 'center', color: h.hot ? '#ffd27a' : INK, a: clamp(Math.min(h.t * 8, (.9 - h.t) * 2.4), 0, 1), halo: true });
      if (k === 'found') { const a = clamp(Math.min(t * 3, 1), 0, 1), sink = st < 2 ? ease(clamp((t - 1.4) / 2.2, 0, 1)) * 150 : 0; for (let i = 0; i < 3; i++) { const r = (T * 1.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - r) * a * .9; ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(tgt[0], tgt[1] + sink, 5 + r * 26, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        if (C.now && C.now.who === 'LYDIA') tag(C.now.text, tgt[0], clamp(tgt[1] - 30, 80, H - 70) + Math.sin(T * 5) * 1.2, { size: 11.5, color: '#ffe6b0', a: clamp(Math.min(C.now.t * 4, (C.now.dur - C.now.t) * 4), 0, 1) * (st === 2 ? .7 : .95) }); }
      if (k !== 'found' || st < 2) { const sh = seeking && on ? u * 1.4 : 0; glass(lis.x + rnd(-sh, sh), lis.y + rnd(-sh, sh), 1.6, .12); }
      if (k === 'fade') rect(0, 0, W, H, '#0b0907', clamp(1 - Math.abs(t - .5) * 2, 0, 1));
      if (G.state !== 'play') return;
      meter(8, 12, 70, pat / (PAT * G.kind), 'Her patience', { labelColor: '#e0d2b4', back: true, size: 9 });
      if (st === 2) count(`Out: ${out * 4} pair`, 96);
      const talk = C.now && C.now.who !== 'LYDIA'; if (talk) C.draw(8, 23, W - 16);
      const say = (s, o) => alarm(s, talk ? 62 : 28, o || { fill: '#33291a', color: '#ffe6b0' });
      if (seeking) {
        if (on) { const w = d <= ok(G) || (st === 2 && d === 0) ? 'LOUDEST' : u > .8 ? 'Loud' : u > .62 ? 'Louder' : u > .4 ? 'Faint' : u > .15 ? 'Very faint' : 'Nothing', best = w === 'LOUDEST';
          tag(w, lis.x, clamp(lis.y - 20, 74, H), { size: best ? 14 : 10 + u * 2.5, sc: best, color: best ? '#ffd27a' : INK });
          if (best && (G.teach || st === 2 && !out)) say(st === 2 ? 'LET GO, and the pile comes out.' : 'It is LOUDEST here. LET GO.'); }
        else { say(`HOLD the glass to the ${WHERE[st]}. MOVE it about.`); if (!ever || t > 6 && !on) coach('drag', 70, 200, 150, 250); }
      }
    },
  };
  // the glass, its mouth to the place and its foot towards whoever holds it
  function glass(x, y, s = 1.6, rot = 0) { const im = IMG.gr_glass; if (!im) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); softly(0, 2, 9 * s, 4 * s, '0,0,0', .35); ctx.drawImage(im, -im.width * s / 2, -3 * s, im.width * s, im.height * s); ctx.restore(); }
  const numberOf = n => ['No', 'Four', 'Eight', 'Twelve', 'Sixteen', 'Twenty', 'Twenty-four', 'Twenty-eight', 'Thirty-two', 'Thirty-six', 'Forty', 'Forty-four', 'Forty-eight'][n / 4] || String(n);
  function lower() { if (told.lower) return; told.lower = 1; C.say('MRSB', 'Lower, Lizzy. She is lower than that.'); }
  function letGo(G) {
    if (st < 2) {
      if (d <= ok(G)) { k = 'found'; t = 0; told.next = st; cheer('', tgt[0], tgt[1] - 6, 2 + st); G.learned(); AU.sfx('laugh', .7, 1); C.clear(); C.say('LYDIA', LAUGH[st], { wait: .3 });
        if (st === 0) { C.say('MRSB', 'There! Did you hear? She is laughing at us.'); C.say('MRSB', 'Not the wall, child. The floor.'); } else C.say('MRSB', 'The linen-press. I said the linen-press.'); return; }
      wrong++; seek += 4; AU.sfx('ui_bad', .4); pop(u > .62 ? 'Near. Not there.' : 'Nothing there.', clamp(lis.x, 50, W - 50), Math.max(lis.y - 30, 100), '#ffd8b0', 1.15);
      if (st === 0 && lis.y < tgt[1] - 30) lower(); return;
    }
    const p = piles.find(p => over(p, lis.x, lis.y)); if (!p) return pop('Only the shelf.', clamp(lis.x, 50, W - 50), Math.max(lis.y - 30, 100), '#ffd8b0');
    const [cx, cy] = centre(p); p.n++; out++; fly.push({ x: cx, y: cy, vx: rnd(-50, 50), vy: -150, rot: 0, vr: rnd(-3, 3), t: 0 }); AU.sfx('rustle', .7, 1.2); AU.sfx('cardput', .5, .8);
    if (p !== want) { wrong++; seek += 3; pop('Only linen.', cx, Math.max(cy - 34, 100), '#ffd8b0', 1.15); return; }
    round++; G.learned();
    if (round >= rows.length) { k = 'found'; t = 0; cheer('', cx, cy, 5); C.clear(); AU.sfx('laugh', .3, .9); C.say('LYDIA', LAUGH[2], { wait: .6 }); return; }
    cheer(round > 2 ? 'Farther in.' : 'Lower.', cx, cy - 8, round); aim();
  }
  return MiniGame(cfg, onWin);
};

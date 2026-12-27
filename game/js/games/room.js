// Chapter XXII: Room for Two. Everybody is curtseying to the window, and there is less room at every curtsey. Two people who stand up together make some.
'use strict';
for (const n of ['pem_ball', 'pem_ball2', 'rm_arm']) if (!DATA.scenes.includes(n) && !DATA.sprites.includes(n)) DATA.scenes.push(n);
{ let kept = 0; // how much of what follows had been heard, when the company gave way: nobody has to hear it twice
GAMES.room = done => {
  const onWin = () => { kept = 0; done(); };
  const AX = 73, AY = 138, A0 = .3, A1 = 1.98, LMAX = 198, HAND = 62, CX = 121, CY = 204, NEED = 8;
  const L = DATA.script.cuts.c22q.flatMap(p => p.lines); // what is said while they stand up: the scene itself
  // who is in the room: gentlemen and ladies, and the two pairs who have already made up their minds
  const WHO = [['bingley', 1, 126, 162, 'Mr. Bingley', 'jane'], ['jane', 0, 152, 186, 'Jane', 'bingley'], ['goulding', 1, 94, 226, 'Mr. Bennet', 'lady3'], ['lady3', 0, 64, 222, 'Mrs. Bennet', 'goulding'],
    ['gent2', 1, 66, 160], ['kitty', 0, 96, 158, 'Kitty'], ['mrslong', 0, 60, 190, 'Mrs. Long'], ['gent1', 1, 90, 190], ['lady1', 0, 150, 222], ['harrington', 1, 182, 216],
    ['jones', 1, 70, 256], ['lady2', 0, 104, 258], ['gent3', 1, 138, 254], ['hurst', 0, 170, 250]];
  let P, couples, sel = null, downs = 0, armOn = 0, len = 0, ph = 0, ang = A0, k = 'play', q = [], now = null, heard = 0, from = 0, found = 0, calm = 0, lastTurn = 1, wet = [], endT = 0, idle = 0, slow = 0, dark = null, rest = 2.5, revived = 0;
  const limit = G => Math.round(5 * G.kind), by = id => P.find(p => p.id === id), dir = () => [Math.cos(ang), Math.sin(ang)];
  const floor = (x, y, wet) => { const im = IMG[wet ? 'pem_ball2' : 'pem_ball']; if (im) ctx.drawImage(im, 60, wet ? 140 : 190, 50, 44, x - 25, y - 22, 50, 44); };
  const tell = (...ns) => { for (const n of ns) if (n > from) q.push(n); };
  const under = p => { if (len < 20) return false; const [dx, dy] = dir(), x = p.x - AX, y = p.y - 14 - AY, al = x * dx + y * dy, pe = Math.abs(x * dy - y * dx); return al > 8 && al < len + 3 && pe < 9; };
  const tip = () => { const [dx, dy] = dir(); return [AX + dx * (len - 14), AY + dy * (len - 14)]; };
  function giveWay(G, ps, text) { // somebody standing by himself has been seen
    for (const p of ps) { p.st = 'down'; p.to = null; p.t = 0; } if (sel && ps.includes(sel)) sel = null; downs++; found = 1; AU.sfx('deep', .55, 1.2); AU.sfx('curtsey', .6, .8); shake(1.6, .3); pop(text || (ps[0].m ? 'He gave way.' : 'She gave way.'), clamp(ps[0].x, 50, W - 50), ps[0].y - 46, '#ffb09a', 1.2);
    if (downs >= limit(G)) { kept = Math.max(from, now ? now.n - 1 : heard); G.fail('The company gave way once more, and then there was nowhere left to give way to.'); }
  }
  function join(G, a, b) {
    a.st = b.st = 'pair'; a.t = b.t = 0; const c = { a, b, cx: (a.x + b.x) / 2, cy: Math.max(a.y, b.y), ph: rnd(6), t: 0 }; couples.push(c); const n = couples.length;
    cheer(n < NEED ? `Room for ${['', '', 'four', 'six', 'eight', 'ten', 'twelve', 'fourteen'][n]}` : '', clamp(c.cx, 50, W - 50), c.cy - 44, n - 2); G.learned();
    if (a.id === 'bingley' || b.id === 'bingley') { tell(2, 3); armOn = 1; AU.sfx('hush', .6, .6); }
    if (a.id === 'goulding' || b.id === 'goulding') { tell(4, 5, 6, 7, 8); if (from >= 8) AU.music('assembly', 1.5); } // the violin strikes up when it is told of; or at once, if that has been heard already
    slow = 0; if (n >= NEED) { k = 'end'; endT = 0; sel = null; tell(9); grand('Eight couples', 'and a dance which nobody knows', 96); }
  }
  function touch(G) {
    const [tx, ty] = tip(); if (armOn && len > 60 && Math.hypot(inp.x - tx, inp.y - ty) < 12) { const ps = sel ? [sel] : []; if (ps.length) giveWay(G, ps, 'You have not been introduced.'); else { downs++; found = 1; shake(1.6, .3); AU.sfx('deep', .55, 1.2); pop('You have not been introduced.', W / 2, 150, '#ffb09a', 1.2); if (downs >= limit(G)) { kept = Math.max(from, now ? now.n - 1 : heard); G.fail('The company gave way once more, and then there was nowhere left to give way to.'); } } return; }
    let p = null, best = 19; for (const o of P) if (o.st === 'down' || o.st === 'up') { const d = Math.hypot(inp.x - o.x, inp.y - (o.y - 15)); if (d < best) { best = d; p = o; } } if (!p) return;
    const first = couples.length < 2, said = (s, o = p) => { pop(s, clamp(o.x, 56, W - 56), o.y - 46, '#ffe0a0', 1.1); AU.sfx('ui_bad', .4); };
    if (first && p.id !== 'bingley' && p.id !== 'jane') return said('Not before Jane.');
    if ((p.id === 'goulding' || p.id === 'lady3') && heard < 3 && from < 3) return said(p.m ? 'He is doing nothing.' : 'She is waiting to be asked.');
    if (p === sel) { p.st = 'down'; sel = null; AU.sfx('curtsey', .4, .9); return; }
    if (!sel || sel.m === p.m) { if (sel) sel.st = 'down'; sel = p; p.st = 'up'; p.t = 0; AU.sfx('ui_tap', .6); AU.sfx('rustle', .4, 1.2); return; }
    for (const o of [sel, p]) if (o.wants && o.wants !== (o === sel ? p : sel).id) return said(o.id === 'bingley' ? 'He has asked Jane.' : o.id === 'jane' ? 'Mr. Bingley has asked her.' : o.id === 'goulding' ? 'He has asked Mrs. Bennet.' : 'Mr. Bennet has asked her.', o);
    sel.st = 'walk'; sel.to = p; p.st = 'up'; p.t = 0; sel = null; AU.sfx('curtsey', .6);
  }
  const cfg = {
    id: 'room', title: 'Room for Two', music: 'tension', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'There is a lady at the window, with the water behind her, and out of politeness everybody is making room for her. If the floor is left empty, she will come in. Get them to dance.', rows: [
      [(x, y, t) => { const u = (t % 2.6) / 2.6; floor(x, y, 0); Guests.draw('bingley', x - 11, y + 20, { tall: 36, dir: 'E', filter: u < .2 ? 'brightness(.6)' : undefined }); Guests.draw('jane', x + 11, y + 20, { tall: 36, dir: 'W', filter: u < .55 ? 'brightness(.6)' : undefined }); if (u > .1 && u < .3) tapping(x - 9, y + 4, 0.7); if (u > .45 && u < .65) tapping(x + 13, y + 4, 0.7); }, 'TAP a gentleman, then a lady. They STAND UP together.'],
      [(x, y, t) => { floor(x, y, 1); Guests.draw('gent1', x + 6, y + 21, { tall: 36 }); ctx.save(); ctx.translate(x - 30, y - 26); ctx.rotate(-1.0 + Math.sin(t * 1.6) * .35); const im = IMG.rm_arm; if (im) ctx.drawImage(im, 0, 90, 64, 154, -4, 0, 24, 58); ctx.restore(); }, 'The HAND must not find anybody standing ALONE.'],
      [(x, y, t) => { floor(x, y, 0); const a = t * 2.4; Guests.draw('goulding', x + Math.cos(a) * 9, y + 19 + Math.sin(a) * 3, { tall: 34, dir: Guests.quarter(-Math.sin(a), Math.cos(a) * .4), walk: t * 1.6 }); Guests.draw('lady3', x - Math.cos(a) * 9, y + 19 - Math.sin(a) * 3, { tall: 34, dir: Guests.quarter(Math.sin(a), -Math.cos(a) * .4), walk: t * 1.6 }); }, 'It passes over those who are DANCING. If any STOP, tap them.'],
    ] },
    hint: 'Wait till the hand has GONE BY. Then choose two who are NEAR each other.',
    winText: 'It was generally agreed to have been a very pleasant ball. Mrs. Long had her gown mended at Lambton.',
    score: { hi: false, marks: [2, 0], how: 'let nobody be found standing alone.', get: () => ({ v: downs, text: downs ? `Eight couples, and the company gave way ${downs === 1 ? 'once' : downs === 2 ? 'twice' : downs + ' times'}` : 'Eight couples, and nobody obliged to give way' }) },
    near: () => `${['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'][couples.length]} of the eight couples had stood up.`,
    init(G) {
      AU.preload(L.map(l => AU.voUrl(l[0]))); from = kept; kept = 0;
      P = WHO.map(([id, m, x, y, name, wants]) => ({ id, m, x, y, name, wants, st: 'down', t: 9, to: null }));
      couples = [{ a: { id: 'darcy', x: CX, y: CY, st: 'pair' }, b: { id: 'eliz', x: CX, y: CY, st: 'pair' }, cx: CX, cy: CY, ph: 0, t: 9 }];
      for (let i = 0; i < 34; i++) wet.push([rnd(0, W), rnd(136, 296), rnd(6)]);
      G.dbg = () => ({ k, heard, slow, P: P.map(p => [p.id, p.m, Math.round(p.x), Math.round(p.y), p.st, under(p)]), sel: sel && sel.id, ang, len, armOn, n: couples.length, downs, now: now && now.n, q: q.length, tip: tip(), sweep: Math.sin(ph), tired: (c => c && [c.cx, c.cy - 14])(couples.find(c => c.tired)) });
    },
    start() { tell(1); },
    update(G, dt) {
      // what is being said
      if (now && (now.t += dt) > now.dur) now = null;
      if (!now && q.length) { const n = q.shift(), l = L[n - 1], v = AU.say(l[0]); now = { n, who: l[1], text: l[2], id: l[0], t: 0, dur: (v ? v.dur : readFor(l[2])) + .4 }; heard = Math.max(heard, n); if (n === 8) AU.music('assembly', 1.5); }
      for (const p of P) p.t += dt; for (const c of couples) c.t += dt; found = Math.max(0, found - dt * 1.6); idle += dt;
      // the arm: in at the window, and to and fro across the room. A company that does nothing gives way of itself
      const going = k === 'end' && (now && now.n === 9 && now.t > 1.5 || !now && !q.length); if (k === 'end') endT += dt;
      if (going) { len = Math.max(0, len - dt * 70); if (len <= 0 && !now && !q.length && endT > 2.5) return G.win(); }
      if (k === 'play' && !P.some(p => p.st === 'walk') && (slow += dt) > (couples.length < 2 ? 21 : 16) * G.kind) { slow = 0; downs++; found = 1; AU.sfx('deep', .5, 1.1); AU.sfx('curtsey', .6, .8); shake(1.2, .3); pop('The company gave way.', W / 2, 150, '#ffb09a', 1.2); if (sel) { sel.st = 'down'; sel = null; } if (downs >= limit(G)) { kept = Math.max(from, now ? now.n - 1 : heard); return G.fail('The company gave way once more, and then there was nowhere left to give way to.'); } }
      // all are up; now they have to be kept up, till the stranger gives it over. A couple gets out of breath, and stops, and is to be set going before the hand comes to them
      if (k === 'end' && !going) {
        const tired = couples.find(c => c.tired); if (tired) { tired.tired += dt; if (tired.tired > .9 && under({ x: tired.cx, y: tired.cy + 4 })) { tired.tired = 0; rest = 2.2; if (downs < limit(G) - 1) downs++; found = 1; AU.sfx('deep', .55, 1.2); shake(1.4, .3); pop('They were found standing.', clamp(tired.cx, 60, W - 60), tired.cy - 46, '#ffb09a', 1.2); } }
        else if ((rest -= dt) <= 0) { const side = Math.sin(ph) >= 0 ? 1 : -1, far = c => (Math.atan2(c.cy - 10 - AY, c.cx - AX) - ang) * side, may = couples.slice(1).filter(c => !c.tired && (far(c) > .5 || far(c) < -.15)); if (may.length) { const c = pick(may); c.tired = .01; AU.sfx('stumble', .3, 1.2); } }
      }
      if (armOn && !going) {
        if (k !== 'end' || len >= LMAX) len = Math.min(LMAX, len + dt * 60); const T = (11.5 - Math.min(couples.length, 7) * .55) * G.kind; if (len > 80) ph += dt * Math.PI * 2 / T; ang = A0 + (A1 - A0) * (.5 - .5 * Math.cos(ph));
        const side = Math.sin(ph) >= 0 ? 1 : -1; if (side !== lastTurn) { lastTurn = side; AU.sfx('hush', .35, .55); }
        const seen = P.filter(p => (p.st === 'up' || p.st === 'walk') && p.t > .3 && under(p));
        if (seen.length) { const all = new Set(seen); for (const p of P) if (p.st === 'walk' && (all.has(p) || all.has(p.to))) { all.add(p); all.add(p.to); } for (const p of P) if (p.st === 'up' && P.some(o => o.to === p && all.has(o))) all.add(p); giveWay(G, [...all]); if (G.state !== 'play') return; }
      }
      // whoever has been asked for is walked up to
      for (const p of P) if (p.st === 'walk') { const o = p.to, dx = o.x - (o.x > p.x ? 13 : -13) - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy), v = 64 * dt; p.dx = dx; p.dy = dy; if (d <= v + .5) { p.x += dx; p.y += dy; p.to = null; join(G, p, o); } else { p.x += dx / d * v; p.y += dy / d * v; } }
      if (k === 'play' && tapped()) { idle = 0; touch(G); }
      else if (k === 'end' && tapped()) { const c = couples.find(c => c.tired && Math.hypot(inp.x - c.cx, inp.y - (c.cy - 14)) < 26); if (c) { c.tired = 0; revived++; rest = Math.max(1, 2 - revived * .12); AU.sfx('curtsey', .5, 1.2); cheer(['On they go', 'Again!', 'Once more', 'Never tired'][revived % 4], clamp(c.cx, 50, W - 50), c.cy - 44, Math.min(revived, 6)); } }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), n = couples ? couples.length : 1, R = 34 + n * 15 - Math.min(downs, 6) * 4, end = k === 'end' ? clamp(endT / 26, 0, 1) : 0; // she takes the water with her, by degrees
      img('pem_ball', 0, 0); img('pem_ball2', 0, 0, { a: 1 - end });
      for (const [x, a] of [[28, .14], [73, .34], [109, .14]]) softly(x, 108, 20, 40, '70,196,186', a * (1 - end) * (1 + .4 * Math.sin(T * 1.7 + x))); // the light of the water, going about in the windows
      // the wet, and the dry place in the middle of it, which is as large as the company makes it
      { const g = ctx.createRadialGradient(CX, CY + 6, R * .55, CX, CY + 6, R + 46); g.addColorStop(0, 'rgba(10,24,32,0)'); g.addColorStop(1, `rgba(10,24,32,${.62 * (1 - end)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (const [x, y, o] of wet) { const d = Math.hypot(x - CX, (y - CY - 6) * 1.3); if (d < R + 6) continue; const a = (.12 + .14 * Math.sin(T * 1.7 + o)) * clamp((d - R) / 30, 0, 1) * (1 - end); rect(x + Math.sin(T * .7 + o) * 3, y, 7 + (o % 3) * 3, .8, '#cfe6ee', a); } }
      softly(CX, CY + 2, R * 1.1, R * .5, '255,214,150', .1 + .02 * n);
      // the company
      const all = []; for (const p of P) if (p.st !== 'pair') all.push([p.y, () => person(p, T)]);
      for (const c of couples) { if (c.tired) { all.push([c.cy, () => { ctx.save(); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 1.3; ctx.globalAlpha = .6 + .4 * Math.sin(TIME * 8); ctx.beginPath(); ctx.ellipse(c.cx, c.cy, 19, 7, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); for (const [q, sx, d] of [[c.a, -8, 'E'], [c.b, 8, 'W']]) Guests.draw(q.id, c.cx + sx, c.cy, { tall: tall(c.cy, q) * (.985 + .015 * Math.sin(T * 6 + sx)), dir: d, filter: 'brightness(.8)' }); }]); continue; }
        const a = T * 2.3 + c.ph, r = 8 * clamp(c.t * 2, .4, 1), ox = Math.cos(a) * r, oy = Math.sin(a) * r * .42;
        all.push([c.cy + oy, () => Guests.draw(c.a.id, c.cx + ox, c.cy + oy, { tall: tall(c.cy, c.a), dir: Guests.quarter(-Math.sin(a), Math.cos(a) * .42), walk: T * 1.7 + c.ph })]);
        all.push([c.cy - oy, () => Guests.draw(c.b.id, c.cx - ox, c.cy - oy, { tall: tall(c.cy, c.b), dir: Guests.quarter(Math.sin(a), -Math.cos(a) * .42), walk: T * 1.7 + c.ph + .5 })]); }
      all.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
      if (len > 1) arm(T);
      if (G.state !== 'play') return;
      // names, for those who have made up their minds
      const named = n < 2 ? ['bingley', 'jane'] : by('goulding').st !== 'pair' && (heard >= 3 || from >= 3) ? ['goulding', 'lady3'] : [];
      for (const p of P) if (p.name && p.st !== 'pair' && (named.includes(p.id) || p === sel)) tag(p.name, p.x, p.y - tall(p.y, p) - 3, { size: 10, sc: false, color: '#ffe6b0' });
      count(`Couples ${n} of ${NEED}`, 8); if (downs) { const s = `Gave way ${downs} of ${limit(G)}`; count(s, W - 30 - measure(s, { size: 10.5 })); }
      if (k === 'play') { const s = n < 2 ? (sel ? 'Now TAP Jane.' : 'TAP Mr. Bingley, then Jane.') : sel ? (sel.m ? 'Now TAP a lady for him.' : 'Now TAP a gentleman for her.') : P.some(p => p.st === 'walk') ? 'He is going to her...' : 'TAP a gentleman, then a lady.';
        alarm(s, 22, found > 0 ? {} : { fill: '#33291a', color: '#ffe6b0' });
        if (G.teach || n < 2 && idle > 5) { const p = by(sel && sel.id === 'bingley' ? 'jane' : sel ? 'bingley' : 'bingley'); if (p.st !== 'walk' && !P.some(o => o.st === 'walk')) tapping(p.x + 2, p.y - 22, TIME); } }
      if (k === 'end') { const c = couples.find(c => c.tired); if (c) { alarm('They are out of breath. TAP them!', 22, {}); if (revived < 2) tapping(c.cx + 2, c.cy - 20, TIME); } else if (endT > 3 && (q.length || now && now.n < 9)) alarm('Keep them all dancing.', 22, { fill: '#33291a', color: '#ffe6b0' }); }
      if (now) said();
    },
  };
  const tall = (y, p) => (30 + (y - 150) * .1) * (p.id === 'mrslong' ? .96 : 1);
  function person(p, T) {
    const h = tall(p.y, p);
    if (p.st === 'down') { const u = easeOut(clamp(p.t * 3, 0, 1)), s = 1 - .2 * u; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, s); Guests.draw(p.id, 0, 0, { tall: h, dir: Guests.eighth(AX - p.x, AY - p.y), filter: 'brightness(.66) saturate(.8)' }); ctx.restore(); return; }
    if (p === sel) { ctx.save(); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 1.2; ctx.globalAlpha = .6 + .4 * Math.sin(TIME * 7); ctx.beginPath(); ctx.ellipse(p.x, p.y - 1, 10, 4, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    if (p.st === 'walk') return Guests.draw(p.id, p.x, p.y, { tall: h, dir: Guests.quarter(p.dx || 0, p.dy || 1), walk: T * 2.2 });
    const o = P.find(o => o.to === p); Guests.draw(p.id, p.x, p.y, { tall: h, dir: o ? Guests.eighth(o.x - p.x, o.y - p.y) : 'S' });
  }
  // Her sleeve is as long as it is wanted, and her hand is at the end of it. It is laid down a slice at a time along a line that is never quite straight: narrow where it comes over the sill, and broad where it is near
  function arm(T) {
    const im = IMG.rm_arm; if (!im) return; if (!dark) { dark = document.createElement('canvas'); dark.width = im.width; dark.height = im.height; const g = dark.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a0608'; g.fillRect(0, 0, im.width, im.height); }
    const bend = clamp(len / LMAX, 0, 1), lay = (pic, dx, dy) => { ctx.save(); ctx.translate(AX + dx, AY + dy); ctx.rotate(ang - Math.PI / 2);
      for (let d = 0; d < len; d += 2) { const u = d / len, own = 242 - (len - d) / .56, row = own > 84 ? own : 84 - (84 - own) * .22, k = .56 * lerp(.5, 1, clamp(d / 125, 0, 1)); // above the elbow the silk is only pulled out longer
        const off = Math.sin(u * Math.PI) * (Math.sin(T * .9) * 5 + Math.sin(u * 7 - T * 2.1) * 2.2) * bend; ctx.drawImage(pic, 0, clamp(Math.floor(row), 2, 252), 64, 3, off - 32 * k, d, 64 * k, 2.7); }
      ctx.restore(); };
    ctx.save(); ctx.globalAlpha = .3; lay(dark, 5, 7); ctx.restore(); lay(im, 0, 0);
    { const g = ctx.createRadialGradient(AX, AY - 8, 4, AX, AY - 8, 34); g.addColorStop(0, 'rgba(18,58,62,.95)'); g.addColorStop(.45, 'rgba(26,84,88,.6)'); g.addColorStop(1, 'rgba(26,84,88,0)'); ctx.fillStyle = g; ctx.fillRect(AX - 34, AY - 42, 68, 68); } // it comes out of the dark of the water
    for (let i = 0; i < 6; i++) { const q = (T * .7 + i * .37) % 1, d = len * (.2 + .13 * i), [dx, dy] = dir(); if (d < len - 20 && len > 60) rect(AX + dx * d + 6, AY + dy * d + 8 + q * 16, 1, 2.4, '#bfe6e4', .7 * (1 - q)); } // and drips
  }
  function said() { // the story goes on at the foot of the room
    const a = clamp(Math.min(now.t * 5, (now.dur - now.t) * 5), 0, 1);
    if (now.who === 'N') { const f = { size: 10.5, italic: true }, l = even(now.text, W - 28, f), h = l.length * 12.5 + 12, y = H - 6 - h; box(6, y, W - 12, h, { a }); l.forEach((s, i) => txt(s, W / 2, y + 15 + i * 12.5, { ...f, align: 'center', a })); }
    else { const f = { size: 10.5, italic: true }, l = wrap(now.text, W - 54, f), h = Math.max(30, l.length * 12.5 + 12); bubble(now.who, now.text, 6, H - 6 - h, { w: W - 54, size: 10.5, a, vis: mouth(now.who, now.id, now.t) }); }
  }
  return MiniGame(cfg, onWin);
};
}

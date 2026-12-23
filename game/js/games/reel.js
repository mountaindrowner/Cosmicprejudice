// Chapter VII: The Northern Reel. The floor has been chalked for the ball, and the steps come down it in time to the tune. The great glass has its own opinion of where one's feet should go.
'use strict';
GAMES.reel = onWin => {
  const B = 60 / 140.824, OFF = .259, FALL = 4 * B, TOP = 266, HIT = 336, X = { L: [70, 38], R: [146, 178] };
  // H: he has her by the hand, and it is not to be let go for ten beats.
  // L, R: a step that side. T: turn, either side will do. o: the boards have opened on the other side (step on the good one). A dash waits a beat.
  const FIG = [
    { say: ['The Northern Reel', 'Step when the slipper reaches the ring.'], s: 'L-R-L-R-L-R-T---L-L-R-R-T---' },
    { say: ['Down the middle', 'The boards have opened. Step on the other side.'], s: 'L-Ro-L-Lo-R-Ro-T---LR-RL-Lo-Ro-T---' },
    { say: ['The great glass', 'Do not mind what it tells you.'], s: 'R-L-Ro-R-LR-L-T---RL-R-Lo-LR-T---', lie: true },
    { say: ['A narrow black interval', '\u201cDo not look there. Look at me.\u201d'], s: 'L-R-L-H-----------R-L-', lie: true, dark: true },
    { say: ['Hands all round', 'The whole set, to the end!'], s: 'LRL-RLR-T---LRLR-RLRL-LR-T---LRLRLR-T---', last: true },
  ];
  const notes = [], HOLD = 10; let end = 0, grip = null; // grip: while he has her hand. off: how long it has been let go
  const gripping = () => inp.down || inp.pts.some(q => !q.up) || inp.keys.ArrowLeft || inp.keys.ArrowRight;
  { let b = 8; FIG.forEach((f, i) => { f.b0 = b - 6; for (let k = 0; k < f.s.length; k++) { const c = f.s[k]; if (c === 'o') continue; if (c !== '-') notes.push({ b, c, o: f.s[k + 1] === 'o', f: i, done: 0 }); b++; } f.b1 = b; b += 5; }); end = b; }
  let s = 0, hits = 0, perfect = 0, streak = 0, best = 0, el = { x: 108, tx: 0, hop: 0, spin: 0, sad: 0 }, fig = 0, glare = 0, stumble = 0, flashL = 0, flashR = 0, vol = 1, wrongs = 0;
  const DANCERS = [['gent1', 'lady1'], ['bingley', 'jane'], ['gent2b', 'lady3'], ['officer', 'lydia']].map(p => p.map(i => Guests.ids.includes(i) ? i : 'gent1'));
  const beat = () => s / B, at = n => n.b * B - s; // seconds until it is wanted
  const cfg = {
    id: 'reel', title: 'The Northern Reel', music: 'cards', amb: 'murmur', pauseAt: [W - 16, 4],
    tips: ['Slippers are chalked on the floor, and they come down it in time to the music.', 'TAP the LEFT or the RIGHT side as each slipper reaches its ring. A GOLD pair is a turn: tap either side.', 'If the boards open, step on the other side. If Mr. Darcy takes her hand, HOLD, and do not let go. Never take advice from the looking-glass.'],
    winText: 'They went down the dance and came up it again, and it was said to have been the best Reel of the winter. There were four couple still standing.', composureFail: 'Elizabeth went down the middle, a good deal further than the figure required. Mr. Darcy drew her up by the wrist.',
    score: { hi: true, marks: [Math.round(notes.length * .78), Math.round(notes.length * .97)], how: 'keep in step from beginning to end.', get: () => ({ v: hits, text: `${hits} steps of ${notes.length} in time, ${best} running` }) },
    near: () => `They had got as far as \u201c${FIG[fig].say[0]}\u201d.`,
    init(G) { AU.preload(['c7a_15', 'c7a_17'].map(AU.voUrl)); G.dbg = () => ({ notes: notes.map(n => ({ ...n, at: at(n) })), s, fig, grip }); },
    update(G, dt) {
      s += dt; const m = AU.musicAt('cards'); if (m !== null) { let e = ((m - OFF - .02) % B + B) % B - (s % B); if (e > B / 2) e -= B; if (e < -B / 2) e += B; s += e * Math.min(1, dt * (s < 2 ? 8 : 2)); }
      const b = beat(); FIG.forEach((f, i) => { if (b >= f.b0) fig = i; }); const F = FIG[fig], inDark = F.dark && b > F.b0 + 3 && b < F.b1 + 1; glare = lerp(glare, inDark ? 1 : F.lie ? .45 : 0, Math.min(1, dt * 3));
      const v = inDark ? .12 : 1; if (v !== vol) { vol = v; AU.musicVol(v, .12); if (v < 1) { AU.sfx('deep', .8); G.after(.6, () => AU.say('c7a_17')); } else AU.sfx('grand', .5); }
      flashL = Math.max(0, flashL - dt * 4); flashR = Math.max(0, flashR - dt * 4); el.hop = Math.max(0, el.hop - dt * 4.5); el.spin = Math.max(0, el.spin - dt * 1.7); stumble = Math.max(0, stumble - dt * 2); el.x = lerp(el.x, 108 + el.tx * 13, Math.min(1, dt * 14));
      if (Math.floor(b) !== Math.floor((s - dt) / B) && inDark && Math.floor(b) % 2 === 0) AU.sfx('stamp', .3, 1.3); // the feet of the other gentlemen
      const taps = []; if (tapped()) taps.push(inp.x < W / 2 ? 'L' : 'R'); for (const q of inp.pts) if (q.tap && !(tapped() && Math.abs(q.x - inp.x) < 1)) taps.push(q.x < W / 2 ? 'L' : 'R'); if (inp.hit.ArrowLeft) taps.push('L'); if (inp.hit.ArrowRight) taps.push('R');
      const h = notes.find(n => n.c === 'H'); if (h && !h.done) hold(G, h, dt); if (!grip || !grip.on) for (const c of taps) step(G, c);
      for (const n of notes) if (!n.done && n.c !== 'H' && at(n) < -.2) { n.done = -1; miss(G, n, 'Late.'); }
      if (b > end - 3) { hits > 0 && G.state === 'play' && G.win(); }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), b = G.state === 'intro' ? t / B : beat(), F = FIG[fig], pulse = 1 - (b % 1), dip = p => Math.abs(Math.sin((b + p) * Math.PI / 2)) * 3; img(Live.get('rl_glass', t), 0, 0);
      // in the glass
      ctx.save(); ctx.beginPath(); ctx.rect(38, 60, 140, 134); ctx.clip(); rect(38, 60, 140, 134, '#2a2018', .5); { const g = ctx.createRadialGradient(108, 90, 5, 108, 110, 95); g.addColorStop(0, 'rgba(255,190,110,.30)'); g.addColorStop(1, 'rgba(255,170,90,0)'); ctx.fillStyle = g; ctx.fillRect(38, 60, 140, 134); }
      const still = glare > .7; DANCERS.forEach((p, i) => { const x = 54 + i * 36, o = Math.sin(b * Math.PI / 4 + i * 1.6), sw = still ? 0 : o * 7; p.forEach((id, k) => Guests.draw(id, x + (k ? 8 : -8) + (k ? -sw : sw), 170 + (still ? 0 : -dip(i)), { tall: 48, dir: still ? 'S' : k ? 'W' : 'E', walk: still ? undefined : b / 4 + i * .2 + k * .5, shadow: false, filter: `brightness(${still ? .42 : .62}) saturate(.5)` })); });
      // their own two selves, not quite together with them. When everybody else in the glass turns to look out, she does not
      { const lag = F.lie ? .5 : 0, k = still ? 0 : 1; Guests.draw('darcy', 126 - el.tx * 7 * k, 194, { tall: 66, dir: still ? 'S' : 'N', shadow: false, filter: `brightness(${still ? .5 : .75}) saturate(.6)` }); Guests.draw('eliz', still ? 92 : 92 + (lag ? -1 : 1) * el.tx * 7, 194 - (still ? 0 : dip(lag)), { tall: 66, dir: 'N', shadow: false, filter: `brightness(${still ? .62 : .8}) saturate(.6)` }); }
      const gl = ctx.createLinearGradient(38, 60, 178, 194); gl.addColorStop(0, 'rgba(200,225,255,.13)'); gl.addColorStop(.45, 'rgba(200,225,255,0)'); gl.addColorStop(1, `rgba(150,190,200,${.05 + glare * .16})`); ctx.fillStyle = gl; ctx.fillRect(38, 60, 140, 134); ctx.restore();
      // the rest of the set
      for (const [k, x] of [[0, 84], [1, 108], [2, 132]]) { const p = DANCERS[k], a = b * Math.PI / 4 + k * 2; Guests.draw(p[k % 2], x + Math.sin(a) * 6, 262 - dip(k * .5), { tall: 46, dir: Math.sin(a) > 0 ? 'E' : 'W', walk: b / 4 + k * .3, filter: `brightness(${.8 - glare * .4})` }); }
      // the chalk
      const pos = (c, k) => { const q = k * k * .35 + k * .65, i = c === 'L' ? 'L' : 'R'; return [lerp(X[i][0], X[i][1], q), lerp(TOP, HIT, q), lerp(.36, .82, q)]; };
      for (const c of ['L', 'R']) { const [x0, y0] = pos(c, 0), [x1, y1] = pos(c, 1), fl = c === 'L' ? flashL : flashR; ctx.save(); ctx.globalAlpha = .16; ctx.fillStyle = '#f4ead0'; ctx.beginPath(); ctx.moveTo(x0 - 8, y0); ctx.lineTo(x0 + 8, y0); ctx.lineTo(x1 + 22, y1 + 8); ctx.lineTo(x1 - 22, y1 + 8); ctx.fill(); ctx.globalAlpha = .55 + pulse * .4; ctx.strokeStyle = fl > 0 ? '#ffe28a' : '#f4ead0'; ctx.lineWidth = 1.6 + fl * 2; ctx.beginPath(); ctx.ellipse(x1, y1, 23 + fl * 7 + pulse * 1.5, 13 + fl * 4 + pulse, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      for (const n of [...notes].reverse()) {
        const a = at(n); if (a > FALL || a < -.32 || n.done > 0 || n.c === 'H' && a < 0) continue; const k = 1 - a / FALL, fade = clamp(k * 6, 0, 1) * (n.done < 0 ? .3 : 1) * (F.dark && glare > .3 ? .55 : 1);
        const draw = (c, gold) => { const [x, y, z] = pos(c, Math.min(k, 1.12)), w = 46 * z, h = 48 * z; if (gold) { ctx.save(); ctx.globalAlpha = .5 * fade; ctx.fillStyle = '#ffc850'; ctx.beginPath(); ctx.ellipse(x, y, 24 * z, 14 * z, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } ctx.save(); if (gold) ctx.filter = 'sepia(1) saturate(4) brightness(1.05)'; img('rl_shoe', x - w / 2, y - h / 2, { w, h: h * .86, a: fade, flip: c === 'R' }); ctx.restore(); };
        const hole = c => { const [x, y, z] = pos(c, Math.min(k, 1.12)); img('rl_gap', x - 27 * z, y - 13 * z, { w: 54 * z, h: 26 * z, a: clamp(k * 6, 0, 1) }); };
        if (n.c === 'H') { if (!grip || !grip.on) { const y = lerp(TOP, HIT - 34, clamp(k, 0, 1)), z = lerp(.3, .8, clamp(k, 0, 1)); img('rl_hands', W / 2 - 64 * z, y - 36 * z, { s: z, a: fade }); if (k > .55) txt('HOLD', W / 2, y + 36 * z + 12, { align: 'center', size: 13, italic: true, color: GOLD, halo: true }); } continue; }
        if (n.c === 'T') { draw('L', true); draw('R', true); } else { if (n.o) hole(n.c === 'L' ? 'R' : 'L'); draw(n.c); }
      }
      if (glare > .02) { rect(0, 210, W, H - 210, '#05060a', glare * .5); rect(0, 0, W, 44, '#05060a', glare * .5); }
      // Mr. Darcy and Miss Bennet; while he has her hand they are nearer than this
      if (!(grip && grip.on))
      { const spin = el.spin > 0 ? Math.floor((1 - el.spin) * 16) % 8 : -1, D = Guests.DIRS, hy = Math.sin(el.hop * Math.PI) * 7, r = spin >= 0 ? (1 - el.spin) * Math.PI * 4 : 0, ox = spin >= 0 ? Math.cos(r + Math.PI) * 15 : -15, oy = spin >= 0 ? Math.sin(r) * 4 : 0, A = { id: 'eliz', x: el.x + ox, y: 356 - oy - hy, d: spin >= 0 ? D[spin] : 'E' }, C = { id: 'darcy', x: el.x - ox, y: 356 + oy - hy * .5, d: spin >= 0 ? D[(spin + 4) % 8] : 'W' };
        [A, C].sort((p, q) => p.y - q.y).forEach(p => Guests.draw(p.id, p.x + (stumble > 0 && p.id === 'eliz' ? Math.sin(t * 40) * stumble * 2.5 : 0), p.y, { tall: 80, dir: p.d, walk: el.hop > 0 && spin < 0 ? 1 - el.hop : undefined, filter: glare > .5 && p.id === 'darcy' ? 'brightness(1.12)' : undefined })); }
      if (grip && grip.on) { // the floor goes by underneath; what matters is the hand
        const p = clamp(grip.t / (HOLD * B), 0, 1), off = grip.off > .12, z = .86 + (off ? -.06 : .03 * pulse), sh = off ? Math.sin(t * 50) * 2 : 0; for (let i = 0; i < 3; i++) { const q = (b * .22 + i / 3) % 1, x = i % 2 ? 40 : 176, w = lerp(20, 56, q); img('rl_gap', x - w / 2, lerp(250, 372, q) - w * .24, { w, h: w * .48, a: Math.sin(q * Math.PI) }); }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W / 2, 288, 4, W / 2, 288, 78); g.addColorStop(0, `rgba(255,180,90,${off ? .08 : .2 + .14 * pulse})`); g.addColorStop(1, 'rgba(255,160,70,0)'); ctx.fillStyle = g; ctx.fillRect(0, 200, W, 184); ctx.restore();
        img('rl_hands', W / 2 - 64 * z + sh, 286 - 36 * z, { s: z, a: off ? .55 : 1 }); rect(W / 2 - 46, 326, 92, 4, '#000', .7); rect(W / 2 - 45, 327, 90 * p, 2, off ? '#ff9a78' : GOLD);
        txt(off ? 'HOLD! Do not let go!' : 'HOLD', W / 2, 346, { align: 'center', size: off ? 13 : 12, italic: true, color: off ? '#ffb09a' : GOLD, halo: true }); }
      if (G.state !== 'play') return;
      // what the glass has to say
      if (F.lie) { const n = notes.find(n => !n.done && at(n) < FALL * .75 && at(n) > -.05 && n.c !== 'T' && n.c !== 'H'); if (n) { const bad = n.c === 'L' ? 'R' : 'L', x = bad === 'L' ? 66 : 150, q = .55 + .45 * Math.sin(t * 14); ctx.save(); ctx.filter = 'hue-rotate(150deg) saturate(2)'; img('rl_shoe', x - 14, 107, { w: 28, h: 28, a: .5 + .4 * q }); ctx.restore(); txt(glare > .7 ? 'Here, dear.' : 'Here!', x, 104, { align: 'center', size: 9, italic: true, color: '#a8ffe8', a: .55 + .4 * q }); } }
      const bb = b - F.b0; if (bb > 0 && bb < 6) { const a = clamp(Math.min(bb * 2, (6 - bb) * 1.5), 0, 1); box(12, 206, W - 24, 34, { a }); txt(F.say[0], W / 2, 220, { align: 'center', size: 11.5, italic: true, color: GOLD, a }); txt(F.say[1], W / 2, 233, { align: 'center', size: 8.5, italic: true, a }); }
      else if (streak > 3) tag(`${streak} in step`, W / 2, 210, { size: 10, color: GOLD });
      if (G.teach) { const n = notes.find(n => !n.done); if (n && at(n) < .5 && n.c !== 'H') coach('tap', n.c === 'L' ? X.L[1] : X.R[1], HIT + 2); }
    },
  };
  function step(G, c) {
    el.hop = 1; el.tx = c === 'L' ? -1 : 1; if (c === 'L') flashL = 1; else flashR = 1;
    const n = notes.find(n => !n.done && Math.abs(at(n)) < .2 && (n.c === c || n.c === 'T')) || notes.find(n => !n.done && n.c !== 'H' && Math.abs(at(n)) < .2), x = c === 'L' ? X.L[1] : X.R[1];
    if (!n) { AU.sfx('stamp', .25, 1.5); return; }
    if (n.c !== c && n.c !== 'T') { n.done = -1; wrongs++; if (n.o) AU.say('c7a_15'); miss(G, n, n.o ? 'Through the floor!' : FIG[n.f].lie ? 'So said the glass.' : 'The other foot.', x); return; }
    const e = Math.abs(at(n)); n.done = 1; hits++; streak++; best = Math.max(best, streak); if (e < .09) perfect++; G.learned(); G.composure = Math.min(1, G.composure + .025); AU.sfx('stamp', .55, 1.15); AU.sfx('clink', .22, 1 + (streak % 8) * .09);
    if (n.c === 'T') { el.spin = 1; el.tx = 0; cheer(pick(['Handsomely turned!', 'How well they go!', 'A great deal of dancing!']), W / 2, 262, Math.min(8, streak)); burst(108, 320, 14, '#ffd880'); }
    else { burst(x, HIT, 5, '#fff4d8'); if (e < .09 && streak % 4 === 0) pop('Just so!', x, HIT - 20, GOLD); }
  }
  function hold(G, n, dt) {
    if (at(n) > .3) return; if (!grip) grip = { t: 0, off: 0, total: 0, on: true, warned: 0 };
    if (at(n) > 0) return; const g = grip, was = g.t; g.t = -at(n); if (was <= .05 && !g.said) { g.said = 1; sayLine('Do not let go.'); AU.sfx('rustle', .5); } if (g.t > 2.3 && g.said < 2) { g.said = 2; sayLine('Here, dear.'); }
    if (gripping()) g.off = 0; else { g.off += dt; if (g.t > .8) { g.total += dt; if (g.off > .55 && g.t < HOLD * B - .5) { g.off = -.4; G.composure -= .1; stumble = 1; streak = 0; oops('Her hand slipped.', W / 2, 250); } } }
    if (g.t >= HOLD * B) { g.on = false; if (g.total < .5) { n.done = 1; hits++; streak++; best = Math.max(best, streak); G.composure = Math.min(1, G.composure + .2); grand('She did not look', 'nor did she let go.'); burst(W / 2, 288, 18, '#ffd880'); G.after(.5, () => sayLine('I had not thought of it.')); } else { n.done = -1; AU.sfx('hush', .5); } }
  }
  function miss(G, n, w, x) { streak = 0; stumble = 1; G.composure -= n.o && w[0] === 'T' ? .13 : .085; oops(w, x || (n.c === 'L' ? X.L[1] : n.c === 'R' ? X.R[1] : W / 2), HIT - 22); }
  return MiniGame(cfg, onWin);
};

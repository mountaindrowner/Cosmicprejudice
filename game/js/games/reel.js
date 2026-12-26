// Chapter VII: The Northern Reel. The floor has been chalked for the ball, and the steps come down it in time to the tune. The great glass has its own opinion of where one's feet should go.
'use strict';
GAMES.reel = onWin => {
  const B = 60 / 140.824, OFF = .259, FALL = 4 * B, TOP = 266, HIT = 336, X = { L: [70, 38], R: [146, 178] };
  // H: he has her by the hand, and it is not to be let go for ten beats.
  // L, R: a step that side. T: turn, either side will do. o: the boards have opened on the other side (step on the good one). A dash waits a beat.
  const FIG = [
    { say: ['The Northern Reel', 'TAP that side when the two rings meet.'], s: 'L-R-L-R-L-R-T---L-L-R-R-T---' },
    { say: ['Down the middle', 'There are holes in the floor. Tap the slipper, not the hole.'], s: 'L-Ro-L-Lo-R-Ro-T---LR-RL-Lo-Ro-T---' },
    { say: ['The great glass', 'The glass tells lies. Follow the slippers on the FLOOR.'], s: 'R-L-Ro-R-LR-L-T---RL-R-Lo-LR-T---', lie: true },
    { say: ['A narrow black interval', 'When he takes your hand, HOLD, and do not let go.'], s: 'L-R-L-H-----------R-L-', lie: true, dark: true },
    { say: ['Hands all round', 'Everything you have learnt, to the end!'], s: 'LRL-RLR-T---LRLR-RLRL-LR-T---LRLRLR-T---', last: true },
  ];
  // What they say to one another, going down the dance: civil at first. [figure, beats after its notice is gone, for how many beats, who, what]
  const TALK = [
    [0, 1, 9, 'ELIZ', 'You dance it very well, for a man who dislikes dancing.'], [0, 12, 8, 'DARCY', 'I dislike it less than I did an hour ago.'],
    [1, 2, 8, 'ELIZ', 'Are the floors always so at Netherfield?'], [1, 12, 7, 'DARCY', 'Bingley took the house furnished.'], [1, 21, 7, 'ELIZ', 'That would account for it.'],
    [2, 1, 5, 'DARCY', 'You are smiling.'], [2, 7, 8, 'ELIZ', 'I am counting. At a ball it is the same thing.'], [2, 16, 7, 'ELIZ', 'The lady in the glass is a step before me.'], [2, 23, 5, 'DARCY', 'Pray do not oblige her.'],
    [4, 2, 7, 'ELIZ', 'How many couple stood up with us?'], [4, 11, 4, 'DARCY', 'Twelve.'], [4, 16, 5, 'ELIZ', 'I make it four.'], [4, 23, 8, 'DARCY', 'Then we had better not sit down.'],
  ];
  let said = -1; // the last of them begun
  const notes = [], HOLD = 10; let end = 0, grip = null; // grip: while he has her hand. off: how long it has been let go
  const gripping = () => inp.down || inp.pts.some(q => !q.up) || inp.keys.ArrowLeft || inp.keys.ArrowRight;
  { let b = 8; FIG.forEach((f, i) => { f.b0 = b - 6; for (let k = 0; k < f.s.length; k++) { const c = f.s[k]; if (c === 'o') continue; if (c !== '-') notes.push({ b, c, o: f.s[k + 1] === 'o', f: i, done: 0 }); b++; } f.b1 = b; b += 5; }); end = b; }
  let s = 0, hits = 0, streak = 0, best = 0, el = { x: 108, tx: 0, hop: 0, spin: 0, sad: 0 }, fig = 0, glare = 0, stumble = 0, hitTurn = 0, flashL = 0, flashR = 0, vol = 1;
  const DANCERS = [['gent1', 'lady1'], ['bingley', 'jane'], ['gent2b', 'lady3'], ['officer', 'lydia']].map(p => p.map(i => Guests.ids.includes(i) ? i : 'gent1'));
  const GILT = 'sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(1.12)', EARLY = .34, LATE = .27; // how near the beat will do
  let skew = 0, cue = -1; // how late this player's taps reach us (some telephones are slow to answer), and is allowed for
  const off = n => at(n) + skew, near = n => off(n) < EARLY && off(n) > -LATE;
  const beat = () => s / B, at = n => n.b * B - s; // seconds until it is wanted
  const cfg = {
    id: 'reel', title: 'The Northern Reel', music: 'cards', amb: 'murmur', pauseAt: [W - 16, 4],
    how: { goal: 'You are Elizabeth, dancing with Mr. Darcy at Netherfield. In the great glass, the dancers have stopped. He asks you not to look there. Keep in step with him, and it cannot catch you out.', rows: [
      [(x, y, t) => { const k = (t % 1.7) / 1.3, on = k > .82; ctx.save(); ctx.strokeStyle = on ? '#ffd86a' : '#f4ead0'; ctx.lineWidth = on ? 2.6 : 1.5; ctx.beginPath(); ctx.ellipse(x - 4, y + 9, 18, 10, 0, 0, Math.PI * 2); ctx.stroke(); if (k < 1) { ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x - 4, y + 9, 18 + (1 - k) * 14, 10 + (1 - k) * 8, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); if (k < 1.1) img('rl_shoe', x - 19, y - 26 + Math.min(1, k) * 20, { w: 30, h: 27 }); glove(x + 7, y + (on ? 5 : 11), 1, on ? .8 : 0); }, 'TAP that side when the two RINGS meet round the slipper.'],
      [(x, y, t) => { for (const s of [-1, 1]) { ctx.save(); ctx.filter = GILT; img('rl_shoe', x + s * 12 - 12, y - 11 + Math.sin(t * 4) * 1.5, { w: 24, h: 22, flip: s > 0 }); ctx.restore(); } }, 'GOLD slippers are a turn. Tap EITHER side.'],
      [(x, y, t) => img('rl_hands', x - 25, y - 14 + Math.sin(t * 2), { s: .39 }), 'When he takes your hand, HOLD your finger down.'],
    ] },
    hint: 'Watch the RINGS, not the slipper. TAP when the big ring closes on the small one.',
    winText: 'They went down the dance and came up it again, and it was said to have been the best Reel of the winter. There were four couples still standing.', composureFail: 'Elizabeth went down the middle, a good deal further than the figure required. Mr. Darcy drew her up by the wrist.',
    score: { hi: true, marks: [Math.round(notes.length * .78), Math.round(notes.length * .97)], how: 'keep in step from beginning to end.', get: () => ({ v: hits, text: `${hits} steps of ${notes.length} in time, ${best} running` }) },
    near: () => `They had got as far as \u201c${FIG[fig].say[0]}\u201d.`,
    init(G) { AU.preload(['c7a_15', 'c7a_17'].map(AU.voUrl)); G.dbg = () => ({ notes: notes.map(n => ({ ...n, at: at(n) })), s, fig, grip }); },
    update(G, dt) {
      s += dt; const m = AU.musicAt('cards'); if (m !== null) { let e = ((m - OFF - .02) % B + B) % B - (s % B); if (e > B / 2) e -= B; if (e < -B / 2) e += B; s += e * Math.min(1, dt * (s < 2 ? 8 : 2)); }
      const b = beat(); FIG.forEach((f, i) => { if (b >= f.b0) fig = i; }); { const i = TALK.findIndex((q, i) => i > said && b >= FIG[q[0]].b0 + 8 + q[1]); if (i >= 0) { said = i; if (b < FIG[TALK[i][0]].b0 + 8 + TALK[i][1] + 2) sayLine(TALK[i][4]); } } const F = FIG[fig], inDark = F.dark && b > F.b0 + 3 && b < F.b1 + 1; glare = lerp(glare, inDark ? 1 : F.lie ? .45 : 0, Math.min(1, dt * 3));
      const v = inDark ? .12 : 1; if (v !== vol) { vol = v; AU.musicVol(v, .12); if (v < 1) { AU.sfx('deep', .8); G.after(.6, () => AU.say('c7a_17')); } else AU.sfx('grand', .5); }
      flashL = Math.max(0, flashL - dt * 4); flashR = Math.max(0, flashR - dt * 4); el.hop = Math.max(0, el.hop - dt * 4.5); el.spin = Math.max(0, el.spin - dt * 1.7); stumble = Math.max(0, stumble - dt * 2); el.x = lerp(el.x, 108 + el.tx * 13, Math.min(1, dt * 14));
      if (Math.floor(b) !== Math.floor((s - dt) / B) && inDark && Math.floor(b) % 2 === 0) AU.sfx('stamp', .3, 1.3); // the feet of the other gentlemen
      const taps = []; if (tapped()) taps.push(inp.x < W / 2 ? 'L' : 'R'); for (const q of inp.pts) if (q.tap && !(tapped() && Math.abs(q.x - inp.x) < 1)) taps.push(q.x < W / 2 ? 'L' : 'R'); if (inp.hit.ArrowLeft) taps.push('L'); if (inp.hit.ArrowRight) taps.push('R');
      { const i = notes.findIndex(n => n.b > b - .06); if (i > cue && fig === 0 && notes[i].b <= b + .06) { cue = i; AU.sfx('stamp', .16, notes[i].c === 'T' ? 1.7 : 1.35); } } // the first figure is counted aloud, softly
      const h = notes.find(n => n.c === 'H'); if (h && !h.done) hold(G, h, dt); if (!grip || !grip.on) for (const c of taps) step(G, c);
      for (const n of notes) if (!n.done && n.c !== 'H' && off(n) < -LATE) { n.done = -1; miss(G, n, 'Too late.'); }
      if (b > end - 3) G.win();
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
      for (const c of ['L', 'R']) { const [x0, y0] = pos(c, 0), [x1, y1] = pos(c, 1), fl = c === 'L' ? flashL : flashR, now = G.state === 'play' && notes.some(n => !n.done && (n.c === c || n.c === 'T') && Math.abs(at(n)) < .16); ctx.save(); ctx.globalAlpha = .16; ctx.fillStyle = '#f4ead0'; ctx.beginPath(); ctx.moveTo(x0 - 8, y0); ctx.lineTo(x0 + 8, y0); ctx.lineTo(x1 + 22, y1 + 8); ctx.lineTo(x1 - 22, y1 + 8); ctx.fill(); ctx.globalAlpha = .55 + pulse * .4; ctx.strokeStyle = fl > 0 || now ? '#ffd86a' : '#f4ead0'; ctx.lineWidth = 1.8 + fl * 2 + (now ? 2 : 0); if (now) ctx.globalAlpha = 1; ctx.beginPath(); ctx.ellipse(x1, y1, 23 + fl * 7 + pulse * 1.5, 13 + fl * 4 + pulse, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      for (const n of [...notes].reverse()) {
        const a = at(n); if (a > FALL || a < -.32 || n.done > 0 || n.c === 'H' && a < 0) continue; const k = 1 - a / FALL, fade = clamp(k * 6, 0, 1) * (n.done < 0 ? .3 : 1) * (F.dark && glare > .3 ? .55 : 1);
        const draw = (c, gold) => { const [x, y, z] = pos(c, Math.min(k, 1.12)), w = 46 * z, h = 48 * z; if (gold) { ctx.save(); ctx.globalAlpha = .5 * fade; ctx.fillStyle = '#ffc850'; ctx.beginPath(); ctx.ellipse(x, y, 24 * z, 14 * z, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } ctx.save(); if (gold) ctx.filter = GILT; img('rl_shoe', x - w / 2, y - h / 2, { w, h: h * .86, a: fade, flip: c === 'R' }); ctx.restore(); };
        const hole = c => { const [x, y, z] = pos(c, Math.min(k, 1.12)); img('rl_gap', x - 27 * z, y - 13 * z, { w: 54 * z, h: 26 * z, a: clamp(k * 6, 0, 1) }); };
        if (n.c === 'H') { if (!grip || !grip.on) { const y = lerp(TOP, HIT - 34, clamp(k, 0, 1)), z = lerp(.3, .8, clamp(k, 0, 1)); img('rl_hands', W / 2 - 64 * z, y - 36 * z, { s: z, a: fade }); if (k > .55) txt('Get ready to HOLD', W / 2, y + 36 * z + 14, { align: 'center', size: 15, color: '#ffd27a', halo: true }); } continue; }
        if (n.c === 'T') { draw('L', true); draw('R', true); } else { if (n.o) hole(n.c === 'L' ? 'R' : 'L'); draw(n.c); }
      }
      if (G.state === 'play') for (const c of ['L', 'R']) { const n = notes.find(n => !n.done && (n.c === c || n.c === 'T') && at(n) > -.05); if (!n || at(n) > .95) continue; const k = clamp(at(n) / .95, 0, 1), x = X[c][1], ready = at(n) < .16; ctx.save(); ctx.strokeStyle = ready || n.c === 'T' ? '#ffd86a' : '#fff8e4'; ctx.globalAlpha = (1 - k) * .9 + .1; ctx.lineWidth = ready ? 3 : 1.6; ctx.beginPath(); ctx.ellipse(x, HIT, 23 + k * 34, 13 + k * 19, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); if (ready && fig === 0) txt('Now', x, HIT + 27, { align: 'center', size: 14, italic: true, color: '#ffd86a', halo: true }); }
      if (glare > .02) { rect(0, 210, W, H - 210, '#05060a', glare * .5); rect(0, 0, W, 44, '#05060a', glare * .5); }
      // Mr. Darcy and Miss Bennet; while he has her hand they are nearer than this
      if (!(grip && grip.on))
      { const spin = el.spin > 0 ? Math.floor((1 - el.spin) * 16) % 8 : -1, D = Guests.DIRS, hy = Math.sin(el.hop * Math.PI) * 7, r = spin >= 0 ? (1 - el.spin) * Math.PI * 4 : 0, ox = spin >= 0 ? Math.cos(r + Math.PI) * 15 : -15, oy = spin >= 0 ? Math.sin(r) * 4 : 0, A = { id: 'eliz', x: el.x + ox, y: 356 - oy - hy, d: spin >= 0 ? D[spin] : 'E' }, C = { id: 'darcy', x: el.x - ox, y: 356 + oy - hy * .5, d: spin >= 0 ? D[(spin + 4) % 8] : 'W' };
        [A, C].sort((p, q) => p.y - q.y).forEach(p => Guests.draw(p.id, p.x + (stumble > 0 && p.id === 'eliz' ? Math.sin(t * 40) * stumble * 2.5 : 0), p.y, { tall: 80, dir: p.d, walk: el.hop > 0 && spin < 0 ? 1 - el.hop : undefined, filter: glare > .5 && p.id === 'darcy' ? 'brightness(1.12)' : undefined })); }
      if (grip && grip.on) { // the floor goes by underneath; what matters is the hand
        const p = clamp(grip.t / (HOLD * B), 0, 1), off = grip.off > .12, z = .86 + (off ? -.06 : .03 * pulse), sh = off ? Math.sin(t * 50) * 2 : 0; for (let i = 0; i < 3; i++) { const q = (b * .22 + i / 3) % 1, x = i % 2 ? 40 : 176, w = lerp(20, 56, q); img('rl_gap', x - w / 2, lerp(250, 372, q) - w * .24, { w, h: w * .48, a: Math.sin(q * Math.PI) }); }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W / 2, 288, 4, W / 2, 288, 78); g.addColorStop(0, `rgba(255,180,90,${off ? .08 : .2 + .14 * pulse})`); g.addColorStop(1, 'rgba(255,160,70,0)'); ctx.fillStyle = g; ctx.fillRect(0, 200, W, 184); ctx.restore();
        img('rl_hands', W / 2 - 64 * z + sh, 286 - 36 * z, { s: z, a: off ? .55 : 1 }); rect(W / 2 - 46, 326, 92, 4, '#000', .7); rect(W / 2 - 45, 327, 90 * p, 2, off ? '#ff9a78' : GOLD);
        if (off) { alarm('HOLD your finger down!', 340); coach('tap', W / 2, 300); } else txt(p < .75 ? 'Good. Keep holding.' : 'Nearly there.', W / 2, 350, { align: 'center', size: 15, color: '#ffd27a', halo: true }); }
      if (G.state !== 'play') return; count(`${notes.filter(n => n.done).length} of ${notes.length}`, 88);
      // what the glass has to say
      if (F.lie) { const n = notes.find(n => !n.done && at(n) < FALL * .75 && at(n) > -.05 && n.c !== 'T' && n.c !== 'H'); if (n) { const bad = n.c === 'L' ? 'R' : 'L', x = bad === 'L' ? 66 : 150, q = .55 + .45 * Math.sin(t * 14); ctx.save(); ctx.filter = 'hue-rotate(150deg) saturate(2)'; img('rl_shoe', x - 14, 107, { w: 28, h: 28, a: .5 + .4 * q }); ctx.restore(); txt(glare > .7 ? 'Here, dear.' : 'Here!', x, 104, { align: 'center', size: 12.5, italic: true, color: '#a8ffe8', a: .55 + .4 * q }); } }
      const bb = b - F.b0; if (bb > 0 && bb < 8) { notice(F.say[0], F.say[1], 24, clamp(Math.min(bb * 2, (8 - bb) * 1.5), 0, 1)); }
      else if (said >= 0) { const q = TALK[said], u = b - (FIG[q[0]].b0 + 8 + q[1]), a = clamp(Math.min(u * 2, (q[2] - u) * 1.5), 0, 1); if (a > 0 && q[0] === fig) bubble(q[3], q[4], q[3] === 'ELIZ' ? 6 : W - 6 - 190, 24, { w: 154, size: 11, a }); } // where the notice was, and after it
      else if (streak > 3) tag(`${streak} in step`, W / 2, 214, { size: 13, color: GOLD });
      { const n = notes.find(n => !n.done && n.c === 'T'); if (n && !hitTurn && at(n) < FALL * .8) tag('GOLD: tap either side', W / 2, 376, { size: 12, color: '#ffd27a' }); }
      if (G.teach) { const n = notes.find(n => !n.done); if (n && at(n) < .8 && n.c !== 'H' && !inp.down) glove(n.c === 'L' ? X.L[1] : X.R[1], HIT + 2 + clamp(at(n) * 30, 0, 14), .95, Math.abs(at(n)) < .16 ? .9 : 0); }
    },
  };
  function step(G, c) {
    el.hop = 1; el.tx = c === 'L' ? -1 : 1; if (c === 'L') flashL = 1; else flashR = 1;
    const n = notes.find(n => !n.done && near(n) && (n.c === c || n.c === 'T')) || notes.find(n => !n.done && n.c !== 'H' && off(n) < .2 && off(n) > -LATE), x = c === 'L' ? X.L[1] : X.R[1];
    if (!n) { AU.sfx('stamp', .25, 1.5); return; }
    if (n.c !== c && n.c !== 'T') { n.done = -1; if (n.o) AU.say('c7a_15'); miss(G, n, n.o ? 'Through the floor!' : FIG[n.f].lie ? 'So said the glass.' : 'The other foot.', x); return; }
    const e = Math.abs(off(n)); skew = clamp(skew - (at(n) + skew) * .12, -.05, .14); n.done = 1; hits++; streak++; best = Math.max(best, streak); G.learned(); G.composure = Math.min(1, G.composure + .025); AU.sfx('stamp', .55, 1.15); AU.sfx('clink', .22, 1 + (streak % 8) * .09);
    if (n.c === 'T') { hitTurn = 1; el.spin = 1; el.tx = 0; cheer(pick(['Handsomely turned!', 'How well they go!', 'A great deal of dancing!']), W / 2, 262, Math.min(8, streak)); burst(108, 320, 14, '#ffd880'); }
    else { burst(x, HIT, 5, '#fff4d8'); if (e < .09 && streak % 4 === 0) pop('Just so!', x, HIT - 20, GOLD); }
  }
  function hold(G, n, dt) {
    if (at(n) > .3) return; if (!grip) grip = { t: 0, off: 0, total: 0, on: true };
    if (at(n) > 0) return; const g = grip, was = g.t; g.t = -at(n); if (was <= .05 && !g.said) { g.said = 1; sayLine('Do not let go.'); AU.sfx('rustle', .5); } if (g.t > 2.3 && g.said < 2) { g.said = 2; sayLine('Here, dear.'); }
    if (gripping()) g.off = 0; else { g.off += dt; if (g.t > .8) { g.total += dt; if (g.off > (g.said2 ? .55 : 1.5) && g.t < HOLD * B - .5) { g.off = -.4; g.said2 = 1; G.composure -= .1 / G.kind; stumble = 1; streak = 0; oops('Her hand slipped.', W / 2, 250); } } }
    if (g.t >= HOLD * B) { g.on = false; if (g.total < 1.6) { n.done = 1; hits++; streak++; best = Math.max(best, streak); G.composure = Math.min(1, G.composure + .2); grand('She did not look', 'nor did she let go.'); burst(W / 2, 288, 18, '#ffd880'); G.after(.5, () => sayLine('I had not thought of it.')); } else { n.done = -1; AU.sfx('hush', .5); } }
  }
  function miss(G, n, w, x) { streak = 0; stumble = 1; G.composure -= (n.o && w[0] === 'T' ? .11 : .075) / G.kind; oops(w, x || (n.c === 'L' ? X.L[1] : n.c === 'R' ? X.R[1] : W / 2), HIT + 38); }
  return MiniGame(cfg, onWin);
};

// Chapter IX: The Person in the Corner. She talks by tapping the tea things. Jane, who was properly brought up, taps the same again; and little by little it turns out to be conversation.
'use strict';
GAMES.corner = onWin => {
  const THINGS = [{ k: 'gr_cup', x: 58, y: 251, w: 36, f: 1, hue: '#ffb070', name: 'cup' }, { k: 'gr_glass', x: 154, y: 249, w: 21, f: 1.5, hue: '#a8d8ff', name: 'glass' }, { k: 'gr_sugar', x: 91, y: 267, w: 34, f: .75, hue: '#ffe08a', name: 'sugar' }, { k: 'gr_bell', x: 125, y: 267, w: 26, f: 2, hue: '#c8ffb8', name: 'bell' }];
  // the top of the table is an oval, 72 by 27 about (105, 249), and everything stands on it
  // what she says, a word to each tap; and what Jane says to it
  const TALK = [
    { w: ['Good', 'morning,', 'dear.'], a: 'Good morning, ma\'am.', h: 'Good morning, dear.' },
    { w: ['Nobody', 'speaks', 'to', 'me.'], a: 'Then I shall be very glad to.', h: 'Nobody speaks to me.' },
    { w: ['I', 'had', 'a', 'house', 'once.'], a: 'I hope it was a pleasant one?', h: 'I had a house once.' },
    { w: ['It', 'is', 'rather', 'damp', 'now.'], a: 'Our lower meadows are just the same.', h: 'It is rather damp now.' },
    { w: ['What', 'do', 'they', 'call', 'you,', 'dear?'], a: 'Jane, ma\u2019am. Miss Bennet.', h: 'What do they call you, dear?' },
    { w: ['Jane.', 'Jane.', 'Jane', 'Bennet.'], a: 'Exactly so.', name: true, h: 'Jane... Jane... Jane Bennet.' },
  ];
  const ASIDE = [['MISSB', 'Louisa, do you feel a draught?'], ['LOUISA', 'One hears she has taken the whole of the cellars.'], ['MISSB', 'She was at Lady Jersey\u2019s, and ruined the carpet.'], ['LOUISA', 'Mr. Hurst says she is no relation at all.'], ['MISSB', 'I never know whether one ought to bow.'], ['LOUISA', 'She will be in the corner again on Thursday.']];
  const START = 15; // minutes the call may last
  let round = 0, seq = [], phase = 'wait', T = 0, i = 0, got = 0, lit = [0, 0, 0, 0], ring = [], clean = 0, slipped = false, slips = 0, early = 0, clock = START, words = [], aside = null, lean = 0, spoke = 0, slide = null;
  const gapFor = r => lerp(.78, .56, r / 5);
  function deal() { const n = TALK[round].w.length; seq = []; for (let k = 0; k < n; k++) { let a; do a = rint(0, 3); while (k > 0 && a === seq[k - 1] && (Math.random() < .75 || a === seq[k - 2])); seq.push(a); } if (TALK[round].name) { seq[1] = seq[2] = seq[0]; seq[3] = (seq[0] + rint(1, 3)) % 4; } /* the same word is the same cup */ words = []; got = 0; slipped = false; slips = 0; phase = 'wait'; T = 0; i = 0; spoke = 0;
    if (round === 3 || round === 5) { const a = rint(0, 1), b = round === 3 ? a + 2 : 1 - a; slide = { a, b, t: 0, ax: THINGS[a].x, ay: THINGS[a].y, bx: THINGS[b].x, by: THINGS[b].y }; T = -1.1; } } // the cloth is a good deal wetter than it was, and things float
  function sound(k, v = .8) { lit[k] = 1; ring.push({ k, t: 0 }); AU.sfx('clink', v, [.62, 1.18, .82, 1.62][k]); if (k === 3) AU.sfx('good', .25, 1.5); if (k === 1) AU.sfx('good', .16, .75); }
  function reach(x, y, al) {
    const im = IMG.gr_arm, s = .68, hx = 112, hy = 190, D = Math.min(im.height * s - 1, Math.hypot(hx - x, hy - y) + 6), n = Math.floor(D / s), F = 16; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(hx - x, y - hy)); ctx.scale(s, s); ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = al; ctx.drawImage(im, 0, im.height - n + F, im.width, n - F, -TIP, -n + F, im.width, n - F);
    for (let r = 0; r < F; r++) { ctx.globalAlpha = al * (r + .5) / F; ctx.drawImage(im, 0, im.height - n + r, im.width, 1, -TIP, -n + r, im.width, 1); } ctx.restore();
  }
  const TIP = 15;
  const cfg = {
    id: 'corner', title: 'The Person in the Corner', music: 'netherfield', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Jane is calling on Miss Bingley in London. Nobody speaks to the old lady in the corner, whom they call Aunt Hurst. She taps the tea things. Jane, to be civil, taps back.', rows: [
      [(x, y, t) => { const k = Math.sin(t * 2.6); img('gr_cup', x - 16, y - 3, { w: 30, h: 24 }); ctx.save(); ctx.globalAlpha = Math.max(0, k) * .9; ctx.strokeStyle = '#ffd890'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(x - 1, y + 16, 19, 4.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); ctx.drawImage(IMG.gr_arm, 0, 74, 30, 50, x - 7, y - 27 - Math.max(0, -k) * 5, 18, 30); }, 'WATCH the things she taps, and remember the order.'],
      [(x, y, t) => { img('gr_cup', x - 22, y - 10, { w: 36, h: 29 }); tapping(x + 4, y + 2, t); }, 'Then TAP the same things, in the same order.'],
      [(x, y, t) => { const n = Math.floor(t * 1.3) % 4; ['Good', 'morning,', 'dear.'].forEach((s, i) => txt(s, x, y - 7 + i * 12, { align: 'center', size: 10.5, italic: true, color: i < n ? '#c8ffe8' : '#5c6456' })); }, 'Each one you get right gives you a WORD of what she says.'],
    ] },
    hint: 'WATCH first. Wait until she has finished, then TAP the same things.',
    winText: 'She asked Jane to come again. Jane could not refuse her. She had been at the trouble of learning her name.',
    score: { hi: true, marks: [4, 6], how: 'answer every remark without a slip.', get: () => ({ v: clean, text: `${clean} of ${TALK.length} remarks answered without a slip` }) },
    near: () => `Jane had answered ${round} of ${TALK.length} remarks.`,
    init(G) { deal(); G.dbg = () => ({ seq, got, phase, THINGS, round }); },
    start(G) { AU.music('netherfield'); },
    update(G, dt) {
      T += dt; lit = lit.map(v => Math.max(0, v - dt * 2.6)); ring.forEach(r => { r.t += dt * 1.8; }); ring = ring.filter(r => r.t < 1); lean = lerp(lean, phase === 'show' ? 1 : 0, dt * 4); if (aside) { aside.t += dt; if (aside.t > 3.4) aside = null; }
      if (slide) { const s = slide; if (!s.t) AU.sfx('pour', .35, .7); s.t += dt; const k = ease(clamp((s.t - .25) / 1, 0, 1)), A = THINGS[s.a], B = THINGS[s.b], up = Math.sin(k * Math.PI) * 9; A.x = lerp(s.ax, s.bx, k); A.y = lerp(s.ay, s.by, k) - up; B.x = lerp(s.bx, s.ax, k); B.y = lerp(s.by, s.ay, k) + up; if (k >= 1) slide = null; }
      early = Math.max(0, early - dt); if ((phase === 'show' || phase === 'wait') && tapped() && inp.y > 220 && inp.y < 330) early = 1.2; // too soon
      if (phase === 'wait' && T > (round ? .5 : .9)) { phase = 'show'; T = 0; i = 0; if (!slipped && round % 2 === 0) { const a = ASIDE[round + (Math.random() < .5 ? 1 : 0)]; aside = { who: a[0], s: a[1], t: 0 }; sayLine(a[1]); } }
      else if (phase === 'show') { if (T >= gapFor(round) * (slipped ? 1.35 : 1) * G.kind) { T = 0; if (i < seq.length) sound(seq[i++]); else { phase = 'answer'; got = 0; words = []; } } }
      else if (phase === 'answer' && tapped()) {
        const k = THINGS.map((o, n) => { const h = IMG[o.k].height * o.w / IMG[o.k].width; return [Math.max(Math.abs(inp.x - o.x) / (o.w / 2), Math.abs(inp.y - o.y + h / 2) / (h / 2)), n]; }).sort((a, b) => a[0] - b[0])[0]; if (k[0] > 1.9) return; // as they are drawn: whatever is touched is what was meant
        const n = k[1]; sound(n);
        if (n === seq[got]) { words.push(TALK[round].w[got]); burst(THINGS[n].x, THINGS[n].y - 10, 6, THINGS[n].hue); got++; G.learned(); if (got >= seq.length) { if (!slipped) clean++; phase = 'said'; T = 0; G.after(.35, () => cheer(slipped ? 'Quite so.' : pick(['How civil!', 'Perfectly answered.', 'Such attention!']), W / 2, 226, round)); } }
        else { slipped = true; slips++; clock -= 1.7 / G.kind; phase = 'oops'; T = 0; oops('', THINGS[n].x, THINGS[n].y - 16); if (clock <= 0) return G.fail('The carriage was called. Miss Bingley said she had been so happy to see dear Jane, and nobody looked at the corner at all.'); }
      } else if (phase === 'oops' && T > 1.1) { phase = 'wait'; T = 0; words = []; got = 0; }
      else if (phase === 'said' && !spoke && T >= .75) { const v = sayLine(TALK[round].h); spoke = .75 + (v ? Math.max(1.6, v.dur) : 2.2); }
      else if (phase === 'said' && spoke > 0 && T >= spoke) { const v = sayLine(TALK[round].a); spoke = -(T + .25 + (v ? v.dur : 1.8)); }
      else if (phase === 'said' && spoke < 0 && (T > -spoke || tapped())) { round++; clock -= .5; if (round >= TALK.length) { phase = 'end'; G.win(); } else deal(); }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), z = 1 + lean * .012; ctx.save(); ctx.translate(W / 2, 330); ctx.scale(z, z); ctx.translate(-W / 2, -330); img(Live.get('gr_corner', t), 0, 0);
      // a light, a long way in
      { const a = Math.max(0, .1 + .12 * Math.sin(t * .9)) + lean * .22 + (phase === 'said' ? .18 : 0); for (const s of [-1, 1]) { const g = ctx.createRadialGradient(109 + s * 6, 126, 0, 109 + s * 6, 126, 5); g.addColorStop(0, `rgba(190,215,205,${a})`); g.addColorStop(1, 'rgba(190,215,205,0)'); ctx.fillStyle = g; ctx.fillRect(98 + s * 6, 116, 22, 22); } }
      rect(0, 0, W, H, '#0a1210', .12);
      [...THINGS.keys()].sort((a, b) => THINGS[a].y - THINGS[b].y).forEach(n => {
        const o = THINGS[n], im = IMG[o.k]; if (!im) return; const s = o.w / im.width, h = im.height * s, w = o.w, L = lit[n], j = L > 0 ? Math.sin(t * 46) * L * 1.5 : 0;
        ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = '#201810'; ctx.beginPath(); ctx.ellipse(o.x + 2, o.y + 1, w * .48, w * .15, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        if (L > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(o.x, o.y - h / 2, 0, o.x, o.y - h / 2, 34); g.addColorStop(0, o.hue); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = L * .6; ctx.fillStyle = g; ctx.fillRect(o.x - 36, o.y - h / 2 - 36, 72, 72); ctx.restore(); }
        ctx.save(); if (L > .1) ctx.filter = `brightness(${1 + L * .45})`; img(o.k, o.x - w / 2 + j, o.y - h - L * 2.5, { w, h }); ctx.restore();
      });
      // her arm comes out of the shawl, and is as long as it needs to be
      if (phase === 'show' && i > 0 && IMG.gr_arm) { const o = THINGS[seq[i - 1]], im = IMG[o.k], h = im.height * o.w / im.width, k = lit[seq[i - 1]]; reach(o.x + (seq[i - 1] === 0 ? -5 : 0), o.y - h - 1 - (1 - k) * 7, clamp(k * 5, 0, 1)); }
      for (const r of ring) { const o = THINGS[r.k]; ctx.save(); ctx.globalAlpha = (1 - r.t) * .8; ctx.strokeStyle = o.hue; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(o.x, o.y, 12 + r.t * 26, 5 + r.t * 10, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      ctx.restore(); if (G.state === 'intro') return;
      // the company, at the other end of the room, going on just the same
      if (aside && G.state === 'play') bubble(aside.who, aside.s, 5, 24, { w: 164, size: 10.5, a: clamp(Math.min(aside.t * 4, (3.4 - aside.t) * 3), 0, 1) });
      const all = TALK[Math.min(round, TALK.length - 1)].w, f = { size: Math.min(14, 14 * 170 / all.reduce((a, w) => a + measure(w, { size: 14, italic: true }), 0)), italic: true }; box(6, 340, W - 12, 36);
      if (phase === 'said' && spoke < 0) txt('\u201c' + TALK[round].a + '\u201d', W / 2, 363, { align: 'center', size: Math.min(14, 14 * 190 / measure(TALK[round].a + '  ', { size: 14, italic: true })), italic: true, color: INK });
      else if (phase === 'said' && spoke > 0) txt('\u201c' + TALK[round].h.replace(/\.\.\./g, '\u2026') + '\u201d', W / 2, 363, { align: 'center', size: Math.min(14.5, 14.5 * 190 / measure(TALK[round].h.replace(/\.\.\./g, '\u2026') + '  ', { size: 14.5, italic: true })), italic: true, color: '#c8ffe8', a: .8 + .2 * Math.sin(t * 5) });
      else { const gap = 5, ws = all.map((w, n) => n < words.length ? measure(w, f) : 13), L = ws.reduce((a, b) => a + b, 0) + gap * (all.length - 1); let x = W / 2 - L / 2; all.forEach((w, n) => { // a place for every word she has said, and the next one marked
        if (n < words.length) txt(w, x, 363, { ...f, color: '#c8ffe8' }); else { const nx = phase === 'answer' && n === words.length; ctx.save(); ctx.lineWidth = nx ? 2 : 1.2; ctx.strokeStyle = nx ? '#ffd27a' : '#8a8f78'; ctx.beginPath(); ctx.arc(x + 6.5, 358, nx ? 5.5 + Math.sin(t * 6) * .6 : 4.5, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } x += ws[n] + gap; }); }
      if (G.state !== 'play') return;
      if (slide) tag('The tea things have changed places.', W / 2, 332, { size: 12, color: '#bfe0ff' }); else if (early > 0 && phase !== 'answer') tag('Wait until she has finished.', W / 2, 332, { size: 12, color: '#ffc0a8' });
      else if (phase === 'answer') { const s = got ? `${seq.length - got} more` : 'YOUR TURN. Tap the same.', w = measure(s, { size: 13.5 }) + 20; rect(W / 2 - w / 2, 318, w, 19, '#5c3f14', .95); ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.strokeRect(W / 2 - w / 2 + .5, 318.5, w - 1, 18); ctx.restore(); txt(s, W / 2, 332, { align: 'center', size: 13.5, color: '#ffe6b0' }); }
      else if (phase !== 'wait') tag(phase === 'show' ? 'Her turn. Watch, and remember.' : phase === 'oops' ? 'Not that one. She will say it again.' : spoke < 0 ? 'Jane says' : 'She says', W / 2, 332, { size: 12 });
      meter(8, 12, 62, clock / START, 'Patience', { back: true, labelColor: '#e0d2b4', size: 9 }); count(`Remark ${Math.min(round + 1, TALK.length)} of ${TALK.length}`, 80);
      if ((G.teach || slips > 1) && phase === 'answer') { const o = THINGS[seq[got]]; coach('tap', o.x, o.y - 8); }
    },
  };
  return MiniGame(cfg, onWin);
};

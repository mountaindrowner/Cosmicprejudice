// Chapter 2: The Harrington Tableau. Elizabeth relates the adventure afterwards, with great spirit.
// Look: tap what you remember in the frozen moment. Tell: fill in her account with what you found.
'use strict';
GAMES.tableau = onWin => {
  // things in the picture. word: what it gives; key: needed for the account
  const SPOTS = [
    { id: 'hole', word: 'foot', key: true, x: 118, y: 168, w: 32, h: 54, spr: 's_harrington', s: .56, label: 'Mr. Harrington' },
    { id: 'partner', word: 'partner', key: true, x: 150, y: 150, w: 30, h: 56, spr: 's_partner', s: .56, label: 'his partner' },
    { id: 'sirw', word: 'Sir William', key: true, x: 82, y: 138, w: 32, h: 56, spr: 's_sirw', s: .56, label: 'Sir William' },
    { id: 'footmen', word: 'carpet', key: true, x: 72, y: 230, w: 60, h: 38, spr: 's_footmen', s: .62, label: 'two footmen' },
    { id: 'long', word: 'card-tables', key: true, x: 14, y: 178, w: 38, h: 46, spr: 's_mrslong', s: .58, label: 'Mrs. Long' },
    { id: 'darcy', word: 'tolerable', key: true, x: 178, y: 104, w: 30, h: 56, spr: 's_darcy', s: .56, label: 'Mr. Darcy' },
    { id: 'hand', word: 'hand', key: true, x: 128, y: 212, w: 24, h: 16, label: 'a hand, uninvited' },
    { id: 'bingley', word: 'twice', key: false, x: 124, y: 96, w: 30, h: 56, spr: 's_bingley', s: .52, label: 'Mr. Bingley' },
    { id: 'eliz', word: 'Elizabeth', key: false, x: 176, y: 196, w: 32, h: 50, spr: 'eliz_seated', s: .5, label: 'herself' },
  ];
  // proportions: a figure's height follows how far down the floor its feet are (the back wall is small, the front large)
  // VIS: each sprite's visible height in pixels; seated figures stand about three-quarters as tall
  const VIS = { s_harrington: 75, s_partner: 94, s_sirw: 70, s_footmen: 47 / .9, s_mrslong: 69 / .75, s_darcy: 93 / 1.06, s_bingley: 77, eliz_seated: 73 / .75 };
  const tall = y => 40 + 11 * clamp((y - 150) / 110, 0, 1);
  for (const sp of SPOTS) {
    if (!sp.spr || !VIS[sp.spr]) continue;
    const cx = sp.x + sp.w / 2, by = sp.y + sp.h;
    sp.s = tall(by) / VIS[sp.spr];
    const h = sp.s * (sp.spr === 's_mrslong' || sp.spr === 'eliz_seated' ? VIS[sp.spr] * .75 : sp.spr === 's_darcy' ? VIS[sp.spr] * 1.06 : VIS[sp.spr]);
    const w = Math.max(28, (sp.spr === 's_footmen' ? 80 : 42) * sp.s);
    sp.x = cx - w / 2; sp.w = w; sp.y = by - h; sp.h = h;
  }
  // the account; [word] is a blank
  const ACCOUNT = 'In the second set, Mr. Harrington put his [foot] through the floor. His [partner] had the presence of mind to let go his hand. [Sir William] supplied his place. A [carpet] was brought, and the [card-tables] had to be moved. Something put out a [hand] from beneath it. And Mr. Darcy thought me [tolerable].';
  // what the family says when she puts the wrong word in; the wrong word stands in the gap long enough to be enjoyed
  const HECKLES = [['MRSB', 'No, no, Lizzy, you are telling it all wrong!'], ['KITTY', 'That is not how Lydia tells it.'], ['MRB', 'I like it better that way. Pray go on.']];
  let wrongs = 0, heckle = null;
  let phase = 'look', found = {}, chips = [], toks = [], blanks = [], cur = 0, wrongT = 0, wrongChip = -1, lookT = 0, tellT = 0, lastLabel = null;

  function layout() {
    toks = []; blanks = [];
    const o = { size: 9.5, italic: true };
    const parts = ACCOUNT.match(/\[[^\]]+\]|[^\s\[]+/g);
    let x = 22, y = 0, line = 0; const maxX = W - 22;
    for (const p of parts) {
      const blank = p.startsWith('[');
      const word = blank ? p.slice(1, -1) : p;
      const w = blank ? Math.max(40, measure(word, o) + 10) : measure(word, o);
      if (x + w > maxX && x > 22) { x = 22; line++; }
      const tk = { word, blank, x, line, w };
      toks.push(tk); if (blank) blanks.push(tk);
      x += w + measure(' ', o);
    }
  }
  function drawSpot(sp, t) {
    if (sp.spr && IMG[sp.spr]) {
      const im = IMG[sp.spr], w = im.width * sp.s, h = im.height * sp.s;
      const cx = sp.x + sp.w / 2, by = sp.y + sp.h;
      img(sp.spr, cx - w / 2, by - h, { s: sp.s });
    }
    if (sp.id === 'hand') {
      // pale fingers at the broken edge of the floor
      const a = .55 + .25 * Math.sin(t * 1.7);
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#d8c8b0';
      for (let f = 0; f < 4; f++) { ctx.beginPath(); ctx.ellipse(sp.x + 6 + f * 3.2, sp.y + 6 + (f % 2) * 1.2, 1.1, 3.2, -.2 + f * .12, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
  }

  const cfg = {
    id: 'tableau', title: "Elizabeth's Account", music: 'cards', amb: 'murmur',
    tips: ['The moment the floor gave way, held still. First, LOOK: tap the people and things you remember.',
      'Then TELL it: fill in Elizabeth\'s account by tapping the words you found, in order.'],
    winText: 'She related the adventure with great spirit, and nobody thought of asking what had become of Mr. Harrington.',
    composureBar: false,
    score: { hi: false, marks: [3, 0], how: 'tell it through without one wrong word.',
      get: () => ({ v: wrongs, text: wrongs ? `Told with ${wrongs} thing${wrongs > 1 ? 's' : ''} misremembered` : 'Told without one wrong word' }) },
    init(G) { G.dbg = () => ({ wrongT, phase, found, chips, cur, SPOTS, blanks, toks }); },
    update(G, dt) {
      if (!toks.length) layout();
      wrongT = Math.max(0, wrongT - dt); if (heckle && (heckle.t += dt) > 3.4) heckle = null;
      if (phase === 'look') {
        lookT += dt;
        if (tapped()) {
          // smallest spot under the finger wins
          const hit = SPOTS.filter(s => inRect(inp.x, inp.y, { x: s.x - 4, y: s.y - 4, w: s.w + 8, h: s.h + 8 })).sort((a, b) => a.w * a.h - b.w * b.h)[0];
          if (hit && !found[hit.id]) {
            found[hit.id] = true; chips.push(hit.word); G.learned(); AU.sfx('quill', .6, .9 + chips.length * .03); burst(hit.x + hit.w / 2, hit.y + hit.h / 2, 8); lastLabel = { sp: hit, t: 0 };
            if (hit.id === 'hand') { AU.sfx('knock1', .5); shake(.6, .2); }
          } else if (hit) lastLabel = { sp: hit, t: 0 };
          else if (inp.y > 50) pop(pick(['Only the floor.', 'She does not recall that.', 'Nothing there worth telling.']), inp.x, inp.y - 6, INK);
        }
        if (lastLabel) lastLabel.t += dt;
        const keys = SPOTS.filter(s => s.key).every(s => found[s.id]);
        if (keys && inp.tap && inRect(inp.x, inp.y, BTN_TELL) && tapped()) { phase = 'tell'; AU.sfx('page', .8); chips.sort(() => Math.random() - .5); }
      } else {
        tellT += dt;
        if (tapped() && wrongT <= 0) {
          chips.forEach((c, i) => {
            const r = chipRect(i);
            if (!inRect(inp.x, inp.y, r) || c === null) return;
            const want = blanks[cur].word;
            if (c === want) {
              blanks[cur].filled = true; chips[i] = null; cur++; AU.sfx('quill', .9, .9 + cur * .05); burst(blanks[cur - 1].x + 20, 64 + blanks[cur - 1].line * 14, 7);
              if (cur >= blanks.length) { AU.sfx('laugh', .5); G.win(); }
            } else {
              wrongT = 1.3; wrongChip = i; const h = HECKLES[wrongs++ % HECKLES.length]; heckle = { who: h[0], text: h[1], t: 0 };
              AU.sfx('ui_bad', .5); sayLine(h[1]);
            }
          });
        }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      if (!toks.length) layout();
      // the frozen moment
      const im = Live.get('ballroom_top', t * .2);
      if (im) ctx.drawImage(im, 0, 0, W, H);
      candleLight(null);
      const byY = SPOTS.slice().sort((a, b) => (a.y + a.h) - (b.y + b.h));
      for (const sp of byY) drawSpot(sp, t);
      // a held breath: everything slightly sepia
      ctx.save(); ctx.globalCompositeOperation = 'color'; rect(0, 0, W, H, '#8a6a40', .25); ctx.restore();
      if (phase === 'look') {
        // found marks
        for (const sp of SPOTS) if (found[sp.id]) {
          ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .7; ctx.globalAlpha = .8;
          ctx.beginPath(); ctx.arc(sp.x + sp.w / 2, sp.y - 3, 2.5, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        } else if (lookT > 18) {
          const a = .25 + .25 * Math.sin(t * 4);
          ctx.save(); ctx.strokeStyle = `rgba(239,228,204,${a})`; ctx.lineWidth = .6; ctx.strokeRect(sp.x - 2, sp.y - 2, sp.w + 4, sp.h + 4); ctx.restore();
        }
        if (lastLabel && lastLabel.t < 1.6) {
          const sp = lastLabel.sp, a = clamp(1.6 - lastLabel.t, 0, 1);
          const lab = sp.label + (found[sp.id] && sp.label !== sp.word ? ': \u201c' + sp.word + '\u201d' : '');
          const w = measure(lab, { size: 8, italic: true }) + 10;
          const lx = clamp(sp.x + sp.w / 2 - w / 2, 4, W - w - 4), ly = Math.max(46, sp.y - 16);
          box(lx, ly - 9, w, 13, { a });
          txt(lab, lx + 5, ly + 1, { size: 8, italic: true, a });
        }
        if (G.state === 'play') {
          rect(0, 0, W, 44, '#0b0907', .8);
          const nk = SPOTS.filter(s => s.key && found[s.id]).length, tot = SPOTS.filter(s => s.key).length;
          txt('Look. What does she remember?', 8, 15, { size: 9, italic: true, color: INK });
          txt(`${nk} of ${tot} remembered`, 8, 30, { size: 7.5, sc: true, color: nk >= tot ? GOLD : '#d0c2a4' });
          // chips so far
          let cx = 100;
          for (const c of chips) { const w = measure(c, { size: 7 }) + 8; if (cx + w > W - 4) break; rect(cx, 23, w, 11, 'rgba(201,164,106,.18)'); txt(c, cx + 4, 31, { size: 7, color: INK }); cx += w + 3; }
          if (G.teach && G.t > 1) { const sp = SPOTS.find(s => s.id === 'hole'); coach('tap', sp.x + sp.w / 2, sp.y + sp.h / 2); }
          if (nk >= tot) button(BTN_TELL, 'Tell it', { pulse: true, size: 10 });
        }
      } else {
        // the account, on paper over the dimmed picture
        rect(0, 0, W, H, '#0b0907', .55);
        const PY = 58, LH = 14;
        const nLines = toks[toks.length - 1].line + 1;
        paper(10, PY - 22, W - 20, nLines * LH + 32);
        txt("Elizabeth's account", W / 2, PY - 8, { align: 'center', size: 9, sc: true, color: '#5a3a1a', shadow: false });
        for (const tk of toks) {
          const y = PY + 10 + tk.line * LH;
          if (!tk.blank) { txt(tk.word, tk.x, y, { size: 9.5, italic: true, color: '#24160a', shadow: false }); continue; }
          const isCur = blanks[cur] === tk;
          if (tk.filled) txt(tk.word, tk.x + 5, y, { size: 9.5, italic: true, color: '#7a4a10', shadow: false });
          rect(tk.x, y + 2, tk.w, .8, isCur ? '#a0602a' : '#5a3a1a');
          if (isCur && wrongT > 0) { txt(chips[wrongChip], tk.x + tk.w / 2, y, { align: 'center', size: 9.5, italic: true, color: '#b03020', shadow: false }); rect(tk.x + 3, y - 3.5, tk.w - 6, .8, '#b03020', clamp(1 - wrongT, 0, 1)); }
          else if (isCur) rect(tk.x, y - 9, tk.w, 13, '#c9a46a', .25 + .15 * Math.sin(t * 5));
        }
        // the words she found
        txt('Tap the word that goes in the gap', W / 2, 228, { align: 'center', size: 8.5, italic: true, color: INK });
        if (heckle) bubble(heckle.who, heckle.text, 14, 328, { w: 138, a: clamp(Math.min(heckle.t * 5, (3.4 - heckle.t) * 3), 0, 1) });
        chips.forEach((c, i) => {
          if (c === null) return;
          const r = chipRect(i), shakeX = wrongChip === i && wrongT > .8 ? Math.sin(wrongT * 40) * 2 : 0;
          button({ x: r.x + shakeX, y: r.y, w: r.w, h: r.h }, c, { size: 9, sc: false });
        });
      }
    }
  };
  const BTN_TELL = { x: W - 70, y: 4, w: 62, h: 16 };
  function chipRect(i) { const col = i % 3, row = Math.floor(i / 3); return { x: 10 + col * 66, y: 240 + row * 26, w: 62, h: 20 }; }
  return MiniGame(cfg, onWin);
};

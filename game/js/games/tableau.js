// Chapter 2: The Harrington Tableau. Elizabeth relates the adventure afterwards, with great spirit.
// Look: tap the people in the frozen moment, and each gives her a word. Tell: put the words into the gaps in her account.
'use strict';
GAMES.tableau = onWin => {
  // how tall a gentleman is at that place on the floor: the room's own chairs are 15 high at the far wall, and 36 at the near tables
  const tall = y => 28 + 37 * clamp((y - 150) / 140, 0, 1);
  // things in the picture. word: what it gives her; key: needed for the account; who, and which way they are turned; x, y: where the feet are
  const SPOTS = [
    { id: 'hole', word: 'foot', key: true, x: 123, y: 262, label: 'Mr. Harrington, through the floor', spr: 'tb_fall', w: 46, h: 46 },
    { id: 'partner', word: 'partner', key: true, x: 161, y: 247, who: 'partner', dir: 'W', label: 'His partner. She let go.' },
    { id: 'sirw', word: 'Sir William', key: true, x: 80, y: 238, who: 'sirw', dir: 'SE', label: 'Sir William, delighted' },
    { id: 'footmen', word: 'carpet', key: true, x: 77, y: 312, label: 'Two footmen, with a carpet', w: 92, h: 66, group: true },
    { id: 'long', word: 'card-tables', key: true, x: 53, y: 216, who: 'lady3c', dir: 'SW', label: 'Mrs. Long, at the card-tables' },
    { id: 'darcy', word: 'tolerable', key: true, x: 160, y: 205, who: 'darcy', dir: 'SE', label: 'Mr. Darcy, who had been speaking of her' },
    { id: 'hand', word: 'hand', key: true, x: 155, y: 284, label: 'A hand. Nobody had asked for it.', spr: 'tb_hand', w: 14, h: 22 },
    { id: 'bingley', word: 'twice', x: 126, y: 198, who: 'bingley', dir: 'W', label: 'Mr. Bingley, dancing with Jane again' },
    { id: 'jane', word: 'twice', x: 107, y: 197, who: 'jane', dir: 'E', label: 'Jane, dancing with Mr. Bingley again' },
    { id: 'eliz', word: 'Elizabeth', x: 189, y: 262, who: 'eliz', dir: 'W', label: 'Elizabeth herself' },
  ];
  // the rest of the company, a good way off, holding quite still
  const OTHERS = [['lady1', 74, 172, 'E'], ['gent1', 86, 172, 'W'], ['lady4', 100, 168, 'E'], ['officer', 113, 168, 'W'], ['lydia', 128, 172, 'SW'], ['gent2', 140, 178, 'SW']];
  for (const s of SPOTS) if (s.who) { s.h = Guests.height(s.who, tall(s.y)); s.w = tall(s.y) * .46; }
  // where a finger counts as being on it
  const area = s => ({ x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h }), mid = s => [s.x, s.y - s.h * .55];
  // the account; [word] is a gap
  const ACCOUNT = 'In the second set, Mr. Harrington put his [foot] through the floor. His [partner] had the presence of mind to let go his hand. [Sir William] supplied his place. A [carpet] was brought, and the [card-tables] had to be moved. Something put out a [hand] from beneath it. And Mr. Darcy thought me [tolerable].';
  // what the family says when she puts the wrong word in; the wrong word stands in the gap long enough to be enjoyed
  const HECKLES = [['MRSB', 'No, no, Lizzy, you are telling it all wrong!'], ['KITTY', 'That is not how Lydia tells it.'], ['MRB', 'I like it better that way. Pray go on.']];
  let wrongs = 0, heckle = null, phase = 'look', found = {}, chips = [], toks = [], blanks = [], cur = 0, wrongT = 0, wrongChip = -1, lookT = 0, quiet = 0, last = null, doneT = 0;

  function layout() {
    toks = []; blanks = []; const o = { size: 11, italic: true }, maxX = W - 17; let x = 17, line = 0;
    for (const p of ACCOUNT.match(/\[[^\]]+\][.,]?|[^\s\[]+/g)) {
      const m = p.match(/^\[([^\]]+)\]([.,]?)$/), word = m ? m[1] : p, w = m ? Math.max(42, measure(word, o) + 10) : measure(word, o), end = m ? m[2] : '';
      if (x + w + (end ? 3 : 0) > maxX && x > 17) { x = 17; line++; }
      const tk = { word, blank: !!m, x, line, w }; toks.push(tk); if (m) blanks.push(tk); x += w;
      if (end) { toks.push({ word: end, x: x + .5, line, w: 3 }); x += 3; } x += measure(' ', o);
    }
  }
  function drawSpot(s, t) {
    if (s.who) return Guests.draw(s.who, s.x, s.y, { tall: tall(s.y), dir: s.dir });
    if (s.id === 'hand') { const k = .5 + .5 * Math.sin(t * .9); ctx.save(); ctx.fillStyle = '#0a0503'; ctx.beginPath(); ctx.ellipse(s.x, s.y - 2.5, 8, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.rect(s.x - 10, s.y - 30, 20, 28.5); ctx.clip(); img('tb_hand', s.x - 7, s.y - 21 + k * 2, { w: 14, h: 22 }); ctx.restore(); return; }
    if (s.spr) return img(s.spr, s.x - s.w / 2, s.y - s.h + 6);
    // the footmen, one at each end of it
    Guests.draw('footman', s.x - 27, s.y - 4, { tall: tall(300), dir: 'E' }); Guests.draw('footman', s.x + 27, s.y - 4, { tall: tall(300), dir: 'W' }); img('tb_roll', s.x - 24, s.y - 37, { w: 48, h: 28 });
  }

  const cfg = {
    id: 'tableau', title: "Elizabeth's Account", music: 'cards', amb: 'murmur',
    how: { goal: 'The floor has given way at the ball, and a gentleman has gone through it. You are Elizabeth, and it is much too good a story to waste. Find the words, and tell everybody.', rows: [
      [(x, y, t) => { ctx.save(); ctx.strokeStyle = '#ffe6b0'; ctx.globalAlpha = .5 + .4 * Math.sin(t * 4); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x - 6, y + 17, 14, 4, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); Guests.draw('sirw', x - 6, y + 18, { tall: 37, dir: 'SE' }); tapping(x + 5, y + 4, t); }, 'FIRST, tap everybody with a ring. Each gives her a WORD.'],
      [(x, y, t) => { paper(x - 22, y - 18, 44, 36); const k = ease(clamp((t % 2.4) / .9, 0, 1)); rect(x - 17, y - 9, 34, 1, '#7a5a3a'); rect(x - 17, y + 12, 34, 1, '#7a5a3a'); rect(x - 13, y - 2, 26, 10, '#e0a040', .5); txt('foot', x, lerp(y + 34, y + 6, k), { align: 'center', size: 11, italic: true, color: '#8a3a10', shadow: false }); }, 'THEN tap the word that belongs in each GAP of her story.'],
    ] },
    winText: 'She related the adventure with great spirit, and nobody thought of asking what had become of Mr. Harrington.',
    composureBar: false, pauseAt: [W - 15, 3],
    score: { hi: false, marks: [3, 0], how: 'tell it through without one wrong word.',
      get: () => ({ v: wrongs, text: wrongs ? `Told with ${wrongs} thing${wrongs > 1 ? 's' : ''} misremembered` : 'Told without one wrong word' }) },
    init(G) { G.dbg = () => ({ wrongT, phase, found, chips, cur, SPOTS: SPOTS.map(s => ({ ...s, ...area(s), mid: mid(s) })), blanks, toks, chipAt: chips.map((_, i) => { const r = chipRect(i); return [r.x + r.w / 2, r.y + r.h / 2]; }), TELL: [BTN_TELL.x + BTN_TELL.w / 2, BTN_TELL.y + BTN_TELL.h / 2] }); },
    update(G, dt) {
      if (!toks.length) layout(); wrongT = Math.max(0, wrongT - dt); if (heckle && (heckle.t += dt) > 3.4) heckle = null; if (last) last.t += dt;
      if (phase === 'look') {
        lookT += dt; quiet += dt; if (!tapped()) return;
        const keys = SPOTS.filter(s => s.key).every(s => found[s.id]);
        if (keys && inRect(inp.x, inp.y, grow(BTN_TELL, 4))) { phase = 'tell'; AU.sfx('page', .8); chips.sort(() => Math.random() - .5); clearPops(); return; }
        // whoever is nearest under the finger; and before anybody who has been asked already, somebody who has not
        const hit = SPOTS.filter(s => inRect(inp.x, inp.y, grow(area(s), 4))).sort((a, b) => !!found[a.id] - !!found[b.id] || Math.hypot(inp.x - a.x, inp.y - mid(a)[1]) - Math.hypot(inp.x - b.x, inp.y - mid(b)[1]))[0];
        if (hit && !found[hit.id]) {
          found[hit.id] = true; quiet = 0; const isNew = !chips.includes(hit.word); if (isNew) chips.push(hit.word); G.learned(); last = { s: hit, t: 0 };
          cheer('', mid(hit)[0], mid(hit)[1], hit.key ? SPOTS.filter(s => s.key && found[s.id]).length - 1 : 0); if (hit.id === 'hand') { AU.sfx('knock1', .6); shake(.6, .2); }
          if (hit.key && SPOTS.filter(s => s.key).every(s => found[s.id])) G.after(.7, () => { last = null; grand('She has it all.', 'Now to tell it.'); });
        } else if (hit) last = { s: hit, t: 0 };
        else if (inp.y > 50 && inp.y < 330) pop(pick(['Only the floor.', 'She does not recall that.', 'Nothing there worth telling.']), inp.x, inp.y - 6, INK);
      } else if (cur >= blanks.length) { doneT += dt; if (doneT > 1 && G.state === 'play') { AU.sfx('laugh', .5); G.win(); } }
      else if (tapped() && wrongT <= 0 && TIME - moved > .3) chips.forEach((c, i) => {
        if (c === null || !inRect(inp.x, inp.y, chipRect(i)) || cur >= blanks.length || wrongT > 0) return;
        const b = blanks[cur]; if (c === b.word) { b.filled = true; b.t = TIME; chips[i] = null; moved = TIME; cheer('', b.x + b.w / 2, TY + b.line * LH - 3, cur++); }
        else { wrongT = 1.3; wrongChip = i; const h = HECKLES[wrongs++ % HECKLES.length]; heckle = { who: h[0], text: h[1], t: 0 }; oops('', inp.x, inp.y); sayLine(h[1]); }
      });
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0); if (!toks.length) layout();
      const im = Live.get('ballroom_top', t * .2); if (im) ctx.drawImage(im, 0, 0, W, H);
      const all = OTHERS.map(o => ({ y: o[2], d: () => Guests.draw(o[0], o[1], o[2], { tall: tall(o[2]), dir: o[3] }) })).concat(SPOTS.map(s => ({ y: s.id === 'hole' ? 244 : s.y, d: () => drawSpot(s, t) })));
      all.sort((a, b) => a.y - b.y).forEach(o => o.d());
      // a held breath: everything slightly sepia
      ctx.save(); ctx.globalCompositeOperation = 'color'; rect(0, 0, W, H, '#8a6a40', .16); ctx.restore();
      if (phase === 'look') {
        for (const s of SPOTS) {
          const [mx, my] = mid(s), y = s.y - s.h - 4;
          if (found[s.id]) txt('\u2713', s.x, y, { align: 'center', size: 10, color: '#ffe0a0', halo: true });
          else if (s.key && G.state === 'play') { const k = quiet > 7 ? .55 + .45 * Math.sin(t * 5) : .6 + .25 * Math.sin(t * 2.4 + s.x); ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#ffe6b0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(s.x, s.y - (s.group ? 5 : s.spr === 'tb_fall' ? 14 : 1), s.w * .52, 4, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        }
        if (last && last.t < 2.6) {
          const s = last.s, a = clamp(Math.min(last.t * 8, (2.6 - last.t) * 3), 0, 1), w = Math.max(measure(s.label, { size: 11, italic: true }), 60) + 14, x = clamp(s.x - w / 2, 4, W - w - 4), y = Math.max(42, s.y - s.h - 46);
          box(x, y, w, 35, { a }); txt(s.label, x + w / 2, y + 13, { align: 'center', size: 11, italic: true, a }); txt('\u201c' + s.word + '\u201d', x + w / 2, y + 28, { align: 'center', size: 13.5, italic: true, color: '#ffe0a0', a });
        }
        if (G.state === 'play') {
          const nk = SPOTS.filter(s => s.key && found[s.id]).length, tot = SPOTS.filter(s => s.key).length; rect(0, 0, W, 36, '#0b0907', .84);
          txt(nk < tot ? 'Tap everybody who has a ring' : 'She has every word she needs', 8, 14, { size: 11.5, italic: true, color: '#ffe8c0' });
          for (let i = 0; i < tot; i++) { ctx.save(); ctx.fillStyle = i < nk ? '#ffd890' : 'rgba(239,228,204,.2)'; ctx.beginPath(); ctx.arc(12 + i * 12, 26, 4, 0, Math.PI * 2); ctx.fill(); ctx.restore(); } txt(`${nk} of ${tot}`, 14 + tot * 12, 29.5, { size: 10.5, sc: true, color: nk >= tot ? '#ffd890' : '#d0c2a4' });
          if (G.teach && G.t > .8) coach('tap', SPOTS[0].x, SPOTS[0].y - 26);
          if (nk >= tot) button(BTN_TELL, 'TELL THE STORY', { pulse: true, size: 13 });
        }
        return;
      }
      // the account, on paper over the dimmed picture
      rect(0, 0, W, H, '#0b0907', .6); const n = toks[toks.length - 1].line + 1; paper(8, TY - 34, W - 16, n * LH + 40);
      txt("Elizabeth's Account", W / 2 - 6, TY - 17, { align: 'center', size: 12, sc: true, color: '#5a3a1a', shadow: false });
      for (const k of toks) {
        const y = TY + k.line * LH; if (!k.blank) { txt(k.word, k.x, y, { size: 11, italic: true, color: '#24160a', shadow: false }); continue; }
        const now = blanks[cur] === k; rect(k.x, y + 2.5, k.w, 1, now ? '#a0602a' : '#5a3a1a');
        if (k.filled) { const g = clamp(1 - (TIME - k.t) * 1.2, 0, 1); if (g > 0) rect(k.x, y - 9.5, k.w, 13, '#ffd070', g * .8); txt(k.word, k.x + k.w / 2, y, { align: 'center', size: 11, italic: true, color: '#8a3a10', shadow: false }); }
        else if (now && wrongT > 0) { txt(chips[wrongChip], k.x + k.w / 2, y, { align: 'center', size: 11, italic: true, color: '#b03020', shadow: false }); rect(k.x - 2, y - 3.5, k.w + 4, 1, '#b03020', clamp(1 - wrongT, 0, 1)); }
        else if (now) { rect(k.x, y - 9.5, k.w, 13, '#e0a040', .35 + .25 * Math.sin(t * 5)); txt('?', k.x + k.w / 2, y, { align: 'center', size: 11, italic: true, color: '#7a4a10', shadow: false }); }
      }
      if (G.state === 'play' && cur < blanks.length) txt('Which word goes in the GLOWING gap?', W / 2, CY - 9, { align: 'center', size: 12, italic: true, color: '#ffe8c0', halo: true });
      chips.forEach((c, i) => { if (c === null) return; const r = chipRect(i), sx = wrongChip === i && wrongT > .8 ? Math.sin(wrongT * 40) * 2 : 0; button({ ...r, x: r.x + sx }, c, { size: 12, sc: false }); });
      if (heckle) bubble(heckle.who, heckle.text, 6, 344, { w: 168, size: 11, a: clamp(Math.min(heckle.t * 5, (3.4 - heckle.t) * 3), 0, 1) });
    }
  };
  let moved = -9; // when the words last closed up: a second tap at once would be upon another word
  const TY = 58, LH = 17, CY = 250, BTN_TELL = { x: W / 2 - 72, y: 338, w: 144, h: 32 };
  function chipRect(i) { const row = Math.floor(i / 3), at = [0, 1, 2].map(k => row * 3 + k).filter(k => k < chips.length && chips[k] !== null), n = Math.max(0, at.indexOf(i)); return { x: W / 2 + (n - (at.length - 1) / 2) * 68.5 - 33, y: CY + row * 31, w: 66, h: 28 }; } // the words that are left close up to the middle
  return MiniGame(cfg, onWin);
};

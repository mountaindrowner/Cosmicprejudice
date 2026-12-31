// Interlude after Chapter 1: Yes, Mama. One card at a time, the household wants something.
// Swipe (or tap a side) to answer. Keep all four things in balance until Mr. Bennet pays his visit.
'use strict';
GAMES.yesmama = onWin => {
  // gauges: Mama's nerves, Papa's patience, the family's good name, the knocking under the floor
  const GAUGES = [
    { name: 'Nerves', lo: 'Mrs. Bennet grew so calm that everybody was frightened.', hi: 'Mrs. Bennet\'s nerves gave way entirely, and she was obliged to go up stairs and lie down.' },
    { name: 'Patience', lo: 'Mr. Bennet retired to his library and locked the door.', hi: 'Mr. Bennet grew so obliging that he agreed to everything, including a ball.' },
    { name: 'Good name', lo: 'Mrs. Long had heard all about it by noon.', hi: 'Longbourn became so very respectable that nobody called at all.' },
    { name: 'Knocking', lo: 'The house went perfectly silent. Kitty said it gave her a headache.', hi: 'The knocking came up through the floor and asked to be shown to a chair.' },
  ];
  // [who, text, [left label, effects, what came of it], [right label, effects, what came of it]]  effects: [nerves, patience, name, floor]
  const DECK = [
    ['MRSB', 'Lizzy, tell your father he must call on Mr. Bingley the very moment he comes.', ['Papa will please himself', [.2, .05, 0, 0], 'He did, and went to look at his bees.'], ['I will ask him, Mama', [-.15, -.2, 0, 0], 'Mr. Bennet was asked. He was asked again at dinner.']],
    ['MRB', 'Your mother is very anxious that I should visit Netherfield. Ought I to be anxious too?', ['Not in the least', [.15, .1, 0, 0], 'He went back to his book, much refreshed.'], ['Only a little, Papa', [-.1, -.1, 0, 0], 'He said he would try, and turned a page.']],
    ['KITTY', 'Kitty is coughing again. She says she does not cough for her own amusement.', ['Let her cough', [.15, 0, 0, .1], 'Something under the floor coughed too, out of politeness.'], ['Hush, Kitty!', [-.05, 0, 0, -.1], 'Kitty hushed. So, for a moment, did the floor.']],
    ['N', 'Something knocks three times beneath the breakfast table.', ['Ask who will take tea', [0, 0, .05, -.2], 'Nobody would. The knocking was satisfied with being asked.'], ['Look under the table', [.2, 0, 0, .25], 'There was a good deal under the table.']],
    ['LYDIA', 'Lizzy, may I borrow your grey ribbon for the assembly?', ['Certainly not!', [0, 0, .05, -.05], 'Lydia said she would tell Mama, and told her.'], ['Take it, Lydia', [.1, 0, -.2, .15], 'Lydia took it, and the blue one.']],
    ['MRSB', 'Mrs. Long has two nieces. Two! Say something cutting about them.', ['They are very pleasant girls', [.15, 0, .1, 0], 'Mrs. Bennet asked whose side she was on.'], ['Very plain girls, Mama', [-.15, 0, -.15, 0], "Mrs. Long's nieces heard of it by the evening post."]],
    ['MARY', 'Mary would like to play the pianoforte to the company. All of it.', ['Perhaps later, Mary', [0, .05, .05, .05], 'Mary said that later was what everybody said.'], ['By all means', [0, -.15, -.1, -.1], 'There were eleven verses. The floor kept time.']],
    ['MRB', 'If I were to die to-morrow, my dear, would Mr. Collins turn you all out?', ["Don't tease her, Papa", [-.1, -.05, 0, 0], 'He promised to be serious, and winked at the coffee-pot.'], ['Before you were cold', [.25, .1, 0, .05], 'Mrs. Bennet cried. Mr. Collins, in Kent, sneezed.']],
    ['MRSB', 'My nerves, Lizzy! Fetch my salts this instant.', ['Fetch them', [-.2, -.05, 0, 0], 'She revived directly, and asked what was for dinner.'], ['Open a window instead', [.1, .05, 0, -.1], 'The fresh air was thought very inconsiderate.']],
    ['JANE', 'Jane says she does not care for Mr. Bingley at all. Not in the least.', ['Of course not, Jane', [.05, 0, .05, 0], 'Jane thanked her, and sighed eleven times before tea.'], ['Jane, you are blushing', [.1, 0, -.05, 0], 'Jane said it was the fire. There was no fire.']],
    ['N', 'A chair at the end of the table has moved an inch nearer the fire.', ['Move it back', [0, 0, 0, -.2], 'It was moved back. It did not look pleased.'], ['Say nothing of it', [0, 0, .05, .15], 'By supper it had the best place in the room.']],
    ['MRSB', 'We must have Mr. Bingley to dine. Four courses. No, five!', ['Two would do', [.1, .1, 0, 0], 'Mrs. Bennet asked if they were to dine like curates.'], ['Five courses!', [-.1, -.15, .1, 0], 'Mr. Bennet inquired which of the horses was to be sold.']],
    ['LYDIA', 'Lydia means to dance every dance, and with officers only.', ['Lydia, really', [0, 0, .1, 0], 'Lydia said really was not an argument.'], ['Why ever not?', [.05, -.05, -.15, 0], 'The officers were informed within the hour.']],
    ['N', 'The cream jug, untouched, is found to be empty.', ['Ring for more', [0, 0, 0, .1], 'More was brought. More was gone.'], ['Pass the sugar instead', [0, 0, 0, -.1], 'The sugar was passed, and came back lighter.']],
    ['MRB', 'The thing under the floor has knocked every morning since Michaelmas. It is more regular than the post, and far better company.', ['Papa, please!', [.05, -.05, 0, -.05], "He begged its pardon, and Mama's, in that order."], ['Shall I answer it?', [.1, .1, 0, .2], 'It had not expected that. It took a moment to compose itself.']],
    ['MRSB', 'Kitty\'s door has been breathing again. Tell her to keep it shut, Lizzy; it lets all the warm out.', ['I will tell her', [-.1, 0, 0, -.1], 'The door was shut. It went on breathing through its nose.'], ['It only breathes a little', [.15, 0, 0, .1], 'Mrs. Bennet said that was how it began with her uncle.']],
  ];
  // Mrs. Long's card always comes up third
  const LONG = ['LONG', 'The old people never called it Netherfield Park, you know. Only the Nether Field. The low one. They never put cows in it.', ['Not at breakfast, Mrs. Long', [0, .05, .05, -.1], 'Mrs. Long took some toast instead.'], ['Why ever not?', [.1, -.05, 0, .2], 'The cows, she said, would not be persuaded.']];
  const FINAL = ['MRB', 'I have called on Mr. Bingley. Now we shall have no peace at all.', ['Oh, Papa!', [0, 0, 0, 0]], ['How good you are!', [0, 0, 0, 0]]];
  const NEED = 10;
  let voicedCard = null, g = [.5, .5, .5, .5], deck = [], card = null, n = 0, dx = 0, dragging = false, sx0 = 0, fly = 0, flyDir = 0, flash = [0, 0, 0, 0], ended = false, press = 0, came = '', cameT = 9;
  const contentment = () => 1 - g.reduce((s, v) => s + Math.abs(v - .5), 0) / 2; // 1 when all four are exactly in the middle

  let calm = 0;
  function deal() {
    if (n >= NEED) card = FINAL;
    else if (n === 2) card = LONG;
    else { if (!deck.length) deck = DECK.slice().sort(() => Math.random() - .5); card = deck.pop(); }
    dx = 0; fly = 0;
  }
  function choose(G, dir) {
    const opt = dir < 0 ? card[2] : card[3];
    const was = contentment(); opt[1].forEach((e, i) => { g[i] = clamp(g[i] + e / G.kind, 0, 1); if (e) flash[i] = 1; });
    if (contentment() > was + .01) { calm++; cheer('', dir < 0 ? 56 : 160, 312, Math.min(calm - 1, 8)); } else calm = 0; // the household is the easier for it
    AU.sfx('page', .6, rnd(.9, 1.1));
    if (card[0] === 'N' && opt[1][3] > .1) AU.sfx('knock3', .6);
    flyDir = dir; fly = .001; n++;
    came = opt[2] || ''; cameT = 0; G.learned();
    if (card === FINAL) { ended = true; G.after(.45, () => G.win()); return; }
    for (let i = 0; i < 4; i++) {
      if (g[i] <= 0) { G.after(.45, () => G.fail(GAUGES[i].lo)); ended = true; return; }
      if (g[i] >= 1) { G.after(.45, () => G.fail(GAUGES[i].hi)); ended = true; return; }
    }
  }
  const CARD = { x: 20, y: 76, w: W - 40, h: 206 };
  const ANS = [{ x: 5, y: 290, w: 101, h: 44 }, { x: W - 106, y: 290, w: 101, h: 44 }];
  // one of the four: gold in the middle, where it ought to be; red at either end, where it must not go; and a pointer. When an answer is held, how far it would move
  function bar(x, y, w, v, t, lean = 0) {
    const h = 8, bad = v < .2 || v > .8, at = q => x + clamp(w * q, 1.5, w - 1.5); rect(x, y, w, h, '#1c150f'); rect(x, y, w * .17, h, '#9a2c1c'); rect(x + w * .83, y, w * .17, h, '#9a2c1c'); rect(x + w * .33, y, w * .34, h, '#a8843c');
    if (bad) rect(x, y, w, h, '#ff6040', .25 + .25 * Math.sin(t * 9)); ctx.save(); ctx.strokeStyle = 'rgba(201,164,106,.8)'; ctx.lineWidth = .75; ctx.strokeRect(x - .5, y - .5, w + 1, h + 1); ctx.restore();
    const hand = (X, c, a = 1) => { rect(X - 2, y - 2.5, 4, h + 5, '#0d0a08', a); rect(X - 1.25, y - 2, 2.5, h + 4, c, a); };
    if (lean) { const to = clamp(v + lean, 0, 1), up = Math.sign(lean), a = .65 + .35 * Math.sin(t * 9), X = at(to); rect(Math.min(at(v), X), y + h / 2 - 1, Math.abs(X - at(v)), 2, '#fff4d8', a); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0d0a08'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X + up * 3, y + h / 2); ctx.lineTo(X - up * 5, y - 2); ctx.lineTo(X - up * 5, y + h + 2); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
    hand(at(v), '#fff4d8');
  }
  const cfg = {
    id: 'yesmama', title: 'Yes, Mama', music: 'longbourn', amb: 'clock',
    how: { goal: 'You are Lizzy, the second of five sisters. Everybody at Longbourn wants something of you, and no answer pleases them all. Keep the peace till the week is out.', rows: [
      [(x, y, t) => { rect(x - 23, y - 7, 22, 14, '#100c09'); rect(x + 1, y - 7, 22, 14, '#100c09'); ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .8; ctx.strokeRect(x - 22.5, y - 6.5, 21, 13); ctx.strokeRect(x + 1.5, y - 6.5, 21, 13); ctx.restore(); txt('Yes', x - 12, y + 4, { align: 'center', size: 10, italic: true }); txt('No', x + 12, y + 4, { align: 'center', size: 10, italic: true }); tapping(x + (t % 2.6 < 1.3 ? -10 : 14), y + 6, t); }, 'Read each card. TAP one of the two answers.'],
      [(x, y, t) => { for (let i = 0; i < 4; i++) bar(x - 20, y - 19 + i * 10.4, 40, .5 + .42 * Math.sin(t * 1.3 + i * 2), t); }, 'Every answer moves the four bars. Keep them near the MIDDLE.'],
      [(x, y, t) => { rect(x - 22, y - 4, 44, 16, '#100c09'); ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .8; ctx.strokeRect(x - 21.5, y - 3.5, 43, 15); ctx.restore(); bar(x - 20, y - 16, 40, .5, t, .3 * Math.sin(Math.min(1, t % 2) * Math.PI / 2)); glove(x + 4, y + 6, 1, .6); }, 'Not sure? HOLD an answer to see what it will do.'],
    ] },
    hint: 'If a pointer reaches either END, you lose. HOLD an answer to see where it will send them.',
    winText: 'Mr. Bennet paid his visit. Nothing else of consequence happened, apart from the floor.', composureBar: false,
    score: { hi: true, marks: [.68, .8], how: 'keep all four bars near the middle.',
      get: () => ({ v: contentment(), text: `The family were ${Math.round(contentment() * 100)} out of 100 content` }) },
    near: () => `She had answered ${Math.min(n, NEED)} of ${NEED + 1}.`,
    init(G) { deal(); G.dbg = () => ({ g, card, n, fly }); },
    update(G, dt) {
      if (card && card !== voicedCard) { voicedCard = card; sayLine(card[1]); }
      cameT += dt;
      for (let i = 0; i < 4; i++) flash[i] = Math.max(0, flash[i] - dt * 1.5);
      if (fly > 0) { fly += dt * 3.2; if (fly >= 1 && !ended) deal(); return; }
      if (ended) return;
      // hold an answer to see what it would do; let go to give it; slide off to think again
      const over = r => inRect(inp.x, inp.y, r);
      if (tapped()) { press = over(ANS[0]) ? -1 : over(ANS[1]) ? 1 : 0; dragging = !press; sx0 = inp.x; }
      if (!inp.down && !inp.rel) { press = 0; dragging = false; } // the finger was taken away without an answer
      if (press) {
        const on = over(ANS[press < 0 ? 0 : 1]);
        if (inp.rel) { const d = press; press = 0; if (on) return choose(G, d); }
        dx = lerp(dx, on && inp.down ? press * 24 : 0, 1 - Math.pow(.00001, dt));
        return;
      }
      if (inp.hit.ArrowLeft || inp.hit.ArrowRight) return choose(G, inp.hit.ArrowLeft ? -1 : 1);
      if (dragging && inp.down) dx = inp.x - sx0;
      if (dragging && inp.rel) { dragging = false; if (Math.abs(dx) > 34) return choose(G, Math.sign(dx)); }
      if (!dragging) dx *= Math.pow(.001, dt);
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      drawScene('chaise', t * .4, { at: t });
      rect(0, 0, W, H, '#0b0907', .35);
      // gauges
      rect(0, 0, W, 29, '#0b0907', .82);
      for (let i = 0; i < 4; i++) {
        const x = 5 + i * 52.5, w = 48.5, lean = card ? (dx < -8 ? card[2][1][i] : dx > 8 ? card[3][1][i] : 0) / G.kind : 0;
        txt(GAUGES[i].name, x + w / 2, 13, { align: 'center', size: 10, sc: true, color: flash[i] > 0 ? '#fff4d8' : '#e0d2b4', halo: true });
        bar(x, 17, w, g[i], t, lean); if (flash[i] > 0) rect(x, 17, w, 8, '#fff', flash[i] * .35);
      }
      // what came of the last answer
      if (cameT < 6 && came) even(came, 196, { size: 11, italic: true }).forEach((l, i, q) => txt(l, W / 2, (q.length > 1 ? 52 : 58) + i * 13, { align: 'center', size: 11, italic: true, color: '#f8e6bc', halo: true, a: clamp(Math.min(cameT * 4, (6 - cameT) * 2), 0, 1) }));
      if (!card) return;
      // the card
      const off = fly > 0 ? flyDir * easeOut(Math.min(fly, 1)) * 260 : dx;
      const rot = off / 600;
      ctx.save();
      ctx.translate(CARD.x + CARD.w / 2 + off, CARD.y + CARD.h / 2 + (fly > 0 ? fly * 30 : 0));
      ctx.rotate(rot);
      ctx.translate(-CARD.w / 2, -CARD.h / 2);
      paper(0, 0, CARD.w, CARD.h);
      ctx.save(); ctx.strokeStyle = 'rgba(90,60,30,.5)'; ctx.strokeRect(5.5, 5.5, CARD.w - 11, CARD.h - 11); ctx.restore();
      const who = card[0];
      if (who !== 'N') {
        rect(CARD.w / 2 - 41, 14, 82, 82, '#2a2018');
        portrait(who, CARD.w / 2 - 40, 15, { s: 80 / 128 });
        ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.strokeRect(CARD.w / 2 - 40.5, 14.5, 81, 81); ctx.restore();
        txt(NAMES[who] || who, CARD.w / 2, 110, { align: 'center', size: 11, sc: true, color: '#5a3a1a', shadow: false });
      } else {
        txt('\u2766', CARD.w / 2, 80, { align: 'center', size: 40, color: '#6a4a2a', shadow: false });
      }
      const lines = even(card[1], CARD.w - 22, { size: 11.5, italic: true });
      const y0 = who === 'N' ? 98 : 113, yt = (y0 + CARD.h - 9) / 2 + 4 - (lines.length - 1) * 7; // in the middle of what is left of the card
      lines.forEach((l, i) => txt(l, CARD.w / 2, yt + i * 14, { align: 'center', size: 11.5, italic: true, color: '#24160a', shadow: false }));
      // the answer showing as it tilts
      const a = clamp(Math.abs(off) / 40, 0, 1);
      if (a > .05 && fly === 0) {
        const lab = off < 0 ? card[2][0] : card[3][0];
        rect(0, 0, CARD.w, 26, '#24160a', .9 * a);
        txt(lab, CARD.w / 2, 17, { align: 'center', size: 12, italic: true, color: '#ffe8c0', a });
      }
      ctx.restore();
      // the two answers underneath
      if (G.state === 'play' && fly === 0) {
        [card[2][0], card[3][0]].forEach((lab, i) => {
          const r = ANS[i], hot = i ? dx > 8 : dx < -8, ls = even(lab, r.w - 14, { size: 11.5, italic: true });
          box(r.x, r.y, r.w, r.h, { fill: hot ? 'rgba(70,50,28,.95)' : 'rgba(16,12,9,.88)' });
          ls.forEach((l, k) => txt(l, r.x + r.w / 2, r.y + r.h / 2 + 4 - (ls.length - 1) * 6.5 + k * 13, { align: 'center', size: 11.5, italic: true, color: INK }));
        });
        for (let i = 0; i <= NEED; i++) rect(W / 2 - 49.5 + i * 9, 341, 7, 3.5, i < n ? GOLD : 'rgba(239,228,204,.25)');
        txt(n < 3 ? 'HOLD an answer to see what it will do' : `${Math.min(n, NEED)} of ${NEED + 1} answered`, W / 2 - 8, 364, { align: 'center', size: 10.5, italic: true, color: '#f0dfba', halo: true });
        if (G.teach && G.t > 1.5) coach('tap', TIME % 7.6 < 3.8 ? 82 : 186, 322); // first the one answer, then the other: not across the words
      }
    }
  };
  return MiniGame(cfg, onWin);
};

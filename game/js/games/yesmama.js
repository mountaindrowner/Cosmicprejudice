// Interlude after Chapter 1: Yes, Mama. One card at a time, the household wants something.
// Swipe (or tap a side) to answer. Keep all four things in balance until Mr. Bennet pays his visit.
'use strict';
GAMES.yesmama = onWin => {
  // gauges: Mama's nerves, Papa's patience, the family's good name, the knocking under the floor
  const GAUGES = [
    { name: "Mama's nerves", lo: 'Mrs. Bennet grew so calm that everybody was frightened.', hi: 'Mrs. Bennet\'s nerves gave way entirely, and she was obliged to go up stairs and lie down.' },
    { name: "Papa's patience", lo: 'Mr. Bennet retired to his library and locked the door.', hi: 'Mr. Bennet grew so obliging that he agreed to everything, including a ball.' },
    { name: 'Good name', lo: 'Mrs. Long had heard all about it by noon.', hi: 'Longbourn became so very respectable that nobody called at all.' },
    { name: 'The knocking', lo: 'The house went perfectly silent. Kitty said it gave her a headache.', hi: 'The knocking came up through the floor and asked to be shown to a chair.' },
  ];
  // [who, text, [left label, effects], [right label, effects]]  effects: [nerves, patience, name, floor]
  const DECK = [
    ['MRSB', 'Lizzy, tell your father he must call on Mr. Bingley the very moment he comes.', ['Papa will please himself', [.2, .05, 0, 0]], ['I will ask him, Mama', [-.15, -.2, 0, 0]]],
    ['MRB', 'Your mother is very anxious that I should visit Netherfield. Ought I to be anxious too?', ['Not in the least', [.15, .1, 0, 0]], ['Only a little, Papa', [-.1, -.1, 0, 0]]],
    ['KITTY', 'Kitty is coughing again. She says she does not cough for her own amusement.', ['Let her cough', [.15, 0, 0, .1]], ['Hush, Kitty!', [-.05, 0, 0, -.1]]],
    ['N', 'Something knocks three times beneath the breakfast table.', ['Ask who will take tea', [0, 0, .05, -.2]], ['Look under the table', [.2, 0, 0, .25]]],
    ['LYDIA', 'Lizzy, may I borrow your grey ribbon for the assembly?', ['Certainly not!', [0, 0, .05, -.05]], ['Take it, Lydia', [.1, 0, -.2, .15]]],
    ['MRSB', 'Mrs. Long has two nieces. Two! Say something cutting about them.', ['They are very pleasant girls', [.15, 0, .1, 0]], ['Very plain girls, Mama', [-.15, 0, -.15, 0]]],
    ['MARY', 'Mary would like to play the pianoforte to the company. All of it.', ['Perhaps later, Mary', [0, .05, .05, .05]], ['By all means', [0, -.15, -.1, -.1]]],
    ['MRB', 'If I were to die to-morrow, my dear, would Mr. Collins turn you all out?', ["Don't tease her, Papa", [-.1, -.05, 0, 0]], ['Before you were cold', [.25, .1, 0, .05]]],
    ['MRSB', 'My nerves, Lizzy! Fetch my salts this instant.', ['Fetch them', [-.2, -.05, 0, 0]], ['Open a window instead', [.1, .05, 0, -.1]]],
    ['JANE', 'Jane says she does not care for Mr. Bingley at all. Not in the least.', ['Of course not, Jane', [.05, 0, .05, 0]], ['Jane, you are blushing', [.1, 0, -.05, 0]]],
    ['N', 'A chair at the end of the table has moved an inch nearer the fire.', ['Move it back', [0, 0, 0, -.2]], ['Say nothing of it', [0, 0, .05, .15]]],
    ['MRSB', 'We must have Mr. Bingley to dine. Four courses. No, five!', ['Two would do', [.1, .1, 0, 0]], ['Five courses!', [-.1, -.15, .1, 0]]],
    ['LYDIA', 'Lydia means to dance every dance, and with officers only.', ['Lydia, really', [0, 0, .1, 0]], ['Why ever not?', [.05, -.05, -.15, 0]]],
    ['N', 'The cream jug, untouched, is found to be empty.', ['Ring for more', [0, 0, 0, .1]], ['Pass the sugar instead', [0, 0, 0, -.1]]],
    ['MRB', 'The thing under the floor has knocked every morning since Michaelmas. It is more regular than the post, and far better company.', ['Papa, please!', [.05, -.05, 0, -.05]], ['Shall I answer it?', [.1, .1, 0, .2]]],
    ['MRSB', 'Kitty\'s door has been breathing again. Tell her to keep it shut, Lizzy; it lets all the warm out.', ['I will tell her', [-.1, 0, 0, -.1]], ['It only breathes a little', [.15, 0, 0, .1]]],
  ];
  // Mrs. Long's card always comes up third
  const LONG = ['LONG', 'The old people never called it Netherfield Park, you know. Only the Nether Field. The low one. They never put cows in it.', ['Not at breakfast, Mrs. Long', [0, .05, .05, -.1]], ['Whyever not?', [.1, -.05, 0, .2]]];
  const FINAL = ['MRB', 'I have called on Mr. Bingley. Now we shall have no peace at all.', ['Oh, Papa!', [0, 0, 0, 0]], ['How good you are!', [0, 0, 0, 0]]];
  const NEED = 10;
  let voicedCard = null, g = [.5, .5, .5, .5], deck = [], card = null, n = 0, dx = 0, dragging = false, sx0 = 0, fly = 0, flyDir = 0, flash = [0, 0, 0, 0], ended = false;

  function deal() {
    if (n >= NEED) card = FINAL;
    else if (n === 2) card = LONG;
    else { if (!deck.length) deck = DECK.slice().sort(() => Math.random() - .5); card = deck.pop(); }
    dx = 0; fly = 0;
  }
  function choose(G, dir) {
    const opt = dir < 0 ? card[2] : card[3];
    opt[1].forEach((e, i) => { g[i] = clamp(g[i] + e, 0, 1); if (e) flash[i] = 1; });
    AU.sfx('page', .6, rnd(.9, 1.1));
    if (card[0] === 'N' && opt[1][3] > .1) AU.sfx('knock3', .6);
    flyDir = dir; fly = .001; n++;
    if (card === FINAL) { ended = true; setTimeout(() => G.win(), 450); return; }
    for (let i = 0; i < 4; i++) {
      if (g[i] <= 0) { setTimeout(() => G.fail(GAUGES[i].lo), 450); ended = true; return; }
      if (g[i] >= 1) { setTimeout(() => G.fail(GAUGES[i].hi), 450); ended = true; return; }
    }
  }
  const CARD = { x: 30, y: 92, w: W - 60, h: 200 };

  const cfg = {
    id: 'yesmama', title: 'Yes, Mama', music: 'longbourn', amb: 'clock',
    tips: ['Everybody at Longbourn wants something. Answer each card: SWIPE it left or right, or tap a side.',
      'Keep all four things at the top from running out, or running over, until Mr. Bennet pays his visit.'],
    winText: 'Mr. Bennet paid his visit. Nothing else of consequence happened, apart from the floor.', composureBar: false, winHold: 2.4,
    init(G) { deal(); G.dbg = () => ({ g, card, n }); },
    update(G, dt) {
      if (card && card !== voicedCard) { voicedCard = card; sayLine(card[1]); }
      for (let i = 0; i < 4; i++) flash[i] = Math.max(0, flash[i] - dt * 1.5);
      if (fly > 0) { fly += dt * 3.2; if (fly >= 1 && !ended) deal(); return; }
      if (ended) return;
      if (inp.tap && inp.grace <= 0) { dragging = true; sx0 = inp.x; }
      if (dragging && inp.down) dx = inp.x - sx0;
      if (dragging && inp.rel) {
        dragging = false;
        if (Math.abs(dx) > 34) choose(G, Math.sign(dx));
        else if (Math.abs(dx) < 4 && inp.y > CARD.y - 10) choose(G, inp.x < W / 2 ? -1 : 1); // a tap on a side
        else dx = 0;
      }
      if (!dragging) dx *= Math.pow(.001, dt);
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      drawScene('chaise', t * .4);
      rect(0, 0, W, H, '#0b0907', .35);
      // gauges
      for (let i = 0; i < 4; i++) {
        const x = 8 + i * 51, w = 46;
        const lean = card ? (dx < -8 ? card[2][1][i] : dx > 8 ? card[3][1][i] : 0) : 0;
        txt(GAUGES[i].name, x + w / 2, 14, { align: 'center', size: 6, sc: true, color: flash[i] > 0 ? INK : DIM });
        rect(x, 19, w, 5, 'rgba(0,0,0,.6)');
        const v = g[i], c = v < .2 || v > .8 ? '#c0503c' : GOLD;
        rect(x, 19, w * v, 5, c);
        if (flash[i] > 0) rect(x, 19, w, 5, '#fff', flash[i] * .3);
        if (lean) { const d = Math.abs(lean) > .15 ? 3 : 2; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + w / 2, 30, d, 0, Math.PI * 2); ctx.fill(); }
        ctx.save(); ctx.strokeStyle = 'rgba(201,164,106,.5)'; ctx.lineWidth = .5; ctx.strokeRect(x - .5, 18.5, w + 1, 6); ctx.restore();
      }
      txt(`${Math.min(n, NEED)} of ${NEED + 1}`, W / 2, 48, { align: 'center', size: 7, sc: true, color: DIM });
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
        txt(NAMES[who] || who, CARD.w / 2, 108, { align: 'center', size: 9, sc: true, color: '#5a3a1a', shadow: false });
      } else {
        txt('\u2766', CARD.w / 2, 70, { align: 'center', size: 34, color: '#6a4a2a', shadow: false });
      }
      const lines = wrap(card[1], CARD.w - 26, { size: 9, italic: true });
      lines.forEach((l, i) => txt(l, CARD.w / 2, (who === 'N' ? 104 : 124) + i * 11.5, { align: 'center', size: 9, italic: true, color: '#24160a', shadow: false }));
      // the answer showing as it tilts
      const a = clamp(Math.abs(off) / 40, 0, 1);
      if (a > .05 && fly === 0) {
        const lab = off < 0 ? card[2][0] : card[3][0];
        rect(0, CARD.h - 34, CARD.w, 26, '#24160a', .85 * a);
        txt(lab, CARD.w / 2, CARD.h - 17, { align: 'center', size: 9.5, sc: true, color: INK, a });
      }
      ctx.restore();
      // the two answers underneath
      if (G.state === 'play' && fly === 0) {
        txt('\u2190 ' + card[2][0], 8, 318, { size: 8, italic: true, color: dx < -8 ? INK : '#cbbd9f', halo: true });
        txt(card[3][0] + ' \u2192', W - 8, 334, { align: 'right', size: 8, italic: true, color: dx > 8 ? INK : '#cbbd9f', halo: true });
        txt('Swipe the card, or tap a side', W / 2, 362, { align: 'center', size: 7, italic: true, color: DIM, halo: true, a: n < 2 ? 1 : .5 });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

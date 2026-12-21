// Chapter 2: Keep Your Seat. Hold on when it pulls; laugh at Sir William's civilities (and at nobody else).
'use strict';
GAMES.carpet = onWin => {
  const SCRIPT = [
    [4, 'SIRW', 'g_sirw1', 'Pray do not stir, Miss Eliza. Not on any account!'],
    [10, 'LONG', 'g_long1', 'I had very good cards where I sat before.'],
    [15, 'SIRW', 'g_sirw2', 'Shall I fetch you a footstool? Two footstools? A footman to sit upon your feet?'],
    [22, 'LONG', 'g_long2', 'Poor Mr. Harrington. He was so light on his feet.'],
    [27, 'SIRW', 'g_sirw3', 'When I was presented at St. James\'s, I stood upon one spot for an hour together. It may be done.'],
    [34, 'SIRW', 'g_sirw4', 'You are the very best weight in Hertfordshire, my dear. I shall say so to your mother.'],
    [41, 'LONG', 'g_long1', 'I had very good cards where I sat before.'],
    [46, 'SIRW', 'g_sirw1', 'Pray do not stir, Miss Eliza. Not on any account!'],
  ];
  const CHAIR = { x: 98, y: 214 };
  const LAUGH = { x: W - 84, y: 332, w: 76, h: 26 };
  let hand = 0, slip = 0, laughs = 0, si = 0, speech = null, tug = null, nextTug = 2.5, fidget = 0, laughWin = 0, jolt = 0;

  const cfg = {
    id: 'carpet', title: 'Keep Your Seat', music: 'dread', amb: 'murmur',
    tips: ['Your chair holds down the corner of the carpet. When the carpet ripples, press and HOLD the screen to keep your seat.',
      'When Sir William is excessively civil, tap LAUGH. Laughter drives it back.',
      'Do not laugh at anybody else. Sit still when nothing pulls.'],
    winText: 'The hand slipped back beneath her chair.', composureFail: 'Mrs. Long will never forgive her.',
    init() { },
    update(G, dt) {
      const t = G.t;
      // the hand creeps toward the chair
      if (!tug) hand = Math.min(1, hand + dt * .075);
      const holding = inp.down && !inRect(inp.sx, inp.sy, LAUGH);
      // tugs once it has reached the chair
      if (hand >= 1) {
        if (!tug) { nextTug -= dt; if (nextTug <= 0) { tug = { t: 0 }; AU.sfx('rustle', .9); } }
        else {
          tug.t += dt;
          if (tug.t > .8 && tug.t < 2.1) {
            if (!holding) { slip += dt * .6; jolt = 1; if (Math.random() < dt * 6) AU.sfx('chairscrape', .7); shake(.6, .1); }
            else shake(.25, .05);
          }
          if (tug.t > 2.1) { tug = null; nextTug = rnd(1.2, 2.4); }
        }
      }
      // sitting still matters
      const pulling = tug && tug.t > .5;
      if (holding && !pulling) { fidget += dt; if (fidget > .5) G.composure -= dt * .1; } else fidget = 0;
      // conversation
      if (si < SCRIPT.length && t >= SCRIPT[si][0]) {
        const [_, who, vo, text] = SCRIPT[si++];
        AU.say(vo); const d = (DATA.vo[vo] || {}).d || 3;
        speech = { who, text, t: 0, d, laughed: false }; laughWin = d + 1.8;
      }
      if (speech) {
        speech.t += dt;
        if (!speech.laughed && tapIn(LAUGH) && speech.t > .4) {
          speech.laughed = true;
          if (speech.who === 'SIRW') { laughs++; AU.sfx('laugh', 1); hand = Math.max(0, hand - .55); tug = null; nextTug = 2; pop(laughs >= 3 ? '' : 'She laughs. It draws back.', W / 2, 200, GOLD); if (laughs >= 3) { G.win(); return; } }
          else { G.composure -= .34; AU.sfx('ui_bad', .6); pop('Mrs. Long is offended.', W / 2, 200, '#d08a70'); }
        }
        if (speech.t > laughWin) speech = null;
      }
      if (slip >= 1) G.fail('Her chair left the corner.');
      jolt = Math.max(0, jolt - dt * 4);
    },
    draw(G) {
      const t = G.t + G.st * (G.state === 'intro' ? 1 : 0);
      drawScene('assembly_carpet', t * .4);
      // the hand beneath the carpet
      const hx = lerp(18, CHAIR.x + 6, hand), hy = lerp(318, CHAIR.y + 92, hand) + Math.sin(t * 3) * 1;
      const wig = Math.sin(t * 9) * 1.2;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(hx + 1, hy + 3, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,225,180,.16)'; ctx.beginPath(); ctx.ellipse(hx, hy, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      for (let f = 0; f < 4; f++) { ctx.fillStyle = 'rgba(255,225,180,.14)'; ctx.beginPath(); ctx.ellipse(hx + 9 + f * .5, hy - 3 + f * 2 + wig * (f % 2 ? 1 : -1), 3.5, 1.4, .3, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      // ripple warning
      if (tug && tug.t < 2.1) {
        const a = Math.sin(clamp(tug.t / 2.1, 0, 1) * Math.PI);
        for (let r = 0; r < 3; r++) { ctx.save(); ctx.strokeStyle = `rgba(255,230,190,${.25 * a})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.ellipse(CHAIR.x + 30, CHAIR.y + 94, 16 + r * 7 + tug.t * 6, 4 + r * 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      }
      // Elizabeth in her chair, sliding as she slips
      const sx = CHAIR.x + slip * 26 + (jolt ? rnd(-1, 1) : 0), sy = CHAIR.y + slip * 6;
      img('eliz_seated', sx, sy, { s: 1 });
      // speech
      if (speech) bubble(speech.who, speech.text, 6, 30, { w: 152, a: clamp(speech.t * 4, 0, 1) });
      // controls
      if (G.state === 'play') {
        meter(W - 78, 12, 70, laughs / 3, 'Laughter', { color: GOLD });
        meter(8, 28, 70, 1 - slip, 'Your seat', { color: slip > .6 ? '#b04a3a' : '#8fa07a' });
        const can = speech && !speech.laughed && speech.t > .4;
        button(LAUGH, 'LAUGH', { pulse: can && speech.who === 'SIRW', a: can ? 1 : .35, size: 10 });
        const holding = inp.down && !inRect(inp.sx, inp.sy, LAUGH);
        txt(holding ? 'Holding on...' : (tug && tug.t > .5 ? 'HOLD!' : 'Press and hold to keep your seat'), 10, 350, { size: tug && tug.t > .5 && !holding ? 10 : 7.5, italic: !tug, sc: !!(tug && tug.t > .5 && !holding), color: tug && tug.t > .5 && !holding ? '#e8a080' : DIM });
        if (fidget > .5) txt('Sit still, Lizzy.', 10, 320, { size: 8, italic: true, color: '#d8b090' });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

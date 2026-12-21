// Chapter 4 (night): The Sash. Hold to raise it; when it sticks, let go and take hold again.
// Get it open before the lawn reaches the top of the window.
'use strict';
GAMES.sash = onWin => {
  let vh = null, sash = 0, rise = .32, stuck = false, stickAt = [], strain = 0, rel = 0, sashT = 0, rumT = 1.5, said = false, grip = false;
  const RISE = 1 / 22;       // from .32, the lawn reaches the top in ~15s
  const cfg = {
    id: 'sash', title: 'The Sash', music: 'moon', amb: 'wind',
    tips: ['Mr. Darcy cannot take his hands from the glass. Open the window for him.',
      'PRESS AND HOLD to raise the sash. When it sticks, LET GO, then take hold again. Forcing it will not help.',
      'Be quick. The lawn is rising.'],
    winText: 'She raised the sash. He drew a long breath, and the lawn sank.',
    composureFail: 'The sash jammed fast in its frame.',
    init() { stickAt = [.18 + rnd(.06), .42 + rnd(.08), .68 + rnd(.08)]; },
    update(G, dt) {
      rise += RISE * dt * (1 + sash * .15);
      const holding = inp.down;
      if (inp.tap) { grip = true; if (stuck && rel > .18) { stuck = false; AU.sfx('crack', .5, 1.3); sash += .012; } }
      if (!holding) { rel += dt; grip = false; } else rel = 0;
      if (stuck) {
        if (holding) { strain += dt; G.composure -= dt * .3; shake(.5, .1); if (Math.random() < dt * 4) AU.sfx('chairscrape', .35, 1.5); }
      } else if (holding && grip) {
        sash = Math.min(1, sash + dt * .14);
        sashT -= dt; if (sashT <= 0) { AU.sfx('sash', .55, rnd(.95, 1.05)); sashT = .45; }
        if (stickAt.length && sash >= stickAt[0]) { stickAt.shift(); stuck = true; strain = 0; AU.sfx('crack', .9, .8); shake(1, .2); }
      }
      rumT -= dt; if (rumT <= 0) { AU.sfx('rumble', .3 + rise * .5, .8); rumT = rnd(2, 3.5); }
      if (!said && G.t > 6) { said = true; vh = AU.say('c4b_20'); }
      if (sash >= 1) { AU.sfx('wind', .8); G.win(); return; }
      if (rise >= 1) G.fail('The lawn came up to the top of the window.');
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      drawMoonWindow(t, { rise: Math.min(rise, 1), sash: ease(sash) * .98 });
      // her hands on the lower rail
      if (G.state === 'play' && inp.down) {
        const off = -ease(sash) * .98 * (WIN.rail - WIN.y - 4);
        const ry = WIN.y + WIN.h + off - 2 + (stuck ? rnd(-.6, .6) : 0);
        for (const hx of [WIN.x + 18, WIN.x + WIN.w - 28]) { rect(hx * 1.02 - 2, ry * 1.02 - 4, 10, 5, '#e6cdb2'); rect(hx * 1.02 - 2, ry * 1.02 - 4, 10, 1, '#f3e0c8'); }
      }
      // Mr. Darcy, his hands flat on the glass
      const talking = vh && !vh.done();
      portrait('DARCY', -8, H - 79, { s: .62, vis: talking ? visemeAt('c4b_20', vh.time()) : 'rest', talking });
      if (talking) txt('"Pray make haste."', 8, H - 86, { size: 8, italic: true, color: INK });
      if (G.state === 'play') {
        meter(W - 78, 12, 70, sash, 'The sash', { color: GOLD });
        meter(W - 78, 28, 70, rise, 'The lawn', { color: rise > .8 ? '#c0503c' : '#8fa07a' });
        const msg = stuck ? (inp.down ? 'It sticks! Let go...' : 'Now take hold again.') : (inp.down ? 'Raising...' : 'Press and hold to raise the sash');
        txt(msg, W - 8, H - 14, { align: 'right', size: stuck ? 10 : 8, sc: stuck, italic: !stuck, color: stuck ? '#e8b080' : INK });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

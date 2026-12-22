// Chapter 4 (night): The Sash, close up. Turn the catch, then lift the sash.
// When it sticks, let go and pull again. The lawn is rising behind the glass.
'use strict';
GAMES.sash = onWin => {
  const RAIL = 170, CATCH = { x: 96, y: 162, w: 44, h: 34 }, MAXL = 150;
  const CATCH_HIT = { x: CATCH.x - 20, y: CATCH.y - 20, w: CATCH.w + 40, h: CATCH.h + 40 };
  const GLASS = [[22, 84], [124, 82]];
  let phase = 'catch', turn = 0, lift = 0, stuckAt = [], stuck = false, dragY = 0, dragX = 0, rise = .12, vh = null, said = false, shud = 0, held = 0;

  function lawnIn(y0, y1, off) {
    // the rising lawn, seen faintly in the glass
    const ly = lerp(384, 30, rise) + off;
    ctx.save(); ctx.beginPath();
    for (const [x, w] of GLASS) ctx.rect(x, y0, w, y1 - y0);
    ctx.clip(); ctx.globalAlpha = .28 + rise * .3; ctx.globalCompositeOperation = 'screen';
    img(Live.get('lawn_piece', TIME), 0, ly - CROWN, { s: 1 }); ctx.restore();
  }

  const cfg = {
    id: 'sash', title: 'The Sash', music: 'moon', amb: 'wind',
    tips: ['Mr. Darcy cannot take his hands from the glass. Open the window for him.',
      'First SWIPE the brass catch to turn it. Then DRAG the sash UP. If it sticks, let go and pull again.'],
    winText: 'She raised the sash. He drew a long breath, and the lawn sank.',
    composureBar: false,
    score: { hi: false, marks: [18, 10], how: 'when it sticks, let go at once and pull again.',
      get: G => ({ v: Math.round(G.t * 10) / 10, text: `Open in ${G.t.toFixed(1)} seconds` }) },
    near: () => lift > MAXL * .5 ? 'The window was more than half open.' : '',
    init(G) { G.dbg = () => ({ phase, lift, stuck });  stuckAt = [38 + rnd(10), 78 + rnd(12), 112 + rnd(10)]; },
    update(G, dt) {
      rise = Math.min(1, rise + dt / 34);
      shud = Math.max(0, shud - dt);
      if (!said && G.t > 4) { said = true; vh = AU.say('c4b_20'); }
      if (rise >= 1) { G.fail('The lawn came up to the top of the window. Miss Bingley said it wanted cutting.'); return; }
      if (phase === 'catch') {
        // a swipe turns it, and so do a few taps
        if (inp.tap) { dragX = inp.x; if (inRect(inp.x, inp.y, CATCH_HIT)) { turn += .25; AU.sfx('clink', .4, 1.2); } }
        if (inp.down && inRect(inp.sx, inp.sy, CATCH_HIT)) { turn += Math.abs(inp.x - dragX) / 40; dragX = inp.x; }
        if (turn >= 1) { turn = 1; phase = 'lift'; AU.sfx('clink', .8, .8); AU.sfx('crack', .4, 1.4); pop('Click.', CATCH.x + 22, CATCH.y - 8, GOLD); burst(CATCH.x + 22, CATCH.y + 14, 8); }
        return;
      }
      if (inp.tap) { dragY = inp.y; if (stuck) { stuck = false; AU.sfx('sash', .5, 1.1); } }
      if (!inp.down && !stuck) lift = Math.max(held, lift - dt * 9); // it is a heavy sash, and slides back, but never past where it last stuck
      if (inp.down) {
        const d = dragY - inp.y; dragY = inp.y;
        if (d > 0) {
          if (stuck) { shud = .2; shake(.5, .08); if (Math.random() < dt * 6) AU.sfx('chairscrape', .35, 1.6); }
          else {
            lift = Math.min(MAXL, lift + d * .8);
            if (Math.random() < dt * 5) AU.sfx('sash', .4, rnd(.95, 1.05));
            if (stuckAt.length && lift >= stuckAt[0]) { held = lift = stuckAt.shift(); stuck = true; G.learned(); AU.sfx('crack', .8, .8); shake(1.2, .2); }
          }
        }
      }
      if (lift >= MAXL) { AU.sfx('wind', .9); G.win(); }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      const im = Live.get('sash_close', t);
      // outside, where the window opens
      const g = ctx.createLinearGradient(0, 200, 0, H); g.addColorStop(0, '#101826'); g.addColorStop(1, '#1d2a22');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (lift > 0) { ctx.save(); ctx.globalAlpha = .8; img(Live.get('lawn_piece', TIME), 0, lerp(384, 30, rise) + 20 - CROWN, { s: 1 }); ctx.restore(); }
      if (im) {
        // upper part stays; the lower sash slides up in front of it
        ctx.drawImage(im, 0, 0, W, RAIL, 0, 0, W, RAIL);
        lawnIn(0, RAIL, 0);
        const ox = shud > 0 ? rnd(-.8, .8) : 0;
        ctx.drawImage(im, 0, RAIL, W, H - RAIL, ox, RAIL - lift, W, H - RAIL);
        lawnIn(RAIL + 45 - lift, H - lift, -lift * .2);
        // the bottom rail of the lower sash comes into view as it rises
        if (lift > 0) {
          // the open gap under the sash: night air, and the lawn, close now
          rect(0, H - lift, W, lift, '#070b10');
          ctx.save(); ctx.beginPath(); ctx.rect(14, H - lift, W - 28, lift); ctx.clip(); ctx.globalAlpha = .9;
          img(Live.get('lawn_piece', TIME), 0, H - lift - 30 - rise * 40 - CROWN, { s: 1 }); ctx.restore();
          rect(0, H - lift, 14, lift, '#2a2823'); rect(W - 14, H - lift, 14, lift, '#2a2823');
          ctx.drawImage(im, 0, H - 16, W, 16, 0, H - 16, W, 16);
        }
        if (lift > 0) { rect(14, H - lift, W - 28, 12, '#5d5a52'); rect(14, H - lift, W - 28, 2, '#8a867a'); rect(14, H - lift + 10, W - 28, 2, '#33322d'); }
      }
      // the catch: draw it turned once it is open
      if (phase === 'lift' || turn > 0) {
        const cy = CATCH.y - lift;
        if (turn > 0) {
          ctx.save(); ctx.translate(CATCH.x + 22, cy + 14); ctx.rotate(turn * Math.PI * .55);
          ctx.strokeStyle = '#d4ad6c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI * .2, Math.PI * 1.1); ctx.stroke(); ctx.restore();
        }
      }
      // her hands on the rail while she pulls
      if (phase === 'lift' && inp.down && G.state === 'play') {
        const ry = RAIL + 34 - lift + (stuck ? rnd(-.6, .6) : 0);
        for (const hx of [44, 150]) { rect(hx, ry, 16, 8, '#e6cdb2'); rect(hx, ry, 16, 2, '#f3e0c8'); rect(hx + 2, ry - 3, 3, 4, '#e6cdb2'); rect(hx + 7, ry - 3, 3, 4, '#e6cdb2'); }
      }
      // his breath on the glass
      ctx.save(); ctx.globalAlpha = .1 + .08 * Math.sin(t * 1.3); const fg = ctx.createRadialGradient(150, 90, 0, 150, 90, 50); fg.addColorStop(0, 'rgba(220,230,240,1)'); fg.addColorStop(1, 'rgba(220,230,240,0)'); ctx.fillStyle = fg; ctx.fillRect(90, 30, 120, 120); ctx.restore();
      drawMotes(t, 'rgba(190,210,255,');
      if (G.state === 'play') {
        rect(0, 0, W, 30, '#0b0907', .65);
        meter(8, 14, 70, lift / MAXL, 'The sash', { color: GOLD });
        meter(W - 78, 14, 70, rise, 'The lawn', { color: rise > .75 ? '#c0503c' : '#8fa07a' });
        const talking = vh && !vh.done();
        if (talking) txt('\u201cPray make haste.\u201d', W / 2, 46, { align: 'center', size: 9, italic: true, color: INK, halo: true });
        else if (rise > .6) { txt('Miss Bingley, from the sofa:', W / 2, 44, { align: 'center', size: 8, italic: true, color: '#d8c8b0', halo: true }); txt('\u201cIs somebody letting in a draught?\u201d', W / 2, 55, { align: 'center', size: 9, italic: true, color: INK, halo: true }); }
        let msg = phase === 'catch' ? 'Swipe across the brass catch to turn it' : stuck ? (inp.down ? 'It sticks! Let go...' : '...and pull again.') : 'Drag the sash upward';
        txt(msg, W / 2, H - 14, { align: 'center', size: stuck ? 10 : 9, sc: stuck, italic: !stuck, color: stuck ? '#e8b080' : INK, halo: true });
        if (phase === 'catch') coach('drag', CATCH.x, CATCH.y + 14, CATCH.x + 46, CATCH.y + 14); else if (G.teach && !stuck) coach('drag', W / 2, 300, W / 2, 200);
        if (phase === 'catch') { ctx.save(); ctx.strokeStyle = `rgba(239,228,204,${.4 + .3 * Math.sin(t * 5)})`; ctx.lineWidth = .8; ctx.strokeRect(CATCH.x - 3, CATCH.y - 3, CATCH.w + 6, CATCH.h + 6); ctx.restore(); }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

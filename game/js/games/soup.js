// Bonus: A Little Soup, a Little Fish. Her ladyship's dinner, exactly as Mr. Collins dictates.
// Stir the soup (the right way round), bone the fish, and serve a small dish of something raw.
'use strict';
GAMES.soup = onWin => {
  const C = { x: W / 2, y: 196 };
  let step = 0, T = 0, said = null;
  // soup
  let stir = 0, ang = null, swirl = 0, eyeT = -1, eyeDone = false, wrongWay = 0;
  // her ladyship speaks (hold still), and then her ladyship changes her mind (stir the other way)
  let dir = 1, hush = 0, hushDone = false, turned = false, fidget = 0, scolds = 0;
  // fish
  let boneX = 0, boning = false, small = [], fishDone = false;
  // the raw dish
  let bits = [], held = null, covered = 0;
  const HUSH = 5.2; // seconds her ladyship speaks for
  const FISH = { x: W / 2 - 83, y: 166, w: 166, h: 83 }, SPINE_Y = 207, HEAD_X = 64, TAIL_X = 160;
  const DISH = { x: W / 2, y: 206, r: 30 };
  function say(text) { said = text; sayLine(text); }
  function stamp(text) { pop(text, W / 2, 120, GOLD); AU.sfx('ui_good', .6); }
  function nextStep() {
    step++; T = 0;
    if (step === 1) { say('Now the fish. Her ladyship cannot abide a bone. Draw it out from the head to the tail.'); }
    if (step === 2) {
      say('And a small dish of something raw. I never enquire what. Put it all on the dish.');
      bits = []; for (let i = 0; i < 5; i++) bits.push({ x: [40, 176, 34, 182, 108][i], y: [130, 140, 290, 284, 128][i], on: false, ph: rnd(0, 6) });
    }
  }
  function drawBit(b, t) {
    const q = 1 + Math.sin(t * 6 + b.ph) * .12;
    ctx.save(); ctx.translate(b.x, b.y);
    ctx.fillStyle = '#c87880'; ctx.beginPath(); ctx.ellipse(0, 0, 7 * q, 5 / q, Math.sin(t + b.ph) * .4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a0a8'; ctx.beginPath(); ctx.ellipse(-2, -1.5, 3 * q, 2 / q, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a3840'; ctx.fillRect(2, 1, 1.5, 1.5);
    ctx.restore();
  }

  const cfg = {
    id: 'soup', title: 'A Little Soup, a Little Fish', music: 'collins', amb: 'fire',
    tips: ["Mr. Collins will tell you exactly how her ladyship's dinner is prepared at Rosings.",
      'First, STIR the soup by drawing circles round the tureen: clockwise, as at Rosings.',
      'If her ladyship is speaking, STOP. One does not stir while her ladyship is speaking.'],
    winText: "Dinner was served exactly as her ladyship directs. The small dish was eaten by nobody, and was empty by morning.",
    composureBar: false, pauseAt: [W / 2 + 4, 3],
    score: { hi: false, marks: [60, 40], how: 'do exactly as Mr. Collins says, and at once.',
      get: G => ({ v: Math.round(G.t + scolds * 5), text: `Dinner in ${Math.round(G.t)} seconds${scolds ? `, scolded ${scolds === 1 ? 'once' : scolds + ' times'}` : ', and not one reproof'}` }) },
    init(G) { G.dbg = () => ({ dir, hush, scolds, step, stir, boneX, small, bits: bits.map(b => ({ x: b.x, y: b.y, on: b.on })), DISH, covered, fishDone }); },
    start() { say('A little soup, a little fish. Stir it clockwise, if you please. At Rosings it is always clockwise.'); },
    update(G, dt) {
      T += dt;
      if (step === 0) {
        if (inp.down) {
          const a = Math.atan2(inp.y - C.y, inp.x - C.x), d = Math.hypot(inp.x - C.x, inp.y - C.y);
          if (ang !== null && d > 12 && d < 90) {
            let da = a - ang; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
            swirl += da;
            if (hush > 0) {
              if (hush < HUSH - .7) fidget += Math.abs(da); // a moment's grace to stop
              if (fidget > .7) { fidget = 0; scolds++; hush = Math.max(hush, 1.6); stir = Math.max(0, stir - .06); AU.sfx('ui_bad', .5); shake(.6, .2); pop('Mr. Collins closed his eyes in pain.', W / 2, 120, '#ffb09a'); }
            } else if (da * dir > 0) {
              stir = Math.min(1, stir + Math.abs(da) / (Math.PI * 2 * 4.5)); wrongWay = 0; if (stir > .05) G.learned();
              if (Math.random() < dt * 4) AU.sfx('pour', .15, rnd(1.3, 1.6));
            } else if (Math.abs(da) > .02) {
              wrongWay += Math.abs(da);
              if (wrongWay > 2.5) { wrongWay = 0; scolds++; if (dir > 0) say('Widdershins! Her ladyship would be very much distressed.'); else pop('The other way, cousin. The OTHER way.', W / 2, 120, '#ffb09a'); AU.sfx('ui_bad', .4); stir = Math.max(0, stir - .05); }
            }
          }
          ang = a;
        } else ang = null;
        if (hush > 0) { hush -= dt; if (hush <= 0) pop('You may go on.', W / 2, 120, GOLD); }
        if (!hushDone && stir > .28) { hushDone = true; hush = HUSH; fidget = 0; say('Hush! Her ladyship is speaking. One does not stir while her ladyship is speaking.'); }
        if (!turned && stir > .64) { turned = true; dir = -1; wrongWay = -2; say('Her ladyship now prefers it the other way. It has always been the other way.'); AU.sfx('page', .6); }
        if (!eyeDone && stir > .45) { eyeDone = true; eyeT = 0; AU.sfx('squelch', .6); }
        if (eyeT >= 0) { eyeT += dt; if (eyeT > .5 && eyeT - dt <= .5) pop('Only a crouton.', W / 2, 150, INK); }
        if (stir >= 1) { stamp('Very good!'); nextStep(); }
      } else if (step === 1) {
        if (!fishDone) {
          if (inp.tap && Math.abs(inp.y - SPINE_Y) < 16 && inp.x < HEAD_X + 30) boning = true;
          if (!inp.down) boning = false;
          if (boning) { if (Math.abs(inp.y - SPINE_Y) > 24) { boning = false; pop('Gently, along the backbone.', W / 2, 260, '#e0b090'); } else boneX = Math.max(boneX, clamp((inp.x - HEAD_X) / (TAIL_X - HEAD_X), 0, 1)); }
          if (boneX >= 1) {
            fishDone = true; boning = false; AU.sfx('quill', .8); stamp('Very good!');
            say('There will be a few small bones. Her ladyship counts them. Tap each one.');
            small = [80, 102, 124, 146].map((x, i) => ({ x: x + rnd(-5, 5), y: (i % 2 ? 218 : 196) + rnd(-3, 3), got: false }));
          }
        } else if (tapped()) {
          for (const b of small) if (!b.got && Math.hypot(inp.x - b.x, inp.y - b.y) < 12) { b.got = true; AU.sfx('clink', .5, 1.1 + small.filter(b => b.got).length * .1); burst(b.x, b.y, 6, '#fff6e0'); }
          if (small.every(b => b.got)) { stamp('Excellent!'); nextStep(); }
        }
      } else if (step === 2) {
        if (covered > 0) { covered += dt; if (covered > 1.4 && G.state === 'play') G.win(); return; }
        if (inp.tap) {
          // the nearest one under the finger, and one that has got off the dish before one that is still on it
          const d = b => Math.hypot(inp.x - b.x, inp.y - b.y) + (b.on ? 8 : 0);
          held = bits.filter(b => Math.hypot(inp.x - b.x, inp.y - b.y) < 16).sort((a, b) => d(a) - d(b))[0] || null; if (held) held.on = false;
        }
        if (held && inp.down) { held.x = clamp(inp.x, 10, W - 10); held.y = clamp(inp.y, 28, H - 76); } // never where it could not be picked up again
        if (held && !inp.down) {
          held.on = Math.hypot(held.x - DISH.x, held.y - DISH.y) < DISH.r - 6;
          if (held.on) { AU.sfx('squelch', .4, 1.2); burst(held.x, held.y, 5, '#e8a0a8'); } held = null;
        }
        // whatever it is, it does not care to stay on the dish
        for (const b of bits) if (b.on && b !== held) {
          const a = Math.atan2(b.y - DISH.y, b.x - DISH.x) + Math.sin(T + b.ph) * .6;
          b.x += Math.cos(a) * dt * 1.6; b.y += Math.sin(a) * dt * 1.6;
          if (Math.hypot(b.x - DISH.x, b.y - DISH.y) > DISH.r) { b.on = false; b.x += Math.cos(a) * 6; b.y += Math.sin(a) * 6; AU.sfx('squelch', .3, .8); }
        }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      if (IMG.kitchen_close) ctx.drawImage(Live.get('kitchen_close', t), 0, 0, W, H); else rect(0, 0, W, H, '#8a6a48');
      if (step === 0) {
        img('s_tureen', C.x - 67, C.y - 67, { s: 1.4 });
        // the swirl
        ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, 40, 0, Math.PI * 2); ctx.clip();
        ctx.strokeStyle = 'rgba(255,248,230,.35)'; ctx.lineWidth = 1;
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(C.x, C.y, 10 + k * 8, swirl + k, swirl + k + 1.6); ctx.stroke(); }
        if (eyeT >= 0 && eyeT < 1.4) {
          const a = Math.min(1, eyeT * 3) * Math.max(0, 1 - (eyeT - .9) * 2), ex = C.x + 12, ey = C.y - 6;
          ctx.globalAlpha = a; ctx.fillStyle = '#f0ead8'; ctx.beginPath(); ctx.ellipse(ex, ey, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(ex + 1, ey, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        // the ladle follows the finger
        if (inp.down && G.state === 'play') { ctx.save(); ctx.strokeStyle = '#c8c0b0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.lineTo(inp.x, inp.y); ctx.stroke(); ctx.restore(); }
        meter(W / 2 - 40, 262, 80, stir, 'Stirred', { color: GOLD, labelColor: '#e0d2b4', back: true }); // above the napkin
        if (G.state === 'play') { 
          if (hush > 0) {
            rect(0, 86, W, 26, '#0b0907', .75);
            txt('Hush. Hold quite still.', W / 2, 103, { align: 'center', size: 13, italic: true, color: '#ffd890' });
            rect(W / 2 - 40, 108, 80 * hush / HUSH, 1.5, GOLD);
          } else {
            // which way round, going round
            ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.globalAlpha = .75; const a0 = t * 2.4 * dir, a1 = a0 + 1.3 * dir;
            ctx.beginPath(); ctx.arc(C.x, C.y, 74, a0, a1, dir < 0); ctx.stroke();
            ctx.translate(C.x + Math.cos(a1) * 74, C.y + Math.sin(a1) * 74); ctx.rotate(a1 + (dir > 0 ? Math.PI / 2 : -Math.PI / 2));
            ctx.fillStyle = GOLD; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-3, -5); ctx.lineTo(-3, 5); ctx.fill(); ctx.restore();
            if (G.teach) coach('circle', C.x, C.y, 48);
          }
        }
      } else if (step === 1) {
        img('s_fish', FISH.x, FISH.y, { s: 1.3 });
        if (!fishDone) {
          // the backbone, dotted where it has not yet come out
          for (let x = HEAD_X; x <= TAIL_X; x += 6) if ((x - HEAD_X) / (TAIL_X - HEAD_X) > boneX) { rect(x - .5, SPINE_Y - .5, 4.5, 2.5, 'rgba(30,20,10,.5)'); rect(x, SPINE_Y, 3.5, 1.5, `rgba(255,240,200,${.6 + .4 * Math.sin(t * 5 - x * .1)})`); }
          if (boneX > 0) { const bx = HEAD_X + boneX * (TAIL_X - HEAD_X); rect(HEAD_X, SPINE_Y - 14, bx - HEAD_X, 1.5, '#f4eee0'); for (let x = HEAD_X + 4; x < bx; x += 6) rect(x, SPINE_Y - 18, 1, 9, '#f4eee0'); }
          if (G.state === 'play' && boneX < .1) coach('drag', HEAD_X, SPINE_Y, TAIL_X, SPINE_Y);
        } else {
          rect(HEAD_X, 120, TAIL_X - HEAD_X, 1.5, '#f4eee0');
          for (const b of small) if (!b.got) { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(.6); rect(-4, -.5, 8, 1.2, '#fbf6ea'); ctx.restore(); }
        }
      } else {
        img('s_dish', DISH.x - 42, DISH.y - 42, { s: 1.75 });
        for (const b of bits) if (b !== held) drawBit(b, t);
        if (held) drawBit(held, t);
        if (covered > 0) { const k = Math.min(1, covered * 3); img('s_cloche', DISH.x - 40, lerp(40, DISH.y - 52, k), { s: 1.25 }); }
        const on = bits.filter(b => b.on).length;
        if (G.state === 'play' && covered === 0) {
          tag(on + ' of 5 on the dish', W / 2, 270, { size: 9, sc: true });
          if (!on && !held) coach('drag', bits[0].x, bits[0].y, DISH.x, DISH.y);
          if (on === 5 && button({ x: W / 2 - 40, y: 280, w: 80, h: 20 }, 'COVER IT', { pulse: true })) { covered = .01; AU.sfx('clink', .9, .7); }
        }
      }
      // Mr. Collins dictates
      if (G.state === 'play') {
        rect(0, 0, W, 18, '#0b0907', .7);
        txt(['The soup', 'The fish', 'Something raw'][step], 8, 12, { size: 8, sc: true, color: GOLD });
        txt('Step ' + (step + 1) + ' of 3', W - 8, 12, { align: 'right', size: 7, sc: true, color: DIM });
        if (said) bubble('COLLINS', said, 4, H - 64, { w: 164 });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

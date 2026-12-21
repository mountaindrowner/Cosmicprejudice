// Chapter 4: The Lower Meadows. Wet ground only. Do not stop for the ditch, nor for the gate.
'use strict';
GAMES.meadow = onWin => {
  const PY = 300;            // Elizabeth's feet on screen
  const LEN = 1900;          // distance to Netherfield
  const SPEED = 46;
  const DITCH = 640, GATE = 1180, STILE = 1640;
  let dist = 0, ex = W / 2, tx = W / 2, dragX0 = 0, ex0 = 0, dry = 0, dryT = 0, step = 0, speed = 1;
  let ditch = { said: false, done: false }, gate = { state: 'none', t: 0, x: 168 }, stileX = 0, stuck = false;
  const patches = [], drops = [];

  function genPatches() {
    for (let wy = 170; wy < STILE - 80; wy += rnd(52, 78)) {
      // leave the event stretches clearer
      const nearDitch = Math.abs(wy - DITCH) < 70, nearGate = Math.abs(wy - GATE) < 110;
      const n = nearGate ? 1 : (wy < 500 ? rint(1, 2) : rint(1, 3));
      const xs = [];
      for (let k = 0; k < n; k++) {
        let x, tries = 0;
        do { x = rnd(30, W - 30); tries++; } while (tries < 20 && (xs.some(o => Math.abs(o - x) < 70) || (nearDitch && x < 115) || (nearGate && x > 120)));
        xs.push(x);
        patches.push({ x, wy: wy + rnd(-10, 10), s: rnd(.55, .85) * (wy > 900 ? 1.1 : 1), f: rint(0, 7), p: rnd(6.28) });
      }
    }
  }
  function sy(wy) { return PY - (wy - dist); }

  const cfg = {
    id: 'meadow', title: 'The Lower Meadows', music: 'meadow', amb: 'wind',
    tips: ['Walk to Netherfield. DRAG left and right to steer (or use the arrow keys).',
      'Keep to the wet ground. Do not step on anything dry.',
      'If anybody speaks to you on the way, do not stop.'],
    winText: 'She reached Netherfield with weary ankles, dirty stockings, and a face glowing with exercise.',
    composureFail: 'The dry ground answered her.',
    init() { genPatches(); stileX = rnd(50, W - 50); },
    update(G, dt) {
      // steering
      if (inp.tap) { dragX0 = inp.x; ex0 = tx; }
      if (inp.down && !inp.kb) tx = ex0 + (inp.x - dragX0) * 1.25;
      if (inp.keys.ArrowLeft || inp.keys.KeyA) tx -= 95 * dt;
      if (inp.keys.ArrowRight || inp.keys.KeyD) tx += 95 * dt;
      tx = clamp(tx, 14, W - 14);
      // the gate pulls
      if (gate.state === 'pull') {
        gate.t += dt;
        speed = clamp(1 - gate.t / 3.6, 0, 1);
        tx = lerp(tx, gate.x - 20, dt * .9);
        if (speed <= 0) { G.fail('She stopped at the gate.'); return; }
      } else speed = Math.min(1, speed + dt * .8);
      ex = lerp(ex, tx, 1 - Math.pow(.0005, dt));
      // the hedge and the stile
      const hedgeY = STILE;
      stuck = false;
      if (dist + 6 >= hedgeY - 4 && dist < hedgeY + 6 && Math.abs(ex - stileX) > 12) { stuck = true; dist = Math.min(dist, hedgeY - 10); }
      if (!stuck) dist += SPEED * speed * dt;
      step += dt * speed * (stuck ? 0 : 1);
      // dry ground
      let on = false;
      for (const p of patches) {
        const y = sy(p.wy), r = 26 * p.s;
        const dx = ex - p.x, dy = (PY + 2 - y) * 1.7;
        if (dx * dx + dy * dy < r * r * .8) { on = true; p.hot = 1; }
        p.hot = Math.max(0, (p.hot || 0) - dt * 2);
      }
      if (on) {
        G.composure -= dt * .62; dry = Math.min(1, dry + dt * 4); shake(.8, .1);
        dryT -= dt; if (dryT <= 0) { AU.sfx(Math.random() < .5 ? 'drycrack' : 'rumble', .8, rnd(.9, 1.1)); dryT = .35; }
      } else { dry = Math.max(0, dry - dt * 3); dryT = 0; }
      // mud
      if (Math.random() < dt * 6 * speed && !stuck) { drops.push({ x: ex + rnd(-6, 6), y: PY + 2, vx: rnd(-10, 10), vy: rnd(-20, -8), t: 0 }); if (Math.random() < .25) AU.sfx('squelch', .25, rnd(.8, 1.2)); }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt + SPEED * speed * dt; d.vy += 60 * dt; if (d.t > .5) drops.splice(i, 1); }
      // the ditch
      if (!ditch.said && dist > DITCH - 210) { ditch.said = true; AU.say('g_ditch'); }
      ditch.y = sy(DITCH);
      if (ditch.said && !ditch.done && ditch.y > H + 10) ditch.done = true;
      // the gate
      if (gate.state === 'none' && dist > GATE - 190) { gate.state = 'pull'; gate.t = 0; AU.say('g_missbennet'); }
      // arrived
      if (dist >= LEN) G.win();
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      // ground: mirror-tiled meadow so the seams meet
      const im = IMG.meadow;
      if (im) {
        const off = dist % (H * 2);
        for (let n = -1; n < 2; n++) {
          const y = off + 2 * H * n;
          ctx.drawImage(im, 0, y, W, H);
          ctx.save(); ctx.translate(0, y); ctx.scale(1, -1); ctx.drawImage(im, 0, 0, W, H); ctx.restore();
        }
      } else rect(0, 0, W, H, '#2a3326');
      rect(0, 0, W, H, '#14201a', .18);
      // dry patches
      for (const p of patches) {
        const y = sy(p.wy); if (y < -60 || y > H + 60) continue;
        const sz = 64 * p.s, tr = p.hot ? rnd(-1, 1) : Math.sin(t * 2 + p.p) * .3;
        img('dry' + p.f, p.x - sz / 2 + tr, y - sz / 2, { s: p.s });
        if (p.hot) { ctx.save(); ctx.globalAlpha = p.hot * .4; ctx.globalCompositeOperation = 'lighter'; img('dry' + p.f, p.x - sz / 2 + tr, y - sz / 2, { s: p.s }); ctx.restore(); }
      }
      // the ditch at the left side
      const dy = sy(DITCH);
      if (dy > -80 && dy < H + 80) img('ditch', -14, dy - 32, { s: 1 });
      // the gate at the right side
      const gy = sy(GATE);
      if (gy > -110 && gy < H + 110) {
        img('gate', W - 92, gy - 72, { s: 1 });
        if (gate.state === 'pull') { const g = ctx.createRadialGradient(gate.x, gy - 30, 0, gate.x, gy - 30, 60); g.addColorStop(0, `rgba(210,220,200,${.12 + .06 * Math.sin(t * 3)})`); g.addColorStop(1, 'rgba(210,220,200,0)'); ctx.fillStyle = g; ctx.fillRect(gate.x - 60, gy - 90, 120, 120); }
      }
      // the hedge with its stile
      const hy = sy(STILE);
      if (hy > -60 && hy < H + 60) {
        for (let x = -20; x < W + 20; x += 34) if (Math.abs(x + 17 - stileX) > 26) img('stile', x, hy - 44, { s: .7, sx: 0, sy: 0, sw: 40, sh: 64, w: 40, h: 64 });
        img('stile', stileX - 34, hy - 46, { s: .7 });
      }
      // Netherfield ahead
      const ny = sy(LEN + 40);
      if (ny > -130) img('netherfield_gate', 0, ny - 128);
      // mud
      for (const d of drops) rect(d.x, d.y, 1, 1, '#3a2a1c', 1 - d.t * 2);
      // Elizabeth
      const fr = Math.floor(step * 9) % 7;
      ctx.save();
      if (dry > 0) ctx.filter = `brightness(${1 + dry * .6}) sepia(${dry})`;
      const ox = dry > 0 ? rnd(-1, 1) * dry : 0;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(ex, PY + 2, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
      if (IMG['walk00']) img('walk0' + fr, ex - 24 + ox, PY - 40);
      else { rect(ex - 5, PY - 26, 10, 26, '#e8dfc8'); rect(ex - 4, PY - 34, 8, 8, '#3a2a20'); }
      ctx.restore();
      // mist on the meadow
      drawMist(t);
      if (G.state === 'play') {
        // progress
        meter(W - 78, 12, 70, dist / LEN, 'Netherfield', { color: '#8fa07a' });
        if (dry > .2) txt('Dry ground!', ex, PY - 48, { align: 'center', size: 8, sc: true, color: '#e8c890' });
        if (stuck) txt('The stile is further along the hedge.', W / 2, PY + 30, { align: 'center', size: 8, italic: true, color: INK });
        // the ditch asks
        if (ditch.said && !ditch.done) {
          const a = clamp((H - Math.max(0, ditch.y)) / 80, 0, 1);
          box(8, 40, W - 16, 30, { fill: 'rgba(8,10,8,.75)', border: 'rgba(160,170,150,.5)' });
          txt('"Would you be so kind...', W / 2, 52, { align: 'center', size: 8, italic: true, color: '#c8d0c0' });
          txt('as to help me out?"', W / 2, 63, { align: 'center', size: 8, italic: true, color: '#c8d0c0' });
          if (button({ x: 8, y: clamp(ditch.y + 36, 80, 330), w: 70, h: 16 }, 'Help them out', { size: 7, fill: 'rgba(20,24,20,.7)' })) {
            G.fail('She put out her hand.'); return;
          }
        }
        // the gate asks
        if (gate.state === 'pull') {
          txt('"Miss Bennet..."', W / 2, 66, { align: 'center', size: 10, italic: true, color: '#d8e0d0', a: .7 + .3 * Math.sin(t * 4) });
          const r = { x: 14, y: 334, w: W - 28, h: 30 };
          rect(r.x, r.y - 4, r.w * speed, 1.5, speed < .4 ? '#c0503c' : GOLD);
          if (button(r, 'I am exceedingly sorry, but I am in a hurry!', { pulse: true, size: 8, sc: false })) {
            gate.state = 'done'; AU.stopVoice(); AU.say('g_sorry'); pop('She did not stop.', W / 2, 90, GOLD);
          }
        }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

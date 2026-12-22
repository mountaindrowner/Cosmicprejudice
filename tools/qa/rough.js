// The Lower Meadows played by thumbs: long swipes, two fingers, taps, keys, pauses, at any moment and many times over, faster than life.
// After every frame it checks that she can never be left hanging, lost between the paths, or stopped.   node tools/qa/rough.js [runs]
const { chromium } = require('playwright'); const RUNS = +(process.argv[2] || 40);
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const part = async n => {
    const p = await b.newPage({ viewport: { width: 432, height: 768 } }); p.on('pageerror', e => { bad++; console.log('ERROR', e.message, (e.stack || '').split('\n')[1]); });
    await p.goto('http://localhost:8765/?game=meadow'); await p.waitForFunction(() => window.__G); await p.waitForTimeout(500);
    const r = await p.evaluate(n => {
      const M = MODE; MODE = { update() { }, draw() { } };           // the real clock is put aside; this is the clock now
      const out = { fails: {}, end: {}, hits: 0, airHits: 0, frames: 0 }, no = (k, d) => { if (!out.fails[k]) out.fails[k] = [0, JSON.stringify(d).slice(0, 300)]; out.fails[k][0]++; };
      const ev = (t, id, x, y) => (t === 'pointerdown' || t === 'pointermove' ? cv : window).dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: (x * K + OX) / DPR, clientY: (y * K + OY) / DPR, bubbles: true, cancelable: true }));
      const key = (t, c) => window.dispatchEvent(new KeyboardEvent(t, { code: c })), R = (a, b) => a + Math.random() * (b - a);
      for (let run = 0; run < n; run++) {
        const m = GAMES.meadow(() => { }), G = __G; G.teach = run % 3 === 0; G.state = 'play'; if (run % 2) G.warp(Math.random() * .8); const extra = run % 5 === 4; if (extra) { G.extra = true; }
        let q = [], air = 0, off = 0, still = 0, last = 0, st = 0, paused = 0, lessonT = 0;
        for (let f = 0; f < 60 * 100 && G.state === 'play'; f++) {
          if (!q.length && Math.random() < .06) {                       // a gesture, a frame at a time
            const k = Math.random(), x = R(30, 186), y = R(80, 330), [dx, dy] = [[-1, 0], [1, 0], [0, -1], [0, 1]][Math.floor(R(0, 4))], len = R(20, 130), fr = Math.floor(R(1, 12));
            if (k < .7) { q.push(() => ev('pointerdown', 1, x, y)); for (let i = 1; i <= fr; i++) q.push(() => ev('pointermove', 1, x + dx * len * i / fr + R(-4, 4), y + dy * len * i / fr + R(-4, 4))); q.push(() => ev('pointerup', 1, 0, 0)); }
            else if (k < .78) q.push(() => { ev('pointerdown', 1, x, y); ev('pointerup', 1, x, y); });
            else if (k < .86) { q.push(() => ev('pointerdown', 1, x, y), () => ev('pointerdown', 2, 200 - x, y), () => ev('pointermove', 1, x + 20, y), () => ev('pointermove', 2, 200 - x, y - 40), () => ev('pointerup', 1, x, y), () => ev('pointermove', 2, 200 - x, y - 60), () => ev('pointerup', 2, x, y)); }
            else if (k < .95) { const c = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Enter'][Math.floor(R(0, 6))]; q.push(() => key('keydown', c), () => key('keyup', c)); }
            else if (k < .97) q.push(() => ev('pointercancel', 1, x, y)); else q.push(() => key('keydown', 'Escape'), () => { key('keyup', 'Escape'); }, () => { }, () => key('keydown', 'KeyP'), () => key('keyup', 'KeyP'));
          }
          const s0 = G.dbg(); if (q.length) q.shift()(); const dt = Math.random() < .03 ? .05 : 1 / 60; TIME += dt; m.update(dt); inputEndFrame(dt); if (f % 30 === 0 && f < 3000) { beginFrame(); m.draw(dt); ctx.restore(); }
          out.frames++; const d = G.dbg(); if (G.state !== 'play') break;
          if (d.stumbles > st) { out.hits++; if (s0.h > 3) out.airHits++; st = d.stumbles; }
          const t = d.lesson ? 0 : G.paused ? 0 : dt;
          air = d.h > 0 ? air + t : 0; if (air > 1.6) { no('left in the air', { air: d.air, h: d.h }); air = 0; } if (d.h < 0 || d.h > 65 || !isFinite(d.h)) no('height', d.h);
          off = Math.abs(d.px - d.lane * d.LANE) > 1 ? off + t : 0; if (off > 1.2) { no('between paths', { px: d.px, lane: d.lane }); off = 0; } if (Math.abs(d.lane) > 1) no('off the path', d.lane);
          still = !d.lesson && !G.paused && d.dist - last < .5 ? still + dt : 0; if (still > 1) { no('stopped', { v: d.v, ts: d.ts }); still = 0; } last = d.dist;
          if (d.duck >= 0 && d.h > 1) no('curtseys in the air', d.h); if (d.mud < 0 || d.dry < 0 || !isFinite(d.dist)) no('numbers', d.mud);
          paused = G.paused ? paused + 1 : 0; if (paused > 30) { key('keydown', 'Escape'); key('keyup', 'Escape'); paused = 0; }
          lessonT = d.lesson ? lessonT + dt : 0; if (lessonT > 45) { no('stuck in a lesson', { l: d.lesson, h: d.h, air: d.air }); lessonT = 0; }
        }
        out.end[(extra ? 'extra ' : '') + G.state] = (out.end[(extra ? 'extra ' : '') + G.state] || 0) + 1; inp.keys = {}; inp.down = false;
      }
      // one swipe is one move, however long; and curtseying on the way up never lifts her
      { const m = GAMES.meadow(() => { }), G = __G; G.teach = false; G.state = 'play'; const step = () => { m.update(1 / 60); inputEndFrame(1 / 60); };
        for (let i = 0; i < 30; i++) step(); const sw = (dx, dy) => { ev('pointerdown', 1, 108, 200); step(); for (let i = 1; i <= 10; i++) { ev('pointermove', 1, 108 + dx * i, 200 + dy * i); step(); } ev('pointerup', 1, 0, 0); step(); };
        const L = [G.dbg().lane]; sw(-9, 0); L.push(G.dbg().lane); sw(9, 0); L.push(G.dbg().lane); sw(9, 0); L.push(G.dbg().lane); sw(-9, 0); L.push(G.dbg().lane); out.long = L.join(); if (out.long !== '0,-1,0,1,0') no('long swipes', L);
        key('keydown', 'ArrowUp'); step(); step(); step(); step(); const h0 = G.dbg().h; key('keydown', 'ArrowDown'); step(); if (G.dbg().h > h0 + 1) no('curtsey lifts her', [h0, G.dbg().h]); key('keyup', 'ArrowUp'); key('keyup', 'ArrowDown'); }
      return out;
    }, n);
    console.log(JSON.stringify(r)); bad += Object.keys(r.fails).length; await p.close();
  };
  await Promise.all([0, 1, 2].map(() => part(Math.ceil(RUNS / 3)))); await b.close(); console.log(bad ? bad + ' FAILURES' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();

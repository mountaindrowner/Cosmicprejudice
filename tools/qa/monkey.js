// A monkey at the whole game: menus, story, cutscenes, mini-games, results, saves. Real pointer and key events, on a fast clock.
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/monkey.js [seconds to run] [pages, or ids of games to begin in]
// It must never throw, never leave the canvas state unbalanced, and never come to a screen with nothing left to press.
const { chromium } = require('playwright');
const SECS = +(process.argv[2] || 45), IDS = process.argv.slice(3).filter(a => isNaN(a)), PAGES = IDS.length || +(process.argv[3] || 4);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let bad = 0, mins = 0; const seen = {};
  await Promise.all(Array.from({ length: PAGES }, async (_, n) => {
    const p = await b.newPage({ viewport: [{ width: 216, height: 384 }, { width: 250, height: 400 }, { width: 400, height: 280 }, { width: 197, height: 426 }][n % 4] }), errs = new Map();
    const err = m => { errs.set(m, (errs.get(m) || 0) + 1); bad++; };
    p.on('pageerror', e => err(e.stack.split('\n').slice(0, 3).join(' '))); p.on('console', m => m.type() === 'error' && err(m.text())); p.on('response', r => r.status() >= 400 && err(r.status() + ' ' + r.url()));
    await p.goto('http://localhost:8765/?' + (IDS[n] ? 'game=' + IDS[n] : 'autostart')); if (IDS[n]) await p.waitForFunction(() => window.__G, null, { timeout: 90000 }); else await p.waitForFunction(() => typeof MODE === 'object' && MODE && !('done' in MODE) && Object.keys(IMG).length > 100 && window.AU && FX.fadeCb === null && (AU.musicName === 'title' || AU.musicName === 'longbourn'), null, { timeout: 90000 });
    const r = await p.evaluate(async ([SECS, n]) => {
      window.requestAnimationFrame = () => 0; await new Promise(r => setTimeout(r, 80));
      const R = (a, b) => a + Math.random() * (b - a), out = { errs: {}, seen: {}, buttons: {} }, note = m => { out.errs[m] = (out.errs[m] || 0) + 1; };
      // the buttons on the screen this frame
      let btns = []; const real = window.button; window.button = (r, label, o) => { btns.push([r, label]); const hit = real(r, label, o); if (hit) out.buttons[label] = (out.buttons[label] || 0) + 1; return hit; };
      let depth = 0; const sv = ctx.save.bind(ctx), rs = ctx.restore.bind(ctx); ctx.save = () => { depth++; sv(); }; ctx.restore = () => { depth--; rs(); };
      const ev = (t, id, x, y) => (t === 'pointerup' || t === 'pointercancel' ? window : cv).dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: (x * K + OX) / DPR, clientY: (y * K + OY) / DPR, bubbles: true, cancelable: true }));
      const key = (t, code) => window.dispatchEvent(new KeyboardEvent(t, { code, bubbles: true }));
      let real0 = performance.now(), quiet = 0, lastMode = null, where = '', n2 = 0;
      const step = (k = 1, dt = R(0, 1) < .1 ? .05 : 1 / 60) => { for (let i = 0; i < k; i++) {
        TIME += dt; btns = []; depth = 0;
        try { MODE.update(dt); beginFrame(); clipFrame(); MODE.draw(dt); ctx.restore(); if (depth) note('canvas state left ' + depth + ' deep in ' + where); } catch (e) { note(where + ': ' + e.stack.split('\n').slice(0, 3).join(' ')); }
        fxUpdate(dt); inputEndFrame(dt);
        if (MODE !== lastMode) { lastMode = MODE; quiet = 0; }
        const g = window.__G; where = MODE.pause ? g.cfg.id + '/' + (g.paused ? 'paused' : g.state) : MODE.dbgJump ? 'cutscene' : btns.length ? 'menu' : 'card or fade'; out.seen[where] = (out.seen[where] || 0) + 1;
        if (btns.length || (MODE.pause && g.state === 'play') || FX.fadeCb) quiet = 0; else if ((quiet += where === 'cutscene' ? (performance.now() - real0) / 1000 : dt) > 25) { note('nothing left to press in ' + where); quiet = 0; }
        real0 = performance.now(); // voices load by the real clock, so a cutscene is timed by it too
        for (const v of [inp.x, inp.y, FX.sx]) if (!isFinite(v)) note('not a number in ' + where);
        T += dt;
      } };
      let T = 0; const tap = (x, y) => { ev('pointerdown', 1, x, y); step(R(0, 1) < .3 ? 0 : 3); ev('pointerup', 1, x, y); step(2); };
      const t0 = performance.now(); while (performance.now() - t0 < SECS * 1000) {
        const k = Math.random();
        // most often something on the screen that can be pressed; leaving the game is made rarer, so that games are played
        if (k < .3 && btns.length) { const pool = btns.filter(q => !/SKIP|LIST|START OVER/.test(q[1]) || Math.random() < .25); const q = pool[Math.floor(R(0, pool.length))]; if (q) tap(q[0].x + q[0].w / 2, q[0].y + q[0].h / 2); }
        else if (k < .5) tap(R(-10, 226), R(-10, 394));
        else if (k < .75) { const m = Math.ceil(R(2, 14)); let x = R(5, 211), y = R(5, 379); ev('pointerdown', 1, x, y); for (let i = 0; i < m; i++) { x += R(-40, 40); y += R(-40, 40); ev('pointermove', 1, x, y); step(Math.floor(R(0, 4))); } ev(Math.random() < .1 ? 'pointercancel' : 'pointerup', 1, x, y); step(); }
        else if (k < .85) { const c = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Enter', 'KeyP', 'Escape', 'KeyA', 'Tab'][Math.floor(R(0, 10))]; key('keydown', c); step(Math.floor(R(0, 5))); if (Math.random() < .9) key('keyup', c); else window.dispatchEvent(new Event('blur')); step(); }
        else if (k < .91) { ev('pointerdown', 1, R(0, 216), R(0, 384)); ev('pointerdown', 2, R(0, 216), R(0, 384)); step(2); ev('pointermove', 1, R(0, 216), R(0, 384)); ev('pointerup', 1, 50, 50); step(3); ev('pointerup', 2, 100, 100); step(); }
        else if (k < .92) { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); step(2); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }
        else if (k < .925) dispatchEvent(new Event('resize'));
        else step(Math.floor(R(5, 120)));
        if (++n2 % 8 === 0) await new Promise(r => setTimeout(r, 0)); // let voices and pictures arrive
      }
      out.T = T; return out;
    }, [SECS, n]);
    mins += r.T / 60; for (const [m, c] of Object.entries(r.errs)) { console.log(`page ${n}: ${c} x ${m}`); bad += c; } for (const [m, c] of errs) console.log(`page ${n}: ${c} x ${m}`);
    for (const [k, v] of Object.entries(r.seen)) seen[k] = (seen[k] || 0) + v; for (const [k, v] of Object.entries(r.buttons)) seen['[' + k + ']'] = (seen['[' + k + ']'] || 0) + v; await p.close();
  }));
  await b.close(); console.log(Object.entries(seen).sort().map(([k, v]) => k + ' ' + v).join('  ')); console.log(Math.round(mins) + ' minutes of play. ' + (bad ? bad + ' PROBLEMS' : 'NO PROBLEMS')); process.exit(bad ? 1 : 0);
})();

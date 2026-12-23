// Pictures of the moments the test players hurry past.   node tools/qa/moments.js <shots dir> [game ids...]
const { chromium } = require('playwright'); const OUT = process.argv[2]; const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const errs = [];
  const only = process.argv.slice(3); let open = 0;   // four pages at a time
  const go = async (id, fn) => { if (only.length && !only.includes(id)) return; while (open > 3) await sleep(100); open++; try { await play(id, fn); } finally { open--; } };
  const play = async (id, fn) => {
    const p = await b.newPage({ viewport: { width: 432, height: 768 } }); p.on('pageerror', e => errs.push(id + ' ' + e.message));
    await p.goto('http://localhost:8765/?game=' + id); await p.waitForFunction(() => window.__G, null, { timeout: 60000 }); await sleep(600);
    p.tap = async (x, y) => { await p.mouse.move(x * 2, y * 2); await p.mouse.down(); await sleep(50); await p.mouse.up(); await sleep(80); };
    p.shot = n => p.screenshot({ path: `${OUT}/${id}_${n}.png` }); p.d = () => p.evaluate(() => JSON.parse(JSON.stringify(__G.dbg())));
    await p.evaluate(() => { __G.state = 'play'; __G.st = 0; if (__G.cfg.start) __G.cfg.start(__G); }); await sleep(500); await fn(p); await p.close();
  };
  await Promise.all([
    ...[0, 1, 2, 3, 4, 5].map(n => go('soup', async p => { await p.evaluate(n => __G.dbg(n), n); await sleep(900); await p.shot('course' + n); })),
    ...[0, 1, 2, 3].map(n => go('devotions', async p => { await p.evaluate(n => { __G.dbg(n); setTimeout(() => __G.dbg().flashNow(), 1500); }, n); await sleep(1200); await p.shot('dark' + n); await sleep(380); await p.shot('flash' + n); })),
    ...[1, 2, 3].map(n => go('lucas', async p => { await p.evaluate(n => __G.dbg(n), n); await sleep(900); await p.shot('room' + n); })),
    go('tableau', async p => {
      await sleep(700); await p.shot('1coach'); for (const s of (await p.d()).SPOTS) if (s.key) { await p.tap(...s.mid); await sleep(100); } await sleep(900); await p.tap(...(await p.d()).TELL); await sleep(400);
      const d = await p.d(), i = d.chips.findIndex(c => c && c !== d.blanks[0].word); await p.tap(...d.chipAt[i]); await sleep(300); await p.shot('2wrong');
    }),
    ...[['1pool', .14, 1700], ['2ditch', .385, 2100], ['3flock', .55, 2600], ['4gentleman', .725, 3600], ['5clearing', .85, 4400]].map(([n, f, ms]) => go('meadow', async p => { await p.evaluate(f => { __G.teach = false; __G.warp(f); }, f); await sleep(ms); await p.shot(n); })),
    go('meadow', async p => { await p.evaluate(() => { __G.teach = false; __G.warp(.3); __G.setDry(.85); }); await sleep(1500); await p.shot('6behind'); }),
    go('lucas', async p => { await sleep(1000); await p.shot('1coach'); }),
    go('matchmaking', async p => { await sleep(900); await p.shot('1coach'); }),
    go('yesmama', async p => { await sleep(1500); await p.mouse.move(110, 620); await p.mouse.down(); await sleep(500); await p.shot('1hold'); await p.mouse.up(); await sleep(900); await p.shot('2came'); }),
    go('teacoffee', async p => { await sleep(1700); await p.shot('1coach'); await p.waitForFunction(() => __G.dbg().knock, null, { timeout: 20000 }); await sleep(900); await p.shot('2knock'); }),
    go('ceremonies', async p => { const on = async () => { for (let i = 0; i < 40 && (await p.d()).phase !== 'wait'; i++) { await p.tap(108, 200); await sleep(200); } }; await sleep(700); await p.shot('0orders'); await on(); await sleep(900); await p.shot('1coach'); for (let k = 0; k < 11; k++) { await on(); const d = await p.d(); await p.tap(d.ok ? 58 : 158, 362); await sleep(500); } await on(); await p.shot('2late'); await p.tap((await p.d()).ok ? 158 : 58, 362); await sleep(500); await p.shot('3wrong'); }),
    go('parlour', async p => { for (let r = 0; r < 3; r++) { await p.waitForFunction(() => !(__G.dbg().turning > 0)); const d = await p.d(); await p.shot('1room' + r); for (const k of d.diffs) { const q = d.KINDS[k].r; await p.tap(q.x + q.w / 2, 198 + q.y + q.h / 2); } await sleep(300); } await sleep(1500); await p.mouse.move(80, 400); await p.mouse.down(); for (let x = 40; x < 110; x += 2) { await p.mouse.move(x * 2, 400); await sleep(25); } await p.shot('2door'); }),
  ]);
  for (let n = 0; n < 4; n++) await go('everybody', async p => { for (const [i, c] of [[0, [0, 266]], [1, [232, 266]], [2, [116, 90]]]) { await p.evaluate(c => __G.cam(...c), c); await sleep(120); if (n < 4) await p.shot(`${n}_${i}`); } });
  await b.close(); console.log(errs.length ? errs : 'NO ERRORS');
})();

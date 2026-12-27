// The copy for the public: no DEV SKIP, no list of games, no shortcuts by the address, and no way left standing that leads to any of them.
//   python3 tools/make_zip.py --public ; unzip it somewhere, serve that folder on 8766 ; node tools/qa/public.js [folder for pictures]
const { chromium, devices } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms)), OUT = process.argv[2];
(async () => {
  const b = await chromium.launch(); let bad = 0; const errs = [], ok = (c, m) => { console.log((c ? 'ok   ' : 'BAD  ') + m); if (!c) bad++; };
  const phone = async (store, q = '') => {
    const c = await b.newContext({ ...devices['Pixel 7'], deviceScaleFactor: 2 }), p = await c.newPage(); if (store) await p.addInitScript(s => { if (!localStorage.seeded) Object.entries({ ...s, seeded: 1 }).forEach(([k, v]) => localStorage.setItem(k, v)); }, store);
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => r.status() >= 400 && !/favicon/.test(r.url()) && errs.push(r.status() + ' ' + r.url()));
    await p.goto('http://localhost:8766/' + q); await p.waitForFunction(() => window.AU && typeof MODE === 'object' && MODE && IMG.pr_yes && typeof Stock !== 'undefined' && Stock.all, null, { timeout: 60000 });
    await p.evaluate(() => { let cur = []; window.BT = []; const real = window.button; window.button = (r, l, o) => { cur.push([l, r]); return real(r, l, o); }; const bf = window.beginFrame; window.beginFrame = () => { BT = cur; cur = []; bf(); }; });
    p.at = (x, y) => p.waitForFunction(() => inp.grace <= 0).then(() => p.evaluate(([x, y]) => [(x * K + OX) / DPR, (y * K + OY) / DPR], [x, y])).then(q => p.touchscreen.tap(...q));
    p.labels = async () => { await sleep(250); return p.evaluate(() => BT.map(q => q[0]).filter(Boolean)); };
    p.press = async l => { await p.waitForFunction(l => BT.some(q => q[0].startsWith(l)) && !FX.fadeCb, l, { timeout: 12000 }); const r = await p.evaluate(l => BT.filter(q => q[0].startsWith(l)).at(-1)[1], l); await p.at(r.x + r.w / 2, r.y + r.h / 2); await sleep(200); };
    p.title = async () => { for (let k = 0; k < 24 && !(await p.evaluate(() => BT.some(q => q[0].startsWith('BEGIN')))); k++) { await p.at(6, 190); await sleep(300); } await sleep(1500); };
    p.shot = n => OUT && p.screenshot({ path: `${OUT}/${n}.png` }); p.look = async k => { const q = await p.evaluate(k => KEEP_AT.find(q => q.k === k), k); await p.at(q.x, q.y); await sleep(400); }; return p;
  };
  const clean = l => !l.some(x => /DEV|GAMES|LIST|NEXT GAME/.test(x)), one = '{"n":1,"v":1,"text":"One"}';
  await Promise.all([
    async () => { const p = await phone(); await p.title(); let l = await p.labels(); await p.shot('new'); ok(clean(l) && l.filter(x => x !== 'SOUND').join() === 'BEGIN', 'a stranger sees only Begin: ' + l); await p.press('BEGIN'); await sleep(2500); await p.at(108, 200); await p.waitForFunction(() => MODE.dbgJump && AU.voice, null, { timeout: 12000 }); ok(true, 'and the story begins'); },
    async () => { const p = await phone({ tnso_save: 'c5a', tnso_max: '4' }, '?game=room&step=90'); ok(await p.evaluate(() => !MODE.cfg && !window.__G), 'the address opens nothing'); await p.title(); const l = await p.labels(); ok(clean(l) && l.includes('CHAPTERS'), 'somebody half way: ' + l); await p.shot('half'); await p.press('CHAPTERS'); ok(clean(await p.labels()), 'the chapters'); await p.shot('chapters'); },
    async () => { // the drawer: a game reached, one not reached, played, paused, won, lost
      const p = await phone({ tnso_save: 'c5a', tnso_max: '4' }); await p.evaluate(() => { BEST.put('teacoffee', { n: 1, v: 1, text: 'One' }); });
      await p.title(); await p.shot('kept'); await p.press('KEEPSAKES'); await p.look('room'); let l = await p.labels(); await p.shot('unmet'); ok(!l.some(x => /PLAY/.test(x)) && await p.evaluate(() => !reached('room') && !reached('fishing')), 'a game further on is not offered, nor named: ' + l); await p.press('BACK');
      await p.look('teacoffee'); l = await p.labels(); await p.shot('met'); ok(l.includes('PLAY AGAIN') && clean(l), 'one already played is: ' + l); await p.press('PLAY AGAIN'); await p.waitForFunction(() => window.__G && !FX.fadeCb, null, { timeout: 12000 }); await p.press('BEGIN'); await sleep(900); await p.evaluate(() => MODE.pause()); l = await p.labels(); await p.shot('pause'); ok(clean(l) && l.includes('TO THE DRAWER'), 'its pause: ' + l); await p.press('TO THE DRAWER'); await sleep(1800); l = await p.labels(); await p.shot('back'); ok(clean(l) && await p.evaluate(() => MODE.sub && MODE.sub() === 'drawer'), 'and back to the drawer: ' + l);
      for (const how of ['win', 'lose']) { await p.look('teacoffee'); await p.press('PLAY'); await p.waitForFunction(() => window.__G && __G.state === 'intro' && !FX.fadeCb, null, { timeout: 12000 }); await p.evaluate(h => { const s = __G.cfg.score; s.get = () => ({ v: s.hi ? -1e9 : 1e9, text: 'as tested' }); __G.state = 'play'; __G.st = 0; h === 'win' ? __G.win() : __G.fail('So it goes.'); }, how); await p.waitForFunction(() => BT.some(q => q[0] === 'THE DRAWER'), null, { timeout: 15000 }); l = await p.labels(); await p.shot(how); ok(clean(l), how + ': ' + l); await p.press('THE DRAWER'); for (let i = 0; i < 12 && !(await p.evaluate(() => MODE.sub && MODE.sub() === 'drawer' && !OVER)); i++) { if (await p.evaluate(() => BT.some(q => q[0].startsWith('PUT IT')))) await p.press('PUT IT'); await sleep(500); } ok(await p.evaluate(() => MODE.sub && MODE.sub() === 'drawer'), 'and the drawer again'); }
    },
  ].map(f => f().catch(e => ok(false, e.message.split('\n')[0]))));
  { // every step of the whole story opens, one after another, and the end goes back to a clean title
    const p = await phone({ tnso_done: '1', tnso_max: '22' }); await p.title(); ok(clean(await p.labels()), 'after the end, the title'); await p.shot('done');
    const n = await p.evaluate(async () => { let n = 0; for (let i = 0; i < FLOW.length; i++) { if (FLOW[i].end) continue; setMode(stepMode(i)); await new Promise(r => setTimeout(r, 120)); if (!MODE) throw Error('nothing at ' + i); n++; } return n; }); ok(n > 80, n + ' steps of the story open');
    await p.evaluate(() => setMode(End())); await sleep(3600); await p.shot('end'); ok(clean(await p.labels()), 'the end'); await p.press('TO THE TITLE'); await p.waitForFunction(() => BT.some(q => q[0].startsWith('BEGIN')), null, { timeout: 12000 }); ok(clean(await p.labels()), 'and the title once more');
  }
  ok(!errs.length, 'no errors, nothing missing ' + [...new Set(errs)].slice(0, 5)); await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();

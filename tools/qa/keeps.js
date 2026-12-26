// The keepsakes and the invitations, with a real pointer.   node tools/qa/keeps.js [shots dir]
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms)), k = 360 / 216, D = process.argv[2];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'BAD  ') + m); if (!c) bad++; };
  const open = async (store = {}, q = '') => {
    const p = await (await b.newContext({ viewport: { width: 360, height: 640 } })).newPage(); p.on('pageerror', e => ok(false, e.message)); p.on('console', m => m.type() === 'error' && ok(false, m.text()));
    await p.addInitScript(s => { if (!sessionStorage.x) { sessionStorage.x = 1; for (const k in s) localStorage.setItem(k, s[k]); } }, store); await p.goto('http://localhost:8765/' + q);
    await p.waitForFunction(() => typeof MODE !== 'undefined' && MODE && Object.keys(IMG).length > 200 && (typeof Stock === 'undefined' || Stock.all)); if (/game=/.test(q)) await p.waitForFunction(() => window.__G, null, { timeout: 30000 }); await sleep(700);
    p.tap = async (x, y) => { await p.waitForFunction(() => inp.grace <= 0); await p.mouse.click(x * k, y * k); await sleep(160); }; p.shot = n => D && p.screenshot({ path: `${D}/${n}.png` });
    p.win = async n => { await p.waitForFunction(() => __G.state === 'intro'); await p.evaluate(n => { const s = __G.cfg.score; s.get = () => ({ v: s.hi ? [-1e9, s.marks[0], 1e9][n - 1] : [1e9, s.marks[0], -1e9][n - 1], text: 'as tested' }); __G.state = 'play'; __G.st = 0; }, n); await sleep(100); await p.evaluate(() => __G.win()); await sleep(3000); };
    p.over = () => p.evaluate(() => OVER && OVER.dbg ? OVER.dbg() : null); p.title = async () => { await p.tap(108, 192); await p.waitForFunction(() => MODE.sub && !FX.fadeCb); await sleep(2300); }; return p; };
  const J = o => JSON.stringify(o), all = n => p => p.evaluate(n => { const o = {}; KEEP_GAMES.forEach(k => o[k] = { n, v: 1, text: 'x' }); localStorage.setItem('tnso_best', JSON.stringify(o)); }, n);
  await Promise.all([
    async () => { // a first win brings the thing; a better one brings the rest of it; the same again brings nothing
      let p = await open({}, '?game=sash'); await p.win(1); await p.tap(150, 304); let o = await p.over(); ok(o && o.k === 'sash' && o.why === 'new' && o.n === 1, 'a first win brings a keepsake ' + J(o)); await sleep(2200); await p.shot('new');
      const g = await p.evaluate(() => { window.__old = __G; return 1; }); await p.tap(108, 332); await sleep(1500); ok(!await p.over() && await p.evaluate(() => __G !== __old), 'put away, and on to the next game');
      await p.evaluate(() => { FREE = true; setMode(GAMES.sash(() => { })); }); await p.win(2); await p.tap(56, 304); ok(!await p.over(), 'two candles bring nothing more'); await p.win(3); await p.tap(56, 304); o = await p.over(); ok(o && o.why === 'more', 'the third candle brings the rest ' + J(o)); await sleep(1100); await p.tap(108, 332); await sleep(300);
      await p.win(3); await p.tap(56, 304); ok(!await p.over(), 'and then nothing more'); await p.context().close();
    },
    async () => { // the last of them brings the list
      let p = await open({}, '?game=soup'); await all(2)(p); await p.evaluate(() => { const o = BEST.all(); delete o.soup; localStorage.setItem('tnso_best', JSON.stringify(o)); }); await p.win(1); await p.tap(150, 304); await sleep(1100); await p.tap(108, 332); await sleep(1200); let o = await p.over(); ok(o && o.k === 'list' && o.why === 'new' && o.n === 1, 'the seventeenth brings the list ' + J(o)); await p.tap(108, 332); await sleep(1200); ok(!await p.over(), 'and then goes on');
      await all(3)(p); await p.evaluate(() => { const o = BEST.all(); o.soup.n = 2; localStorage.setItem('tnso_best', JSON.stringify(o)); setMode(GAMES.soup(() => { })); }); await p.win(3); await p.tap(56, 304); await sleep(1100); await p.tap(108, 332); await sleep(1200); o = await p.over(); ok(o && o.k === 'list' && o.n === 3, 'the last candle brings its second line ' + J(o)); await p.context().close();
    },
    async () => { // the drawer, from the title
      let p = await open({ tnso_save: 'c3a c3a_04', tnso_max: '4' }); await p.title(); await p.tap(108, 330); await p.shot('no_drawer'); ok(await p.evaluate(() => !localStorage.getItem('tnso_drawer')), 'no drawer until there is something in it');
      await p.evaluate(() => { localStorage.setItem('tnso_best', JSON.stringify({ teacoffee: { n: 3, v: 1, text: 'x' }, meadow: { n: 1, v: 1, text: 'x' } })); setMode(Title()); }); await sleep(2600); await p.shot('title'); await p.tap(108, 330); ok(await p.evaluate(() => localStorage.getItem('tnso_drawer')) === '1', 'the drawer opens'); await p.shot('drawer');
      const spots = await p.evaluate(() => KEEP_AT); for (const q of spots) { await p.tap(q.x, q.y); const o = await p.over(); if (q.k === 'list') ok(!o, 'nothing is said of the list'); else { if (!o || o.k !== q.k) ok(false, q.k + ' does not open ' + J(o)); await p.tap(o && (o.n === 3) ? 108 : 157, 333); if (await p.over()) ok(false, q.k + ' does not close'); } } ok(true, 'every place opens and closes');
      await p.tap(168, 169); await p.shot('meadow'); await p.tap(108, 125); await p.evaluate(() => over(keepPanel('meadow'))); await sleep(300); await p.tap(70, 333); await sleep(1300); ok(await p.evaluate(() => window.__G && __G.cfg.id) === 'meadow', 'its game can be played from there'); await p.context().close();
    },
    async () => { // the invitations
      let p = await open({}); const st = await p.evaluate(() => FLOW.map((s, i) => [s.ask, i]).filter(s => s[0])); ok(st.length === 4, 'four invitations');
      for (const [id, i] of st) {
        await p.evaluate(i => setMode(stepMode(i)), i); await sleep(1100); await p.shot('ask_' + id); ok(await p.evaluate(() => localStorage.getItem('tnso_save')) === 'ask_' + id && await p.evaluate(() => SAVE.step) === i, id + ': the place is kept'); await p.tap(108, 352); await sleep(1500); ok(await p.evaluate(() => SAVE.step) === i + 1, id + ': declined, and the next chapter begins');
        await p.evaluate(i => setMode(stepMode(i)), i); await sleep(1100); await p.tap(108, 314); await sleep(1500); ok(await p.evaluate(() => __G.cfg.id + FREE) === id + 'false', id + ': accepted'); await p.win(2); await p.tap(150, 304); await sleep(1100); await p.tap(108, 332); await sleep(1500); ok(await p.evaluate(() => SAVE.step) === i + 1, id + ': won, and the next chapter begins');
        await p.evaluate(i => setMode(stepMode(i)), i); ok(await p.evaluate(() => SAVE.step) === i + 1, id + ': not asked again');
      } await p.context().close();
      const old = [0, 5, 12, 16, 22, 26, 30, 34, 38, 42]; p = await open({}); ok(await p.evaluate(old => old.every((n, c) => { localStorage.setItem('tnso_save', '' + n); const s = SAVE.step; return s >= 0 && FLOW[s].card === c; }), old), 'places kept as numbers, from the first versions, are still right');
      p = await open({ tnso_save: 'ask_lucas', tnso_max: '2' }); await p.title(); await p.shot('continue_ask'); await p.tap(108, 228); await sleep(1500); ok(await p.evaluate(() => localStorage.getItem('tnso_save')) === 'ask_lucas', 'Continue goes back to the invitation'); await p.context().close();
    },
  ].map(j => j().catch(e => ok(false, 'stopped: ' + e.message.split('\n')[0]))));
  await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();

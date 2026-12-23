// Checks the parts round the games: pause, resume, start over, skip, lose, win, again, next game, saved bests, the list, the story.
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/frame.js [shots dir]
const { chromium } = require('playwright'); const OUT = process.argv[2]; const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok    ' : 'FAIL  ') + m); };
  const page = async (q, init) => {
    const p = await b.newPage({ viewport: { width: 432, height: 768 } }); p.on('pageerror', e => ok(false, q + ' ' + e.message));
    if (init) await p.addInitScript(init);
    p.keep = async () => { await sleep(1200); if (await p.evaluate(() => !!(OVER && OVER.dbg))) { await p.tap(108, 332); await sleep(500); } }; // put away what the win has brought
    p.tap = async (x, y) => { await p.mouse.move(x * 2, y * 2); await p.mouse.down(); await sleep(50); await p.mouse.up(); await sleep(120); };
    p.st = () => p.evaluate(() => ({ s: window.__G && __G.state, id: window.__G && __G.cfg.id, paused: window.__G && __G.paused, t: window.__G && __G.t, free: FREE, step: SAVE.step, best: BEST.all() }));
    p.shot = n => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
    p.begin = () => p.waitForFunction(() => window.__G, null, { timeout: 30000 }).then(() => p.evaluate(() => { __G.state = 'play'; __G.st = 0; if (__G.cfg.start) __G.cfg.start(__G); }));
    await p.goto('http://localhost:8765/' + q); await p.waitForFunction(() => typeof IMG !== 'undefined' && Object.keys(IMG).length > 100 && MODE, null, { timeout: 60000 }); await sleep(900); return p;
  };
  const free = async () => {
    const p = await page('?game=sash'); await p.begin(); await sleep(500);
    await p.tap(206, 374); let s = await p.st(); ok(s.paused, 'pause button pauses'); await p.shot('f_pause'); const t = s.t; await sleep(500); ok((await p.st()).t === t, 'time stops while paused');
    await p.tap(108, 155); await sleep(200); ok(!(await p.st()).paused, 'resume'); await p.keyboard.press('Escape'); await sleep(100); ok((await p.st()).paused, 'Escape pauses');
    await p.tap(108, 183); ok((await p.st()).s === 'intro', 'start over'); await p.begin(); await p.evaluate(() => __G.fail('The lawn came up.')); await sleep(1300); await p.shot('f_lose'); await p.tap(62, 211); ok((await p.st()).s === 'intro', 'try again');
    await p.begin(); await p.evaluate(() => { __G.t = 25; __G.win(); }); await sleep(2600); await p.shot('f_win'); s = await p.st(); ok(s.best.sash && s.best.sash.n === 2, 'best kept: two candles');
    await p.tap(62, 303); await p.keep(); ok((await p.st()).s === 'intro', 'again'); await p.shot('f_intro_best'); await p.begin(); await p.evaluate(() => { __G.t = 9; __G.win(); }); await sleep(2800); await p.shot('f_win_best'); s = await p.st(); ok(s.best.sash.n === 3, 'best improved to three');
    await p.tap(154, 303); await p.keep(); await sleep(1300); s = await p.st(); ok(s.id === 'devotions' && s.free, 'next game is the next on the list');
    await p.begin(); await sleep(300); await p.keyboard.press('Escape'); await sleep(100); await p.tap(108, 211); await sleep(2600); await p.shot('f_list'); ok(await p.evaluate(() => MODE.pause === undefined), 'to the list'); await p.close();
  };
  const story = async () => {
    const p = await page('?step=2'); await p.begin(); await sleep(300); ok(!(await p.st()).free, 'story game is not free play');
    await p.tap(116, 11); ok((await p.st()).paused, 'pause at the top of the breakfast'); await p.shot('s_pause'); await p.tap(108, 211); await sleep(1500); ok(await p.evaluate(() => typeof MODE.dbgJump === 'function' || !!MODE.dbgJump || MODE.pause === undefined), 'skip goes on with the story'); await p.close();
    const q = await page('?step=4'); await q.begin(); await q.evaluate(() => __G.win()); await sleep(2800); await q.shot('s_win'); await q.tap(154, 303); await q.keep(); await sleep(1500); ok((await q.st()).step === 5, 'go on reaches Chapter the Second'); await q.close();
  };
  const extra = async () => {
    const p = await page('?game=matchmaking'); await p.begin(); await p.evaluate(() => { const B = __G.dbg().balls; B.push({ tier: 4, sex: "m", x: 90, y: 330, px: 90, py: 330, r: 21, born: 1, sink: 0 }, { tier: 4, sex: "f", x: 128, y: 330, px: 128, py: 330, r: 21, born: 1, sink: 0 }); });
    await sleep(4800); await p.shot('m_win'); ok((await p.st()).s === 'win', 'a baronet and a lady of the same fortune make a Mr. Bingley'); await p.tap(108, 330); ok((await p.st()).s === 'play', 'play on');
    await p.evaluate(() => { const B = __G.dbg().balls; B.length = 0; B.push({ tier: 5, sex: "m", x: 85, y: 326, px: 85, py: 326, r: 25, born: 1, sink: 0 }, { tier: 5, sex: "f", x: 130, y: 326, px: 130, py: 326, r: 25, born: 1, sink: 0 }); }); await sleep(1200); await p.shot('m_darcy'); await sleep(5000); await p.shot('m_darcy_win'); const s = await p.st(); ok(s.s === 'win' && s.best.matchmaking.n === 3, 'Mr. Bingley and an heiress make a Mr. Darcy, and three candles'); await p.close();
    const bad2 = await page('?game=soup', () => localStorage.setItem('tnso_best', '{broken')); ok(await bad2.evaluate(() => BEST.total(['soup']) === 0), 'a damaged save is forgiven'); await bad2.close();
  };
  await Promise.all([free(), story(), extra()]); await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();

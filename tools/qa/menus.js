// Menus, saves, sound and looking away, with real touches on an emulated phone.
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/menus.js
const { chromium, devices } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); let bad = 0; const pages = []; const ok = (c, m) => { console.log((c ? 'ok   ' : 'BAD  ') + m); if (!c) bad++; };
  const phone = async (init, dev = 'Pixel 7') => {
    const c = await b.newContext({ ...devices[dev], deviceScaleFactor: 1 }); if (init) await c.addInitScript(init);
    // remember every button drawn in the last frame
    const p = await c.newPage(); p.errs = []; pages.push(p); p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => m.type() === 'error' && p.errs.push(m.text()));
    p.open = async (q = '') => { await p.goto('http://localhost:8765/' + q); await p.waitForFunction(() => window.AU && typeof MODE === 'object' && MODE && Object.keys(IMG).length > 100, null, { timeout: 60000 }); if (/step=|game=/.test(q)) await p.waitForFunction(() => typeof Stock === 'undefined' || Stock.all, null, { timeout: 60000 }); /* these wait for everything to arrive */ await p.waitForTimeout(600);
      await p.evaluate(() => { let cur = []; window.BT = []; const real = window.button; window.button = (r, l, o) => { cur.push([l, r, o && o.a]); return real(r, l, o); }; const bf = window.beginFrame; window.beginFrame = () => { BT = cur; cur = []; bf(); }; }); };
    p.at = (x, y) => p.waitForFunction(() => inp.grace <= 0).then(() => p.evaluate(([x, y]) => [(x * K + OX) / DPR, (y * K + OY) / DPR], [x, y])).then(q => p.touchscreen.tap(...q));
    p.labels = () => p.evaluate(() => BT.map(q => q[0]));
    p.press = async (l, dy = 0) => { await p.waitForFunction(l => BT.some(q => q[0].startsWith(l)), l, { timeout: 9000 }); const r = await p.evaluate(l => BT.find(q => q[0].startsWith(l))[1], l); await p.at(r.x + r.w / 2, r.y + r.h / 2 + dy); await sleep(150); };
    p.title = async () => { for (let k = 0; k < 20; k++) { await p.at(108, 300); await sleep(300); if (await p.evaluate(() => (MODE.sub || AU.musicName === 'title') && !FX.fadeCb)) break; } await p.waitForFunction(() => BT.some(q => q[0].startsWith('BEGIN')), null, { timeout: 9000 }); };
    p.store = () => p.evaluate(() => Object.fromEntries(Object.entries(localStorage))); return p;
  };
  const jobs = [
    async () => { // a new player, then the same player next day
      const p = await phone(); await p.open(); await p.title(); let l = await p.labels(); ok(!l.includes('CONTINUE') && !l.includes('CHAPTERS'), 'a new player is offered only Begin and the games: ' + l.join(', '));
      ok(await p.evaluate(() => AU.AC.state) === 'running', 'the first touch starts the sound');
      await p.press('SOUND', 9); await p.press('ALL SOUND'); ok((await p.store()).tnso_mute === '1', 'the sound button works with a thumb just below it, and all sound can be turned off');
      await p.evaluate(() => { window.LV = AU.level('music'); }); const minus = await p.evaluate(() => BT.filter(q => q[0] === '\u2212').map(q => q[1])); await p.at(minus[1].x + 17, minus[1].y + 16); await sleep(150); await p.at(minus[1].x + 17, minus[1].y + 16); await sleep(150);
      ok(await p.evaluate(() => AU.level('music') === 3 && AU.level('voice') === 5 && AU.level('sfx') === 5), 'music alone is turned down ' + await p.evaluate(() => localStorage.tnso_vol)); await p.press('BACK');
      await p.press('BEGIN'); await sleep(2200); await p.at(108, 200); await p.waitForFunction(() => MODE.dbgJump && AU.voice, null, { timeout: 9000 }); ok((await p.store()).tnso_save.startsWith('c1a c1a_'), 'the very line is saved: ' + (await p.store()).tnso_save);
      await p.press('MENU', 8); await p.press('AUTO'); ok((await p.store()).tnso_auto === '0', 'auto off is remembered'); await p.press('GO ON');
      await p.evaluate(() => MODE.dbgJump(5)); await sleep(700); const heard = await p.evaluate(() => [AU.voice && AU.voice.id, AU.voice && AU.voice.time()]); await p.press('MENU'); const still = await p.evaluate(() => AU.voice === null); await sleep(1200);
      await p.press('LOOK BACK'); await sleep(200); const lk = await p.evaluate(() => OVER.dbg()); ok(lk.last.id === 'c1a_05' && lk.first.id === 'c1a_01', 'looking back shows what has been said, and no more: ' + lk.last.id); await p.at(100, lk.rows > 5 ? 320 : 200); await sleep(900); ok(await p.evaluate(() => !!OVER.dbg().now && !!AU.voice), 'a line is heard again when it is touched'); await p.press('BACK'); await p.press('GO ON'); await sleep(250);
      const after = await p.evaluate(() => [AU.voice && AU.voice.id, AU.voice && AU.voice.time()]); ok(still && after[0] === heard[0] && after[0] === 'c1a_05' && after[1] < heard[1] + 1.2, 'the scene goes on from the word it stopped at ' + [heard, after]);
      await p.reload(); await p.open(); await p.title(); l = await p.labels(); ok(l.includes('BEGIN AGAIN') && l.includes('SOUND OFF') && await p.evaluate(() => AU.level('music')) === 3, 'next day: Continue, and still quiet');
      await p.press('BEGIN AGAIN'); await sleep(250); l = await p.labels(); ok(l.includes('KEEP MY PLACE'), 'beginning again asks first'); await p.press('KEEP MY PLACE'); await sleep(500); ok((await p.store()).tnso_save === 'c1a c1a_05', 'and the place is kept');
      await p.press('CHAPTERS'); await sleep(200); await p.at(108, 140); await sleep(900); ok((await p.labels()).includes('BACK'), 'a chapter not yet reached does not open'); await p.press('BACK', 9);
      await p.at(108, 228); await p.waitForFunction(() => MODE.dbgJump && AU.voice, null, { timeout: 15000 }); ok(await p.evaluate(() => AU.voice.id) === 'c1a_05', 'Continue goes to the same line'); await p.press('MENU'); await p.press('TO THE TITLE'); await p.waitForFunction(() => BT.some(q => q[0] === 'BEGIN AGAIN'), null, { timeout: 9000 }); ok(!p.errs.length, 'no errors ' + p.errs); await p.context().close();
    },
    async () => { // a story game: skip, and back to the story; then a free game: to the list
      const p = await phone(() => localStorage.setItem('tnso_max', '4')); await p.open('?step=2'); await p.press('BEGIN'); await sleep(700); await p.at(116, 11); await p.press('SKIP THIS GAME'); await p.waitForFunction(() => MODE.dbgJump, null, { timeout: 9000 }); ok(true, 'skipping a story game goes on with the story');
      for (const [save, want] of [['meadow', 'game'], ['c4b c4b_17', 'c4b_17'], ['c9a gone', 'c9a_01'], ['3', 'card']]) { await p.evaluate(s => { localStorage.setItem('tnso_save', s); Storage.prototype.setItem = () => { }; }, save); /* the scene still running must not write its own place over it */ await p.open(); await p.title(); const has = await p.evaluate(() => SAVE.step >= 0); if (want === 'card') { ok(!has, 'an old save that is not a chapter card is not offered'); continue; } await p.at(108, 228);
        if (want === 'game') { await p.waitForFunction(() => window.__G && __G.cfg.id === 'meadow', null, { timeout: 15000 }); await p.press('BEGIN'); await sleep(700); await p.press('', 0).catch(() => { }); await p.evaluate(() => MODE.pause()); await sleep(300); const l = await p.labels(); ok(l.includes('LOOK BACK') && l.includes('TO THE TITLE'), 'Continue goes to the same game, which can look back'); await p.press('LOOK BACK'); await sleep(200); ok(await p.evaluate(() => OVER.dbg().last.id.startsWith('c4a')), 'up to the scene before it'); await p.press('BACK'); await p.press('RESUME'); }
        else { await p.waitForFunction(() => MODE.dbgJump && AU.voice, null, { timeout: 15000 }); ok(await p.evaluate(() => AU.voice.id) === want, save + ' goes to ' + want); } }
      await p.open('?game=sash'); await p.press('BEGIN'); await sleep(700);
      const cdp = await p.context().newCDPSession(p); const vis = async v => { await p.evaluate(v => { Object.defineProperty(document, 'hidden', { value: v, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, v); await sleep(400); };
      await vis(true); ok(await p.evaluate(() => __G.paused && AU.AC.state === 'suspended'), 'looking away pauses the game and stops the sound'); await vis(false); ok(await p.evaluate(() => AU.AC.state) === 'running', 'coming back starts the sound');
      await p.press('RESUME'); await sleep(500);
      const at = await p.evaluate(() => [118, 178, 160].map((v, i) => i === 1 ? (v * K + OY) / DPR : (v * K + OX) / DPR)); const t = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x === null ? [] : [{ x, y: at[1] }] });
      await t('touchStart', at[0]); for (let i = 1; i <= 8; i++) await t('touchMove', at[0] + (at[2] - at[0]) * i / 8 * 1.2); await t('touchEnd', null); await sleep(200); ok(await p.evaluate(() => __G.dbg().phase) === 'lift', 'a real swipe turns the catch');
      await p.setViewportSize({ width: 800, height: 360 }); await sleep(300); await p.at(206, 374); await p.press('TO THE LIST'); await p.waitForFunction(() => BT.some(q => q[0] === 'BACK'), null, { timeout: 9000 }); ok(true, 'phone turned on its side in the middle of a game: pause and the list still work'); ok(!p.errs.length, 'no errors ' + p.errs); await p.context().close();
    },
    async () => { // damaged saves
      for (const [s, m, best] of [['99', 'banana', '{bad'], ['abc c1a_01', '-3', '[]'], ['2', '77', '{"meadow":5,"sash":{"n":9}}'], ['', '', 'null']]) {
        const p = await phone(`localStorage.setItem('tnso_save','${s}');localStorage.setItem('tnso_max','${m}');localStorage.setItem('tnso_best','${best}')`); await p.open(); await p.title(); const l = await p.labels(); await p.press('GAMES'); await sleep(200); let n = (await p.labels()).length; await p.at(188, 358); await sleep(200); n += (await p.labels()).length; await p.press('BACK');
        ok(!p.errs.length && !l.includes('CONTINUE') && n >= 21, `damaged save ${JSON.stringify([s, m, best])}: the title and the list still work ` + p.errs); await p.context().close(); }
    },
    async () => { // storage refused altogether; and the end of the story
      let p = await phone(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('refused'); } })); await p.open(); await p.title(); await p.press('BEGIN'); await sleep(2200); await p.at(108, 200); await p.waitForFunction(() => MODE.dbgJump, null, { timeout: 9000 }); ok(!p.errs.length, 'plays where saving is not allowed ' + p.errs); await p.context().close();
      p = await phone(() => { if (!localStorage.getItem('x')) { localStorage.setItem('x', 1); localStorage.setItem('tnso_save', '22'); localStorage.setItem('tnso_max', '4'); } }); await p.open(); const end = await p.evaluate(() => FLOW.findIndex(s => s.end)); await p.open('?step=' + end); await p.press('TO THE TITLE'); await p.waitForFunction(() => BT.some(q => q[0] === 'CHAPTERS'), null, { timeout: 9000 }); ok(!(await p.labels()).includes('CONTINUE'), 'after the end: chapters, and nothing left to continue'); ok(!p.errs.length, 'no errors ' + p.errs); await p.context().close();
    },
  ];
  await Promise.all(jobs.map(j => j().catch(e => ok(false, 'stopped: ' + e.message.split('\n')[0])))); if (process.argv[2]) for (const [i, p] of pages.entries()) if (!p.isClosed()) { console.log(i, await p.evaluate(() => JSON.stringify({ t: TIME, fade: FX.fadeTo, cb: !!FX.fadeCb, bt: BT.map(q => q[0]), g: window.__G && __G.state, inp }))); await p.screenshot({ path: process.argv[2] + '/menus_' + i + '.png' }); }
  await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();

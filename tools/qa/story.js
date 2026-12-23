// Goes through the whole story from the title page, winning every game, then checks losing and the saved place.
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/story.js [shots dir]
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = (process.argv[2] || '.') + '/';
(async () => {
  const b = await chromium.launch(); const errs = [], bad = [];
  const k = 360 / 216, page = async () => {
  const p = await (await b.newContext({ viewport: { width: 360, height: 640 } })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  return p; };
  const at = (p, key) => p.evaluate(k => FLOW.findIndex(s => stepKey(s) === k), key);
  const walk = async (p, to) => {
  const log = []; log.push = x => { if (process.env.V) console.log(to, x); return Array.prototype.push.call(log, x); };
  for (let guard = 0; guard < 80; guard++) {
    const st = await p.evaluate(() => ({ save: SAVE.step, cut: !!(MODE && MODE.dbgJump), game: !!(window.__G && MODE && MODE.draw && __G.state !== 'out' && __G.__mode === MODE), end: typeof MODE.draw === 'function' && !MODE.dbgJump }));
    if (to && st.save >= to) { log.push('reached step ' + st.save); break; }
    const kind = await p.evaluate(() => MODE.dbgJump ? 'cut' : (window.__G && window.__lastG !== __G && __G.state === 'intro') ? 'game' : 'other');
    if (kind === 'cut') {
      const n = await p.evaluate(() => { let n = 0; for (const k in DATA.script.cuts) { } return 0; });
      await p.evaluate(() => { MODE.__done = true; }); 
      // jump to last line and tap through
      await p.evaluate(() => { const c = Object.entries(DATA.script.cuts).find(([k, v]) => true); });
      const total = await p.evaluate(() => MODE.__len || 0);
      await p.evaluate(() => MODE.dbgJump(9999));
      // dbgJump past the end does nothing; instead tap SKIP (top right)
      await p.mouse.click((216 - 23) * k, 12 * k); log.push('cut skipped'); await sleep(2600);
    } else if (kind === 'game') {
      const id = await p.evaluate(() => { window.__lastG = __G; return __G.cfg.id; });
      await p.evaluate(() => { __G.state = 'play'; __G.st = 0; if (__G.cfg.start) __G.cfg.start(__G); });
      await sleep(400); await p.evaluate(() => __G.win()); await sleep(3000); const y = 303; await p.mouse.click(154 * k, y * k); log.push('game ' + id + ' won, GO ON'); await sleep(1500); // what it has brought is shown, and put in the drawer
      for (let i = 0; i < 3 && await p.evaluate(() => !!(OVER && OVER.dbg)); i++) { log.push((await p.evaluate(() => OVER.dbg().k)) + ' put in the drawer'); await p.mouse.click(180, 332 * k); await sleep(1500); }
      await sleep(900);
    } else {
      const isEnd = await p.evaluate(() => !localStorage.getItem('tnso_save') && !MODE.dbgJump);
      const card = await p.evaluate(() => SAVE.step);
      if (isEnd) { log.push('END'); break; }
      const ask = await p.evaluate(() => FLOW[SAVE.step] && FLOW[SAVE.step].ask); // an invitation: every other one is accepted
      if (ask) { const go = ask === 'lucas' || ask === 'ceremonies'; await p.mouse.click(180, (go ? 314 : 352) * k); log.push(ask + (go ? ' accepted' : ' declined')); await sleep(2600); continue; }
      await p.mouse.click(180, 320); log.push('step ' + card); await sleep(2600);
    }
  }
  return log; };
  // several parts at once: the title to chapter III, III to V, VI to VIII, IX to the end, and losing and the saved place
  await Promise.all([(async () => {
  const p = await page();
  await p.goto('http://localhost:8765/');
  await p.waitForFunction(() => typeof FLOW !== 'undefined', null, { timeout: 30000 }); await sleep(3500);
  await p.mouse.click(180, 320); await sleep(2500);                 // tap to begin -> title
  const t0 = await p.evaluate(() => MODE && MODE.update && typeof Title); 
  // BEGIN button: W/2-50.., y 246..268 in logical; logical->css factor 360/216
  await p.mouse.click(108 * k, 253 * k); await sleep(2500);
  console.log((await walk(p, await at(p, 'card2'))).join(' | ')); await p.close();
  })(), ...[['card2', 'card5'], ['card5', 'card8'], ['card8', 0]].map(async ([from, to]) => {
  const p = await page(); await p.goto('http://localhost:8765/'); await p.waitForFunction(() => typeof FLOW !== 'undefined'); to = to && await at(p, to); await p.goto('http://localhost:8765/?step=' + await at(p, from)); await p.waitForFunction(() => localStorage.getItem('tnso_save'), null, { timeout: 60000 }); await sleep(500); const log = await walk(p, to);
  if (!to) await p.screenshot({ path: Q + 'flow_end.png' }); console.log(log.join(' | ')); if (!to && log[log.length - 1] !== 'END') errs.push('never reached the end'); if (to && !/^reached/.test(log[log.length - 1])) errs.push('stuck after ' + from); await p.close();
  }), (async () => {
  const p = await page();
  // lose screen buttons: TRY AGAIN rebuilds the game, GO ON moves on
  await p.goto('http://localhost:8765/?step=2'); await p.waitForFunction(() => window.__G); await sleep(1500);
  await p.evaluate(() => { __G.state = 'play'; __G.st = 0; }); await sleep(200); await p.evaluate(() => __G.fail('test')); await sleep(1800);
  const g1 = await p.evaluate(() => (window.__g1 = __G, __G.state));
  await p.mouse.click((108 - 44) * k, (192 + 16) * k); await sleep(800);
  const again = await p.evaluate(() => [__G !== window.__g1, __G.state]);
  await p.evaluate(() => { __G.state = 'play'; __G.st = 0; }); await sleep(200); await p.evaluate(() => __G.fail('test')); await sleep(1800);
  await p.mouse.click((108 + 44) * k, (192 + 16) * k); await sleep(3000);
  const goon = await p.evaluate(() => !!MODE.dbgJump);
  console.log('lose:', g1, 'try again ->', again, 'go on -> cut:', goon);
  // continue + chapters from the title
  await p.goto('http://localhost:8765/'); await sleep(3500); await p.mouse.click(180, 320); await sleep(2500);
  await p.screenshot({ path: Q + 'title_saved.png' });
  console.log('save after go on:', await p.evaluate(() => [localStorage.getItem('tnso_save'), localStorage.getItem('tnso_max')]));
  await p.close();
  })()]);
  console.log(errs.length ? 'ERRORS\n' + [...new Set(errs)].join('\n') : 'NO ERRORS'); console.log(bad.length ? 'BAD ' + bad.join('\n') : 'no failed requests');
  await b.close();
})();

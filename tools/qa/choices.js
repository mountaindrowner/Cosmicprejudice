// The five places where one chooses what Elizabeth says: every answer, the place kept, the lines looked back upon.   node tools/qa/choices.js [shots dir]
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms)), k = 2, D = process.argv[2];
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'BAD  ') + m); if (!c) bad++; };
  const open = async () => { const p = await (await b.newContext({ viewport: { width: 432, height: 768 } })).newPage(); p.on('pageerror', e => ok(false, e.message)); await p.goto('http://localhost:8765/?autostart'); await p.waitForFunction(() => typeof MODE !== 'undefined' && MODE && Object.keys(IMG).length > 250 && FX.fadeTo === 0); return p; };
  const probe = await open(), ids = await probe.evaluate(() => Object.keys(CHOICES)); ok(ids.length === 5, 'five places');
  ok(await probe.evaluate(() => Object.entries(CHOICES).every(([a, c]) => { const L = Object.values(DATA.script.cuts).flatMap(ps => ps.flatMap(p => p.lines)), i = L.findIndex(l => l[0] === a); return i > 0 && L[i][1] === 'ELIZ' && L[i + 1][0] === c.reply && L[i + 1][1] === c.who; })), 'each one is hers, and is answered by the person it says');
  const one = async (id, n) => {
    const p = await open(); await p.evaluate(id => { const step = FLOW.findIndex(s => s.cut === id.split('_')[0]); window.__seen = []; setMode(Cut(id.split('_')[0], () => { window.__end = 1; }, { from: id, step, onLine: l => __seen.push(l) })); }, id);
    await p.waitForFunction(() => MODE.dbgAsk && MODE.dbgAsk() && MODE.dbgAsk().t > .7 && inp.grace <= 0, null, { timeout: 9000 }); await sleep(500); const o = await p.evaluate(() => MODE.dbgAsk()); if (D && !n) await p.screenshot({ path: `${D}/${id}.png` });
    if (!n) { await p.mouse.click(80 * k, 120 * k); await sleep(250); ok(await p.evaluate(() => MODE.dbgAsk() && MODE.dbgAsk().sent < 0), id + ': a touch elsewhere chooses nothing'); await p.mouse.click(190 * k, 15 * k * 0 + 15 * k); await sleep(300); }
    if (!n) { ok(await p.evaluate(() => !!window.__end), id + ': it may be skipped'); await p.context().close(); return; }
    const q = o.opts[n - 1]; await p.mouse.click(108 * k, q.y * k); await sleep(250); if (D && n === 2) await p.screenshot({ path: `${D}/${id}_pick.png` }); await p.waitForFunction(() => !MODE.dbgAsk(), null, { timeout: 4000 }); await sleep(3300); if (D && n === 2) await p.screenshot({ path: `${D}/${id}_said.png` });
    await p.waitForFunction(r => __seen.includes(r), await p.evaluate(id => CHOICES[id].reply, id), { timeout: 20000 }); await sleep(3600); if (D) await p.screenshot({ path: `${D}/${id}_${q.k}.png` });
    const r = await p.evaluate(id => { const L = linesSoFar(FLOW.findIndex(s => s.cut === id.split('_')[0]), CHOICES[id].reply).slice(-2); return { a: L[0].text, b: L[1].text, kept: Says.kept[id], seen: __seen }; }, id); ok(r.kept === q.k && r.a === q.s && r.seen.filter(x => x !== id).every((x, i, a) => a.indexOf(x) === i), `${id} ${q.k}: “${r.a}” “${r.b}”`);
    await p.evaluate(id => { setMode(Cut(id.split('_')[0], () => { }, { from: CHOICES[id].reply })); }, id); await sleep(700); ok(await p.evaluate(() => !MODE.dbgAsk()), id + ' ' + q.k + ': taken up again at the answer, and not asked twice'); await p.context().close(); };
  const jobs = ids.flatMap(id => [0, 1, 2, 3].map(n => [id, n])); await Promise.all([0, 1, 2, 3, 4].map(async () => { for (let j; j = jobs.shift();) await one(...j).catch(e => ok(false, j + ' stopped: ' + e.message.split('\n')[0])); }));
  await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();

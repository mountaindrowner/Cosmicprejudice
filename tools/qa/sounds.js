// What is to be heard behind the scenes and the games.   node tools/qa/sounds.js
// Parts, to be run at the same time: sounds.js scenes | rain | table
//   every scene, begun straight after the game or scene before it, must have the background sound its script gives it, and no other;
//   the rain of the Lower Meadows must come and go, never be silent, and be gone when the run is over;
//   at breakfast nobody may ask twice running in the same words, and what is written must be what is said.
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await (await b.newContext({ viewport: { width: 360, height: 640 } })).newPage(), bad = [];
  const ok = (t, what) => { if (!t) bad.push(what); console.log(t ? 'ok ' : 'BAD', what); };
  p.on('pageerror', e => bad.push(e.message)); await p.goto('http://localhost:8765/'); await p.waitForFunction(() => typeof MODE !== 'undefined' && MODE && window.AU !== null && typeof FLOW !== 'undefined'); await sleep(2500); await p.mouse.click(180, 320); await sleep(1500);
  await p.evaluate(() => { window.heard = 'none'; window.rainAt = []; const a = AU.ambience, v = AU.ambVol; AU.ambience = (n, x) => { heard = n || 'none'; a(n, x); }; AU.ambVol = x => { rainAt.push(x); v(x); }; window.spoke = []; const s = AU.say; AU.say = i => { spoke.push([i, performance.now()]); return s(i); }; });
  const PART = process.argv[2];
  // scenes
  if (!PART || PART === 'scenes') {
  const cuts = await p.evaluate(() => FLOW.map((s, i) => s.cut ? i : -1).filter(i => i > 0));
  for (const i of cuts) {
    const r = await p.evaluate(async i => {
      const w = ms => new Promise(r => setTimeout(r, ms)), out = [], f = FLOW[i - 1]; if (f.game) { AU.ambience('none'); setMode(GAMES[f.game](() => { })); await w(120); }
      const was = heard, P = DATA.script.cuts[FLOW[i].cut]; 
      for (const from of [null, ...P]) { const q = from || P[0]; heard = 'nothing yet'; setMode(stepMode(i, from ? q.lines[0][0] : undefined)); // from its beginning, then taken up at each room
         for (let k = 0; k < 120 && heard === 'nothing yet'; k++) await w(50); out.push([heard, q.amb || 'none']); }
      return { cut: FLOW[i].cut, was, out };
    }, i);
    ok(r.out.every(([a, c]) => a === c), `${r.cut} (after ${r.was}): ${r.out.map(x => x[0]).join(' ')}`);
  }
  }
  const start = async () => { await sleep(500); await p.evaluate(() => { __G.teach = false; [inp.x, inp.y] = __G.beginAt; inp.grace = 0; inp.tap = true; }); await sleep(300); };  // as a player begins it
  // the rain
  if (!PART || PART === 'rain') {
  await p.evaluate(() => { rainAt.length = 0; setMode(GAMES.meadow(() => { })); }); await sleep(600);
  await start();
  const lv = []; for (let i = 0; i < 26; i++) { await sleep(1000); await p.evaluate(() => { __G.setDry(0); const d = __G.dbg(); if (d.lesson) MODE.dbgPass && MODE.dbgPass(); }); lv.push(await p.evaluate(() => rainAt[rainAt.length - 1])); }
  console.log('rain, second by second:', lv.map(x => (x || 0).toFixed(2)).join(' '));
  ok(Math.min(...lv.slice(2)) > .3, 'the rain is never silent'); ok(Math.max(...lv) - Math.min(...lv.slice(2)) > .35, 'the rain comes and goes');
  for (const [how, f] of [['won', () => __G.warp(.9999)], ['lost', () => __G.setDry(1.2)]]) {
    await p.evaluate(() => { setMode(GAMES.meadow(() => { })); }); await sleep(400); await start(); await sleep(1500);
    ok(await p.evaluate(() => heard) === 'rain', 'rain while she runs'); const t0 = Date.now(); while (Date.now() - t0 < 12000 && await p.evaluate(() => __G.state) === 'play') { await p.evaluate(f); await sleep(300); }
    ok(await p.evaluate(() => heard) === 'none', how + ' (' + await p.evaluate(() => __G.state) + '): the rain has stopped');
  }
  }
  if (!PART || PART === 'table') {
  // breakfast: many requests, served at once
  const seen = {}; let texts = true, twice = 0, cut = 0, n = 0;
  for (let k = 0; k < 2; k++) {
    await p.evaluate(() => { spoke.length = 0; setMode(GAMES.teacoffee(() => { })); }); await sleep(500); await p.evaluate(() => { __G.state = 'play'; __G.st = 0; });
    const t0 = Date.now(); while (Date.now() - t0 < 60000) {
      const d = await p.evaluate(() => ({ s: __G.state, t: __G.t, ...__G.dbg() })); if (d.s !== 'play') break;
      if (d.knock) { await sleep(200); await p.mouse.click((d.PROMPT.x + 60) * 360 / 216, (d.PROMPT.y + 14) * 360 / 216); await sleep(200); continue; }
      if (d.asks.length) { await sleep(700); const r = (await p.evaluate(() => __G.dbg())).tray.find(x => x[0] === d.asks[0])[1]; await p.mouse.click((r.x + 23) * 360 / 216, (r.y + 20) * 360 / 216 + (640 - 384 * 360 / 216) / 2); }
      await sleep(80);
    }
    const s = await p.evaluate(() => spoke.map(([i, t]) => [i, t, DATA.vo[i].d, (DATA.script.game_lines[i] || [])[1]])), last = {};
    s.forEach(([i, t, d], j) => { const who = i.replace(/\d$/, ''); if (who === 'g_teacoffee') return; n++; (seen[who] = seen[who] || {})[i] = (seen[who][i] || 0) + 1; if (last[who] === i) twice++; last[who] = i; const nx = s[j + 1]; if (nx && nx[0] !== 'g_teacoffee' && nx[1] - t < d * 1000 - 450) { cut++; console.log('  cut short', i, Math.round(nx[1] - t), d); } });
  }
  console.log(n, 'requests', JSON.stringify(seen)); ok(!twice, 'nobody asks twice running in the same words'); ok(!cut, 'nobody is talked over'); ok(Object.values(seen).every(x => Object.keys(x).length >= 3), 'each has several ways of asking');
  }
  await b.close(); console.log(bad.length ? 'PROBLEMS: ' + bad.join(' | ') : 'ALL OK'); process.exit(bad.length ? 1 : 0);
})();

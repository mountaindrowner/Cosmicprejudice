// Nacht: sets off each of the loose moments from the hidden list, one by one, as a player of it would, and sees that it comes, that nothing breaks, and that the game goes on after it.
//   node tools/qa/nacht_loose.js SHOTS_DIR part of parts          (3 parts, side by side, take about a minute and a half)
const { chromium } = require('playwright'); const [,, OUT, part = 0, parts = 1] = process.argv, sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 432, height: 768 } }); let bad = 0; p.on('pageerror', e => { bad++; console.log('ERR', e.message); }); p.on('console', m => m.type() === 'error' && (bad++, console.log('CON', m.text())));
  await p.addInitScript(() => { localStorage.nacht_known = JSON.stringify({ warned: true, asked: true, name: 'Clara', visits: 2, invited: 1, touches: 9, minutes: 3 }); }); await p.goto('http://localhost:8765/nacht.html?autostart'); await p.waitForFunction(() => typeof HA !== 'undefined' && HA.ready && HA.mode === 'title', null, { timeout: 60000 }); await sleep(800);
  const ids = (await p.evaluate(() => LOOSE.map(m => m.id))).filter((_, i) => i % parts == part);
  for (const id of ids) {
    await p.evaluate(id => { HA.D.last = null; HA.D.shocks = {}; FX.fadeCb = null; showMoment(LOOSE.find(m => m.id === id)); }, id); let ev = await p.evaluate(id => LOOSE.find(m => m.id === id).event, id);
    if (ev) { await sleep(2000); await p.evaluate(e => { if (e === 'pause') { __G.state = 'play'; MODE.pause(); } }, ev); }
    const need = await p.evaluate(id => LOOSE.find(m => m.id === id).where, id), t0 = Date.now(); let ok = false;
    while (Date.now() - t0 < 14000) { if (await p.evaluate(id => HA.D.last && HA.D.last.id === id, id)) { ok = true; break; } await p.evaluate(need => { if (HA.mode === 'game' && window.__G && __G.state === 'intro' && !need.includes('howto') && HA.modeT > .6) { __G.state = 'play'; if (__G.cfg.start) __G.cfg.start(__G); } if (need.includes('result') && !need.includes('play') && HA.mode === 'game' && window.__G && __G.state === 'play' && __G.t > .3 && !__G.wonForTest) { __G.wonForTest = 1; __G.t = 9; __G.win(); } HA.touch = HA.touch || { x: 150, y: 300, t: HA.t }; if (HA.touch) HA.touch.t = HA.t; }, need); await sleep(60); }
    if (id.startsWith('dead')) await p.evaluate(() => { const [x, y] = __G.beginAt; inp.x = x; inp.y = y; inp.tap = true; inp.grace = 0; });
    const shots = { dead: [2400], dead2: [1750], face: [1600], scream: [2500], who: [2150], breath: [2600], peep: [1500], maid: [800], place: [3500], word: [4500], curtain: [6000], drive: [6000], echo: [1500], ribbon: [3800], below: [2500], crease: [2400], tally: [900], step: [900], late: [900] }[id] || [130]; await sleep(shots[0]); await p.screenshot({ path: `${OUT}/${id}.png` });
    await sleep(id === 'dead2' || id === 'face' || id === 'scream' ? 1300 : 300); await p.screenshot({ path: `${OUT}/${id}_2.png` });
    const alive = await p.evaluate(async () => { const a = MODE; const t = TIME; await new Promise(r => setTimeout(r, 200)); return TIME > t && !!a; }); if (!ok || !alive) bad++; console.log(ok && alive ? 'ok   ' : 'FAIL ', id);
  }
  await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0); })();

// Subtitles: every line of the story, dealt into pages; then one long speech turned by voice, and by hand.
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/subs.js
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'BAD  ') + m); if (!c) bad++; };
  const p = await b.newPage({ viewport: { width: 360, height: 640 } }); p.on('pageerror', e => ok(false, e.message)); await p.goto('http://localhost:8765/'); await p.waitForFunction(() => window.AU && Object.keys(IMG).length > 100 && MODE, null, { timeout: 60000 }); await sleep(500);
  const r = await p.evaluate(() => { let n = 0, pg = 0; const wrong = [], rough = []; for (const ps of Object.values(DATA.script.cuts)) for (const q of ps) for (const l of q.lines) {
    const st = l[1] === 'N' || l[1] === 'VOICE' ? SUB.N : SUB.say, P = subPages(l[2], st); n++; pg += P.length;
    if (P.map(a => a.lines.join(' ')).join(' ') !== l[2] || P.some(a => a.lines.length > SUB_LINES || a.lines.some(s => measure(s, st) > SUB_W + .5))) wrong.push(l[0]);
    P.slice(0, -1).forEach(a => { if (!/[.!?;:,\u2014\u2019\u201d]$/.test(a.lines[a.lines.length - 1]) && !/^(which|who|that|and|but|or|as|when|where|with|for)$/.test(l[2].split(" ")[a.to])) rough.push(l[0] + ' ...' + a.lines[a.lines.length - 1].slice(-22)); }); }
    return { n, pg, wrong, rough }; });
  ok(!r.wrong.length, `${r.n} lines on ${r.pg} pages: every word shown, nothing too wide or too tall ` + r.wrong); ok(!r.rough.length, 'pages turn only where a speaker might draw breath ' + r.rough.join(' | '));
  const top = () => p.evaluate(() => { window.__t = []; if (!window.__h) { window.__h = 1; const f = window.txt; window.txt = (s, x, y, o) => { if (x === 13 && y > 280 && s) __t.push(s); return f(s, x, y, o); }; } }).then(() => sleep(90)).then(() => p.evaluate(() => { const i = __t.length; return [...new Set(__t)].join(' ').slice(0, 60); }));
  await p.evaluate(() => { AU.unlock(); setMode(Cut('c1a', () => { })); }); await sleep(900);
  await p.evaluate(() => MODE.dbgJump(1, 0)); await sleep(600); const a = await top(); await p.mouse.click(180, 560); await sleep(200); const c = await top(); ok(a.startsWith('However') && c && !c.startsWith('However'), `a touch turns the page: "${a.slice(0, 24)}" then "${c.slice(0, 24)}"`);
  await p.mouse.click(180, 560); await sleep(300); await p.mouse.click(180, 560); await sleep(300); const d = await top(); ok(d !== c, 'and at the end goes to the next line: ' + d.slice(0, 24));
  await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();

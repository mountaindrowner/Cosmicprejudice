// The picture of the bridge in Chapter XXI is the last moment of the game before it, taken from the game itself (needs the test helper try.js and a local server);
// the bars across the top are then covered with sky and the picture halved: see the end of make_scenes3.py
require('./try.js')('inattentive', async (p, sleep) => { await p.begin(); const t0 = Date.now(); let got = null;
  await p.evaluate(() => { const d = __G.cfg.draw; window.__snap = null; __G.cfg.draw = G => { d(G); if (window.__want) { window.__snap = document.querySelector('canvas').toDataURL('image/png'); window.__want = 0; } }; });
  while (Date.now() - t0 < 100000) { const s = await p.st(); const d = await p.dbg(); if (s !== 'play') break;
    if (d.k === 'end') { await sleep(1500); await p.evaluate(() => { window.__want = 1; }); await sleep(300); got = await p.evaluate(() => [window.__snap, document.querySelector('canvas').width]); break; }
    const e = d.ents[0]; if (d.kit === 'ask') { await sleep(500); await p.tap(d.kx, d.ky); } else if (e && !e.self && e.r < 640) await p.tap(e.x, e.y); await sleep(60); }
  if (got && got[0]) { require('fs').writeFileSync(process.env.S + '/bridge_raw.png', Buffer.from(got[0].split(',')[1], 'base64')); console.log('captured', got[1]); } else console.log('nothing', JSON.stringify(await p.dbg()).slice(0, 300)); });

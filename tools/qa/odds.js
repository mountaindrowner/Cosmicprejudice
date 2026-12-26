// Hundreds of games of the horses, the fishing and the sea, played without a picture and faster than life, by people of different quickness.
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/odds.js [games each]
// lag: how long after a thing has happened they act upon it. hold: somebody who only keeps a finger down. thumb: somebody whose thumb is half a second behind the eye.
const { chromium } = require('playwright'); const N = +(process.argv[2] || 60);
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:8765/?game=pails'); await p.waitForFunction(() => window.__G && __G.state === 'intro', null, { timeout: 60000 });
  for (const [g, lag] of [['pails', 'hold'], ['pails', .25], ['pails', .55], ['pails', .8], ['pails', 'thumb'], ['fishing', 'hold'], ['fishing', .15], ['fishing', .3], ['fishing', .45], ['sea', 'hold'], ['sea', .25], ['sea', .5], ['sea', .8]]) {
    const r = await p.evaluate(([g, lag, N]) => {
      setMode({ update() { }, draw() { } }); for (const k of ['sfx', 'music', 'ambience', 'voice', 'stopVoice']) AU[k] = () => 0; const out = { win: 0, c: [0, 0, 0, 0], v: 0, t: 0, times: [] };
      for (let n = 0; n < N; n++) {
        const keep = FAILS[g]; FAILS[g] = 0; const M = GAMES[g](() => { }), G = __G; G.state = 'play'; let t = 0; const past = [], D = 1 / 30; let tapAt = 0; inp.down = false; inp.grace = 0;
        const L = lag === 'hold' ? 0 : lag === 'thumb' ? .4 : lag; let was = false, due = -1; while (G.state === 'play' && t < 400) {
          t += D; const d = G.dbg(); past.push(d); const o = past[Math.max(0, past.length - 1 - Math.round((L * (.7 + Math.random() * .6)) / D))]; s = past[Math.max(0, past.length - 5)]; inp.tap = false; inp.grace = 0;
          if (g === 'pails') { let go = d.k === 'out'; if (lag !== 'hold') { const on = s.wet.some(q => Math.hypot((s.hx - q[0]) / 24, (s.hy - q[1]) / 15) < 1), before = s.wet.some(q => Math.abs(s.hx - q[0]) < 24 && q[1] > s.hy && q[1] - s.hy < 26); go = go && (on || !(before && (o.mood !== 'walk' || s.wet.some(q => q[2])))); } if (lag === 'thumb') { go = d.k === 'out' && (d.mood === 'walk' && !s.wet.some(q => q[2]) || s.wet.some(q => Math.hypot((s.hx - q[0]) / 24, (s.hy - q[1]) / 15) < 1)); if (go !== was && due < 0) due = .3 + Math.random() * .3; if (due >= 0 && (due -= D) < 0) { was = go; due = -1; } go = was; } inp.down = go; inp.x = d.hx; inp.y = Math.min(382, d.hy + 64); }
          else if (g === 'sea') { const at = d.things[0] || (d.bell ? ['', ...d.bell] : null); tapAt -= D; inp.down = false; if (at && tapAt < 0) { tapAt = .8 + L * 2; inp.tap = inp.hit = true; inp.x = inp.sx = at[1]; inp.y = inp.sy = at[2]; } if (d.k === 'run') inp.down = lag === 'hold' || !o.stop; }
          else { tapAt -= D; let tap = 0; if (d.k === 'aim' && d.t > .5) tap = 1; if (d.k === 'bite' && d.t > L + .15) tap = 1; if (d.k === 'land' && d.t > 1.3) tap = 1; if (tap && tapAt < 0) { tapAt = .4; inp.tap = true; inp.hit = true; inp.x = inp.sx = 100; inp.y = inp.sy = 230; } if (d.k === 'play') inp.down = lag === 'hold' ? true : d.i === 4 ? !o.let_ : o.net + o.size / 2 + o.nv * (.25 + L * .6) < o.pos; else inp.down = false; }
          if (window.SPEECH) SPEECH.t += D; M.update(D);
        }
        if (G.state === 'win') { out.win++; out.c[G.result.n]++; } out.v += d0(G, g); out.t += t; FAILS[g] = keep;
      }
      function d0(G, g) { const d = G.dbg(); return g === 'pails' ? d.back : g === 'sea' ? 1 - d.dry : d.broke; } return { won: Math.round(out.win / N * 100) + '%', candles: out.c.slice(1).join('/'), slips: +(out.v / N).toFixed(1), secs: Math.round(out.t / N) };
    }, [g, lag, N]); console.log(g.padEnd(8), String(lag).padEnd(5), JSON.stringify(r));
  } await b.close();
})();

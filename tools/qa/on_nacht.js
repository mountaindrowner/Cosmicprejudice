// Lets any of the other tests be run upon Nacht as it stands, without a word of them altered:
//   NODE_OPTIONS="--require ./tools/qa/on_nacht.js" node tools/qa/play.js ...        (QUIET=1: only the fixed moments; the loose ones stay away)
const Module = require('module'), load = Module._load; let done = false;
Module._load = function (n, ...a) {
  const m = load.call(this, n, ...a); if (n !== 'playwright' || done) return m; done = true; const launch = m.chromium.launch.bind(m.chromium);
  const page = async p => {
    await p.addInitScript(quiet => {
      if (!localStorage.nacht_known) localStorage.nacht_known = JSON.stringify({ warned: true, asked: true, name: 'Clara', visits: 1 });
      for (const f of ['getItem', 'setItem', 'removeItem']) { const was = Storage.prototype[f]; Storage.prototype[f] = function (k, ...v) { return was.call(this, k.startsWith('tnso_') ? 'nacht_' + k : k, ...v); }; }
      if (quiet) addEventListener('load', () => { HA.D.on = false; });
    }, !!process.env.QUIET);
    // the two things a player of Nacht has to do that a player of the other game has not, and which the other tests therefore do not know of
    if (process.argv[1].endsWith('play.js')) await p.addInitScript(() => { const tap = (x, y) => { inp.x = inp.sx = x; inp.y = inp.sy = y; inp.down = inp.tap = true; inp.grace = 0; setTimeout(() => { inp.down = false; inp.rel = true; }, 60); }; setInterval(() => {
      const G = window.__G; if (!G || G.state !== 'play' || G.paused) return; if (G.cfg.id === 'parlour') { const d = G.dbg(); if (d.diffs.includes('nacht') && !d.found.nacht && d.diffs.every(k => k === 'nacht' || d.found[k])) tap(12, 12); } if (G.cfg.id === 'lucas' && G.dbg().room === 2) tap(26, 196); }, 900); });
    // and nothing may ask for a picture that Nacht has left out
    await p.addInitScript(() => addEventListener('load', () => { for (const n of new Set(HA.later)) Object.defineProperty(IMG, n, { configurable: true, get() { if (!window.__ask) window.__ask = {}; if (!__ask[n]) { __ask[n] = 1; console.error('asked for ' + n); } } }); }));
    const go = p.goto.bind(p); p.goto = async (u, ...o) => { const r = await go(u.replace(/8765\/(\?|$)/, '8765/nacht.html$1'), ...o); return r; }; return p;
  };
  m.chromium.launch = async (...o) => { const b = await launch(...o), np = b.newPage.bind(b), nc = b.newContext.bind(b); b.newPage = async (...q) => page(await np(...q)); b.newContext = async (...q) => { const c = await nc(...q), cp = c.newPage.bind(c); c.newPage = async (...r) => page(await cp(...r)); return c; }; return b; }; return m;
};

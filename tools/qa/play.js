// Test players for the mini-games. Each plays with a real pointer, from the instructions card to the result.
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/play.js [--slow] [--runs N] [--shots dir] [game ids...]
// --slow plays like somebody who has never held a game before: a second or so of thought before every move, and some mistakes.
// --rough makes stray swipes, taps, key presses, second fingers and pauses for the first twenty seconds. Whatever they do, the game must still come to an end.
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = f => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1]; }, flag = f => { const i = args.indexOf(f); return i >= 0 && !!args.splice(i, 1); };
const SHOTS = opt('--shots'), RUNS = +(opt('--runs') || 1), SLOW = flag('--slow'), ROUGH = flag('--rough');
const sleep = ms => new Promise(r => setTimeout(r, ms)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const think = () => sleep(SLOW ? 700 + Math.random() * 900 : 220 + Math.random() * 160), slipUp = p => SLOW && Math.random() < p;
const BOTS = {
  async teacoffee(p, d) {
    if (d.knock) { await think(); return p.tap(d.PROMPT.x + d.PROMPT.w / 2, d.PROMPT.y + 12); }
    if (!d.asks.length) return sleep(120);
    await think(); d = await p.dbg(); if (d.knock || !d.asks.length) return;
    const k = slipUp(.08) ? 'tea' : d.asks[0], r = d.tray.find(x => x[0] === k)[1]; await p.tap(r.x + r.w / 2, r.y + 20); await sleep(200);
  },
  async yesmama(p, d) {
    await think(); d = await p.dbg(); if (!d.card || d.fly) return;
    const cost = side => d.card[side][1].reduce((s, e, i) => s + (d.g[i] + e - .5) ** 2, 0);
    const left = SLOW && Math.random() < .3 ? Math.random() < .5 : cost(2) < cost(3); await p.tap(left ? 56 : 160, 312); await sleep(500);
  },
  async matchmaking(p, d) {
    const st = d.balls.find(b => b.stranger && !b.sink); if (st && !SLOW) { await p.tap(st.x, st.y); return sleep(200); }
    if (st && Math.random() < .4) { await p.tap(st.x, st.y); return sleep(200); }
    if (d.cool > 0) return sleep(80); await think();
    const same = d.balls.filter(b => !b.stranger && b.tier === d.next && !d.balls.some(o => o !== b && Math.abs(o.x - b.x) < o.r * .8 && o.y < b.y)).sort((a, b) => a.y - b.y)[0];
    const x = same && !slipUp(.25) ? same.x : 24 + Math.random() * 168; await p.drag([[x, 70], [x, 72]]); await sleep(SLOW ? 500 : 900);
  },
  async tableau(p, d) {
    await think();
    if (d.phase === 'look') { const s = d.SPOTS.find(s => s.key && !d.found[s.id]); return s ? p.tap(s.x + s.w / 2, s.y + s.h / 2) : p.tap(177, 12); }
    d = await p.dbg(); if (d.wrongT > 0) return; const live = d.chips.map((c, i) => c && i).filter(i => i !== null && i !== false);
    const i = slipUp(.25) ? live[0] : d.chips.indexOf(d.blanks[d.cur].word); await p.tap(41 + i % 3 * 66, 250 + Math.floor(i / 3) * 26);
  },
  async parlour(p, d) {
    if (d.phase === 'spot') {
      if (d.turning > 0) return sleep(200); await think(); if (SLOW) await sleep(3500 + Math.random() * 3000);
      if (slipUp(.25)) await p.tap(150, 340);
      const k = d.diffs.find(k => !d.found[k]); if (!k) return; const r = d.KINDS[k].r; return p.tap(r.x + r.w / 2, 198 + r.y + r.h / 2);
    }
    const pts = []; for (let x = 30; x < 208; x += 2) pts.push([x, 200]); await p.drag(pts, 25); await sleep(300);
  },
  async meadow(p, d) { // looks a second ahead; the slow one sees later, is slower to move, and now and then does nothing
    const swipe = async (dx, dy) => { await p.down(108, 250); await p.move(108 + dx * 26, 250 + dy * 26); await sleep(25); await p.up(); await sleep(SLOW ? 160 : 20); };
    const T = d.v || 300, near = d.ents.filter(e => !e.decor && e.k !== 'puddle' && e.r > 0 && e.r < T * .95).sort((a, c) => a.r - c.r), JUMP = ['rail', 'log', 'bush', 'sheep', 'still', 'dry', 'ditch'];
    if (d.lesson) { await sleep(SLOW ? 900 : 300); return swipe(...{ side: [d.lane > 0 ? -1 : 1, 0], up: [0, -1], down: [0, 1] }[d.lesson]); }
    const at = (l, e) => e.k === 'bough' || e.k === 'ditch' || (e.k === 'arm' ? l === e.side : Math.abs(e.x - l * d.LANE) < 36), row = near.length ? near.filter(e => e.r < near[0].r + 60) : [];
    const inWay = l => row.find(e => at(l, e)), e = inWay(d.lane);
    if (!e) { // nothing in the way: go where the puddles are
      if (d.air >= 0 || row.length && row[0].r < T * .5) return sleep(15);
      const q = d.ents.filter(e => e.k === 'puddle' && e.r > 40 && e.r < T * .55).sort((a, c) => a.r - c.r)[0]; if (!q) return sleep(15); const l = Math.round(q.x / d.LANE);
      if (l !== d.lane && !inWay(d.lane + Math.sign(l - d.lane))) { if (SLOW) await sleep(260 + Math.random() * 200); return swipe(Math.sign(l - d.lane), 0); } return sleep(15);
    }
    if (e.k === 'gent') { if (e.r > T * .9 && e.n < 2) return sleep(30); if (SLOW) await sleep(300); return swipe(d.lane > 0 ? -1 : d.lane < 0 ? 1 : Math.random() < .5 ? -1 : 1, 0); }
    if (['bough', 'arch', 'arm'].includes(e.k)) { if (e.r > T * (SLOW ? .3 : .22)) return sleep(12); if (slipUp(.12)) return sleep(700); return swipe(0, 1); }
    const free = [-1, 1].map(k => d.lane + k).filter(l => Math.abs(l) <= 1 && !inWay(l));
    if (free.length) { if (SLOW) await sleep(200 + Math.random() * 350); if (slipUp(.12)) return sleep(700); return swipe(free[Math.floor(Math.random() * free.length)] - d.lane, 0); }
    if (JUMP.includes(e.k) && !e.tall) { if (e.r > T * (SLOW ? .38 : .3)) return sleep(12); if (slipUp(.12)) return sleep(700); return swipe(0, -1); }
    return swipe(d.lane > 0 ? -1 : 1, 0);
  },
  async sash(p, d) {
    if (d.phase === 'open') return sleep(200);
    if (d.phase === 'catch') { await think(); await p.tap(112, 170); return; }
    if (d.roots.length) { if (SLOW) await sleep(250); if (slipUp(.2)) return sleep(500); await p.tap(d.roots[0].x, d.roots[0].y + 8); return sleep(60); }
    await think(); const k = slipUp(.2) ? 1 - d.next : d.next, x = [80, 144][k]; let y = 352 - (k ? d.R : d.L); await p.down(x, y); const to = y - 34; while (y > to) { y -= 3; await p.move(x, y); await sleep(SLOW ? 34 : 18); } await p.up(); if (SLOW) await sleep(250);
  },
  async devotions(p, d) {
    const e = d.ENTRIES.find(e => e.ink && !e.done); if (!e) return sleep(200);
    for (const r of e.rects) { await think(); const pts = []; for (let k = 0; k < (SLOW ? 2 : 1); k++) for (let row = 0; row < 2; row++) for (let i = 0; i <= r.w; i += 4) pts.push([row ? r.x + r.w - i : r.x + i, r.y + 3 + row * 6]); await p.drag(pts, SLOW ? 25 : 9); }
    await sleep(300);
  },
  async everybody(p, d) {
    const f = d.FIND.find(f => !d.found[f.id] && (!f.last || d.unlocked)); if (!f) return sleep(200);
    await think(); if (SLOW) await sleep(4000);
    const ty = f.id === 'earring' ? f.y : f.y - f.h * .6;
    for (let k = 0; k < 6; k++) { d = await p.dbg(); const mx = clamp(d.camX - clamp(f.x - 108, 0, 232), -90, 90), my = clamp(d.camY - clamp(ty - 167, 0, 266), -140, 140); if (Math.abs(mx) + Math.abs(my) < 8) break; await p.drag([[108, 170], [108 + mx / 2, 170 + my / 2], [108 + mx, 170 + my]], 40); }
    d = await p.dbg(); await p.tap(f.x - d.camX, ty - d.camY); await sleep(200);
  },
  async lucas(p, d) {
    if (d.phase !== 'you') return sleep(120); await think();
    const idx = [0, 1, 2].filter(i => !d.hand[i].used), forced = d.eight ? idx.find(i => d.hand[i].v === 8) : undefined;
    const beats = (a, b) => d.ribbon && a.v === 'R' ? true : d.ribbon && b.v === 'R' ? false : d.mode === 'low' ? a.v < b.v : a.v > b.v;
    let best = forced; if (best === undefined) {
      if (SLOW) { const w = idx.filter(i => beats(d.hand[i], d.shown)), from = w.length ? w : idx; best = from[Math.floor(Math.random() * from.length)]; } // beats her card if she can, and thinks no further
      else { const next = d.hers[d.trick + 1], val = i => (beats(d.hand[i], d.shown) ? 2 : 0) + (next && idx.some(j => j !== i && beats(d.hand[j], next)) ? 1 : 0); best = idx.sort((a, b) => val(b) - val(a))[0]; }
    }
    await p.tap(60 + best * 48, 320);
  },
  async soup(p, d) {
    if (d.step === 0) {
      await p.down(158, 196); let a = 0; for (let k = 0; k < 900; k++) { d = await p.dbg(); if (d.step) break; if (d.hush > 0) { if (SLOW && d.hush > 3.6) a += .1; else { await sleep(60); continue; } } else a += .16 * (slipUp(.02) ? -d.dir : d.dir); await p.move(108 + 50 * Math.cos(a), 196 + 50 * Math.sin(a)); await sleep(SLOW ? 30 : 12); } return p.up();
    }
    await think();
    if (d.step === 1) { if (d.fishDone) { const b = d.small.find(b => !b.got); return b ? p.tap(b.x, b.y) : null; } const pts = []; for (let x = 66; x <= 172; x += 4) pts.push([x, 207]); return p.drag(pts, 14); }
    if (d.covered) return sleep(200); const off = d.bits.find(b => !b.on); if (!off) return p.tap(108, 290);
    d = await p.dbg(); const b = d.bits.find(b => !b.on); if (b) await p.drag([[b.x, b.y], [(b.x + 108) / 2, (b.y + 206) / 2], [108, 206]], 40);
  },
  async ceremonies(p, d) { if (d.phase === 'stamp') { await sleep(500); return p.tap(108, 270); } if (d.phase !== 'wait') return sleep(80); await think(); if (SLOW) await sleep(1500); const yes = slipUp(.12) ? !d.ok : d.ok; await p.tap(yes ? 58 : 158, 357); await sleep(150); },
};
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let bad = 0;
  const R = (a, b) => a + Math.random() * (b - a);
  const rough = async p => {
    const k = Math.random(), x = R(20, 196), y = R(40, 350);
    if (k < .45) await p.drag(Array.from({ length: Math.ceil(R(2, 9)) }, () => [R(10, 206), R(40, 350)]), R(4, 30));
    else if (k < .7) await p.tap(x, y); else if (k < .8) await p.keyboard.press(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'][Math.floor(R(0, 5))]);
    else if (k < .9) { await p.keyboard.press('Escape'); await sleep(R(20, 300)); await p.keyboard.press('Escape'); await sleep(60); }
    else await p.evaluate(([x, y]) => { const e = (t, id, x, y) => (t.endsWith('up') ? window : cv).dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x * 2, clientY: y * 2, bubbles: true, cancelable: true })); e('pointerdown', 71, x, y); e('pointerdown', 72, 216 - x, y); e('pointermove', 71, x + 30, y); e('pointerup', 71, x, y); setTimeout(() => e('pointerup', 72, 216 - x, y), 60); }, [x, y]);
    if (await p.evaluate(() => __G.paused)) { await p.keyboard.press('Escape'); await sleep(60); }
  };
  const play = async (id, n) => {
    const p = await b.newPage({ viewport: { width: 432, height: 768 } }), errs = []; const err = m => { errs.push(m); bad++; };
    p.on('pageerror', e => err(e.message)); p.on('console', m => m.type() === 'error' && err(m.text())); p.on('requestfailed', r => err('failed ' + r.url())); p.on('response', r => r.status() >= 400 && err(r.status() + ' ' + r.url()));
    p.dbg = () => p.evaluate(() => JSON.parse(JSON.stringify(__G.dbg())));
    p.tap = async (x, y) => { await p.mouse.move(x * 2, y * 2); await p.mouse.down(); await sleep(45); await p.mouse.up(); await sleep(30); };
    p.down = async (x, y) => { await p.mouse.move(x * 2, y * 2); await p.mouse.down(); await sleep(30); return [x, y]; }; p.move = (x, y) => p.mouse.move(x * 2, y * 2); p.up = async () => { await p.mouse.up(); await sleep(30); };
    p.drag = async (pts, ms = 20) => { await p.down(...pts[0]); for (const q of pts.slice(1)) { await p.move(...q); await sleep(ms); } await p.up(); };
    await p.goto('http://localhost:8765/?game=' + id); await p.waitForFunction(() => window.__G, null, { timeout: 60000 }); await sleep(700);
    const by = await p.evaluate(() => { const l = __G.cfg.tips.flatMap(s => wrap(s, 168, { size: 9, italic: true }).concat([''])); const h = 76 + l.length * 11; return Math.round(H / 2 - h / 2) + h - 20; });
    await p.tap(108, by); await sleep(100); let k = 0, st, shot = 0, shots = 0; const t0 = Date.now();
    while ((st = await p.evaluate(() => __G.state)) === 'play' && Date.now() - t0 < 240000) { if (SHOTS && Date.now() - shot > (id === 'meadow' ? 3200 : 2500) && ++shots < 24 && (shot = Date.now())) await p.screenshot({ path: `${SHOTS}/${id}_${n}_${String(shots).padStart(2, '0')}.png` }); k++; if (ROUGH && Date.now() - t0 < 20000 && Math.random() < .5) await rough(p); await BOTS[id](p, await p.dbg()); }
    await sleep(3000); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${id}_${n}_end.png` });
    const r = await p.evaluate(() => ({ s: __G.state, t: __G.t, r: __G.result, m: __G.msg })); if (r.s === 'intro') err('never began');
    console.log(`${id.padEnd(12)} ${r.s.padEnd(5)} ${r.t.toFixed(0).padStart(4)}s  ${r.r ? r.r.n + ' candles: ' + r.r.text : r.m}${errs.length ? '  ERRORS ' + errs.join(' | ') : ''}`); await p.close();
  };
  const jobs = []; for (const id of args.length ? args : Object.keys(BOTS)) for (let n = 0; n < RUNS; n++) jobs.push([id, n]);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await play(...jobs.shift()); }));
  await b.close(); console.log(bad ? bad + ' ERRORS' : 'NO ERRORS'); process.exit(bad ? 1 : 0);
})();

// Test players for the mini-games. Each plays with a real pointer, from the instructions card to the result.
//   --zones, with --shots: outlines whatever may be touched
//   (cd game && python3 -m http.server 8765 &) ; node tools/qa/play.js [--slow] [--runs N] [--shots dir] [game ids...]
// --slow plays like somebody who has never held a game before: a second or so of thought before every move, and some mistakes.
// --from N begins at that room (or course) of the game, and stops at the end of it.
// --phone is the size of a small phone. With --shots the pictures show what somebody holding one would see.
// --rough makes stray swipes, taps, key presses, second fingers and pauses for the first twenty seconds. Whatever they do, the game must still come to an end.
const { chromium } = require('playwright');
const args = process.argv.slice(2), opt = f => { const i = args.indexOf(f); return i < 0 ? null : args.splice(i, 2)[1]; }, flag = f => { const i = args.indexOf(f); return i >= 0 && !!args.splice(i, 1); };
const FROM = opt('--from'), SHOTS = opt('--shots'), RUNS = +(opt('--runs') || 1), SLOW = flag('--slow'), ROUGH = flag('--rough'), PHONE = flag('--phone'), ZONES = flag('--zones'), Z = PHONE ? 360 / 216 : 2;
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
    const same = d.balls.filter(b => !b.stranger && b.tier === d.next.tier && b.sex !== d.next.sex && !d.balls.some(o => o !== b && Math.abs(o.x - b.x) < o.r * .8 && o.y < b.y)).sort((a, b) => a.y - b.y)[0];
    const x = same && !slipUp(.25) ? same.x : 24 + Math.random() * 168; await p.drag([[x, 70], [x, 72]]); await sleep(SLOW ? 500 : 900);
  },
  async tableau(p, d) {
    await think();
    if (d.phase === 'look') { const s = d.SPOTS.find(s => s.key && !d.found[s.id]); return p.tap(...(s ? s.mid : d.TELL)); }
    d = await p.dbg(); if (d.wrongT > 0 || d.cur >= d.blanks.length) return; const live = d.chips.map((c, i) => c ? i : -1).filter(i => i >= 0);
    await p.tap(...d.chipAt[slipUp(.25) ? live[0] : d.chips.indexOf(d.blanks[d.cur].word)]);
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
  async devotions(p, d) { // sees where his round will take him for the next nine seconds, and finds a way about the room that is never in his light
    const q = await p.evaluate(slow => { const d = __G.dbg(), { me, he, r } = d, S = 6, V = 54 * (slow ? .8 : .94), dt = S / V, N = Math.round(9 / dt); if (['read', 'caught', 'enter'].includes(d.phase)) return 'tap'; if (d.phase !== 'play') return null;
      if (he.mode === 'listen' || he.mode === 'stop' && (!slow || he.t > .5)) return null; const goal = d.got ? r.door : r.leaf, fut = []; let x = he.x, y = he.y, i = he.i, k = he.d, path = he.path.map(a => a.slice());
      for (let n = 0; n <= N; n++) { fut.push([x, y]); let left = r.speed * (he.mode === 'come' ? 1.35 : 1) * dt; if (he.mode === 'look') left = 0; while (left > .01) { if (!path.length) { if (he.mode === 'come') break; path = [r.walk[i]]; } const [a, b] = path[0], D = Math.hypot(a - x, b - y), m = Math.min(D, left); if (D > .01) { x += (a - x) / D * m; y += (b - y) / D * m; } left -= m; if (D <= m + .01) { path.shift(); if (!path.length && he.mode !== 'come') { const L = r.walk.length; if (r.loop) i = (i + k + L) % L; else { if (i + k < 0 || i + k >= L) k = -k; i += k; } } if (D < .01) left -= .01; } } }
      const gw = 40, key = (a, b) => b * gw + a, at = c => [me.x + (c % gw - 20) * S, me.y + (Math.floor(c / gw) - 70) * S], ok = new Map(), free = c => { if (!ok.has(c)) { const [a, b] = at(c); ok.set(c, d.free(a, b) && !r.boards.some(q => Math.abs(a - q[0]) < 12 && Math.abs(b - q[1]) < 6)); } return ok.get(c); }, DIR = [0, 1, -1, gw, -gw, gw + 1, gw - 1, -gw + 1, -gw - 1];
      const start = key(20, 70); ok.set(start, true); const far = new Map(), g = []; for (let c = 0; c < gw * 140; c++) { const [a, b] = at(c); if (Math.hypot(a - goal[0], b - goal[1]) < 9 && free(c)) { far.set(c, 0); g.push(c); } } for (let h = 0; h < g.length; h++) for (const o of DIR.slice(1, 5)) { const c = g[h] + o; if (!far.has(c) && free(c)) { far.set(c, far.get(g[h]) + 1); g.push(c); } }
      const safe = (c, n) => { const [a, b] = at(c), [u, v] = fut[n]; return Math.hypot(a - u, (b - v) * 1.12) > r.r + (slow ? 2 : 5); }; let layer = new Map([[start, null]]); const all = [layer]; let end = null, best = 1e9;
      for (let n = 1; n <= N && end === null; n++) { const nx = new Map(); for (const c of layer.keys()) for (const o of DIR) { const e = c + o; if (nx.has(e) || !free(e) || !safe(e, n) && !(n < 5 && !safe(start, 0))) continue; nx.set(e, c); if (far.get(e) === 0) { end = [n, e]; break; } } all.push(nx); layer = nx; if (!nx.size) break; }
      if (end === null) { const n = all.length - 1; if (n < N) return [me.x + (me.x - he.x), me.y + (me.y - he.y)]; for (const c of layer.keys()) { const f = far.get(c) ?? 999; if (f < best) { best = f; end = [n, c]; } } } if (!end) return null; let [n, c] = end; while (n > 2) { c = all[n].get(c); n--; } return c === start ? null : at(c); }, SLOW);
    if (q === 'tap') { if (p.held) { await p.up(); p.held = false; } await sleep(500); return p.tap(108, 300); }
    if (!q) { if (p.held) { await p.up(); p.held = false; } return sleep(60); }
    if (!p.held) { await p.down(...q); p.held = true; } else await p.move(...q); await sleep(SLOW ? 140 : 40);
  },
  async manners(p, d) { // Rosings: does what the band says; when careless, now and then the opposite
    if (d.id !== 'look' && p.held) { await p.up(); p.held = false; } if (d.k !== 'do' || d.z.done || d.z.got || d.z.end || d.z.p) return sleep(50); if (d.id === 'look') { if (!p.held) { await think(); await p.down(108, 250); p.held = true; } return sleep(60); }
    if (d.id === 'wait') { if (slipUp(.02)) await p.tap(108, 324); return sleep(80); } if (d.ot < .1) { await think(); if ((await p.dbg()).k !== 'do') return; }
    const wrong = slipUp(.15), to = { lake: [158, 190, 158, 262], salt: [d.z.x, d.z.y, 60, 172], up: [108, 290, 108, 200], chair: [108, 306, 108, 215] }[d.id];
    if (to) { const [a, b, x, y] = wrong && d.id !== 'salt' ? [60, 250, 160, 252] : to; await p.drag([0, .25, .5, .75, 1].map(u => [a + (x - a) * u, b + (y - b) * u]), 25); return sleep(120); }
    if (d.id === 'win') await p.tap(27 + (wrong ? 3 : d.z.w) * 54, 236); else if (d.id === 'age') await p.tap(170, 268 + (/rather/.test(d.z.b[0]) !== wrong ? 0 : 46)); else if (d.id === 'slip') await p.tap(118, 210); else if (d.id === 'fish') { if (d.z.look === wrong) await p.tap(120, 226); } else if (d.id === 'arm' && d.z.r > .95) await p.tap(wrong ? 104 : 156, 240); return sleep(90);
  },
  async everybody(p, d) {
    const f = d.FIND.find(f => !d.found[f.id] && (!f.last || d.unlocked)); if (!f) return sleep(200);
    await think(); if (SLOW) await sleep(4000); const look = q => { const f = q.FIND.find(g => g.id === (q0 || {}).id) || q.FIND[0]; return [f.x, f.id === 'earring' ? f.y : f.y - f.h * .6]; }, q0 = f;
    for (let k = 0; k < 6; k++) { d = await p.dbg(); const [fx, ty] = look(d), mx = clamp(d.camX - clamp(fx - 108, 0, 232), -90, 90), my = clamp(d.camY - clamp(ty - 167, 0, 266), -140, 140); if (Math.abs(mx) + Math.abs(my) < 26) break; await p.drag([[108, 170], [108 + mx / 2, 170 + my / 2], [108 + mx, 170 + my]], 30); }
    d = await p.dbg(); const [fx, ty] = look(d); await p.tap(fx - d.camX, ty - d.camY); await sleep(200);
  },
  async lucas(p, d) {
    if (['news', 'again', 'after'].includes(d.phase)) { await sleep(SLOW ? 1800 : 500); return p.tap(108, 330); } if (d.phase !== 'you') return sleep(120); await think();
    const idx = [0, 1, 2].filter(i => !d.hand[i].used), forced = d.eight ? idx.find(i => d.hand[i].v === 8) : undefined;
    const beats = (a, b) => d.ribbon && a.v === 'R' ? true : d.ribbon && b.v === 'R' ? false : d.mode === 'low' ? a.v < b.v : a.v > b.v;
    let best = forced; if (best === undefined) {
      if (SLOW) { const w = idx.filter(i => beats(d.hand[i], d.shown)), from = w.length ? w : idx; best = from[Math.floor(Math.random() * from.length)]; } // beats her card if she can, and thinks no further
      else { const next = d.hers[d.trick + 1], val = i => (beats(d.hand[i], d.shown) ? 2 : 0) + (next && idx.some(j => j !== i && beats(d.hand[j], next)) ? 1 : 0); best = idx.sort((a, b) => val(b) - val(a))[0]; }
    }
    await p.tap(...d.handAt[best]);
  },
  async soup(p, d) {
    if (d.over) return sleep(100);
    if (d.step < d.soups) {
      if (d.want.length) { await think(); if (slipUp(.1)) await p.tap(...Object.values(d.jars[0]).slice(1)); const j = d.jars.find(j => j.n === d.want[0]); await p.tap(j.x, j.y); return sleep(150); }
      const at = a => [108 + 44 * Math.cos(a), 184 + 44 * Math.sin(a)]; let a = Math.random() * 6; await p.down(...at(a)); const s0 = d.step;
      for (let k = 0; k < 900; k++) { d = await p.dbg(); if (d.step !== s0 || d.over || d.want.length) break; if (d.hush > 0) { if (SLOW && k % 60 < 7) a += .1; else { await sleep(60); continue; } } else a += .16 * (slipUp(.02) ? -d.dir : d.dir); await p.move(...at(a)); await sleep(SLOW ? 30 : 12); } return p.up();
    }
    await think(); const f = d.fish;
    if (f) { if (d.drawn) { d = await p.dbg(); const b = d.small.find(b => !b.got && !b.dip); return b ? p.tap(b.x, b.y) : sleep(100); } const q = d.bare ? d.pull : d.peel, from = (f.from > 0 ? f.head : f.tail) + (f.tail - f.head) * f.from * q, len = (f.tail - f.head) * f.from * (1 - q), pts = []; for (let i = 0; i <= 26; i++) pts.push([from + len * i / 25, f.sy]); return p.drag(pts, SLOW ? 60 : 40); }
    if (d.covered) return sleep(200); d = await p.dbg(); const b = d.bits.find(b => !b.on); if (!b) return p.tap(...d.COVER);
    const n = d.bits.indexOf(b), to = [108 + Math.cos(n) * 12, 192 + Math.sin(n) * 12]; await p.drag([[b.x, b.y], [(b.x + to[0]) / 2, (b.y + to[1]) / 2], to], 40);
  },
  async needle(p, d) {
    if (d.look > 0 || d.goal < 0 || d.cd > 0 || d.walking) return sleep(60); await think(); d = await p.dbg(); if (d.goal < 0 || d.walking || d.look > 0) return;
    if (d.on === d.goal) { await p.tap(d.BTN.x + 50, d.BTN.y + 15); return sleep(200); } if (d.on >= 0 && slipUp(.12)) return p.tap(d.BTN.x + 50, d.BTN.y + 15);
    if (!d.next) return sleep(80); let [x, y] = d.next; if (slipUp(.15)) [x, y] = [y, x]; const l = Math.hypot(x, y); await p.tap(d.sx + x / l * 34, d.sy - 12 + y / l * 34); await sleep(120);
  },
  async reel(p, d) {
    const h = d.notes.find(n => n.c === 'H'); if (h && !h.done && h.at < .1) { if (!p.held) { if (SLOW) await sleep(400); await p.down(108, 300); p.held = true; if (slipUp(.5)) { await sleep(1200); await p.up(); await sleep(450); await p.down(108, 300); } } return sleep(40); } if (p.held) { await p.up(); p.held = false; }
    const n = d.notes.find(n => !n.done && n.at > .02 && n.c !== 'H'); if (!n) return sleep(40); if (n.at > .25) return sleep(Math.min(400, (n.at - .2) * 1000));
    await sleep(Math.max(0, n.at * 1000 - 45 + (SLOW ? (Math.random() - .5) * 300 : (Math.random() - .5) * 90))); const c = slipUp(.06) ? 'L' : n.c === 'R' ? 'R' : 'L'; await p.tap(c === 'L' ? 40 : 176, 330);
  },
  async sitting(p, d) {
    if (d.ink < .06 && d.dip <= 0 && d.v !== 'there' && !(d.v === 'near' && d.vt > .5)) { if (p.held) await p.up(); p.held = false; if (SLOW) await think(); await p.tap(...d.INK.at); return sleep(80); } // the pen is dry
    const stop = d.v === 'there' || d.v === 'near' && d.vt > (SLOW ? .9 : .7); if (stop && p.held) { if (SLOW) await sleep(Math.random() * 450); await p.up(); p.held = false; } else if (!stop && !p.held) { await think(); if ((await p.dbg()).v !== 'there') { await p.down(108, 280); p.held = true; } } return sleep(30);
  },
  async corner(p, d) { if (d.phase !== 'answer') return sleep(80); await sleep(SLOW ? 600 : 260); const k = slipUp(.09) ? (d.seq[d.got] + 1) % 4 : d.seq[d.got], o = d.THINGS[k]; await p.tap(o.x, o.y - 8); },
  async lamp(p, d) {
    const c = d.them.filter(c => c.k === 'lane' || c.k === 'rise').sort((a, b) => (a.k === 'rise' ? 0 : 1) - (b.k === 'rise' ? 0 : 1) || a.y - b.y)[0], col = d.col && (d.col.k === 'in' || d.col.t > (SLOW ? 1.5 : 1.1));
    if ((col || !c) && p.held) { await p.up(); p.held = false; return sleep(50); } if (col || !c) return sleep(60);
    if (SLOW) { c.x += (Math.random() - .5) * 26; c.y += (Math.random() - .5) * 26; } const tall = 44 + 22 * clamp((c.y - 286) / 60, 0, 1), at = [c.x, c.y - tall * .5 + 6]; if (!p.held) { await think(); await p.down(...at); p.held = true; } else await p.move(...at); return sleep(SLOW ? 420 : 50);
  },
  async ceremonies(p, d) { if (d.phase === 'stamp' || d.phase === 'news') { await sleep(SLOW ? 1500 : 600); return p.tap(108, 200); } if (d.phase !== 'wait') return sleep(80); await think(); if (SLOW) await sleep(1500); if (d.masked && d.looks && Math.random() < .15) { await p.tap(172, 25); return sleep(300); } const yes = slipUp(.12) ? !d.ok : d.ok; await p.tap(yes ? 58 : 158, 362); await sleep(150); },
  async sea(p, d) {
    if (d.k === 'walk') { if (!d.things.length) return sleep(80); await think(); d = await p.dbg(); const q = d.things[0]; if (q && !slipUp(.2)) await p.tap(q[1], q[2]); return sleep(250); }
    if (d.k === 'house') { if (d.bell) { await think(); await p.tap(...d.bell); } return sleep(120); }
    if (d.k === 'run') { if (d.next < 44 && d.next > 0 && !d.jt) { if (SLOW) await sleep(Math.random() * 260); await p.tap(108, 300); return sleep(250); } return sleep(16); } return sleep(80);
  },
  async plan(p, d) { // draws the paper about until the pieces meet
    if (d.k === 'found') { await think(); await sleep(300); await p.tap(112, 200); return sleep(400); } if (d.k !== 'look') return sleep(80); await think(); d = await p.dbg(); if (d.k !== 'look') return;
    const sl = slipUp(.3) ? 18 : 0, x = clamp((d.at[0] - d.d[0]) / .8 + sl, -80, 80), y = clamp((d.at[1] - d.d[1]) / .8 - sl, -90, 90), N = SLOW ? 24 : 12; await p.down(108, 180); for (let q = 1; q <= N; q++) { await p.move(108 + x * q / N, 180 + y * q / N); await sleep(30); } await sleep(450); await p.up(); return sleep(150);
  },
  async pane(p, d) { // leads the crack by looking a little way ahead of it
    if (d.k === 'away') { if (p.held) { p.held = false; await p.up(); } await think(); await p.down(108, 190); for (let q = 1; q < 8; q++) { await p.move(108, 190 + q * 9); await sleep(25); } await p.up(); return sleep(200); }
    if (d.k !== 'run') { if (p.held) { p.held = false; await p.up(); } return sleep(80); }
    const [x0, y0, x1, y1] = d.A, body = []; for (let q = d.pts.length - 1, L = 0; q > 0; q--) { L += 4.2; if (L > 22 && L < d.len + 8) body.push(d.pts[q]); }
    let best = null, bs = -1e9; for (let a = -8; a < 8; a++) { const an = d.ang + a * Math.PI / 8; let s = -Math.abs(a) * .5; for (let r = 6; r < 60; r += 5) { const x = d.hx + Math.cos(an) * r, y = d.hy + Math.sin(an) * r; if (x < x0 + 8 || x > x1 - 8 || y < y0 + 8 || y > y1 - 8 || d.chips.some(c => Math.hypot(c[0] - x, c[1] - y) < 12) || body.some(b => Math.hypot(b[0] - x, b[1] - y) < 5)) { s -= (62 - r); break; } } if (d.glint) s -= Math.hypot(d.hx + Math.cos(an) * 20 - d.glint[0], d.hy + Math.sin(an) * 20 - d.glint[1]) * .15; if (s > bs) { bs = s; best = an; } }
    if (SLOW) best += (Math.random() - .5) * .3;
    const at = [clamp(d.hx + Math.cos(best) * 40, 4, 212), clamp(d.hy + Math.sin(best) * 40, 4, 380)]; if (!p.held) { p.held = true; await p.down(...at); } else await p.move(...at); return sleep(SLOW ? 140 : 40);
  },
  async fishing(p, d) {
    if (d.k !== 'play' && p.held) { p.held = false; await p.up(); } if (d.k === 'aim') { if (d.t < .7) return sleep(60); await think(); return p.tap(d.lake[1][0], Math.min(250, d.lake[1][1])); }
    if (d.k === 'wait') { if (slipUp(.004)) await p.tap(108, 220); return sleep(50); } if (d.k === 'bite') { await sleep(SLOW ? 750 : 260); return p.tap(100, 220); } if (d.k === 'land') { if (d.t > 1.5) await p.tap(108, 220); return sleep(150); } if (d.k !== 'play') return sleep(60);
    if (SLOW) await sleep(110); const up = d.i === 4 ? !d.let_ : d.net + d.size / 2 + d.nv * .28 < d.pos; if (up !== !!p.held) { p.held = up; if (up) await p.down(108, 280); else await p.up(); } return sleep(20);
  },
  async pails(p, d) { // rides on out of the water, and goes into it only when he has just begun to walk
    if (d.wild) { if (p.held) { p.held = false; await p.up(); } if (d.k === 'wild' && !(d.jt > 0) && d.next < (SLOW ? 40 + Math.random() * 30 : 54) && !slipUp(.05)) await p.tap(108, 280); return sleep(15); }
    const go = d.k === 'ride' && (d.wet >= 0 || d.edge > 14 || d.mood === 'walk' && d.mt < (SLOW ? 1.4 : .9)); if (SLOW && !!p.held !== go) await sleep(200 + Math.random() * 250);
    if (go !== !!p.held) { p.held = go; if (go) await p.down(150, 300); else await p.up(); } return sleep(25);
  },
  async below(p, d) { // goes the way the laugh comes from, by guess, as somebody would who can only hear it; and takes the pile that shook last
    if (d.fl === 2) { if (d.k === 'free') { await think(); return p.tap(clamp(d.press[0], 6, 210), d.press[1]); } return sleep(120); }
    if (d.fl === 3) { if (d.k !== 'pick') return sleep(60); await think(); d = await p.dbg(); if (d.k !== 'pick' || !d.want) return; if (slipUp(.2)) return p.tap(40 + Math.random() * 136, 60 + Math.random() * 280); return p.tap(...d.want); }
    const to = async g => { d = await p.dbg(); await p.tap(clamp(g - d.camX, 6, 210), d.floor - d.camY + 4); await sleep(250); };
    if (d.k === 'free') { await think(); p.far = 0; return to(40 + Math.random() * 180); } if (d.k !== 'hear') return sleep(80); await sleep(SLOW ? 1100 : 500); d = await p.dbg(); if (d.k !== 'hear') return;
    const e = d.src - d.glass, a = Math.abs(e); return to(d.glass + Math.sign(e) * (a > 95 ? 85 + Math.random() * 50 : a > 42 ? 40 + Math.random() * 45 : 14 + Math.random() * 24));
  },
  async quarter(p, d) { // Snap: two cards the same, and be quicker than the gloves
    if (d.k === 'papa') { if (d.t < 1.2) return sleep(100); await think(); return p.tap(...d.bonnet); }
    if (d.k === 'pair') { await sleep(SLOW ? 1050 : 420); d = await p.dbg(); return d.k === 'pair' ? p.tap(108, 285) : 0; } if (d.k === 'deal' && d.tops[0] && d.tops[1] && slipUp(.03)) return p.tap(108, 285); return sleep(50);
  },
  async shoot(p, d) { // one shot to see which way he misses, and then as far on the other side of the bird
    const b = d.bird; if (d.done || d.reload > 0 || !b || !b.alive || b.mode === 'off' || b.t < 1.2 || b.x < 24 || b.x > 192 || (!['fly', 'hang'].includes(b.mode) && !b.sat)) return sleep(60);
    if (SLOW) await sleep(500); d = await p.dbg(); if (!d.bird || !d.bird.alive || d.bird.mode === 'off') return; const q = d.bird, wild = !d.shots || slipUp(.2);
    await p.tap(clamp(q.x + q.vx * .22 - (wild ? 0 : d.off[0]), 6, 210), clamp(q.y - (wild ? 0 : d.off[1]), 26, 258)); await sleep(SLOW ? 1500 : 300);
  },
  async shutup(p, d) { // does whatever the hand would shew him to do
    const w = d.want; if (!w) return sleep(60); await think(); if (SLOW) await sleep(400); d = await p.dbg(); const q = d.want; if (!q || q.k !== w.k) return;
    if (q.k === 'tap') return p.tap(...q.at);
    if (q.k === 'hold') return p.drag([q.at, [q.at[0] + 1, q.at[1]], ...Array(slipUp(.25) ? 2 : 6).fill(q.at)], 70);
    const pts = []; if (q.k === 'circle') { const n = slipUp(.4) ? 10 : 22; for (let k = 0; k <= n; k++) pts.push([q.at[0] + q.r * Math.cos(k / 14 * 6.283), q.at[1] + q.r * Math.sin(k / 14 * 6.283)]); return p.drag(pts, SLOW ? 75 : 45); }
    if (q.turn) { for (let k = 0; k <= 12; k++) { const a = .7 - k / 12 * 1.9; pts.push([q.turn[0] + 62 * Math.cos(a), q.turn[1] + 62 * Math.sin(a)]); } return p.drag(pts, SLOW ? 60 : 35); }
    const n = SLOW ? 16 : 10, m = slipUp(.2) ? .5 : 1; for (let k = 0; k <= n; k++) pts.push([q.a[0] + (q.b[0] - q.a[0]) * k / n * m, q.a[1] + (q.b[1] - q.a[1]) * k / n * m]); await p.drag(pts, d.id === 'bolts' ? 60 : 40);
  },
  async carriage(p, d) { // lets in whoever ought to be let in, and shuts it upon whoever is plainly wrong, or is in already
    if (d.phase === 'sat') { await sleep(SLOW ? 3500 : 2300); return p.tap(108, 200); } if (d.phase !== 'wait') return sleep(60);
    const one = d.F.find(f => f.kind === 'one'), wrong = d.F.find(f => f.kind !== 'one' && f.u > (f.kind === 'twin' ? .55 : .72)); if (one) { if (slipUp(.004)) await p.tap(...d.btn); return sleep(60); }
    if (d.stop.who && d.seat[d.stop.who] === 'out') return sleep(60); if (d.F.length && !wrong && !d.stop.who) return sleep(60);
    if (slipUp(.12)) return sleep(1500); await sleep(SLOW ? 900 + Math.random() * 500 : 350); return p.tap(...d.btn);
  },
  async shadow(p, d) { // out of whatever darkens, to the nearest strip that is light
    if (d.k === 'laugh') { await think(); return p.tap(...d.laugh); }
    const at = clamp(Math.round((d.ex - 40) / 34), 0, 4), bad = c => d.cols[c] === 'warn' || d.cols[c] === 'down'; if (d.k !== 'talk' || !bad(at)) return sleep(50);
    if (SLOW) await sleep(280 + Math.random() * 250); const to = [0, 1, 2, 3, 4].filter(c => !bad(c)).sort((a, b) => Math.abs(a - at) - Math.abs(b - at))[0]; if (to === undefined) return sleep(50);
    await p.drag([[40 + at * 34, 300], [40 + to * 34, 300]]); await sleep(120);
  },
  async inattentive(p, d) {
    if (d.kit === 'ask') { await think(); return p.tap(d.kx, d.ky); } const e = d.ents[0]; if (!e || e.self || e.r > (SLOW ? 500 : 800)) return sleep(70);
    if (slipUp(.1)) return sleep(1800); if (SLOW) await sleep(350); d = await p.dbg(); const q = d.ents[0]; if (q && !q.self) await p.tap(clamp(q.x, 4, 212), clamp(q.y, 24, 370)); await sleep(120);
  },
  async room(p, d) { // when the hand has gone by, two who stand near one another
    if (d.tired) { await think(); return p.tap(...d.tired); } if (d.k !== 'play' || d.P.some(q => q[4] === 'walk')) return sleep(80); const by = i => d.P.find(q => q[0] === i), tap = q => p.tap(q[2], q[3] - 15), one = async (a, b) => { await tap(a); await sleep(SLOW ? 900 : 250); await tap(b); await sleep(200); };
    if (d.n < 2) { await think(); return one(by('bingley'), by('jane')); }
    if (by('goulding')[4] !== 'pair' && d.heard >= 3 && !by('goulding')[5] && !by('lady3')[5]) return one(by('goulding'), by('lady3'));
    const free = d.P.filter(q => q[4] === 'down' && !['goulding', 'lady3', 'bingley', 'jane'].includes(q[0])), side = Math.sign(d.sweep) || 1, far = q => { const a = Math.atan2(q[3] - 14 - 124, q[2] - 72); return (a - d.ang) * side; }; // how far the hand has to go to come to him
    let best = null; for (const a of free.filter(q => q[1])) for (const b of free.filter(q => !q[1])) { const w = Math.hypot(a[2] - b[2], a[3] - b[3]), s = Math.min(far(a), far(b)); if (s > -.12 && s < .5 + w / 160) continue; if (!best || w < best[2]) best = [a, b, w]; }
    if (!best) return sleep(80); await one(best[0], best[1]);
  },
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
    const p = await b.newPage({ viewport: PHONE ? { width: 360, height: 640 } : { width: 432, height: 768 }, deviceScaleFactor: PHONE ? 2 : 1 }), errs = []; const err = m => { errs.push(m); bad++; };
    p.on('pageerror', e => err(e.message)); p.on('console', m => m.type() === 'error' && err(m.text())); p.on('requestfailed', r => err('failed ' + r.url())); p.on('response', r => r.status() >= 400 && err(r.status() + ' ' + r.url()));
    p.dbg = () => p.evaluate(() => JSON.parse(JSON.stringify(__G.dbg())));
    p.tap = async (x, y) => { await p.mouse.move(x * Z, y * Z); await p.mouse.down(); await sleep(45); await p.mouse.up(); await sleep(30); };
    p.down = async (x, y) => { await p.mouse.move(x * Z, y * Z); await p.mouse.down(); await sleep(30); return [x, y]; }; p.move = (x, y) => p.mouse.move(x * Z, y * Z); p.up = async () => { await p.mouse.up(); await sleep(30); };
    p.drag = async (pts, ms = 20) => { await p.down(...pts[0]); for (const q of pts.slice(1)) { await p.move(...q); await sleep(ms); } await p.up(); };
    await p.goto('http://localhost:8765/?game=' + id); await p.waitForFunction(() => window.__G, null, { timeout: 60000 }); await sleep(700);
    if (ZONES) await p.evaluate(() => { // what may be touched, outlined over the picture of it: to see whether the one is upon the other
      let Z = [], last = []; const t0 = tapIn, r0 = inRect, raf = window.requestAnimationFrame.bind(window); tapIn = r => { Z.push([r.x, r.y, r.w, r.h, '#0ff']); return t0(r); }; inRect = (x, y, r) => { Z.push([r.x, r.y, r.w, r.h, '#f0f']); return r0(x, y, r); };
      const over = () => { ctx.save(); ctx.setTransform(K, 0, 0, K, OX, OY); ctx.lineWidth = .7; for (const [x, y, w, h, c] of Z.length ? (last = Z) : last) { ctx.strokeStyle = c; ctx.strokeRect(x, y, w, h); ctx.beginPath(); ctx.moveTo(x + w / 2 - 3, y + h / 2); ctx.lineTo(x + w / 2 + 3, y + h / 2); ctx.moveTo(x + w / 2, y + h / 2 - 3); ctx.lineTo(x + w / 2, y + h / 2 + 3); ctx.stroke(); } Z = []; ctx.restore(); };
      window.requestAnimationFrame = f => raf(t => { f(t); over(); }); });
    const by = await p.evaluate(() => __G.beginAt[1]);
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${id}_${n}_00.png` }); await p.tap(108, by); await sleep(100); if (await p.evaluate(() => __G.state === 'intro')) { await sleep(900); await p.tap(108, by); await sleep(100); } if (FROM !== null) await p.evaluate(n => __G.dbg(+n), FROM); let k = 0, st, shot = 0, shots = 0; const t0 = Date.now();
    while ((st = await p.evaluate(() => __G.state)) === 'play' && Date.now() - t0 < (id === 'needle' ? 420000 : 240000)) { if (SHOTS && Date.now() - shot > (id === 'meadow' ? 3200 : 2500) && ++shots < 24 && (shot = Date.now())) await p.screenshot({ path: `${SHOTS}/${id}_${n}_${String(shots).padStart(2, '0')}.png` }); k++; if (ROUGH && Date.now() - t0 < 20000 && Math.random() < .5) await rough(p); if (ROUGH && p.held && !await p.evaluate(() => inp.down)) { await p.mouse.up(); p.held = false; } const d = await p.dbg(), at = d.room ?? d.step ?? d.idx; if (FROM !== null && at !== undefined && at !== +FROM) break; await BOTS[id](p, d); }
    await sleep(3000); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${id}_${n}_end.png` });
    const r = await p.evaluate(() => ({ s: __G.state, t: __G.t, r: __G.result, m: __G.msg, log: __G.log })); if (r.s === 'intro') err('never began'); if (r.s === 'play' && FROM === null) err('never came to an end');
    if (r.log) console.log('  ' + r.log.join(' | ')); console.log(`${id.padEnd(12)} ${r.s.padEnd(5)} ${r.t.toFixed(0).padStart(4)}s  ${r.r ? r.r.n + ' candles: ' + r.r.text : r.m}${errs.length ? '  ERRORS ' + errs.length + ': ' + [...new Set(errs)].join(' | ') : ''}`); await p.close();
  };
  const jobs = []; for (const id of args.length ? args : Object.keys(BOTS).filter(k => k !== (/on_nacht/.test(process.env.NODE_OPTIONS || '') ? 'carriage' : 'shutup'))) for (let n = 0; n < RUNS; n++) jobs.push([id, n]);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await play(...jobs.shift()); }));
  await b.close(); console.log(bad ? bad + ' ERRORS' : 'NO ERRORS'); process.exit(bad ? 1 : 0);
})();

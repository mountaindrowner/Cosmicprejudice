// Chapter VI: The Needle. Something is going about in the drains of Meryton on market-day. The compass, in the corner, points to it across the houses;
// Mr. Wickham goes the way he is sent at every corner, and must put his heel on the right grating before the next person walks over it.
// The town is tools/make_town.py: SX and SY are the middles of its streets.
'use strict';
GAMES.needle = onWin => {
  const SX = [52, 164, 276, 388], SY = [134, 252, 370, 488, 606], WW = 440, WH = 660, SQ = { x: 220, y: 435 }, PACE = 64;
  // the corners (0-19), the ten gratings (20-29), and the great one in the square (30)
  const N = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) N.push({ x: SX[c], y: SY[r], to: [] });
  const join = (a, b) => { N[a].to.push(b); N[b].to.push(a); };
  const IRONS = ['H00', 'H20', 'V10', 'V31', 'H11', 'V01', 'H22', 'V03', 'H13', 'H24'], GR = [], LINKS = [];
  const g0 = new Map(); IRONS.forEach(k => { const c = +k[1], r = +k[2], H_ = k[0] === 'H', n = N.push({ x: H_ ? (SX[c] + SX[c + 1]) / 2 : SX[c], y: H_ ? SY[r] : (SY[r] + SY[r + 1]) / 2, to: [], iron: true, shake: 0, hit: 0 }) - 1; g0.set(k, n); GR.push(n); });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) for (const k of ['H', 'V']) { if (k === 'H' ? c === 3 : r === 4) continue; const a = r * 4 + c, b = k === 'H' ? a + 1 : a + 4, g = g0.get(k + c + r); if (g !== undefined) { join(a, g); join(g, b); } else { join(a, b); LINKS.push({ k, a, b, x: (N[a].x + N[b].x) / 2, y: (N[a].y + N[b].y) / 2 }); } }
  const GREAT = N.push({ ...SQ, to: [], iron: true, shake: 0, hit: 0 }) - 1, ROUND = [9, 10, 13, 14];
  const shut = new Map(); // links that are stopped up: 'a-b' to { k: 'stall' or 'house', x, y, t }
  const lk = (a, b) => Math.min(a, b) + '-' + Math.max(a, b), open = (a, b) => !shut.has(lk(a, b)), far = (a, b) => Math.hypot(N[a].x - N[b].x, N[a].y - N[b].y);
  function reach(from) { const D = { [from]: 0 }, P = {}, Q = [from]; while (Q.length) { Q.sort((a, b) => D[a] - D[b]); const a = Q.shift(); for (const b of N[a].to) { const d = D[a] + far(a, b); if (open(a, b) && (D[b] === undefined || d < D[b] - .1)) { D[b] = d; P[b] = a; Q.push(b); } } } return { D, P }; }
  const route = (a, b) => { const { P } = reach(a), l = [b]; while (l[0] !== a && P[l[0]] !== undefined) l.unshift(P[l[0]]); return l[0] === a ? l : null; };

  // n: how many to be stopped; T: how long before somebody is over it
  const WAVES = [
    { n: 1, T: 30, news: ['Which way?', 'The RED end points to it. TAP the street he should take.'] },
    { n: 2, T: 21, stalls: 3, news: ['It is market-day.', 'Stalls stand across some of the streets. Go ROUND them.'] },
    { n: 2, T: 21, stalls: 3, dark: true, moves: true, news: ['The light has failed.', 'And it may MOVE. Keep an eye upon the needle.'] },
    { n: 3, T: 19, stalls: 2, house: true, news: ['The streets are being altered.', 'There is a house there which was not there on Monday.'] },
  ];
  const TOTAL = WAVES.reduce((s, w) => s + w.n, 0), WHO = [['mrslong', 'Mrs. Long'], ['jones', 'Mr. Jones'], ['kitty', 'Kitty'], ['sirw', 'Sir William'], ['char', 'Charlotte'], ['goulding', 'Mr. Goulding'], ['lydia', 'Lydia'], ['collins', 'Mr. Collins']].filter(w => Guests.ids.includes(w[0]));
  const CROWD = ['gent1', 'lady1b', 'gent2b', 'lady3', 'gent3', 'lady4', 'lady1d', 'gent1b', 'lady3c', 'gent2', 'partner', 'lady2', 'gent3b', 'lady1c'].filter(i => Guests.ids.includes(i));
  let G0 = null, said = -9, talk = null, wave = 0, left = 0, it = null, gap = 9, news = 0, look = 0, needle = -1.2, prey = null, who = 0, folk = [], puffs = [], clean = 0, struck = 0, run = 0, cd = 0, dark = 0, end = null, tick = 0, dirs = [], moved = 0;
  const wick = { at: 13, to: null, k: 0, x: N[13].x, y: N[13].y, next: null, dir: 'S', w: 0, stamp: 0 }, view = { x: 220, y: 330, z: .49 };
  const speak = (s, wait = 6) => { const v = AU.voice && !AU.voice.done(); if (G0.t - said > wait && !v && sayLine(s)) said = G0.t; };
  const says = (who, s) => { AU.stopVoice(); const v = sayLine(s); said = G0.t; talk = { who, s, t: 0, dur: v ? v.dur : 2.5 }; };
  const puff = (x, y) => puffs.push({ x, y, t: 0 });
  // ---------- people going about: each from corner to corner, never turning back if there is anywhere else to go ----------
  const person = (id, at, v) => ({ id, a: at, b: null, k: 0, x: N[at].x, y: N[at].y, v, w: rnd(1), off: rnd(-8, 8), dir: 'S', was: -1 });
  function go(f, dt, plan) {
    if (f.held > 0) { f.held -= dt; return false; }
    if (f.b === null) { let b; if (plan) b = plan.shift(); else { const l = N[f.a].to.filter(n => open(f.a, n) && n !== GREAT), m = l.filter(n => n !== f.was); b = pick(m.length ? m : l); } if (b === undefined) return true; f.b = b; f.k = 0; }
    const A = N[f.a], B = N[f.b], d = Math.hypot(B.x - A.x, B.y - A.y) || 1; f.k += f.v * dt / d; f.w += dt * f.v / 15; f.dir = Guests.quarter(B.x - A.x, B.y - A.y);
    if (f.k >= 1) { f.was = f.a; f.a = f.b; f.b = null; f.k = 0; }
    const q = f.b === null ? 1 : f.k, side = Math.abs(B.x - A.x) > Math.abs(B.y - A.y), P = f.b === null ? N[f.a] : A; f.x = f.b === null ? P.x : lerp(A.x, B.x, q); f.y = f.b === null ? P.y : lerp(A.y, B.y, q); f.ox = lerp(f.ox || 0, side ? 0 : f.off, Math.min(1, dt * 3)); f.oy = lerp(f.oy || 0, side ? f.off * .7 : 0, Math.min(1, dt * 3)); return false;
  }
  // ---------- each bout ----------
  function setStalls(n) {
    shut.clear(); const l = [...LINKS].sort(() => Math.random() - .5);
    for (const q of l) { if (shut.size >= n) break; if (q.a === wick.at || q.b === wick.at || q.k === 'V' && q.a % 4 % 3 === 0) continue; if (q.k === 'H' && q.a === 9) continue; shut.set(lk(q.a, q.b), { k: 'stall', x: q.x, y: q.y, t: 0 }); if (Object.keys(reach(wick.at).D).length < 30) shut.delete(lk(q.a, q.b)); }
  }
  function begin(i) { wave = i; left = WAVES[i].n; it = null; prey = null; setStalls(WAVES[i].stalls || 0); news = 4.6; look = 3.4; gap = 3; if (i) AU.sfx('page', .5); }
  function send() {
    const w = WAVES[wave], here = wick.to === null ? wick.at : wick.to; let D = reach(here).D; const last = it ? it.g : -1;
    if (w.house) { // a house, in the way
      for (const [k, s] of shut) if (s.k === 'house') { shut.delete(k); puff(s.x, s.y + 30); }
      D = reach(here).D;
    }
    const lo = wave ? 200 : 110, hi = wave ? 470 : 240, l = GR.filter(g => g !== last && g !== here && D[g] >= lo && D[g] <= hi), g = pick(l.length ? l : GR.filter(g => g !== last && g !== here));
    if (w.house) { const p = route(here, g) || [], c = []; for (let i = 0; i + 1 < p.length; i++) { const q = LINKS.find(q => q.k === 'V' && lk(q.a, q.b) === lk(p[i], p[i + 1])); if (q && !(wick.to !== null && lk(wick.at, wick.to) === lk(q.a, q.b))) c.push(q); }
      for (const q of c.reverse()) { const k = lk(q.a, q.b); shut.set(k, { k: 'house', x: q.x, y: q.y + 36, t: 0 }); if (Object.keys(reach(here).D).length < 30) { shut.delete(k); continue; } AU.sfx('rumble', .5, 1.3); AU.sfx('chairscrape', .5, .5); shake(1.2, .6); folk = folk.filter(f => !(f.b !== null && lk(f.a, f.b) === k)); break; } }
    it = { g, t: 0 }; moved = 0; const T = w.T * G0.kind, id = WHO[who++ % WHO.length], R = reach(g), s = Object.keys(R.D).map(Number).filter(n => n < 20 && far(n, g) > 60).sort((a, b) => R.D[b] - R.D[a]); let from = s[0]; for (const n of s) if (R.D[n] / T <= 27) { from = n; break; }
    const path = route(from, g).slice(1); prey = { f: person(id[0], from, 0), name: id[1], path, d: R.D[from], T, t: 0 }; prey.f.v = prey.d / T; AU.sfx('drycrack', .4, .7);
  }
  // only to a grating that he can still be brought to first, with three seconds in hand
  function inTime(g, d) { const f = prey.f, at = f.b === null ? f.a : f.b, L = reach(g).D[at]; return L !== undefined && L / clamp(L / Math.max(9, prey.T - prey.t), 9, 30) > d / PACE + 3; }
  function shift() { // it has changed its mind
    const here = wick.to === null ? wick.at : wick.to, D = reach(here).D, l = GR.filter(g => g !== it.g && g !== here && D[g] > 110 && D[g] < 340 && inTime(g, D[g])); if (!l.length) return; moved = 1; it.g = pick(l); const f = prey.f, at = f.b === null ? f.a : f.b, p = route(at, it.g); if (p) { prey.path = p.slice(1); const L = reach(it.g).D[at] || 100; f.v = clamp(L / Math.max(9, prey.T - prey.t), 9, 30); prey.t = prey.T - L / f.v; }
    AU.sfx('hush', .5, 1.4); pop('It has moved.', wick.x === undefined ? W / 2 : W / 2, 120, '#ffd27a', 1.4);
  }
  const at = () => wick.to === null && N[wick.at].iron ? wick.at : -1; // the grating he stands on
  const scr = (x, y) => [W / 2 + (x - view.x) * view.z, MID + (y - view.y) * view.z], MID = 158;
  // ---------- the heel ----------
  function stamp(G) {
    const g = at(); if (g < 0 || cd > 0) return; wick.stamp = .3; AU.sfx('stamp', .9, .9); shake(1.4, .16); N[g].hit = .3; puff(N[g].x, N[g].y + 3); const [sx, sy] = scr(N[g].x, N[g].y - 44);
    if (end) { if (g === GREAT) thump(G, sx, sy); return; }
    if (it && it.g === g) {
      const p = prey ? prey.t / prey.T : 0, early = p < .74, w = early ? pick(['Good morning to you.', 'Not to-day, I thank you.', 'Smartly done.', 'Not a stocking touched.']) : 'It let go of the bars.'; if (early) { speak(w); clean++; run++; } else run = 0; struck++; G.learned();
      cheer(w, sx, sy, run); AU.sfx('clink', .5, .55); G.composure = Math.min(1, G.composure + .12); left--; it = { g, t: 0, done: true }; if (prey) { folk.push(Object.assign(prey.f, { v: rnd(15, 22) })); prey = null; } it = null; gap = left ? 1.6 : 9;
      if (!left) {
        if (wave + 1 < WAVES.length) { grand(['One grating', 'Three gratings', 'Five gratings'][wave], ['and nineteen streets to go.', 'and the mercer has noticed nothing.', 'and somebody has bought a ribbon.'][wave], 268); G.composure = Math.min(1, G.composure + .25); G.after([4.6, 8.4, 2.4][wave], () => begin(wave + 1)); if (wave === 0) G.after(1.9, () => says('LYDIA', 'La! Has he dropped something?')); if (wave === 1) { G.after(1.9, () => says('ELIZ', 'You appear to be dancing, Mr. Wickham.')); G.after(4.4, () => says('WICK', 'Only with the one partner, ma\u2019am, and she will not come up.')); } }
        else G.after(1.4, () => finale());
      }
    } else { cd = .7; run = 0; G.composure -= .05; const w = pick(['Nobody there.', 'That one was only a cart.', 'He has alarmed a pigeon.']); speak(w); oops(w, sx, sy); }
  }
  // ---------- and at the last, the square ----------
  function finale() {
    for (const n of ROUND) { N[n].to.push(GREAT); N[GREAT].to.push(n); } for (const k of [...shut.keys()]) shut.delete(k);
    end = { k: 'spin', t: 0, n: 0, close: 0 }; folk = CROWD.slice(0, 14).map((id, i) => ({ id, arm: i % 2, i, w: rnd(1) })); look = 0; news = 0; AU.music('dread', 1); says('WICK', 'It has lost its temper. Round it goes!');
  }
  const ringAt = (f, t) => { const u = f.i / folk.length, r = lerp(70, 40, end.close) * (1 - u * .42) + end.push, a = u * Math.PI * 4 + t * .42; return { x: SQ.x + Math.cos(a) * r, y: SQ.y + Math.sin(a) * r * .74 + 3, dir: Guests.quarter(-Math.sin(a), Math.cos(a) * .74) }; };
  function thump(G, sx, sy) { end.n++; end.push = 16; end.close = Math.max(0, end.close - .3); AU.sfx('stamp', 1, .74 + end.n * .06); AU.sfx('knock1', .8, .5); shake(2.6, .3); cheer(['', 'Once,', 'twice,', 'and once for luck.'][end.n] || '', sx, sy + 96, end.n * 2); cd = .35; if (end.n >= 3) { struck = TOTAL; end.k = 'gone'; end.t = 0; AU.sfx('grand', .7); AU.music('longbourn', 1); } }
  // ---------- which way he may go, and which he has been told ----------
  function ways() { const from = wick.to === null ? wick.at : wick.to; return N[from].to.map(b => ({ b, ok: open(from, b), a: Math.atan2(N[b].y - N[from].y, N[b].x - N[from].x) })); }
  function toward(a, l, slack = 1.05) { let best = null, q = slack; for (const w of l) { const d = Math.abs(Math.atan2(Math.sin(w.a - a), Math.cos(w.a - a))); if (d < q) { q = d; best = w; } } return best; }
  function send1(a) { // a: the way the finger is from him
    if (wick.to !== null) { const back = Math.atan2(N[wick.at].y - N[wick.to].y, N[wick.at].x - N[wick.to].x), d = Math.abs(Math.atan2(Math.sin(back - a), Math.cos(back - a))); if (d < .7) { const o = wick.at; wick.at = wick.to; wick.to = o; wick.k = 1 - wick.k; wick.next = null; return true; } wick.next = a; return true; }
    const w = toward(a, ways()); if (!w) return false; if (!w.ok) { const s = shut.get(lk(wick.at, w.b)); oops(s && s.k === 'house' ? 'There is a house there.' : 'There is a stall there.', W / 2, 110); return false; } wick.to = w.b; wick.k = 0; wick.next = null; AU.sfx('bootstep', .5, 1); return true;
  }
  const BTN = { x: 102, y: 349, w: 107, h: 30 }, DECK = 316;
  const cfg = {
    id: 'needle', title: 'The Needle', music: 'tension', amb: 'murmur', pauseAt: [W - 16, 4],
    how: { goal: 'Something under the streets would like hold of an ankle. Mr. Wickham has a compass that points to it. Send him through the town, and find it before it finds anybody.', rows: [
      [(x, y, t) => { img('nd_compass', x - 36.8 * .5, y - 76.4 * .5 + 6, { s: .5 }); arrow(x, y + 6, Math.sin(t * 1.4) * .9 - .3, 14, 2.8); }, 'The RED end of the needle points to it, over the houses.'],
      [(x, y, t) => { if (IMG.nd_town) ctx.drawImage(IMG.nd_town, 139, 230, 50, 44, x - 25, y - 22, 50, 44); const k = Math.floor(t / 1.3) % 4; for (let i = 0; i < 4; i++) sign(x + Math.cos(i * Math.PI / 2) * 16, y + Math.sin(i * Math.PI / 2) * 14, i * Math.PI / 2, i === k ? 1 : .55, .62); }, 'TAP the way Mr. Wickham should go at each corner.'],
      [(x, y, t) => { if (IMG.nd_town) ctx.drawImage(IMG.nd_town, 139, 160, 50, 44, x - 25, y - 22, 50, 44); img('nd_drain', x - 17, y - 5); const s = Math.sin(t * 5) > .6 ? 0 : 5; Guests.draw('officer', x, y + 9 - s, { tall: 32, dir: 'S' }); }, 'On the right grating, STAMP, before somebody walks over it.'],
    ] },
    hint: 'Send him the way the RED end points. HOLD, and he keeps walking.',
    winText: 'Something let go of the bars. Mr. Wickham shut up his compass, and gave Miss Bennet his arm across the gutter.', composureFail: 'So many people had been detained at the gratings that it began to be remarked upon.',
    score: { hi: true, marks: [3, 6], how: 'be on the grating while they are still a good way off.', get: () => ({ v: clean, text: `${clean} of ${TOTAL} stopped in good time` }) },
    near: () => `${struck} of ${TOTAL} had been stopped.`,
    init(G) { G0 = G; for (let i = 0; i < 9; i++) folk.push(person(CROWD[i % CROWD.length], rint(0, 19), rnd(13, 21))); G.dbg = s => { if (s === 4) { wave = 3; left = 0; it = prey = null; finale(); } else if (s !== undefined) begin(s); const here = wick.to === null ? wick.at : wick.to, goal = end ? end.k === 'under' ? GREAT : -1 : it ? it.g : -1, p = goal >= 0 && goal !== here ? route(here, goal) : null; const [sx, sy] = scr(wick.x, wick.y); return { it, end, wave, left, cd, news, look, goal, at: wick.at, to: wick.to, on: at(), BTN, dir: needle, sx, sy, next: p ? [N[p[1]].x - N[here].x, N[p[1]].y - N[here].y] : null, clean, walking: wick.to !== null, prey: prey && { t: prey.t, T: prey.T }, shut: shut.size }; }; },
    start() { begin(0); },
    update(G, dt) {
      const w = WAVES[wave]; news = Math.max(0, news - dt); look = Math.max(0, look - dt); cd = Math.max(0, cd - dt); dark = lerp(dark, end ? end.k === 'gone' ? 0 : .8 : w.dark ? 1 : 0, Math.min(1, dt * 1.5)); if (talk && (talk.t += dt) > talk.dur + .3) talk = null; puffs.forEach(p => p.t += dt * 2.2); puffs = puffs.filter(p => p.t < 1);
      for (const s of shut.values()) s.t += dt; for (const n of N) if (n.iron) { n.shake = Math.max(0, n.shake - dt); n.hit = Math.max(0, n.hit - dt); }
      wick.stamp = Math.max(0, wick.stamp - dt);
      // the finger
      const free = !look && cd <= 0; dirs = free && wick.to === null ? ways() : [];
      if (free && inp.tap && inRect(inp.x, inp.y, BTN) && at() >= 0) { inp.tap = false; stamp(G); }
      else if (free && inp.tap && inp.y < DECK && inp.y > 20) { const [sx, sy] = scr(wick.x, wick.y), dx = inp.x - sx, dy = inp.y - (sy - 12); inp.tap = false; if (Math.hypot(dx, dy) < 17 && at() >= 0) stamp(G); else if (Math.hypot(dx, dy) > 8) send1(Math.atan2(dy, dx)); }
      if (free) for (const [k, a] of [['ArrowRight', 0], ['ArrowDown', Math.PI / 2], ['ArrowLeft', Math.PI], ['ArrowUp', -Math.PI / 2]]) if (inp.hit[k]) send1(a); if (free && inp.hit.Space) stamp(G);
      // his walk
      if (wick.to !== null) {
        const A = N[wick.at], B = N[wick.to], d = Math.hypot(B.x - A.x, B.y - A.y); wick.k += PACE * dt / d; wick.w += dt * 3.2; wick.dir = Guests.quarter(B.x - A.x, B.y - A.y);
        if (wick.k >= 1) { const a = Math.atan2(B.y - A.y, B.x - A.x); wick.at = wick.to; wick.to = null; wick.k = 0; wick.x = B.x; wick.y = B.y; let n = wick.next; wick.next = null; if (n === null && inp.down && inp.y < DECK && !N[wick.at].iron) { const [sx, sy] = scr(wick.x, wick.y); n = Math.atan2(inp.y - sy + 12, inp.x - sx); } if (n !== null && !(N[wick.at].iron && it && it.g === wick.at)) { const q = toward(n, ways(), .8); if (q && q.ok) { wick.to = q.b; } } if (wick.to === null) AU.sfx('bootstep', .35, .8); }
        else { wick.x = lerp(A.x, B.x, wick.k); wick.y = lerp(A.y, B.y, wick.k); }
      }
      if (end) finish(G, dt); else {
        for (const f of folk) go(f, dt);
        if (!it) { gap -= dt; if (gap <= 0 && left > 0 && !look) send(); }
        else {
          it.t += dt; prey.t += dt; const I = N[it.g], p = prey.t / prey.T, arrived = go(prey.f, dt, prey.path); if (p > .5 || Math.random() < dt * 2) I.shake = .1;
          if (w.moves && !moved && p > .12 && p < .6 && Math.hypot(wick.x - I.x, wick.y - I.y) < 105 && at() !== it.g) shift();
          if (arrived || prey.f.b === null && !prey.path.length) { const [sx, sy] = scr(I.x, I.y - 40); G.composure -= .24 / G.kind; run = 0; AU.sfx('wrong', .7); AU.sfx('chairscrape', .5, .6); shake(2, .35); const f = prey.f; f.held = 2.4; f.v = rnd(15, 22); folk.push(f); I.shake = 2.4; I.grip = 2.4; pop(`${prey.name} ${pick(['has gone home in one shoe.', 'is detained.', 'says that it is nothing.'])}`, W / 2, clamp(sy, 90, 250), '#ffb09a', 1.3); prey = null; it = null; gap = 3; }
        }
      }
      for (const n of N) if (n.grip > 0) n.grip -= dt;
      // the needle: true as to the way, and it trembles the nearer he comes; on the very spot it cannot be still
      const T = end ? { x: SQ.x, y: SQ.y } : it ? N[it.g] : null;
      if (end && end.k === 'spin') needle += dt * 8;
      else { const dx = T ? T.x - wick.x : 1, dy = T ? T.y - wick.y : 0, d = Math.hypot(dx, dy), on = T && d < 10, goal = T ? on ? needle + dt * 14 : Math.atan2(dy, dx) : needle + Math.sin(G.t * 1.7) * dt * 1.4; let q = goal - needle; q = Math.atan2(Math.sin(q), Math.cos(q)); needle += on ? dt * 14 : q * Math.min(1, dt * 5); if (T && !on) needle += Math.sin(G.t * 38) * .05 * clamp(1 - d / 170, 0, 1);
        if (T && !look) { tick -= dt; if (tick <= 0) { tick = on ? .16 : .24 + d / 300; AU.sfx('clink', on ? .2 : .11, on ? 2.1 : 1.8); } } }
      // where we look from
      const near = look <= 0, tz = near ? 1 : .49, k = Math.min(1, dt * (near ? 3.4 : 6)), hw = W / 2 / view.z, f = end && end.k === 'under' && Math.hypot(wick.x - SQ.x, wick.y - SQ.y) < 100 ? .5 : 0;
      view.z = lerp(view.z, tz, k); if (Math.abs(view.z - tz) < .004) view.z = tz; const cx = near ? clamp(lerp(wick.x, SQ.x, f), 108, WW - 108) : 220, cy = near ? clamp(lerp(wick.y - 10, SQ.y, f), MID, WH - (DECK - MID)) : 332; view.x = lerp(view.x, cx, k); view.y = lerp(view.y, cy, k); void hw;
    },
    draw(G) {
      const intro = G.state === 'intro', t = G.t + (intro ? G.st : 0), z = view.z; rect(0, 0, W, H, '#14110f');
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, DECK); ctx.clip(); ctx.translate(W / 2, MID); ctx.scale(z, z); ctx.translate(-Math.round(view.x * 2) / 2, -Math.round(view.y * 2) / 2); if (z < .98) ctx.imageSmoothingEnabled = true;
      if (IMG.nd_town) ctx.drawImage(IMG.nd_town, 0, 0); ctx.imageSmoothingEnabled = z < .98;
      const seen = (x, y, m = 60) => Math.abs(x - view.x) < W / 2 / z + m && Math.abs(y - view.y) < 200 / z + m;
      N.forEach((n, i) => { if (n.iron && seen(n.x, n.y)) grate(n, i, t); });
      const all = []; for (const [, s] of shut) if (seen(s.x, s.y, 90)) all.push({ y: s.y + (s.k === 'house' ? 14 : 17), d: () => bar(s, t) });
      const TALL = 31, body = (id, x, y, o) => Guests.draw(id, x, y, { tall: TALL, ...o });
      if (end) for (const f of folk) { const p = ringAt(f, end.turn); if (f.x === undefined) { f.x = p.x; f.y = p.y; } all.push({ y: p.y, d: () => body(f.id, p.x, p.y, { dir: end.k === 'gone' ? 'S' : p.dir, walk: end.k === 'gone' ? undefined : t * 1.5 + f.w }) }); }
      else for (const f of folk) if (seen(f.x, f.y)) all.push({ y: f.y + (f.oy || 0), d: () => body(f.id, f.x + (f.ox || 0) + (f.held > 0 ? Math.sin(t * 30) * .7 : 0), f.y + (f.oy || 0), { dir: f.held > 0 ? 'S' : f.dir, walk: f.held > 0 || f.b === null ? undefined : f.w }) });
      if (prey && seen(prey.f.x, prey.f.y)) { const f = prey.f; all.push({ y: f.y + 1, d: () => { body(f.id, f.x, f.y, { dir: f.dir, walk: f.w }); mark(f.x, f.y - 38 + Math.sin(t * 5) * 1.5); } }); }
      all.push({ y: wick.y + 2, d: () => { const j = wick.stamp > 0 ? Math.sin(wick.stamp / .3 * Math.PI) * 7 : 0; ctx.save(); ctx.globalAlpha = .5 + .2 * Math.sin(t * 4); ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(wick.x, wick.y + 2, 11, 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); body('officer', wick.x, wick.y + 3 - j, { tall: 33, dir: wick.dir, walk: wick.to !== null ? wick.w : undefined }); } });
      all.sort((a, b) => a.y - b.y).forEach(a => a.d());
      for (const p of puffs) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, d = 8 + p.t * 20; rect(p.x + Math.cos(a) * d - 1, p.y + Math.sin(a) * d * .5 - p.t * 5 - 1, 2.6 - p.t, 2.6 - p.t, '#d8ccb0', .75 * (1 - p.t)); }
      // when the light fails: only round about him, and in the windows
      if (dark > .01) {
        const cx = end && end.k !== 'gone' ? lerp(wick.x, SQ.x, .6) : wick.x, cy = end && end.k !== 'gone' ? lerp(wick.y, SQ.y, .6) : wick.y - 8, R = end ? 150 : 120, g = ctx.createRadialGradient(cx, cy, 26, cx, cy, R); g.addColorStop(0, `rgba(10,14,30,${.12 * dark})`); g.addColorStop(.5, `rgba(9,12,26,${.5 * dark})`); g.addColorStop(1, `rgba(7,9,22,${.84 * dark})`); ctx.fillStyle = g; ctx.fillRect(-60, -60, WW + 120, WH + 120);
        if (IMG.nd_town_lit) { ctx.save(); ctx.globalAlpha = dark * .82; ctx.drawImage(IMG.nd_town_lit, 0, 0); ctx.restore(); }
      }
      if (look > 0 || intro) for (const g of GR) { const p = .5 + .5 * Math.sin(t * 5 + g); ctx.save(); ctx.strokeStyle = '#ffd070'; ctx.lineWidth = 3; ctx.globalAlpha = .5 + .5 * p; ctx.beginPath(); ctx.ellipse(N[g].x, N[g].y, 24 + p * 3, 18 + p * 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      { const g = ctx.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, 'rgba(10,8,6,.6)'); g.addColorStop(1, 'rgba(10,8,6,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 40); }
      const play = G.state === 'play', [sx, sy] = scr(wick.x, wick.y), coming = !look && z > .97;
      if (look > .5) { const [mx, my] = scr(wick.x, wick.y - 24); tag('Mr. Wickham', mx, my, { size: 11, color: '#ffd98a' }); }
      // the ways he may go
      if (play && coming && !(end && (end.k === 'gone' || end.k === 'spin'))) {
        if (!BANNER && at() !== GREAT) for (const d of dirs) if (d.ok) { const Rr = Math.abs(Math.sin(d.a)) > .7 ? 33 : 34; sign(sx + Math.cos(d.a) * Rr, sy - 12 + Math.sin(d.a) * Rr, d.a, .82 + .18 * Math.sin(t * 5), .92); }
        if ((wave === 0 || G.kind > 1) && it && at() !== it.g) { const r = 58 + Math.sin(t * 5) * 3; ctx.save(); ctx.translate(sx + Math.cos(needle) * r, sy - 12 + Math.sin(needle) * r); ctx.rotate(needle); ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fillStyle = '#e03a22'; ctx.strokeStyle = 'rgba(20,8,4,.9)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.fill(); ctx.restore(); }
        if (G.teach && it && dirs.length && wick.at !== it.g) { const p = route(wick.at, it.g); if (p && p[1] !== undefined) { const a = Math.atan2(N[p[1]].y - N[wick.at].y, N[p[1]].x - N[wick.at].x); coach('tap', sx + Math.cos(a) * 34, sy - 8 + Math.sin(a) * 34); } }
      }
      deck(G, t, play);
      if (!play) return;
      count(`${struck} of ${TOTAL}`, 88);
      if (news > 0) notice(...w_().news, 24, clamp(Math.min(news * 2, (4.6 - news) * 4), 0, 1));
      if (end && end.k === 'under') notice(at() === GREAT ? 'STAMP. Three times!' : 'It is directly under the square.', at() === GREAT ? 'They have nearly walked in.' : 'Everybody is walking IN. Get to the middle!', 24);
      if (talk && !(end && end.k === 'under' && at() === GREAT)) bubble(talk.who, talk.s, 9, news > 0 || end && end.k === 'under' ? 84 : 28, { w: 162, size: 11, a: clamp(Math.min(talk.t * 5, (talk.dur + .3 - talk.t) * 4), 0, 1) });
      if (at() >= 0 && G.teach && it && at() === it.g) coach('tap', BTN.x + BTN.w / 2, BTN.y + 14);
    },
  };
  const w_ = () => WAVES[wave];
  // ---------- the pieces ----------
  function sign(x, y, a, al, s = 1) { // a gilt finger-post
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(a); ctx.globalAlpha *= al; const P = () => { ctx.beginPath(); ctx.moveTo(-10, -7); ctx.lineTo(3, -7); ctx.lineTo(12, 0); ctx.lineTo(3, 7); ctx.lineTo(-10, 7); ctx.lineTo(-6, 0); ctx.closePath(); };
    ctx.translate(Math.sin(a) * 1.5, Math.cos(a) * 1.5); P(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fill(); ctx.translate(-Math.sin(a) * 1.5, -Math.cos(a) * 1.5); P(); const g = ctx.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, '#fff0b8'); g.addColorStop(.45, '#e0ac48'); g.addColorStop(1, '#9a6a22'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = '#2a1806'; ctx.stroke(); ctx.lineWidth = .8; ctx.strokeStyle = 'rgba(90,54,14,.8)'; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(2, -4); ctx.lineTo(7.5, 0); ctx.lineTo(2, 4); ctx.lineTo(-6, 4); ctx.stroke(); ctx.restore();
  }
  function mark(x, y) { ctx.save(); ctx.beginPath(); ctx.moveTo(x - 5, y - 6); ctx.lineTo(x + 5, y - 6); ctx.lineTo(x, y + 1); ctx.closePath(); ctx.fillStyle = '#e8483a'; ctx.strokeStyle = '#1a0806'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.fill(); ctx.restore(); }
  function bar(s, t) {
    if (s.k === 'stall') { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#08060a'; ctx.beginPath(); ctx.ellipse(s.x + 2, s.y + 17, 21, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return img('nd_stall', s.x - 20, s.y - 27); }
    const im = IMG.nd_narrow; if (!im) return; const k = easeOut(clamp(s.t / 1.1, 0, 1)), h = im.height * k, j = k < 1 ? Math.sin(t * 50) * 1.2 : 0; ctx.save(); ctx.globalAlpha = .4; ctx.fillStyle = '#08060a'; ctx.fillRect(s.x - 16, s.y + 14, 36, 4); ctx.restore(); ctx.drawImage(im, 0, 0, im.width, h, s.x - 19 + j, s.y + 15 - h, im.width, h); // it comes up out of the ground
    if (k < 1) for (let i = 0; i < 6; i++) rect(s.x - 20 + i * 7 + Math.sin(t * 20 + i) * 3, s.y + 11 - (t * 40 + i * 9) % 9, 3, 3, '#cfc4a8', .7);
  }
  function grate(n, i, t) {
    const big = i === GREAT, jx = n.shake > 0 ? Math.sin(t * 60 + i) * .9 : 0, im = big ? IMG.nd_great : IMG.nd_drain; if (!im) return; ctx.drawImage(im, n.x - im.width / 2 + jx, n.y - im.height / 2);
    if (n.hit > 0) { ctx.save(); ctx.globalAlpha = n.hit * 2; ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(n.x, n.y, im.width * .5 + (.3 - n.hit) * 40, im.height * .5 + (.3 - n.hit) * 28, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    if (big) { if (end && end.k !== 'gone') { const k = .45 + .3 * Math.sin(t * 6); softly(n.x, n.y, 40, 28, '150,255,205', .12 + .2 * k); for (let q = 0; q < 5; q++) hand(n.x + Math.cos(q * 1.257 + t * .6) * 14, n.y + 2 + Math.sin(q * 1.257 + t * .6) * 8, .62, .55 + .3 * Math.sin(t * 5 + q * 2), t + q); } return; }
    const k = n.grip > 0 ? 1 : it && it.g === i && prey ? clamp((prey.t / prey.T - .55) / .4, 0, .95) : 0; if (!(it && it.g === i) && !(n.grip > 0)) return;
    softly(n.x, n.y, 22, 15, '150,255,205', .1 + .22 * k); for (let q = 0; q < 3; q++) { const u = (t * .7 + q / 3) % 1; rect(n.x + Math.sin(u * 5 + q * 2) * 5 + (q - 1) * 6, n.y - 2 - u * 18, 1.4, 1.4, '#cfe8dc', (1 - u) * .4); }
    if (k > 0) hand(n.x + jx, n.y + 1, .62, k, t);
  }
  function hand(x, y, s, k, t) { // up between the bars: what is below the iron is not to be seen
    const hh = 40 * s, ww = 26 * s; ctx.save(); ctx.beginPath(); ctx.rect(x - 30, y - 60, 60, 60 + 3 * s); ctx.clip(); img('nd_hand', x - ww / 2 + Math.sin(t * 7) * 1, y + 3 * s - hh * k, { w: ww, h: hh }); ctx.restore(); for (let i = -1; i <= 1; i++) rect(x + i * 6 * s - .8, y - 2 * s, 1.6, 6 * s, '#1d1c22');
  }
  // the needle: dark at one end, red at the other
  function arrow(x, y, a, L, w) {
    ctx.save(); ctx.translate(x + .8, y + 1.6); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(0, -w); ctx.lineTo(-L, 0); ctx.lineTo(0, w); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#2b3240'; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(0, -w); ctx.lineTo(0, w); ctx.fill(); ctx.fillStyle = '#c81e14'; ctx.beginPath(); ctx.moveTo(L, 0); ctx.lineTo(0, -w); ctx.lineTo(0, w); ctx.fill(); ctx.fillStyle = '#ff8a70'; ctx.fillRect(1, -.6, L - 4, .9); ctx.restore(); rect(x - 1.5, y - 1.5, 3, 3, '#d8b060');
  }
  // along the bottom: the compass in its corner, who is coming, and the heel
  function deck(G, t, play) {
    const g = ctx.createLinearGradient(0, DECK, 0, H); g.addColorStop(0, '#2c2018'); g.addColorStop(1, '#17100c'); ctx.fillStyle = g; ctx.fillRect(0, DECK, W, H - DECK); rect(0, DECK, W, 1, '#0c0806'); rect(0, DECK + 1, W, 1.2, GOLD, .9); rect(0, DECK + 3.4, W, .7, GOLD, .35);
    const s = .84, cx = 41, cy = 338, on = it && at() === it.g || end && at() === GREAT; ctx.save(); ctx.globalAlpha = .5; ctx.filter = 'brightness(0)'; img('nd_compass', cx - 36.8 * s + 2, cy - 76.4 * s + 3, { s }); ctx.restore(); if (on) softly(cx, cy, 46, 42, '150,255,205', .3 + .2 * Math.sin(t * 12)); img('nd_compass', cx - 36.8 * s, cy - 76.4 * s, { s }); arrow(cx, cy, needle, 23, 4);
    if (!play) return; const x = 100, w = 106;
    if (end) { if (end.k === 'under') { txt('All Meryton', x, 330, { size: 12, italic: true, color: INK }); track(x, 337, w, end.close, '#e8483a'); } }
    else if (prey) { const p = clamp(prey.t / prey.T, 0, 1), hot = p > .72; txt(prey.name, x, 330, { size: Math.min(12.5, 12.5 * 62 / measure(prey.name, { size: 12.5, italic: true })), italic: true, color: INK }); txt(hot ? 'is nearly there!' : 'is coming', x + w, 330, { align: 'right', size: 10, italic: true, color: hot ? '#ffb09a' : '#c8b896' }); track(x, 337, w, p, hot && Math.sin(t * 12) > 0 ? '#ffb09a' : '#e8483a'); }
    else txt(look > 0 ? 'The gratings of Meryton' : 'The needle is looking.', x, 334, { size: Math.min(11, 11 * w / measure('The gratings of Meryton', { size: 11, italic: true })), italic: true, color: '#c8b896' });
    const ready = at() >= 0 && !look; button(BTN, 'STAMP', { size: 15, pulse: ready, a: ready ? 1 : .32, border: ready ? '#ffd070' : GOLD });
  }
  function track(x, y, w, p, col) { rect(x - .5, y - .5, w + 1, 5, '#0a0705'); rect(x, y, w, 4, '#4a3a2a'); rect(x, y, w * p, 4, col); const q = IMG.nd_drain; if (q) ctx.drawImage(q, x + w - 12, y - 3, 14, 10); }
  function finish(G, dt) {
    end.t += dt; end.turn = (end.turn || 0) + dt * (end.k === 'gone' ? 0 : 1 + end.close * 1.6); end.push = Math.max(0, (end.push || 0) - dt * 16);
    if (end.k === 'spin') { if (end.t > 2.6) { end.k = 'under'; end.t = 0; speak('It is directly under us.', 0); AU.sfx('sting', .5); } }
    else if (end.k === 'under') { end.close = Math.min(1, end.close + dt / (24 * G.kind)); N[GREAT].shake = .1; if (end.close >= 1) { G.composure -= .34; end.close = .35; shake(2.4, .5); AU.sfx('wrong', .8); oops('Sir William has put a foot in.', W / 2, 150); } }
    else if (end.k === 'gone' && end.t > 1.6) G.win();
  }
  return MiniGame(cfg, onWin);
};

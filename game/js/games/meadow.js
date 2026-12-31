// Chapter 4: The Lower Meadows. She runs to Netherfield in the rain, three paths abreast.
// One rule: the rain falls on everything that is safe. A pool with no rings on it, a dry sheep, a dry gentleman: keep out of them.
// Ordinary puddles are what she wants, for the mud. When she stumbles, the place where it is not raining comes up behind her.
'use strict';
GAMES.meadow = onWin => {
  const LANE = 58, F = 170, HY = 130, PY = 324, D = PY - HY;       // lane width; camera distance; horizon; the line she runs on
  const TOTAL = 24500, MILES = 3, INCH = .11;                       // length of the story's run; mud from one puddle
  const JT = .64, JH = 64, CT = .62;                                // a leap, its height; a curtsey
  const LV = -1.5 * LANE - 14;                                      // where the verge begins, on the left
  const bw = document.createElement('canvas'); bw.width = W; bw.height = H;
  const b = bw.getContext('2d'); b.imageSmoothingEnabled = false;

  // ---------- state ----------
  let dist = 0, v = 0, ts = 1, clock = 0, ents = [], genAt = 0, beatN = 0, safe = 0, finished = false, extraAt = 0;
  let lane = 0, px = 0, from = 0, moveT = 1, air = -1, h = 0, duck = -1, drop = 0, fast = false, stag = 0, safeT = 0, buf = null, bufT = 0;
  let mud = 0, streak = 0, best = 0, stumbles = 0, dry = 0, dryVis = 0, rain = 1, swell = .5, clear = 0, foot = -1, thud = 1;
  let cam = 0, curve = 0, heading = 0, bolt = 0, nextBolt = 9, cap = null, said = {}, touch = null, stage = 0, drops = [], lesson = null, taught = null, sixth = false, civil = -9, civilN = 0;
  const once = k => said[k] ? false : (said[k] = true);

  // ---------- perspective ----------
  const Z = r => (r + F) / F;
  const bend = r => r > 0 ? curve * (r / 1000) * (r / 1000) * 44 : 0;
  const SX = (x, r) => W / 2 + (x - cam) / Z(r) + bend(r), SY = r => HY + D / Z(r);

  // ---------- the course ----------
  const speed = () => finished ? Math.min(660, 470 + (dist - extraAt) / 160) : lerp(320, 465, clamp(dist / TOTAL, 0, 1));
  const put = (k, at, x, o = {}) => { const e = { k, at, x, seed: Math.random() * 1000, ...o }; ents.push(e); return e; };
  const flat = { puddle: 1, still: 1, dry: 1, ditch: 1 };
  const TOP = { rail: 26, log: 20, bush: 28, sheep: 32, reeds: 36, bough: 38, arm: 34, still: 6, dry: 6, ditch: 6, puddle: 6 };       // leap higher than this to clear it; what is not here cannot be leapt
  function trail(a, z, l0, l1) { // puddles along the way that is safe, which is also how she learns the way
    const n = Math.floor((z - a) / 64), sw = Math.ceil(n * .45);
    for (let i = 0; i < n; i++) put('puddle', a + i * 64, (i < sw ? l0 : l1) * LANE + rnd(-5, 5), { w: rnd(19, 25), len: rnd(24, 32) });
  }
  const near = l => pick([l - 1, l + 1].filter(x => Math.abs(x) <= 1));
  const blockKind = p => pick(p < .16 ? ['bush', 'log'] : p < .4 ? ['bush', 'log', 'rail', 'still', 'dry'] : ['bush', 'reeds', 'log', 'still', 'still', 'dry', 'dry', 'sheep']);
  function block(k, at, l, p) {
    if (k === 'still') put('still', at, l * LANE, { w: 25, len: 40, guile: clamp((p - .15) * 1.3, 0, 1), eye: Math.random() < .6 });
    else if (k === 'dry') put('dry', at, l * LANE, { w: 27, len: 46 });
    else put(k, at, l * LANE, { v: rint(0, 2), flip: Math.random() < .5 });
  }
  function scenery(a, z) {
    for (let y = a; y < z; y += rnd(70, 150)) for (const s of [-1, 1]) {
      if (Math.random() < .3) continue;
      const k = pick(['reeds', 'bush', 'bush', 'reeds', 'willow', 'elm']), big = k === 'willow' || k === 'elm';
      put('d_' + k, y + rnd(50), s * (big ? rnd(200, 460) : rnd(-LV + 26, 300)), { v: rint(0, 1), flip: Math.random() < .5, decor: 1, s: big ? rnd(1.3, 1.8) : rnd(.8, 1.2) });
    }
    if (Math.random() < .13) put('scare', (a + z) / 2, pick([-1, 1]) * rnd(150, 215), { decor: 1, s: 1.15 });
  }
  function beat() {
    const p = finished ? 1 : genAt / TOTAL, a = genAt, sp = finished ? speed() : lerp(320, 465, p);
    const len = sp * (finished ? clamp(.86 - (dist - extraAt) / 90000, .64, .86) : lerp(1.22, .86, p)), at = a + len;
    beatN++; genAt = at;
    let kind = beatN === 1 ? 'side' : beatN === 2 ? 'leap' : beatN === 3 ? 'bough' : null;
    if (!kind) {
      const ks = p < .16 ? ['side', 'leap', 'two', 'bough'] : ['side', 'side', 'two', 'two', 'leap', 'bough', 'arch', 'liar', 'liar', 'arm'];
      do kind = pick(ks); while (kind === stage); stage = kind;
    }
    const was = safe, start = a + (beatN === 1 ? -40 : 118), end = at - 128;
    if (kind === 'side') {              // the way she is going is stopped; either side will do
      const k = beatN === 1 ? 'bush' : blockKind(p); safe = was === 0 ? near(0) : 0;
      block(k, at, was, p); if (p > .3 && was !== 0 && Math.random() < .5) block(blockKind(p), at, -was, p);
      if (beatN === 1) ents[ents.length - 1].teach = 'side';
      trail(start, end, was, safe);
    } else if (kind === 'two') {        // one way through
      safe = Math.random() < .3 ? was : near(was);
      for (let l = -1; l <= 1; l++) if (l !== safe) block(blockKind(p), at, l, p);
      trail(start, end, was, safe);
    } else if (kind === 'leap') {
      for (let l = -1; l <= 1; l++) { const e = put('rail', at, l * LANE, { v: rint(0, 1), flip: Math.random() < .5 }); if (beatN === 2) e.teach = 'up'; }
      trail(start, end, was, was);
    } else if (kind === 'bough') { const e = put('bough', at, 0, {}); if (beatN === 3) e.teach = 'down'; trail(start, end, was, was); }
    else if (kind === 'arch') {
      safe = near(was); put('arch', at, safe * LANE, { flip: Math.random() < .5 });
      for (let l = -1; l <= 1; l++) if (l !== safe) put(pick(['reeds', 'bush']), at + 4, l * LANE, { v: rint(0, 1) });
      trail(start, end, was, safe);
    } else if (kind === 'liar') {       // a row of puddles, and one of them is not
      trail(start, end + 40, was, was); block('still', at, was, Math.max(p, .5));
      safe = Math.random() < .5 ? was : near(was);
      if (safe !== was) for (let i = 0; i < 2; i++) put('puddle', at - 40 + i * 64, safe * LANE, { w: 22, len: 28 });
    } else if (kind === 'arm') {        // something in the reeds puts out an arm
      const s = was || pick([-1, 1]); safe = 0; put('arm', at, s * 94, { side: s });
      trail(start, end, was, 0); // and the way out is down the middle
    }
    scenery(a, at);
  }
  // what happens, and where, on the way to Netherfield
  const EVENTS = [
    [.15, 'pool', () => { genAt += 260; const l = near(safe); block('still', genAt, safe, .1); ents[ents.length - 1].note = 'There was no rain falling on that one.'; ents[ents.length - 1].eye = true; trail(genAt - 230, genAt - 40, l, l); safe = l; genAt += 120; }],
    [.23, 'dry', () => { genAt += 260; for (let l = -1; l <= 1; l++) if (l !== safe) block('dry', genAt, l, .2); ents[ents.length - 1].note = 'The rain kept off it. So did she.'; trail(genAt - 230, genAt - 60, safe, safe); genAt += 120; }],
    [.31, 'stone', () => { put('stone', genAt + 200, -118, { decor: 1 }); scenery(genAt, genAt + 300); genAt += 120; }],
    [.4, 'ditch', () => { genAt += 420; put('ditch', genAt, 0, { w: 400, len: 66 }); put('hand', genAt + 6, near(safe) * LANE, { decor: 1 }); scenery(genAt - 420, genAt + 200); genAt += 200; }],
    [.56, 'flock', () => {
      genAt += 300; const a = genAt; let l = safe;
      for (let i = 0; i < 5; i++) {
        const free = i === 0 ? l : near(l);
        for (let q = -1; q <= 1; q++) if (q !== free) { if (i === 3 && q === (free === 1 ? -1 : free + 1)) put('sheepdry', genAt, q * LANE, {}); else if (Math.random() < .8 || i === 3) put('sheep', genAt + rnd(-12, 12), q * LANE, { v: rint(0, 2), flip: Math.random() < .5 }); }
        for (const s of [-1, 1]) if (Math.random() < .7) put('sheep', genAt + rnd(-60, 60), s * rnd(150, 260), { v: rint(0, 2), flip: Math.random() < .5, decor: 1 });
        l = free; genAt += 330;
      }
      safe = l; scenery(a - 300, genAt);
    }],
    [.74, 'gate', () => { genAt += 1150; put('gateL', genAt + 40, -140, { decor: 1 }); put('gateR', genAt + 40, 140, { decor: 1 }); put('gent', genAt, 0, { to: 0, wait: 0, n: 0 }); scenery(genAt - 1150, genAt - 60); genAt += 330; }],
    [.865, 'clear', () => {
      put('clearing', genAt - 300, 0, { decor: 1 }); genAt += 420; const a = genAt;
      while (genAt < TOTAL - 520) { const n = near(safe); for (let l = -1; l <= 1; l++) if (l !== n) put('dry', genAt, l * LANE, { w: 30, len: 120 }); put('wet', genAt, n * LANE, { decor: 1, w: 24, len: 330 }); safe = n; genAt += 465 * .98; }
      scenery(a, TOTAL + 400); put('gateL', TOTAL, -140, { decor: 1 }); put('gateR', TOTAL, 140, { decor: 1 }); genAt = TOTAL + 1200;
    }],
  ];
  let evN = 0;
  function plan() {
    while (genAt < dist + 2700) {
      if (!finished && evN < EVENTS.length && genAt >= EVENTS[evN][0] * TOTAL) { EVENTS[evN][2](); evN++; stage = 0; }
      else if (!finished && genAt >= TOTAL) break;
      else beat();
    }
  }

  // ---------- telling ----------
  const caption = (text, d = 2.6) => { cap = { text, t: 0, d }; };
  // nobody is cut off: the narrator waits for her turn, and a voice from the lane waits if the narrator has all but done
  const turn = [], CUE = { ditch: 1050, gent: 1300, clearing: 0 };                   // how far off each of these has something said about it
  const room = id => id !== 'g_run_mud' || !ents.some(e => e.k in CUE && e.at > dist && e.at - dist - CUE[e.k] < v * ((DATA.vo[id] || {}).d + .4)); // the long one is kept for a quiet stretch
  function speak(id, d) { const left = voiceTill - TIME; if (left > 0 && (left < 1.6 || DATA.script.game_lines[id][0] !== 'VOICE') || !room(id)) id === 'g_run_mud' ? turn.push([id, d]) : turn.unshift([id, d]); else utter(id, d); }
  function utter(id, d) { AU.say(id); voiceTill = TIME + ((DATA.vo[id] || {}).d || 2); const l = DATA.script.game_lines[id]; caption(l[0] === 'VOICE' ? '\u201c' + l[1] + '\u201d' : l[1], d || Math.max(2.6, ((DATA.vo[id] || {}).d || 2) + .5)); }

  // ---------- moving ----------
  const aloft = () => air >= 0 || h > 0;
  function side(G, d) {
    if (lesson && lesson !== 'side') return;
    const l = clamp(lane + d, -1, 1); if (l === lane) return;
    from = px; lane = l; moveT = 0; AU.sfx('run1', .5, 1.3); if (lesson) learnt(G);
  }
  function leap(G) {
    if (lesson && lesson !== 'up') return;
    if (aloft()) { buf = 'up'; bufT = .2; return; }
    air = 0; fast = false; duck = -1; AU.sfx('leap', .35, rnd(.95, 1.1)); if (lesson) learnt(G);
  }
  function curtsey(G) {
    if (lesson && lesson !== 'down') return;
    if (aloft()) { if (air >= 0 && !fast) { fast = true; air = Math.max(air, 1 - air); } buf = 'down'; bufT = .4; return; } // down again quickly, from the height she has reached
    duck = 0; AU.sfx('curtsey', .5, rnd(.95, 1.1)); if (lesson) learnt(G);
  }
  function landed(G) {
    air = -1; h = 0; drop = 0; fast = false; AU.sfx('land', .35, rnd(.9, 1.1));
    for (let i = 0; i < 5; i++) drops.push({ x: SX(px, 0) + rnd(-9, 9), y: PY, vx: rnd(-30, 30), vy: rnd(-45, -15), t: .3, c: '#5a4430' });
    const b = bufT > 0 ? buf : null; buf = null; if (b === 'up') leap(G); else if (b === 'down') curtsey(G);
  }
  const learnt = G => { said['l_' + lesson] = true; if (lesson === 'down') G.learned(); lesson = null; };
  function moves(G) {
    const k = inp.hit;
    if (k.ArrowLeft || k.KeyA) side(G, -1); if (k.ArrowRight || k.KeyD) side(G, 1);
    if (k.ArrowUp || k.KeyW || k.Space) leap(G); if (k.ArrowDown || k.KeyS) curtsey(G);
    if (inp.kb) return;
    if (inp.tap && inp.grace <= 0) touch = { x: inp.sx, y: inp.sy, did: '', rest: 0 }; // from where the finger came down, for flicks quicker than a frame
    if (!touch) return;
    const dx = inp.x - touch.x, dy = inp.y - touch.y, far = Math.max(Math.abs(dx), Math.abs(dy));
    if (inp.down || inp.rel) {
      // One swipe is one move, however long it is. Without lifting, she can be sent another way, or the same way again after a rest.
      const way = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
      if (touch.did && way === touch.did && far > 3) { touch.x = inp.x; touch.y = inp.y; touch.rest = 0; }
      else if (far > (touch.did ? 24 : 15)) { touch.x = inp.x; touch.y = inp.y; touch.did = way; touch.rest = 0; ({ left: () => side(G, -1), right: () => side(G, 1), up: () => leap(G), down: () => curtsey(G) })[way](); }
      else if (touch.did && (touch.rest += 1 / 60) > .16) { touch.did = '-'; touch.x = inp.x; touch.y = inp.y; }
    }
    if (inp.rel || !inp.down) { // a plain tap: beside her to step aside, on her to leap
      if (inp.rel && !touch.did) { const at = SX(px, 0); if (Math.abs(inp.x - at) < 26) leap(G); else side(G, Math.sign(inp.x - at)); }
      touch = null;
    }
  }

  // ---------- meeting things ----------
  const LINES = {
    bush: 'It was only a bush. She begged its pardon.', log: 'A log. An ordinary one.', rail: 'She had been thinking of something else.', reeds: 'The reeds were wet, at least.',
    sheep: 'The sheep was very much surprised.', sheepdry: 'It said \u201cNot at all.\u201d', still: 'It took her hand, and was slow to return it.', dry: 'Something underneath had been expecting her.',
    arch: 'She ought to have curtsied.', bough: 'She ought to have curtsied.', arm: 'It wished only to be introduced.', gent: 'He was very sorry. He was not moved.', ditch: 'It was a deeper ditch than it had need to be.' };
  const GRAVE = { still: .42, dry: .42, sheepdry: .42, arm: .42, gent: .42, ditch: .42 };
  function stumble(G, e) {
    if (safeT > 0) return;
    stumbles++; streak = 0; run = 0; stag = .55; safeT = 1.5; air = -1; fast = false; drop = 0; buf = null; duck = -1; /* if she was in the air she falls: see update */ const had = dry; dry = Math.min(1.2, dry + (GRAVE[e.k] || .33) * (finished ? 1.1 : dist < TOTAL * .25 || clear > 0 ? .6 : 1) / G.kind); // gentler while she is finding her feet, and within sight of the house
    AU.sfx(e.k === 'still' || e.k === 'ditch' ? 'splash1' : 'stumble', .8); if (e.k === 'still') AU.sfx('deep', .7); if (e.k === 'dry') AU.sfx('drycrack', .8); shake(3, .35);
    if (dry >= 1) { caught(G); return; } if (dry > .62) warnT = 2.6;
    pop(LINES[e.k], W / 2, 214, '#f0d0a8');
    if (once('dry')) G.after(.9, () => { AU.sfx('hush', .6); speak('g_run_dry'); });
    else if (!AUbusy() && once('beg')) { AU.say('g_run_beg'); voiceTill = TIME + 1.4; }
    else if (had < .1) AU.sfx('hush', .4);
  }
  function caught(G) {
    AU.sfx('hush', .8); AU.ambience('none'); // it has stopped raining
    if (finished) { G.win('It stopped raining. By that time she had been a very long way, and was not at all tired.'); return; }
    G.fail('It had quite stopped raining. Somebody begged that she would take his arm; and then his other arm; and then the others.');
  }
  function splash(e) {
    mud += INCH; streak++; best = Math.max(best, streak); dry = Math.max(0, dry - .012);
    AU.sfx(streak % 2 ? 'splash1' : 'splash2', .55, .85 + Math.min(streak, 16) * .035);
    for (let i = 0; i < 9; i++) drops.push({ x: SX(e.x, 0) + rnd(-9, 9), y: PY + rnd(-3, 3), vx: rnd(-46, 46), vy: rnd(-95, -35), t: rnd(.35, .6), c: pick(['#b9cdd2', '#8ea5ab', '#6a5238', '#5a4430']) });
    if (streak % 12 === 0) pop(['A very good pace.', 'She sprang over nothing. She went through it.', 'Dirty stockings, and a very good colour.'][(streak / 12 - 1) % 3], W / 2, 214, GOLD);
    if (!sixth && mud >= 6) { sixth = true; speak('g_run_mud'); if (turn.length) caption('Six inches deep in mud.'); burst(W - 42, 16, 14); AU.sfx('good', .5); }
  }
  let voiceTill = 0, warnT = 0; const AUbusy = () => TIME < voiceTill;
  function cleared(e) { run++; AU.sfx('good', .45, 1 + Math.min(run, 8) * .06); burst(SX(px, 0), PY - h - 30, 6); if (run % 5 === 0) pop(['Beautifully done!', 'Not a leaf out of place.', 'Miss Bingley will be shocked.'][(run / 5 - 1) % 3], W / 2, 214, GOLD); }
  let late = null, run = 0;
  function meet(G, e) {
    const dx = Math.abs(px - e.x);
    if (e.k === 'puddle') { if (dx < 30 && h < 7) splash(e); else if (dx < 90) streak = Math.max(0, streak - 1); return; }
    if (e.decor) return;
    let hit; const over = TOP[e.k] && h > TOP[e.k] * (air > .5 ? .55 : .5); // a skirt may brush the top of a thing, going up or coming down
    if (e.k === 'bough') hit = duck < 0 && !over; else if (e.k === 'arch') hit = dx < 34 && duck < 0;
    else if (e.k === 'arm') hit = Math.sign(px) === e.side && Math.abs(px) > 26 && duck < 0 && !over;
    else if (e.k === 'ditch') hit = h < TOP.ditch;
    else hit = dx < (e.k === 'gent' ? 32 : 31) && !over;
    if (hit) { if ((TOP[e.k] && air < 0 && h <= 0 || e.k === 'arch') && !late) late = { e, t: .11 }; else stumble(G, e); } // a leap or a curtsey made just as she reaches it is in time
    else if (over && !flat[e.k] && dx < 40 || (e.k === 'bough' || e.k === 'arch' && dx < 34) && duck >= 0) cleared(e);
    else if (e.k === 'gent') { AU.say('g_sorry'); voiceTill = TIME + ((DATA.vo.g_sorry || {}).d || 2); caption('\u201c' + DATA.script.game_lines.g_sorry[1] + '\u201d', 3); }
    else if (e.k === 'ditch') { AU.sfx('deep', .4); }
    else if (GRAVE[e.k] && dx < 70 && e.k !== 'dry' && clock - civil > 9) { civil = clock; pop(['Not to-day, she thanked it.', 'She had not been introduced.', 'Civilly declined.', 'It said that it quite understood.', 'She was expected elsewhere.'][civilN++ % 5], W / 2, 222, '#cfe0dc'); }
  }
  // the things that wait until she is close
  function stir(G, e, r, dt) {
    if (e.note && r < 560 && once('note' + e.k)) caption(e.note, 2.8);
    if (e.k === 'ditch' && r < 1050 && once('ditch')) speak('g_ditch', 3.4);
    if (e.k === 'sheepdry') { if (r < 900 && once('sheep')) speak('g_run_sheep'); if (r < 270 && !e.up) { e.up = true; AU.sfx('sheepwrong', .7); } }
    if (e.k === 'sheep' && r < 700 && once('bleat')) AU.sfx('sheep', .5);
    if (e.k === 'arm' && r < 430 && !e.out) { e.out = true; AU.sfx('rustle', .5, 1.3); }
    if (e.k === 'still' && e.eye && r < 330 && !e.woke) { e.woke = true; AU.sfx('deep', .3, 1.2); }
    if (e.k === 'clearing' && r < 0 && once('clear')) { clear = .001; speak('g_run_fine', 3.4); AU.sfx('hush', .5); }
    if (e.k === 'stone' && r < 900 && once('bolt2')) bolt = 1;
    if (e.k === 'gent') {               // he steps as she steps, twice, and then thinks better of it
      if (r < 1300 && once('gent')) speak('g_missbennet', 2.4);
      const l = Math.round(e.to / LANE);
      if (l !== lane && e.n < 2 && r > 250) { e.wait += dt; if (e.wait > .3) { e.wait = 0; e.to = lane * LANE; e.n++; speak(e.n === 1 ? 'g_run_after' : 'g_run_after2', 1.8); } } else e.wait = 0;
      e.x = lerp(e.x, e.to, 1 - Math.pow(.0006, dt));
      if (!e.hat && (e.n >= 2 && l !== lane || r < 200 && l !== lane)) { e.hat = true; AU.sfx('whisper', .5); }
    }
  }

  const cfg = {
    id: 'meadow', title: 'The Lower Meadows', music: 'run', amb: 'rain', composureBar: false,
    how: { goal: 'Jane rode to Netherfield in the rain, and lies ill there. You are Elizabeth. Run to her, over the Lower Meadows, where it is best not to stand still.', rows: [
      [(x, y, t) => { const k = Math.floor(t / 1.2) % 4, u = ease(clamp((t % 1.2) / .7, 0, 1)), d = [[-1, 0], [1, 0], [0, -1], [0, 1]][k], im = IMG.run_eliz; if (im) ctx.drawImage(im, 80 * (k === 2 ? 9 : k === 3 ? 20 : Math.floor(t * 8) % 6), 0, 80, 112, x - 15 + (k < 2 ? d[0] * u * 9 : 0), y - 21 - (k === 2 ? Math.sin(u * Math.PI) * 8 : 0), 30, 42); glove(x + 10 + d[0] * u * 12, y + 4 + d[1] * u * 13, 1 - u * .4, .5); }, 'SWIPE left or right to dodge, UP to jump, DOWN to duck.'],
      [(x, y, t) => { rect(x - 25, y - 22, 50, 44, '#3a2a1e'); ctx.save(); ctx.fillStyle = '#8fa7ac'; ctx.beginPath(); ctx.ellipse(x, y + 4, 19, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#eef6f6'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.ellipse(x - 8 + i * 8, y + 2 + (i % 2) * 5, 2 + q * 7, 1 + q * 3, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.globalAlpha = .7; for (let i = 0; i < 7; i++) { const q = (t * 2 + i * .37) % 1; rect(x - 22 + i * 7, y - 22 + q * 40, 1, 5, '#d5e3e6'); } ctx.restore(); }, 'Splash through every PUDDLE. Mud keeps you safe.'],
      [(x, y) => { rect(x - 25, y - 22, 50, 44, '#3a2a1e'); if (IMG.dry1) ctx.drawImage(IMG.dry1, x - 23, y - 9, 24, 24); if (IMG.run_sheepdry) { const s = IMG.run_sheepdry, h = 24, w = h * s.width / s.height; ctx.drawImage(s, x + 24 - w, y - 8, w, h); } txt('\u2717', x, y + 11, { align: 'center', size: 32, color: '#e0603c' }); }, 'Keep off anything DRY. The rain will not touch it.'],
    ] },
    hint: 'Splash through the puddles that have RINGS. Where there are no rings, keep out.',
    winText: 'She reached Netherfield with weary ankles, dirty stockings, and a face glowing with the warmth of exercise.',
    playOn: 'Run on, past Netherfield, and do not stop',
    score: { hi: true, marks: [3.5, 5.5], how: 'take every puddle you can.',
      get: () => ({ v: Math.floor(mud * 2) / 2, text: `${inches()} deep in mud, ${miles()} miles` }) },
    near: () => { const m = Math.max(0, TOTAL - dist) / TOTAL * MILES; return m < .6 ? 'She could see the windows of Netherfield.' : `Netherfield was ${m.toFixed(1)} miles off.`; },
    init(G) {
      genAt = 560; scenery(-60, 560); trail(150, 470, 0, 0); plan();
      G.dbg = () => ({ dist, v, lane, px, air, h, duck, stag, safeT, ts, mud, dry, stumbles, lesson, TOTAL, LANE, finished, streak, ents: ents.map(e => ({ k: e.k, r: e.at - dist, x: e.x, decor: !!e.decor, side: e.side, n: e.n, tall: !!e.tall })) });
      G.setDry = n => { dry = n; };
      G.warp = f => { dist = TOTAL * f; ents = []; genAt = dist + 500; beatN = Math.max(beatN, 5); while (evN < EVENTS.length && EVENTS[evN][0] < f) evN++; safe = lane; plan(); }; // for screenshots
    },
    update(G, dt0) {
      if (G.extra && !finished) {       // on past Netherfield
        finished = true; AU.ambience('rain', .3); extraAt = dist; ents = []; genAt = dist + 620; clear = 0; dry = 0; safe = lane; stage = 0; plan(); G.after(.6, () => speak('g_run_extra', 3.6));
      }
      // the first time a thing must be done, the world waits for her to do it, and stops altogether before she can come to harm
      if (lesson) ts = lerp(ts, .035 * clamp((taught.at - dist - 34) / 40, 0, 1), 1 - Math.pow(.0001, dt0)); else ts = lerp(ts, 1, 1 - Math.pow(.004, dt0));
      const dt = dt0 * ts; clock += dt;
      moves(G);
      const gent = ents.find(e => e.k === 'gent' && e.at > dist), slow = gent && gent.at - dist < 1000 ? .66 : 1;
      v = lerp(v, speed() * slow * (stag > 0 ? .55 : 1), 1 - Math.pow(.02, dt)); dist += v * dt;
      if (moveT < 1) { moveT = Math.min(1, moveT + dt / .17); px = lerp(from, lane * LANE, easeOut(moveT)); } else px = lane * LANE;
      bufT -= dt; if (late) { late.t -= dt; if (air >= 0 || duck >= 0 && (late.e.k === 'bough' || late.e.k === 'arch' || late.e.k === 'arm')) { cleared(late.e); late = null; } else if (late.t <= 0) { const e = late.e; late = null; stumble(G, e); } }
      if (air >= 0) { air += dt / JT * (fast ? 2.2 : 1); if (air >= 1) landed(G); else h = 4 * JH * air * (1 - air); }
      else if (h > 0) { drop += 1500 * dt; h -= drop * dt; if (h <= 0) landed(G); }                      // knocked out of the air
      if (duck >= 0) { duck += dt / CT; if (duck >= 1) duck = -1; }
      stag = Math.max(0, stag - dt); safeT = Math.max(0, safeT - dt);
      cam = lerp(cam, px * .62, 1 - Math.pow(.002, dt));
      curve = Math.sin(dist / 2600) * .9 + Math.sin(dist / 1130 + 2) * .5; heading = lerp(heading, curve * 26, 1 - Math.pow(.5, dt));
      const f = Math.floor(dist / 27) % 6; if (f !== foot) { foot = f; if (f % 3 === 0 && air < 0 && duck < 0) AU.sfx('run1', .3, rnd(.85, 1.15)); }
      if (clear > 0 && !finished) clear = Math.min(1, clear + dt / 2.2);
      rain = lerp(rain, clear > 0 ? 1 - clear : 1, 1 - Math.pow(.1, dt));
      dry = Math.max(0, dry - dt * .04); dryVis = lerp(dryVis, Math.max(dry, clear * .34), 1 - Math.pow(.08, dt));
      // the rain comes on and slackens as she runs, and is never quite silent until it stops for good
      swell = .5 + .33 * Math.sin(G.t * .57) + .17 * Math.sin(G.t * 1.03 + 1);
      AU.ambVol(Math.max(.2 * rain, (1 - clamp(dryVis * .85, 0, .8)) * lerp(.45, 1.15, swell) * lerp(.12, 1, rain)));
      if (dryVis > .3) { thud -= dt; if (thud <= 0) { AU.sfx('drywalk', clamp(dryVis, .3, 1) * .8, lerp(.9, 1.15, dryVis)); thud = lerp(3.4, 1.7, dryVis); } }
      nextBolt -= dt; if (nextBolt <= 0 && rain > .6) { bolt = 1; nextBolt = rnd(17, 26); } if (bolt === 1) { bolt = .999; flash('#dfe8f4', .22); G.after(.7, () => AU.sfx('thunder', .55, rnd(.85, 1.1))); } bolt = Math.max(0, bolt - dt * 1.5);
      if (turn.length && !AUbusy() && room(turn[0][0])) utter(...turn.shift());
      warnT = Math.max(0, warnT - dt0); if (cap) { cap.t += dt0; if (cap.t > cap.d) cap = null; }
      drops = drops.filter(p => { p.t -= dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; return p.t > 0; });
      const step = v * dt; lessonFor(G);
      for (const e of ents) {
        const r = e.at - dist; if (r > 1400) continue;
        stir(G, e, r, dt);
        if (!e.met && r <= 0) { e.met = true; if (r > -step - 40) meet(G, e); if (G.state !== 'play') return; }
      }
      if (ents.length && ents[0].at < dist - F || ents.length > 260) ents = ents.filter(e => e.at > dist - F - (e.len || 0));
      plan();
      if (!finished && dist >= TOTAL) { G.win(); AU.ambience('none'); }
    },
    draw(G) { world(G); ctx.drawImage(bw, 0, 0, W, H); if (G.state === 'play') hud(G); },
  };
  function lessonFor(G) {
    if (lesson || !G.teach) return;
    for (const e of ents) {
      if (!e.teach || e.met || said['l_' + e.teach]) continue; const r = e.at - dist;
      if (e.teach === 'side' && r < v * .7 && Math.round(e.x / LANE) === lane || e.teach === 'up' && r < v * .33 && !aloft() || e.teach === 'down' && r < v * .24 && duck < 0 && !aloft()) { lesson = e.teach; taught = e; return; }
    }
  }
  const inches = () => { const n = Math.floor(mud * 2) / 2, w = Math.floor(n), hf = n % 1 ? '\u00bd' : ''; return (w || !hf ? w : '') + hf + (n === 1 || n === .5 ? ' inch' : ' inches'); };
  const miles = () => (dist / TOTAL * MILES).toFixed(1);

  // ---------- the picture ----------
  // everything is drawn small, in the same size of dot, and then shown at full size
  let tex = null, crack = null; const seen = {}, coats = [];
  function mips(c) { const o = [c]; for (let i = 0; i < 2; i++) { const a = o[i], n = document.createElement('canvas'); n.width = a.width >> 1; n.height = a.height >> 1; const g = n.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(a, 0, 0, n.width, n.height); o.push(n); } return o; }
  function build() {
    const TW = 2048, TH = 416, c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'), m = IMG.meadow, tr = IMG.run_ground;
    for (let i = 0, x = TW / 2 - 108 - 216 * 5; x < TW; x += 216, i++) for (const up of [0, 1]) { g.save(); g.translate(i % 2 ? x + 216 : x, up ? TH : 0); g.scale(i % 2 ? -1 : 1, up ? -1 : 1); g.drawImage(m, 0, 40, 216, 208, 0, 0, 216, 208); g.restore(); }
    for (let y = 0; y < TH; y += 208) g.drawImage(tr, TW / 2 - 128, y);
    for (let y = 0; y < TH; y++) for (const s of [0, 1]) for (let q = 0; q < 26; q++) if (Math.random() > q / 26) { const x = s ? TW / 2 + 127 - q : TW / 2 - 128 + q; g.drawImage(m, (q * 7 + y * 3) % 200, 40 + y % 208, 1, 1, x, y, 1, 1); } // the track's grass goes ragged into the meadow's
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#a9b4b6'; g.fillRect(0, 0, TW, TH);
    tex = mips(c);
    const d = document.createElement('canvas'); d.width = 256; d.height = 208; const k = d.getContext('2d'); k.fillStyle = '#b7a67e'; k.fillRect(0, 0, 256, 208);
    for (let y = -20; y < 208; y += 38) for (let x = -20; x < 256; x += 38) { const im = IMG['dry' + rint(0, 7)]; if (im) k.drawImage(im, x, y); }
    crack = mips(d);
  }
  // a picture in the mist, at half size when it is far away
  function look(name, fog, half) {
    const key = name + fog + half; if (seen[key]) return seen[key];
    const im = IMG['run_' + name]; if (!im) return null;
    const c = document.createElement('canvas'), k = half ? 2 : 1; c.width = Math.max(1, Math.round(im.width / k)); c.height = Math.max(1, Math.round(im.height / k));
    const g = c.getContext('2d'); g.imageSmoothingEnabled = !!half; g.drawImage(im, 0, 0, c.width, c.height);
    if (fog) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = fog / 6; g.fillStyle = '#87979b'; g.fillRect(0, 0, c.width, c.height); }
    c.fw = im.width; c.fh = im.height; return seen[key] = c;
  }
  const mist = r => clamp(Math.floor((r - 260) / 230), 0, 5);
  function spr(name, x, r, o = {}) {
    const z = Z(r); if (z < .3) return; const s = (o.s || 1) / z, im = look(name, mist(r), s < .55); if (!im) return;
    const w = im.fw * s * (o.sx || 1), hh = im.fh * s, X = SX(x, r), Y = SY(r) + 1 - (o.up || 0) / z;
    b.save(); if (o.a !== undefined) b.globalAlpha = o.a;
    b.translate(Math.round(X), Math.round(Y)); if (o.lean) b.transform(1, 0, -o.lean, 1, 0, 0); if (o.flip) b.scale(-1, 1);
    const cut = o.cut || 1; // only the upper part, for things that rise out of the ground
    b.drawImage(im, 0, 0, im.width, im.height * cut, -Math.round(w / 2), -Math.round(hh * cut), Math.round(w), Math.round(hh * cut)); b.restore();
  }
  const wob = (s, t) => Math.sin(s + t * 3.1) * .5 + Math.sin(s * 1.7 + t * 6.3) * .3;
  // anything lying flat, one line of dots at a time
  function lay(e, r, grow, color) {
    const y0 = Math.max(HY + 3, Math.ceil(SY(r + e.len / 2 + grow))), y1 = Math.min(H, Math.floor(SY(Math.max(-F * .6, r - e.len / 2 - grow))));
    for (let y = y0; y <= y1; y++) {
      const z = D / (y - HY), rr = z * F - F, q = clamp((rr - r) / (e.len / 2 + grow), -1, 1), hw = (e.w + grow) * Math.pow(Math.max(0, 1 - q * q), .42) * (1 + .16 * wob(e.seed, q));
      const x0 = Math.round(W / 2 + (e.x - hw - cam) / z + bend(rr)), x1 = Math.round(W / 2 + (e.x + hw - cam) / z + bend(rr)); if (x1 > x0) { b.fillStyle = typeof color === 'function' ? color(q, y) : color; b.fillRect(x0, y, x1 - x0, 1); }
    }
  }
  function water(e, r, t) {
    const still = e.k === 'still', z = Z(r), g = still ? e.guile : 0;
    lay(e, r, 4, '#2a1f17');
    lay(e, r, 0, q => still ? (q > .35 ? mix('#26383c', '#7f959a', g) : q > -.2 ? mix('#141f24', '#5f767b', g) : mix('#0c1418', '#475b60', g)) : q > .4 ? '#9fb3b8' : q > -.2 ? '#758c92' : '#54696e');
    if (still) { // it holds a sky, but not this one
      b.fillStyle = '#e8f0ff'; for (let i = 0; i < 6; i++) { const a = e.seed + i * 2.4, q = Math.sin(a * 3) * .6, xx = Math.cos(a * 5) * e.w * .55; const rr = r + q * e.len / 2; if (z > 3.4) break; b.globalAlpha = .35 + .4 * Math.sin(a + t * 2) ** 2; b.fillRect(Math.round(SX(e.x + xx, rr)), Math.round(SY(rr)), 1, 1); } b.globalAlpha = 1;
      if (e.eye && r < 340 && r > -80) { const im = IMG.run_eye, a = clamp((340 - r) / 130, 0, 1), w = 44 / z, hh = 17 / z * a; b.globalAlpha = .8 * a; if (im) b.drawImage(im, SX(e.x, r) - w / 2, SY(r) - hh / 2, w, hh); b.globalAlpha = 1; }
    } else if (rain > .1) {
      b.lineWidth = 1; b.strokeStyle = '#eef6f6';
      for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + i * .29 + e.seed) % 1, n = Math.floor(t * 1.5 + i * .29 + e.seed) + i * 7, q = Math.sin(n * 5.3) * .5, xx = Math.sin(n * 3.7) * e.w * .5, rr = r + q * e.len / 2, zz = Z(rr); if (zz < .3) continue;
        b.globalAlpha = (1 - ph) * .95 * rain; b.beginPath(); b.ellipse(SX(e.x + xx, rr), SY(rr), (2 + ph * 11) / zz, (1 + ph * 4.4) / zz, 0, 0, Math.PI * 2); b.stroke(); }
      b.globalAlpha = 1;
    }
  }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mixed = {}; const mix = (a, c, k) => { const q = Math.round(k * 8), key = a + c + q; if (!mixed[key]) { const A = hex(a), C = hex(c); mixed[key] = `rgb(${A.map((v, i) => Math.round(lerp(v, C[i], q / 8))).join(',')})`; } return mixed[key]; };
  let shade = [];                       // the places on the screen where no rain is falling
  function dryPlace(e, r) {
    const z = Z(r), im = IMG['dry' + Math.floor(e.seed) % 8]; if (z < .32) return;
    if (e.len > 100) return parched(e, r);
    else if (im) { const y0 = SY(r + e.len / 2), y1 = SY(Math.max(-F * .6, r - e.len / 2)), w = e.w * 2.25 / z; b.drawImage(im, Math.round(SX(e.x, r) - w / 2), Math.round(y0 - 2), Math.round(w), Math.round(y1 - y0 + 4)); }
    if (r < 170 && r > -120) { const k = clamp((170 - r) / 110, 0, 1); lay({ ...e, w: e.w * .5 * k, len: e.len * .5 * k }, r, 1, '#1a120c'); } // it opens a little
    if (e.len < 100) shade.push([SX(e.x, r), e.w / z * 1.05, SY(r) + 6 / z]);
  }
  // the whole path gone dry, cracked like the ground behind her
  function parched(e, r) {
    lay(e, r, 4, 'rgba(30,22,14,.6)');
    const y0 = Math.max(HY + 3, Math.ceil(SY(r + e.len / 2))), y1 = Math.min(H, Math.floor(SY(Math.max(-F * .6, r - e.len / 2))));
    for (let y = y0; y <= y1; y++) {
      const z = D / (y - HY), rr = z * F - F, q = clamp((rr - r) / (e.len / 2), -1, 1), hw = e.w * Math.pow(1 - q * q * q * q, .5) * (1 + .14 * wob(e.seed, q * 3)), m = z > 2.5 ? 1 : 0, T = crack[m], k = 1.3 * (1 << m);
      const x0 = Math.round(W / 2 + (e.x - hw - cam) / z + bend(rr)), w = Math.round(2 * hw / z), row = ((Math.floor((dist + rr) / k) % T.height) + T.height) % T.height;
      if (w > 0) b.drawImage(T, Math.floor(60 / (1 << m) + (e.x + LANE) / k), row, Math.max(1, Math.round(2 * hw / k)), 1, x0, y, w, 1);
    }
  }
  // the one way that is still wet: dark, with the light lying on it
  function wet(e, r) {
    lay({ ...e, w: e.w + 3 }, r, 0, 'rgba(18,16,14,.42)');
    for (let i = 0; i < 16; i++) { const q = Math.sin(e.seed + i * 4.1) * .85, rr = r + q * e.len / 2, z = Z(rr); if (z < .45 || z > 6) continue; b.globalAlpha = .4 + .4 * Math.sin(clock * 4 + i * 2); b.fillStyle = '#d6e6e6'; b.fillRect(Math.round(SX(e.x + Math.sin(e.seed + i * 7.7) * e.w * .7, rr)), Math.round(SY(rr)), Math.max(1, Math.round(7 / z)), 1); }
    b.globalAlpha = 1;
  }

  function thing(e, r, t) {
    const k = e.k;
    if (k === 'puddle' || k === 'still') return water(e, r, t);
    if (k === 'dry') return dryPlace(e, r);
    if (k === 'wet') return wet(e, r);
    if (k === 'ditch') { lay({ ...e, w: 700 }, r, 5, '#202b19'); lay({ ...e, w: 700 }, r, 0, q => q > .4 ? '#1c1610' : q > -.4 ? '#0f1416' : '#1c262a');
      const z = Z(r), far = SY(r + e.len / 2), by = SY(Math.max(-F * .6, r - e.len / 2)), sh = cam / z; // grass hangs over both banks, and a little light lies along the bottom
      for (let x = 0; x < W; x++) { const n = Math.abs(Math.sin(Math.floor((x + sh) * Math.min(z, 3)) * 12.9898) * 43758.5) % 1, k = Math.ceil((2 + n * 9) / z); b.fillStyle = n > .6 ? '#34462a' : n > .3 ? '#293822' : '#202b19'; b.fillRect(x, Math.round(far) - 1, 1, Math.ceil(k * .7)); b.fillRect(x, Math.round(by - k * .8), 1, k + 2); if (n > .86) { b.fillStyle = 'rgba(150,180,190,.45)'; b.fillRect(x, Math.round(lerp(far, by, .55 + n * .2)), 3, 1); } }
      if (z < 5) for (let i = -5; i <= 5; i++) if (Math.abs(i) > 1) spr('reeds' + (i & 1), i * 44 + 10, r - 36, { s: .55 }); return; }
    if (k === 'hand') { const u = clamp((620 - r) / 260, 0, 1); if (u > 0) spr('hand', e.x + Math.sin(t * 2) * 2, r, { cut: u, lean: Math.sin(t * 3) * .1 }); return; }
    if (k === 'rail') return spr(e.v ? 'rail2' : 'rail', e.x, r, { s: 1.04, flip: e.flip });
    if (k === 'log') return spr(e.v ? 'log2' : 'log', e.x, r, { s: 1.08, flip: e.flip });
    if (k === 'bush' || k === 'd_bush') return spr('bush' + (e.v & 1), e.x, r, { s: (e.s || 1.02) * (e.tall ? 1.15 : 1), flip: e.flip });
    if (k === 'reeds' || k === 'd_reeds') return spr('reeds' + (e.v & 1), e.x, r, { s: e.s || 1.02, flip: e.flip, lean: .05 * Math.sin(t * 2 + e.seed) });
    if (k === 'd_willow' || k === 'd_elm') return spr(k.slice(2), e.x, r, { s: e.s, flip: e.flip });
    if (k === 'sheep') return spr('sheep' + e.v, e.x, r, { flip: e.flip });
    if (k === 'sheepdry') { shade.push([SX(e.x, r), 24 / Z(r), SY(r)]); return e.up ? spr('sheepup', e.x, r, { s: 1.1 }) : spr('sheepdry', e.x, r); }
    if (k === 'arch') return spr('arch', e.x, r, { s: 1.02, flip: e.flip });
    if (k === 'bough') { spr('elm', 178, r + 6, { s: 1.75 }); spr('bough', 0, r, { s: 1.5, up: 26, a: clamp((r + 60) / 110, 0, 1) }); return; }
    if (k === 'arm') { const o = clamp((430 - r) / 120, 0, 1); if (o <= 0) return spr('reeds0', e.x + e.side * 14, r, { lean: -e.side * .14 * Math.sin(t * 5) }); return spr('reedarm', e.x + e.side * lerp(22, 0, o), r, { s: 1.35, flip: e.side > 0 }); }
    if (k === 'scare') { return spr(r > 300 ? 'scare' : 'scaref', e.x, r, { s: e.s }); }
    if (k === 'gent') { shade.push([SX(e.x, r), 26 / Z(r), SY(r)]); parched({ x: e.x, w: 27, len: 52, seed: 3 }, r); return spr(e.hat ? 'hat' : 'gent', e.x + (e.hat ? 1 : 0), r, { s: 1.24 }); }
    if (k === 'gateL' || k === 'gateR') return spr(k, e.x, r, { s: 1.35 });
    if (k === 'stone') { const z = Z(r), s = 1.05 / z, im = IMG.s_stone; if (z < .5 || !im) return; const X = SX(e.x, r), Y = SY(r); b.drawImage(im, Math.round(X - 32 * s), Math.round(Y - 60 * s), Math.round(64 * s), Math.round(64 * s)); if (z < 3) shade.words = [X, Y, s]; }
  }
  // the green jacket, and the petticoat in as many inches of mud as she has got
  function dress(n) {
    if (coats[n]) return coats[n]; const im = IMG.run_eliz; if (!im || !n) return coats[n] = im;
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    try {
      const q = g.getImageData(0, 0, c.width, c.height), p = q.data, skirt = i => p[i + 3] > 200 && p[i] > 135 && p[i] - p[i + 1] < 52 && p[i] - p[i + 2] > 12 && p[i + 1] > 90;
      for (let x = 0; x < c.width; x++) {
        let y1 = 0; for (let y = c.height - 1; y > 44; y--) if (skirt((y * c.width + x) * 4)) { y1 = y; break; }
        const cx = x % 80, up = n * 5.2 + Math.sin(cx * .9) * 2 + Math.sin(cx * 2.3) * 1.6;
        for (let y = 45; y <= y1; y++) { const i = (y * c.width + x) * 4, k = y1 - y; if (!skirt(i)) continue; if (k < up || k < up + 11 && (cx * 7 + y * 13) % 11 === 0) { const l = (p[i] + p[i + 1] + p[i + 2]) / 690; p[i] = 104 * l; p[i + 1] = 76 * l; p[i + 2] = 50 * l; } }
      }
      g.putImageData(q, 0, 0);
    } catch (e) { return coats[n] = im; }
    return coats[n] = c;
  }
  function lizzy(G) {
    const im = dress(clamp(Math.floor(mud), 0, 6)); if (!im) return;
    let c = Math.floor(dist / 27) % 6;
    if (stag > 0 && air < 0) c = 22 + clamp(Math.floor((1 - stag / .55) * 6), 1, 5);
    else if (air >= 0) c = 6 + clamp(Math.floor(2 + air * 6), 2, 7);
    else if (duck >= 0) c = 14 + (duck < .1 ? 3 : duck < .2 ? 4 : duck > .9 ? 3 : duck > .8 ? 4 : 6);
    else if (G.state === 'intro') c = 1;
    const x = SX(px, 0), y = PY - h, bob = air < 0 && duck < 0 && c < 6 ? [1, -2, -4, 1, -2, -4][c] : 0;
    b.fillStyle = 'rgba(10,8,6,.4)'; b.beginPath(); b.ellipse(x, PY + 1, 17 - h * .1, 4.5 - h * .025, 0, 0, Math.PI * 2); b.fill();
    b.save(); b.translate(Math.round(x), Math.round(y + bob)); if (moveT < 1) b.rotate(Math.sign(lane * LANE - from) * .1 * Math.sin(moveT * Math.PI));
    if (safeT > 0 && stag <= 0 && Math.floor(clock * 14) % 2) b.globalAlpha = .55;
    b.drawImage(im, c * 80, 0, 80, 112, -40, -106, 80, 112); b.restore();
  }
  function world(G) {
    if (!IMG.run_ground || !IMG.meadow) return; if (!tex) build();
    const t = clock + (G.state === 'intro' ? G.st : 0); shade = [];
    // sky, and what the lightning shows standing behind the hills
    const sky = IMG.run_sky, ox = Math.round(-108 - heading * 1.6), top = HY - 116;
    if (sky) { b.drawImage(sky, 0, 0, 432, 6, ox, 0, 432, top + 1); b.drawImage(sky, ox, top); }
    if (bolt > 0 && IMG.run_shadow) { b.save(); b.beginPath(); b.rect(0, 0, W, HY - 46); b.clip(); b.globalAlpha = .5 * clamp(bolt * 1.6 - .4, 0, 1); b.drawImage(IMG.run_shadow, Math.round(W * .66 - heading), 16, 82, 112); b.restore(); }
    if (clear > 0) { b.globalAlpha = clear * .5; const g = b.createLinearGradient(0, 0, 0, HY); g.addColorStop(0, '#d8c890'); g.addColorStop(1, '#f4ecc8'); b.fillStyle = g; b.globalCompositeOperation = 'soft-light'; b.fillRect(0, 0, W, HY); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; }
    const p = clamp(dist / TOTAL, 0, 1), house = IMG.run_house;
    b.fillStyle = '#87979b'; b.fillRect(0, HY, W, 14);
    // the ground
    for (let y = HY + 2; y < H; y++) {
      const z = D / (y - HY), r = z * F - F, m = z > 5 ? 2 : z > 2.2 ? 1 : 0, T = tex[m], k = 1.29 * (1 << m), row = Math.floor((dist + r) / k) % T.height, q = k / z, x0 = W / 2 + bend(r) - cam / z - T.width * q / 2;
      const a = clamp(Math.floor(-x0 / q), 0, T.width - 1), n = Math.min(T.width - a, Math.ceil(W / q) + 2); // only what is in view
      b.drawImage(T, a, row < 0 ? row + T.height : row, n, 1, x0 + a * q, y, n * q, 1);
    }
    if (house && !finished) { const s = lerp(.2, 1.35, p * p), w = house.width * s, hh = house.height * s; b.globalAlpha = lerp(.45, 1, p); b.imageSmoothingEnabled = s < .6; b.drawImage(house, Math.round(W / 2 - w / 2 + bend(1500) * .5), Math.round(HY + 5 - hh), Math.round(w), Math.round(hh)); b.imageSmoothingEnabled = false; b.globalAlpha = 1; }
    { const g = b.createLinearGradient(0, HY - 34, 0, HY + 66); g.addColorStop(0, 'rgba(135,151,155,0)'); g.addColorStop(.24, 'rgba(135,151,155,.3)'); g.addColorStop(.35, 'rgba(135,151,155,.97)'); g.addColorStop(.49, 'rgba(135,151,155,.95)'); g.addColorStop(.62, 'rgba(135,151,155,.6)'); g.addColorStop(1, 'rgba(135,151,155,0)'); b.fillStyle = g; b.fillRect(0, HY - 34, W, 100); }
    // where it is not raining, behind her
    const edge = H - dryVis * 132; if (dryVis > .02) for (let y = Math.floor(edge); y < H; y++) { const z = D / (y - HY), r = z * F - F, T = crack[0], w = T.width * 1.3 / z, a = clamp((y - edge) / 26, 0, 1); b.globalAlpha = a * .82; const row = ((Math.floor((dist + r) / 1.3) % 208) + 208) % 208; for (let i = -2; i <= 2; i++) b.drawImage(T, 0, row, 256, 1, Math.round(W / 2 - cam / z + (i - .5) * w), y, Math.ceil(w), 1); } b.globalAlpha = 1;
    // rain on the ground
    if (rain > .05) { b.fillStyle = '#dce8ea'; for (let i = 0; i < 90 * rain; i++) { const y = HY + 12 + Math.pow(Math.random(), .8) * (H - HY - 12), z = D / (y - HY); if (y > edge) continue; b.globalAlpha = .16 + .4 * Math.random() / Math.max(1, z * .6); b.fillRect(Math.floor(Math.random() * W), Math.floor(y), z < 1.6 ? 2 : 1, 1); } b.globalAlpha = 1; }
    const list = ents.filter(e => e.at - dist < 2300 && e.at - dist > -F * .72).sort((a, c) => (flat[c.k] || c.k === 'wet' ? 1 : 0) - (flat[a.k] || a.k === 'wet' ? 1 : 0) || c.at - a.at);
    let drawn = false;
    for (const e of list) { const r = e.at - dist; if (!drawn && r < 0 && !(flat[e.k] || e.k === 'wet')) { shadow(t); lizzy(G); drawn = true; } thing(e, r, t); }
    if (!drawn) { shadow(t); lizzy(G); }
    drops.forEach(q => { b.fillStyle = q.c; b.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); });
    fall(edge);
    if (clear > 0) { b.globalCompositeOperation = 'soft-light'; b.fillStyle = '#ffe9a8'; b.globalAlpha = clear * .45; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; }
  }
  // it stands behind us, so only its shadow is seen
  function shadow(t) {
    if (dryVis < .06 || !IMG.run_shadow) return; const hh = 70 + dryVis * 190, w = 150 + dryVis * 90;
    b.save(); b.globalAlpha = clamp(dryVis * .85, 0, .66); b.drawImage(IMG.run_shadow, Math.round(W / 2 - w / 2 + Math.sin(t * 1.3) * 7 + (px - cam) * .6), Math.round(H + 34 - hh), Math.round(w), Math.round(hh)); b.restore();
  }
  const streaks = Array.from({ length: 120 }, () => ({ x: rnd(-20, W + 20), y: rnd(H), v: rnd(420, 720), l: rnd(7, 17) }));
  let lastT = 0;
  function fall(edge) {
    const now = TIME, dt = clamp(now - lastT, 0, .05) * Math.max(ts, .12); lastT = now;
    b.fillStyle = '#d5e3e6';
    streaks.forEach((s, i) => {
      s.y += s.v * dt; s.x -= s.v * dt * .1; if (s.y > H) { s.y = -s.l; s.x = rnd(0, W + 40); }
      if (i > 120 * rain * lerp(.6, 1, swell) || s.y > edge - 14) return;
      for (const q of shade) if (Math.abs(s.x - q[0]) < q[1] && s.y < q[2]) return;
      b.globalAlpha = .1 + (s.v - 420) / 300 * .34; const n = Math.ceil(s.l / 6); for (let k = 0; k < n; k++) b.fillRect(Math.round(s.x + (n - k) * .8), Math.round(s.y + k * 6), 1, 6);
    });
    b.globalAlpha = 1;
  }
  function hud(G) {
    const w = shade.words; // the old boundary stone. Nobody remarks on it.
    if (w) [['NETHER', 34, 6.4], ['FELD', 25, 7], ['PARK', 15, 5.5]].forEach(([s, up, size]) => txt(s, w[0], w[1] - up * w[2], { align: 'center', sc: true, size: size * w[2], shadow: false, color: 'rgba(26,24,20,.8)' }));
    rect(0, 0, W, 28, '#0b0907', .72);
    if (finished) txt(miles() + ' miles', 8, 17, { size: 12, sc: true, color: INK }); else meter(8, 18, 92, dist / TOTAL, 'To Netherfield', { size: 11, color: '#a8c08a', labelColor: '#f0e2c4' });
    meter(W - 100, 18, 92, mud / 6, 'Mud: ' + inches(), { size: 11, color: mud >= 6 ? GOLD : '#b8864e', labelColor: '#f0e2c4' });
    if (warnT > 0 && !lesson) alarm('It is close behind you!', 28);
    if (cap && !lesson) even(cap.text, 190, { size: 12, italic: true }).forEach((l, i) => tag(l, W / 2, (warnT > 0 ? 72 : 48) + i * 16, { size: 12, a: clamp(Math.min(cap.t * 5, (cap.d - cap.t) * 3), 0, 1) }));
    if (lesson) {
      const x = SX(px, 0), y = 262; tag({ side: 'Swipe LEFT or RIGHT', up: 'Swipe UP to jump', down: 'Swipe DOWN to duck' }[lesson], W / 2, 62, { size: 16, color: '#ffe6b0' });
      if (lesson === 'side') coach('drag', x, y, x + (lane <= 0 ? 58 : -58), y); else coach('drag', x + 34, lesson === 'up' ? y + 24 : y - 34, x + 34, lesson === 'up' ? y - 34 : y + 24);
    }
  }
  return MiniGame(cfg, onWin);
};

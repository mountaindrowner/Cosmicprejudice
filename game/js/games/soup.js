// Bonus: A Little Soup, a Little Fish. Her ladyship's dinner, exactly as Mr. Collins dictates: three soups, two fish, and a small dish of something raw.
// Stir round and round; put in what he calls for; stop when her ladyship speaks. Then take the skins off the fish, draw the backbones, pick out the small ones, and serve what is left.
'use strict';
GAMES.soup = onWin => {
  const C = { x: W / 2, y: 184 }, R = 38;                              // the middle of the tureen, and how far the soup goes
  // each soup: what happens, and how far through the stirring it happens
  const SOUPS = [
    { pic: 'white', name: 'The white soup', turns: 3.4, line: 'g_soup_start', at: [[.4, 'add', ['parsley'], 'g_so_parsley']] },
    { pic: 'pea', name: 'The second soup', turns: 3.8, line: 'g_soup_two', at: [[.22, 'add', ['lemon'], 'g_so_lemon'], [.5, 'hush', 'g_lc_hush'], [.75, 'add', ['salt'], 'g_so_salt']] },
    { pic: 'turtle', name: 'The third soup', turns: 4.4, line: 'g_soup_three', at: [[.2, 'add', ['carrot', 'onion', 'pepper'], 'g_so_three'], [.45, 'turn', 'g_lc_other'], [.66, 'eye', 'g_lc_eye'], [.82, 'hush', 'g_lc_hush2']] }];
  const FISH = [
    { pic: 'so_fish1', skin: 'so_skin1', name: 'The first fish', x: 20, y: 134, spine: 'so_spine1', head: 66, tail: 174, sy: 182, line: 'g_soup_fish', from: 1, n: 5, bw: 112 },
    { pic: 'so_fish2', skin: 'so_skin2', name: 'The second fish', x: 20, y: 134, spine: 'so_spine2', head: 70, tail: 164, sy: 184, line: 'g_soup_fish2', from: -1, n: 7, bw: 104, lively: true }];
  const JARS = ['salt', 'lemon', 'parsley', 'onion', 'carrot', 'pepper'], jar = i => ({ x: 4 + i * 34.9, y: 262, w: 33, h: 46 });
  const DISH = { x: W / 2, y: 192, r: 34 }, COURSES = SOUPS.length + FISH.length + 1;
  const words = id => ((DATA.script.game_lines || {})[id] || ['', ''])[1];
  let step = 0, T = 0, said = null, scolds = 0, run = 0, over = 0;
  let stir = 0, ang = null, swirl = 0, dir = 1, done = 0, want = [], wantAll = [], ask = 0, hush = 0, fidget = 0, wrongWay = 0, eyeT = -1, floats = [], drops = [], her = '', herT = 0, lad = [C.x + 14, C.y - 6], nag = 0, later = null;
  let peel = 0, bare = false, off = 0, pull = 0, pulling = false, drawn = false, away = 0, small = [], bits = [], held = null, covered = 0;
  const soup = () => SOUPS[step], fish = () => FISH[step - SOUPS.length];
  // nobody speaks while her ladyship is speaking: what he has to say is written up at once, and said when she has done
  function collins(id) { said = words(id); if (herT > 0) later = id; else { later = null; AU.say(id); } }
  function lady(id) { her = words(id); herT = Math.max((DATA.vo[id] || { d: 3 }).d + .7, 2.6); later = null; AU.say(id); return herT; }
  function begin() {
    T = 0; stir = 0; ang = null; swirl = 0; dir = 1; done = 0; want = []; hush = 0; floats = []; eyeT = -1; peel = 0; bare = false; off = 0; pull = 0; pulling = drawn = false; away = 0; small = [];
    if (step < SOUPS.length) collins(soup().line);
    else if (fish()) said = fish().lively ? 'The second fish is not at all like the first. Take off the skin, from the TAIL.' : 'First, her ladyship will have the SKIN off. Begin at the head.';
    else { collins('g_soup_raw'); bits = Array.from({ length: 6 }, (_, i) => ({ k: i, x: [32, 184, 28, 188, 70, 148][i], y: [118, 124, 256, 250, 284, 288][i], on: false, ph: rnd(0, 6), a: rnd(0, 6) })); }
  }
  function next(G) {
    if (over) return; over = 1; const last = step === SOUPS.length + FISH.length - 1; run = 0;
    grand(['Perfectly stirred.', 'Her ladyship approves.', 'Nobody asked what it was.', 'Not a bone in it.', 'Not one bone.'][step], `Course ${step + 1} of ${COURSES} is ready`);
    G.after(.55, () => { if (step === 1 || step === 3) lady('g_lc_good'); }); G.after(step === 1 || step === 3 ? .7 + Math.max((DATA.vo.g_lc_good || { d: 2 }).d + .7, 2.6) : 1.7, () => { step++; over = 0; begin(); if (last) her = ''; });
  }
  const scold = (text, id) => { scolds++; run = 0; oops(text, W / 2, 124); if (id && herT <= 0) collins(id); };
  // the soup goes round, the middle faster than the edge, in rings: what is in it goes round with it
  function drawSoup(s, t) {
    const im = IMG['so_' + s.pic]; if (!im) return; const cx = 72, cy = s.pic === 'white' ? 73 : 72; ctx.drawImage(im, C.x - cx, C.y - cy);
    for (const [r, k] of [[R, .55], [30, .8], [22, 1.05], [13, 1.35]]) { ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, r, 0, Math.PI * 2); ctx.clip(); ctx.translate(C.x, C.y); ctx.rotate(swirl * k * .5); ctx.drawImage(im, -cx, -cy); ctx.restore(); }
  }
  function drawWake(s) {      // the furrow behind the ladle
    if (!inp.down || ang === null || hush > 0) return; const d = clamp(Math.hypot(inp.x - C.x, inp.y - C.y), 10, 27), a0 = Math.atan2(lad[1] - C.y, lad[0] - C.x); ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, R - 1, 0, Math.PI * 2); ctx.clip();
    for (let i = 1; i < 12; i++) { const a = a0 - dir * i * .13, r = d + Math.sin(i * 1.7) * 1.4; rect(C.x + Math.cos(a) * r - 1, C.y + Math.sin(a) * r - .5, 2.4, 1.2, s.pic === 'white' ? '#fffaf0' : s.pic === 'pea' ? '#c2d878' : '#c08a58', (1 - i / 12) * .8); rect(C.x + Math.cos(a) * (r + 3.4) - 1, C.y + Math.sin(a) * (r + 3.4), 2, 1, '#1a1008', (1 - i / 12) * .25); }
    ctx.restore();
  }
  // the ladle: its bowl goes down into the soup, and the handle leans out over the edge to the right
  function drawLadle(s, t) {
    const [x, y] = lad, lean = .62 + (x - C.x) * .006 + Math.sin(t * 7) * (inp.down && !hush ? .012 : 0); const put = () => { ctx.translate(x, y); ctx.rotate(lean); img('so_ladle', -19, -95); };
    ctx.save(); ctx.globalAlpha = .3; ctx.filter = 'brightness(0)'; ctx.translate(5, 6); put(); ctx.restore(); ctx.save(); put(); ctx.restore();
    // the soup comes up over the front of the bowl
    ctx.save(); ctx.beginPath(); ctx.ellipse(x - 2, y + 15, 22, 12 + Math.sin(t * 5) * .6, -.12, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.arc(C.x, C.y, R, 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = .82; ctx.translate(C.x, C.y); ctx.rotate(swirl * .4); const im = IMG['so_' + s.pic]; if (im) ctx.drawImage(im, -72, s.pic === 'white' ? -73 : -72); ctx.restore();
  }

  const cfg = {
    id: 'soup', title: 'A Little Soup, a Little Fish', music: 'collins', amb: 'fire',
    how: { goal: 'Mr. Collins has told Longbourn how dinner is got ready for Lady Catherine. You are to cook it, exactly so. She knows at once when it has been done otherwise.', rows: [
      [(x, y, t) => { const im = IMG.so_white, a = t * 2.6; if (im) ctx.drawImage(im, x - 24, y - 22, 46, 46 * im.height / im.width); glove(x + Math.cos(a) * 11, y + Math.sin(a) * 8, 1, .6); }, 'STIR the soup. Go round and round with your finger.'],
      [(x, y, t) => { img('so_lemon', x - 25, y - 14, { s: .85 }); img('so_salt', x - 1, y - 14, { s: .85, a: .5 }); tapping(x - 9, y + 5, t); }, 'When he asks for something, TAP it.'],
      [(x, y) => headIcon('LADYC', x - 20, y - 20, 40, 'aa'), 'When LADY CATHERINE speaks, STOP.'],
    ] },
    winText: 'Dinner was served exactly as her ladyship directs. The small dish was eaten by nobody, and was empty by morning.',
    composureBar: false, pauseAt: [W - 15, 3],
    score: { hi: false, marks: [150, 100], how: 'do exactly as Mr. Collins says, and at once.',
      get: G => ({ v: Math.round(G.t + scolds * 6), text: `Six courses in ${Math.round(G.t)} seconds, ${scolds ? `scolded ${scolds === 1 ? 'once' : scolds + ' times'}` : 'never scolded'}` }) },
    init(G) { G.dbg = s => { if (s !== undefined) { step = s; over = 0; begin(); } return { step, soups: SOUPS.length, C, stir, dir, hush, want, over, scolds, jars: JARS.map((n, i) => ({ n, x: jar(i).x + 16, y: jar(i).y + 18 })), fish: fish() || null, peel, bare, pull, drawn, small, bits: bits.map(b => ({ x: b.x, y: b.y, on: b.on })), DISH, covered, COVER: [COVER.x + COVER.w / 2, COVER.y + COVER.h / 2] }; }; },
    start() { begin(); },
    update(G, dt) {
      T += dt; herT = Math.max(0, herT - dt); if (later && herT <= 0) { AU.say(later); later = null; } nag = Math.max(0, nag - dt); drops.forEach(d => { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 240 * dt; }); drops = drops.filter(d => d.t < .5);
      floats.forEach(f => { f.t += dt; if (f.t >= .4 && !f.in) { f.in = true; AU.sfx('plop', .8); for (let i = 0; i < 12; i++) drops.push({ x: f.tx, y: f.ty, vx: rnd(-55, 55), vy: rnd(-95, -35), t: 0 }); } });
      if (over) return;
      if (step < SOUPS.length) {
        const s = soup(); if (eyeT >= 0) eyeT += dt;
        if (want.length) {                                              // something is called for: nothing else goes on until it is in
          ask += dt; ang = null;
          if (tapped()) JARS.forEach((n, i) => {
            if (!inRect(inp.x, inp.y, jar(i)) || !want.length) return;
            if (n === want[0]) { want.shift(); const a = rnd(0, 6.28); floats.push({ n, x: jar(i).x + 16, y: jar(i).y + 14, tx: C.x + Math.cos(a) * 17, ty: C.y + Math.sin(a) * 14, a, r: rnd(12, 24), t: 0 }); cheer('', jar(i).x + 16, jar(i).y + 16, run++); if (!want.length) { said = 'Very good. Now stir again.'; ang = null; } }
            else { scold('Not that!', 'g_so_not'); ask = 0; }
          });
          return;
        }
        if (hush > 0) hush -= dt;
        if (inp.down) {
          const dx = inp.x - C.x, dy = inp.y - C.y, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
          if (ang !== null && d > 6 && d < 105) {
            let da = a - ang; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; da = clamp(da, -.6, .6);
            if (hush > 0) { if (herT > .4 && T > .7) fidget += Math.abs(da); if (fidget > .8) { fidget = 0; T = 0; hush = Math.max(hush, 1.4); stir = Math.max(.02, stir - .05); scold('STOP. She is speaking.'); } }
            else if (da * dir > 0) { swirl += da; wrongWay = 0; if (floats.every(f => f.in)) stir = Math.max(stir, Math.min(herT > 0 ? s.at[done] ? s.at[done][0] : .97 : 1, stir + Math.abs(da) / (Math.PI * 2 * s.turns))); if (stir > .08) G.learned(); if (Math.random() < dt * 5) AU.sfx('pour', .16, rnd(1.2, 1.6)); }
            else if (Math.abs(da) > .015) { wrongWay += Math.abs(da); swirl += da * .3; if (wrongWay > 2.6 && nag <= 0) { wrongWay = 0; nag = 1.6; if (dir > 0) scold('The other way!', 'g_soup_widder'); else scold('The OTHER way!'); } }
          }
          ang = a; const k = Math.min(1, 24 / Math.max(1, d)), tx = C.x + dx * k, ty = C.y + dy * k * .85; if (hush <= 0) { lad[0] = lerp(lad[0], tx, Math.min(1, dt * 18)); lad[1] = lerp(lad[1], ty, Math.min(1, dt * 18)); }
        } else ang = null;
        const e = s.at[done];
        if (e && stir >= e[0] && herT <= 0) {                             // and nothing new is called for until she has done
          done++; fidget = 0; T = 0;
          if (e[1] === 'add') { want = e[2].slice(); wantAll = e[2]; ask = 0; collins(e[3]); }
          else if (e[1] === 'hush') { hush = lady(e[2]) - .2; AU.sfx('hush', .4); }
          else if (e[1] === 'turn') { dir = -dir; wrongWay = -3; lady(e[2]); said = 'Her ladyship now prefers it the other way. It has always been the other way.'; AU.sfx('page', .6); }
          else if (e[1] === 'eye') { eyeT = 0; her = ''; herT = .6; AU.sfx('squelch', .6); G.after(.5, () => lady(e[2])); G.after(3.4, () => { said = 'Only a crouton.'; }); }
        }
        if (stir >= 1 && done >= s.at.length && hush <= 0 && herT <= 0) next(G);
      } else if (fish()) {
        const f = fish(), from = f.from > 0 ? f.head : f.tail, len = f.tail - f.head;
        if (bare) off += dt;
        if (!bare) {                                                    // the skin first: a corner of it, and then all of it
          const at = from + peel * len * f.from; if (tapped() && Math.abs(inp.y - f.sy) < 34 && Math.abs(inp.x - at) < 36) pulling = true; if (!inp.down) pulling = false;
          if (pulling) { const q = clamp((inp.x - from) * f.from / len, 0, 1); if (q > peel) { if (Math.floor(q * 9) > Math.floor(peel * 9)) AU.sfx('peel', .7, .9 + q * .3); peel = Math.min(q, peel + dt * 1.5); } }
          if (peel >= .97) { peel = 1; bare = true; off = 0; pulling = false; G.learned(); AU.sfx('squelch', .4, 1.2); cheer('Off it comes!', W / 2, f.sy - 6, run++); collins(f.line); }
        } else if (!drawn) {
          if (tapped() && Math.abs(inp.y - f.sy) < 26 && Math.abs(inp.x - from - (pull * len) * f.from) < 34) pulling = true; if (!inp.down) pulling = false;
          if (pulling) {
            if (Math.abs(inp.y - f.sy) > 42) { pulling = false; pop('Gently. Along the middle.', W / 2, 262, '#ffb09a'); }
            else { const q = clamp((inp.x - from) * f.from / len, 0, 1); if (q > pull) { if (Math.floor(q * 12) > Math.floor(pull * 12)) AU.sfx('drycrack', .22, 1.4 + q * .6); pull = Math.min(q, pull + dt * 1.7); } }
          }
          if (pull >= 1) { drawn = true; pulling = false; G.learned(); cheer('Out it comes!', W / 2, f.sy - 6, run++); lady('g_lc_bones'); said = 'There will be a few small bones. Her ladyship counts them. Tap each one.';
            const L = f.head + 8, w = len - 20; small = Array.from({ length: f.n }, (_, i) => ({ k: i, x: L + w * (i + .5) / f.n + rnd(-3, 3), y: f.sy + (i % 2 ? 10 : -11) * (1 - .45 * i / f.n) + rnd(-2, 2), got: false, a: rnd(-.7, .7), dip: 0, next: rnd(1.6, 4) })); }
        } else {
          away += dt;
          // the bones of the second fish are not all resigned to it
          if (f.lively) for (const b of small) if (!b.got) { b.next -= dt; if (b.next < 0) { if (b.dip === 0) { b.dip = 1; b.next = .7; } else { b.dip = 0; b.next = rnd(1.5, 3.2); b.x = clamp(b.x + rnd(-13, 13), f.head + 8, f.tail - 12); AU.sfx('squelch', .2, 1.5); } } }
          small.forEach(b => { if (b.got) b.t += dt; });
          if (tapped() && away > .3) {
            const b = small.filter(b => !b.got && !b.dip).sort((p, q) => Math.hypot(inp.x - p.x, inp.y - p.y) - Math.hypot(inp.x - q.x, inp.y - q.y))[0];
            if (b && Math.hypot(inp.x - b.x, inp.y - b.y) < 15) { b.got = true; b.t = 0; b.x0 = b.x; b.y0 = b.y; AU.sfx('clink', .5, 1.2); cheer('', b.x, b.y, small.filter(b => b.got).length - 1); }
          }
          if (herT <= 0 && small.every(b => b.got)) next(G);
        }
      } else {
        if (covered > 0) { covered += dt; if (covered > 1 && covered - dt <= 1) lady('g_lc_end'); if (covered > 3.4 && herT <= 0 && G.state === 'play') G.win(); return; }
        if (tapped()) { const d = b => Math.hypot(inp.x - b.x, inp.y - b.y) + (b.on ? 8 : 0); held = bits.filter(b => Math.hypot(inp.x - b.x, inp.y - b.y) < 20).sort((a, b) => d(a) - d(b))[0] || null; if (held) { held.on = false; AU.sfx('squelch', .3, 1.3); } }
        if (held && inp.down) { held.x = clamp(inp.x, 14, W - 14); held.y = clamp(inp.y, 124, H - 92); }
        if (held && !inp.down) { held.on = Math.hypot(held.x - DISH.x, held.y - DISH.y) < DISH.r + 2; if (held.on) cheer('', held.x, held.y, bits.filter(b => b.on).length - 1); held = null; }
        // whatever it is, it does not care to stay on the dish
        for (const b of bits) if (b.on && b !== held) {
          const a = Math.atan2(b.y - DISH.y, b.x - DISH.x) + Math.sin(T + b.ph) * .6; b.x += Math.cos(a) * dt * 2.1; b.y += Math.sin(a) * dt * 2.1;
          if (Math.hypot(b.x - DISH.x, b.y - DISH.y) > DISH.r + 6) { b.on = false; b.x += Math.cos(a) * 9; b.y += Math.sin(a) * 9; AU.sfx('squelch', .4, .8); pop('It has got off.', b.x, b.y - 10, '#ffb09a'); }
        }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), play = G.state === 'play';
      if (IMG.kitchen_close) ctx.drawImage(Live.get('kitchen_close', t), 0, 0, W, H); else rect(0, 0, W, H, '#8a6a48');
      const shade = (x, y, rx, ry) => { ctx.save(); ctx.globalAlpha = .4; ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.ellipse(x + 3, y + 5, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
      if (step < SOUPS.length) {
        const s = soup(); shade(C.x, C.y, 66, 66);
        // the gilt stand under the tureen: the gold goes round it as the soup is stirred
        const a0 = -Math.PI / 2, a1 = a0 + dir * Math.PI * 2 * stir; img('so_ring0', C.x - 72, C.y - 72);
        if (stir > 0 && IMG.so_ring1) { ctx.save(); ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.arc(C.x, C.y, 74, a0, stir >= 1 ? a0 + 7 : a1, stir < 1 && dir < 0); ctx.closePath(); ctx.clip(); img(hush > 0 ? 'so_ring2' : 'so_ring1', C.x - 72, C.y - 72); ctx.restore();
          if (play && hush <= 0) { const gx = C.x + Math.cos(a1) * 62, gy = C.y + Math.sin(a1) * 62, q = .55 + .45 * Math.sin(t * 6), g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 11); g.addColorStop(0, `rgba(255,244,200,${.8 * q})`); g.addColorStop(1, 'rgba(255,220,130,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(gx - 11, gy - 11, 22, 22); ctx.restore(); } }
        drawSoup(s, t);
        // whatever has been put in goes round with the rest
        for (const f of floats) { const k = clamp(f.t / .4, 0, 1); if (!f.in) img('so_' + f.n, lerp(f.x, f.tx, k) - 15, lerp(f.y, f.ty, k) - 15 - Math.sin(k * Math.PI) * 46, {}); else { const a = f.a + swirl * .5, bob = Math.sin(t * 3 + f.a) * .6; ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, R - 1, 0, Math.PI * 2); ctx.clip(); ctx.translate(C.x + Math.cos(a) * f.r, C.y + Math.sin(a) * f.r + bob); ctx.rotate(a); img('so_' + f.n, -9, -9, { s: .6 }); ctx.restore(); } }
        if (eyeT >= 0 && eyeT < 4.2) {      // it comes up, looks at whoever is stirring, and thinks better of it
          const k = clamp(Math.min(eyeT * 2.5, (4.2 - eyeT) * 2), 0, 1), ex = C.x - 15, ey = C.y - 13; ctx.save(); ctx.beginPath(); ctx.arc(ex, ey - 3, 9, 0, Math.PI * 2); ctx.clip(); ctx.globalAlpha = k; img('so_eye', ex - 7 + clamp((lad[0] - ex) * .04, -1, 1), ey - 7 + (1 - k) * 8, {}); ctx.restore();
          ctx.save(); ctx.globalAlpha = k * .5; ctx.strokeStyle = '#e0b080'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(ex, ey + 1, 9 + Math.sin(t * 4), 6, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        drawWake(s); if (G.state !== 'intro') drawLadle(s, t);
        // steam
        for (let i = 0; i < 5; i++) { const k = (t * .28 + i * .2) % 1; ctx.save(); ctx.globalAlpha = .13 * Math.sin(k * Math.PI); ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.ellipse(C.x - 22 + i * 11 + Math.sin(t + i * 2) * 5, C.y - 18 - k * 46, 6 + k * 7, 4 + k * 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
        drops.forEach(d => rect(d.x, d.y, 1.8, 1.8, s.pic === 'white' ? '#f4ead4' : s.pic === 'pea' ? '#8aa83c' : '#7a4424'));
        if (play) {
          // which way to go round
          if (hush <= 0 && !want.length && !over) for (let i = 0; i < 3; i++) { const a = t * 2 * dir + i * Math.PI * 2 / 3; ctx.save(); ctx.translate(C.x + Math.cos(a) * 78, C.y + Math.sin(a) * 78); ctx.rotate(a + dir * Math.PI / 2); ctx.fillStyle = '#ffe6a8'; ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-4, -5.5); ctx.lineTo(-1, 0); ctx.lineTo(-4, 5.5); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
          // the jars
          rect(0, 258, W, 54, '#120c08', .62);
          JARS.forEach((n, i) => { const r = jar(i), on = want[0] === n && (want.length === 1 && wantAll.length === 1 || ask < 4 || ask > 9), glow = .5 + .5 * Math.sin(t * 7); if (on) { rect(r.x, r.y - 2, r.w, r.h + 3, '#ffd070', .18 + .25 * glow); ctx.save(); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 1.25; ctx.strokeRect(r.x + .5, r.y - 1.5, r.w - 1, r.h + 2); ctx.restore(); } img('so_' + n, r.x + 1.5, r.y + 2 + (on ? -glow * 2 : 0), { a: want.length ? 1 : .7 }); txt(n, r.x + r.w / 2, r.y + 43, { align: 'center', size: 11.5, italic: true, color: on ? '#ffe8b0' : '#e0d2b4' }); });
          if (want.length) { const gone = wantAll.length - want.length; tag('Put in: ' + wantAll.map((n, i) => i < gone ? '\u2713' : ask < 6 || i === gone && ask > 9 || wantAll.length === 1 ? n : '?').join(',  '), W / 2, 112, { size: 14, color: '#ffe0a0' }); if (G.teach) { const i = JARS.indexOf(want[0]); coach('tap', jar(i).x + 16, jar(i).y + 20); } }
          else if (hush > 0) { alarm('STOP! She is speaking.', 99); }
          else if (!over) { tag(dir > 0 ? 'STIR, round and round' : 'STIR the OTHER way', W / 2, 112, { size: 14, color: '#ffe0a0' }); if (G.teach) coach('circle', C.x, C.y, 34); }
        }
      } else if (fish()) {
        const f = fish(), im = IMG[f.pic], len = f.tail - f.head; shade(f.x + im.width / 2, f.y + im.height / 2, im.width / 2, im.height / 2 - 2); img(f.pic, f.x, f.y);
        if (!bare || off < .7) {                                        // the skin, and as much of it as is turned back
          const sk = IMG[f.skin], F = f.from, xe = (F > 0 ? f.head - 8 : f.tail + 6) + peel * (len + 14) * F, go = bare ? ease(clamp(off / .7, 0, 1)) : 0;
          if (sk) {
            if (!bare) { ctx.save(); ctx.beginPath(); if (F > 0) ctx.rect(xe, f.y, W, im.height); else ctx.rect(0, f.y, xe, im.height); ctx.clip(); img(f.skin, f.x, f.y); ctx.restore(); }
            if (peel > .015) {                                          // turned over upon itself, so that it is the pale side that shows
              const w = Math.min(peel * len, 40), c = .55, sx = F > 0 ? xe - w - f.x : xe - f.x; ctx.save(); ctx.globalAlpha = 1 - go; ctx.translate(xe + go * F * 60, go * 46); ctx.rotate(go * F * .5); ctx.scale(-c, 1);
              ctx.save(); ctx.globalAlpha *= .4; ctx.filter = 'brightness(0)'; ctx.drawImage(sk, sx, 0, w, sk.height, (F > 0 ? -w : 0) - 5 * F, f.y + 4, w, sk.height); ctx.restore();
              ctx.filter = f.lively ? 'saturate(.35) brightness(1.75) contrast(.8)' : 'saturate(.3) brightness(1.35) contrast(.75)'; ctx.drawImage(sk, sx, 0, w, sk.height, F > 0 ? -w : 0, f.y, w, sk.height); ctx.restore();
              if (!bare) { const g = ctx.createLinearGradient(xe - 4, 0, xe + 4, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(255,250,235,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.beginPath(); ctx.rect(xe - 4, f.sy - 24, 8, 48); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(xe - 1.5, f.sy - 20 * (1 - Math.abs(peel - .35) * .9), 3, 40 * (1 - Math.abs(peel - .35) * .9)); ctx.restore(); }
            }
          }
        }
        const sp = IMG[f.spine], k = f.bw / sp.width, sh = sp.height * k;
        if (!bare) {
          if (play && !over) { const x0 = f.from > 0 ? f.head : f.tail, hx = x0 + peel * len * f.from, q = .5 + .5 * Math.sin(t * 6); ctx.save(); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 1.5; ctx.globalAlpha = .5 + .5 * q; ctx.beginPath(); ctx.arc(hx, f.sy, 9 + q * 2, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); tag(f.from > 0 ? 'DRAG the skin off, head to tail' : 'DRAG the skin off, tail to head', W / 2, 116, { size: 13, color: '#ffe0a0' }); if (peel < .1) coach('drag', x0, f.sy, x0 + len * f.from, f.sy); }
        } else if (!drawn) {
          // the backbone comes up out of the fish behind your finger; the rest of it is still a line in the flesh
          const x0 = f.from > 0 ? f.head : f.tail, xe = x0 + pull * len * f.from;
          for (let x = f.head; x < f.tail; x += 5) if ((x - xe) * f.from > 0) { rect(x, f.sy - .5, 3, 1.4, '#fff4d8', .5 + .5 * Math.sin(t * 6 - x * .12 * f.from)); }
          if (pull > .01) { const lift = 5 + pull * 9, sw = sp.width * pull; ctx.save(); ctx.globalAlpha = .35; ctx.filter = 'brightness(0)'; const dx = f.from > 0 ? f.head : f.tail - sw * k; const sx = f.from > 0 ? 0 : sp.width - sw; ctx.drawImage(sp, sx, 0, sw, sp.height, dx + 2, f.sy - sh / 2 + 3, sw * k, sh); ctx.restore(); ctx.drawImage(sp, sx, 0, sw, sp.height, dx, f.sy - sh / 2 - lift, sw * k, sh); }
          if (play && !over) { const hx = xe, b = .5 + .5 * Math.sin(t * 6); ctx.save(); ctx.strokeStyle = '#ffe0a0'; ctx.lineWidth = 1.5; ctx.globalAlpha = .5 + .5 * b; ctx.beginPath(); ctx.arc(hx, f.sy, 8 + b * 2, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); tag(f.from > 0 ? 'DRAG the bone, head to tail' : 'Now DRAG it from tail to head', W / 2, 116, { size: 13, color: '#ffe0a0' }); if (pull < .1) coach('drag', x0, f.sy, x0 + len * f.from, f.sy); }
        } else {
          const u = clamp(away * 1.6, 0, 1), y = lerp(f.sy - sh / 2 - 14, 262, ease(u)); shade(W / 2, y + sh / 2, f.bw / 2, 7); img(f.spine, lerp(f.head, W / 2 - f.bw / 2, u), y, { s: k });
          for (const b of small) {
            if (b.got) { const q = clamp(b.t * 2.4, 0, 1), px = lerp(b.x0, 34 + b.k * 24, ease(q)), py = lerp(b.y0, 252, ease(q)) - Math.sin(q * Math.PI) * 30; ctx.save(); ctx.translate(px, py); ctx.rotate(b.a + q * 5); img('so_bone' + b.k, -9, -9, { s: .85 }); ctx.restore(); continue; }
            if (b.dip) { rect(b.x - 3, b.y, 6, 1, '#7a3a34', .4); continue; }
            const g = Math.max(0, Math.sin(t * 3 + b.k * 1.4)); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a + (f.lively ? Math.sin(t * 9 + b.k) * .14 : 0)); ctx.save(); ctx.globalAlpha = .4; ctx.filter = 'brightness(0)'; img('so_bone' + b.k, -8, -7); ctx.restore(); img('so_bone' + b.k, -9, -9); ctx.restore(); if (g > .85) { rect(b.x - 3, b.y - 6, 7, .8, '#fff'); rect(b.x, b.y - 9, .8, 7, '#fff'); }
          }
          if (play && !over) tag(`TAP the small bones: ${small.filter(b => b.got).length} of ${small.length}`, W / 2, 116, { size: 13, color: '#ffe0a0' });
        }
      } else {
        shade(DISH.x, DISH.y, 48, 48); img('so_dish', DISH.x - 49, DISH.y - 48);
        const one = b => { const q = 1 + Math.sin(t * (b.on ? 7 : 3) + b.ph) * .06; ctx.save(); ctx.globalAlpha = .4; ctx.fillStyle = '#1a0a08'; ctx.beginPath(); ctx.ellipse(b.x + 1, b.y + 7, 11, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); ctx.save(); ctx.translate(b.x, b.y - (b === held ? 5 : 0)); ctx.rotate(Math.sin(t * 1.4 + b.ph) * .25); ctx.scale(q, 2 - q); const im = IMG['so_raw' + b.k]; if (im) ctx.drawImage(im, -im.width / 2, -im.height / 2); ctx.restore(); };
        for (const b of bits) if (b !== held) one(b); if (held) one(held);
        if (covered > 0) { const k = easeOut(Math.min(1, covered * 2.6)), z = lerp(1.5, 1, k) + (covered > .4 && covered < 2.4 && Math.sin(covered * 26) > .55 ? .02 : 0), im = IMG.so_cloche; // let down upon it from above; and somebody knocks
          if (im) { const w = im.width * z; ctx.save(); ctx.globalAlpha = Math.min(1, covered * 6); ctx.save(); ctx.globalAlpha *= .42; ctx.filter = 'brightness(0)'; ctx.drawImage(im, DISH.x - w / 2 + 3 + (z - 1) * 60, DISH.y - w / 2 + 4 + (z - 1) * 70, w, w); ctx.restore(); ctx.drawImage(im, DISH.x - w / 2, DISH.y - w / 2, w, w); ctx.restore(); } }
        const on = bits.filter(b => b.on).length;
        if (play && covered === 0) {
          tag(on < bits.length ? `DRAG it on to the plate: ${on} of ${bits.length}` : 'Quickly!', W / 2, 116, { size: 13, color: '#ffe0a0' }); if (!on && !held) coach('drag', bits[0].x, bits[0].y, DISH.x, DISH.y);
          if (on === bits.length && button(COVER, 'COVER IT', { pulse: true, size: 15 })) { covered = .01; AU.sfx('clink', .9, .7); grand('Dinner is served.', '', 292); }
        }
      }
      if (G.state === 'intro') return;
      // Lady Catherine, at the head of the table: when she is speaking there is no mistaking it
      const talk = speaking('LADYC'), on = talk || hush > 0 || herT > .3, b = .5 + .5 * Math.sin(t * 8);
      rect(0, 0, W, 98, '#0d0a08', .93); rect(0, 97, W, .8, on ? '#ffd070' : GOLD, .8);
      ctx.save(); ctx.beginPath(); ctx.rect(6, 19, 72, 76); ctx.clip(); rect(6, 19, 72, 76, on ? '#33201a' : '#17120e'); ctx.filter = on ? 'none' : 'brightness(.62)'; const lim = IMG['port/LADYC_' + (talk || 'rest')] || IMG['port/LADYC']; if (lim) ctx.drawImage(lim, 14, 0, 100, 100, 6, 19 + (talk ? Math.sin(t * 11) * .7 : 0), 76, 76); ctx.restore();
      ctx.save(); ctx.strokeStyle = on ? '#ffd070' : 'rgba(201,164,106,.5)'; ctx.lineWidth = on ? 1.5 + b : .8; ctx.strokeRect(6.5, 19.5, 71, 75); ctx.restore();
      if (talk) for (let i = 0; i < 3; i++) { const k = (t * 1.4 + i / 3) % 1; ctx.save(); ctx.strokeStyle = '#ffe0a0'; ctx.globalAlpha = 1 - k; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(60, 68, 12 + k * 22, -.6, .6); ctx.stroke(); ctx.restore(); }
      txt('Lady Catherine', 86, 31, { size: 12, sc: true, color: on ? '#ffd890' : DIM });
      if (on && her) wrap('\u201c' + her + '\u201d', 126, { size: 12, italic: true }).forEach((l, i) => txt(l, 86, 46 + i * 13.5, { size: 12, italic: true, color: '#fff0d4' })); else txt('is waiting for her dinner.', 86, 46, { size: 11, italic: true, color: DIM });
      rect(0, 0, W, 16, '#0b0907', .9); txt(step < SOUPS.length ? soup().name : fish() ? fish().name : 'Something raw', 8, 12, { size: 11, sc: true, color: GOLD });
      for (let i = 0; i < COURSES; i++) { ctx.save(); ctx.fillStyle = i < step ? '#ffd890' : i === step ? '#fff0d4' : 'rgba(239,228,204,.2)'; ctx.beginPath(); ctx.arc(136 + i * 9, 8, i === step ? 3.2 : 2.6, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      if (play && said) bubble('COLLINS', said, 6, 318, { w: 168, size: 11.5 });
    }
  };
  const COVER = { x: W / 2 - 60, y: 276, w: 120, h: 34 };
  return MiniGame(cfg, onWin);
};

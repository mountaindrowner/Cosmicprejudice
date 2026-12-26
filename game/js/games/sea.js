// Chapter XIV: The Sea Stood Up. The Tuesday of Lydia's letter. She walks out after Mr. Wickham along the street at the bottom; whatever is touched on the way
// goes into the letter; he comes to a yellow house, which he seems to know; and then the sea sits down, and she must run.
'use strict';
GAMES.sea = onWin => {
  // The street goes by. d is how far off a thing is: 1 at the lower edge of the picture, FAR where the street comes out of the murk. x: 0 the middle, 1 the kerb
  const HZ = 150, VP = 40, E = H - VP, FAR = E / (HZ - VP), Y = d => VP + E / d, X = (x, d) => 108 + x * 92 / d, tallAt = d => 104 / d;
  const ME = 1.2, HIM = 1.72, GAP = 1.22, PACE = .3, RUN = .56, MER = 1.36;
  const nod = (q, T, l = 1.4) => q.told ? Math.sin(Math.PI * clamp((T - q.at) / l, 0, 1)) : 0; // each of them takes some notice of being noticed: up, and down again
  // what there is to be seen, in its order; w, h: its size at d = 1; say: what Lydia makes of it
  const THINGS = [
    { id: 'lamp', snd: ['candle', 1.2], x: -.98, w: 50, h: 92, say: 'Somebody had left a lamp burning. Under the SEA, Kitty! Only think of the oil.', draw(x, y, s, l, T, q) { const g = 46 * s * (1 + nod(q, T)); spr('pa_pail', x, y, s * 1.5, l); softly(x, y - 62 * s, g, g, '255,214,130', .5 + .1 * Math.sin(T * 9)); spr('lm_lamp', x, y - 31 * s, s * .62, 0); } },
    { id: 'hat', snd: ['rustle', 1.3], x: .35, w: 62, h: 50, own: .1, say: 'A hat went by us at a great pace. There was nobody in it.', draw(x, y, s, l, T, q) { const j = Math.abs(Math.sin(T * 5)) * 16 * s + nod(q, T) * 40 * s; softly(x, y, 24 * s, 6 * s, '2,10,10', .5); spr('fi_hat', x + Math.sin(T * 2.3) * 7 * s, y - j, s * .74, l, { rot: Math.sin(T * 5) * .3 }); } },
    { id: 'tea', snd: ['clink', 1], x: 1.0, w: 84, h: 92, say: 'There was tea laid out, and it was HOT. I had two cups.', draw(x, y, s, l, T, q) { const n = nod(q, T, 1.8); spr('nd_stall', x, y, s * 2.1, l); spr('teapot', x - 9 * s + n * 4 * s, y - 44 * s - n * 9 * s, .3 * s, 0, { rot: n * .5 }); spr('gr_cup', x + 12 * s, y - 44 * s, .26 * s, 0); for (let i = 0; i < 3; i++) { const u = (T * .6 + i / 3) % 1; softly(x + (i ? 12 : -14) * s + Math.sin(u * 7 + i) * 3 * s, y - (56 + u * 26) * s, 7 * s, 8 * s, '236,244,238', .5 * (1 - u)); } } },
    { id: 'horse', snd: ['stamp', 1.2], x: -.5, w: 52, h: 124, own: .12, say: 'A gentleman on a grey horse asked us the way to Brighton. We told him UP.', draw(x, y, s, l, T, q) { const n = nod(q, T, 1); softly(x, y, 24 * s, 7 * s, '2,10,10', .5); spr('pa_horse2', x, y - Math.abs(Math.sin(T * 7)) * 3 * s - n * 9 * s, s * 1.5, l, { rot: n * .09 }); } },
    { id: 'carpet', snd: ['stumble', 1.1], x: 0, w: 120, h: 84, cross: 1, say: 'Two men were carrying a carpet home. It was kicking.', draw(x, y, s, l, T, q) { softly(x, y, 46 * s, 7 * s, '2,10,10', .5); spr('s_footmen', x, y - Math.abs(Math.sin(T * 8)) * 2.4 * s, s * 1.25, l, { flip: q.dir < 0, rot: Math.sin(T * 23) * Math.max(nod(q, T) * 3, Math.sin(T * 3), 0) * .05 }); } },
    { id: 'window', snd: ['rustle', .8], x: 1.16, w: 76, h: 226, house: 1, say: 'A person looked out at a window, and drew the curtain. I suppose we were not expected.', draw(x, y, s, l, T, q) { spr('nd_narrow', x, y, s * 2, l); const wx = x, wy = y - 152 * s; rect(wx - 16 * s, wy - 13 * s, 32 * s, 27 * s, '#e8b860', .9); const o = q.told ? clamp((T - q.at) * .7, 0, 1) : 0; ctx.save(); ctx.beginPath(); ctx.rect(wx - 16 * s, wy - 13 * s, 32 * s, 27 * s); ctx.clip(); spr('pr_face', wx + Math.sin(T * 1.7) * 3 * s, wy + 15 * s + o * 26 * s, s * 1.05, 0); if (o > 0) rect(wx - 16 * s, wy - 13 * s, 32 * s * o, 27 * s, '#5a2a26'); ctx.restore(); softly(wx, wy, 34 * s, 30 * s, '255,206,120', .28 * (1 - o)); } },
    { id: 'arm', snd: ['squelch', 1.2], x: -1.02, w: 96, h: 92, say: 'Something took hold of my gown, very civilly, and let go when I said I was engaged.', draw(x, y, s, l, T, q) { spr('run_reedarm', x + Math.sin(T * 2) * 4 * s, y, s * 1.45, Math.max(0, l - 1), { rot: Math.sin(T * 1.4) * .04 + nod(q, T, 2) * Math.sin(T * 11) * .1 }); } },
    { id: 'sheep', snd: ['sheep', .8], x: .62, w: 54, h: 116, own: .03, say: 'A sheep stood up to let me pass. No gentleman in Hertfordshire ever did as much.', draw(x, y, s, l, T, q) { softly(x, y, 22 * s, 6 * s, '2,10,10', .5); spr('run_sheepup', x, y, s * 1.42, l, { rot: Math.sin(T * 3) * .035 - nod(q, T, 1.6) * .3 }); } },
    { id: 'stone', snd: ['knock1', .7], x: -1.0, w: 84, h: 84, say: 'One of the stones had LYDIA upon it, quite new cut. It is a very common name.', draw(x, y, s, l, T, q) { spr('s_stone', x, y + 4 * s, s * 1.3, Math.max(0, l - 1)); if (s > .42) txt('LYDIA', x + 3 * s, y - 44 * s, { align: 'center', size: 12.5 * s, sc: true, color: '#1c201c', shadow: false, a: .9 }); } },
    { id: 'tall', snd: ['creakstep', .6], x: .98, w: 74, h: 196, say: 'The tallest man I ever saw bent down to look at my bonnet. He did not say that he liked it.', draw(x, y, s, l, T, q) { softly(x, y, 28 * s, 8 * s, '2,10,10', .6); spr('pr_stoop', x, y, s * 1.95, Math.max(0, l - 2), { flip: true, rot: -.05 - (q.told ? .12 * ease(clamp((T - q.at) * 1.2, 0, 1)) : 0) + Math.sin(T * .9) * .02 }); } },
    { id: 'eye', snd: ['deep', 1.2], sky: 1, say: 'And there was an EYE. I never saw so large a one. It is just the green I want for my sash.' },
  ];
  const HOUSE = { id: 'bell' }, SAYS = { bell: 'I rang at his door, and it made no noise whatever, so I took the bell down for you.', no: 'Somebody came directly. Wickham said, NOT TO-DAY.' };
  // who is in the way going back: [who, how wide (of the street)]
  const CROSS = [['carpet', .44], ['pair', .3], ['fish', .4], ['sheep', .42], ['carpet', .44], ['fish', .4]];
  let k = 'walk', t = 0, cam = 0, v = 0, list = [], told = 0, note = null, pace = 0, eye = 0, wick = HIM, wx = .22, wdir = 'N', lit = 0, bell = 0, door = 0, gap = .8, run = 0, cr = [], stun = 0, dry = 1, wet = 0, drips = [], shade = 0, beach = 0, step = 0, mid = 0, turn = 0, first = 0;
  const C = Chat(), KEPT = {}, post = [];
  // a thing, a little drowned: l from 0 (as it is) to 3 (hardly to be seen). Painted once each and kept
  function spr(name, x, y, s, l = 1, o = {}) {
    const im = IMG[name]; if (!im) return; l = clamp(Math.round(l), 0, 3); const key = name + l; let c = KEPT[key];
    if (!c) { c = im; if (l) { c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(34,78,80,${[0, .3, .52, .74][l]})`; g.fillRect(0, 0, c.width, c.height); } KEPT[key] = c; }
    turned(c, x, y, { s, ay: 1, ...o });
  }
  const murk = d => clamp((d - 1.1) * 1.5, 0, 3), shown = d => clamp((FAR - .02 - d) * 5, 0, 1);
  const place = q => ({ x: q.cross ? q.px : q.x, d: q.z - cam }), hot = q => { const { x, d } = place(q); return q.sky ? { x: 40, y: 82, w: 136, h: 66 } : { x: X(x, d) - Math.max(20, q.w / d / 2 + 5), y: Y(d) - q.h / d - 6, w: Math.max(40, q.w / d + 10), h: Math.max(40, q.h / d + 12) }; };
  const canTap = q => { if (q.told) return false; if (q.sky) return eye > .3; const d = q.z - cam; return d < FAR - .35 && d > .98; };
  const held = () => inp.down && inp.grace <= 0;
  function write(text) { if (note && note.t < note.text.length / 42 + 1.5) post.push(text); else note = { text, t: 0, n: 0 }; } // nothing is put away before there has been time to read it
  const cfg = {
    id: 'sea', title: 'The Sea Stood Up', music: 'moon', amb: 'wind', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'You are Lydia. The sea has stood up like a wall and left its floor dry, with a whole town on it. Follow Mr. Wickham and look about you. The sea will not stay up for long.', rows: [
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#26403e'); spr('pa_pail', x - 8, y + 20, .8, 1); softly(x - 8, y - 6, 20, 20, '255,214,130', .5); spr('lm_lamp', x - 8, y + 3, .27, 0); tapping(x - 2, y - 2, q); }, 'Follow Mr. Wickham. TAP anything ODD. It goes into your letter.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#26403e'); Guests.draw('lydia', x - 6, y + 14, { tall: 40, dir: 'N', walk: q * 1.8 }); rect(x - 25, y + 14 + Math.sin(q * 3) * 2, 50, 8 - Math.sin(q * 3) * 2, '#dcece4'); glove(x + 13, y - 4, 1, .6); }, 'Then the sea falls down again. HOLD to run back to the beach.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#26403e'); spr('s_footmen', x - 30 + (q * 16) % 60, y + 4, .42, 1); Guests.draw('lydia', x - 6, y + 20, { tall: 30, dir: 'N' }); glove(x + 13, y + 5 + Math.abs(Math.sin(q * 2)) * 5); }, 'LET GO, to let people cross in front of you.'],
    ] },
    hint: 'TAP whatever ought not to be there: a lamp, a hat, a horse. Lydia will write it down.',
    winText: 'Lydia put it all upon one sheet, crossed it twice, and was afraid that there was very little news.',
    score: { hi: true, marks: [8, 13], how: 'miss nothing on the way out, and be home before the sea.', get: () => ({ v: told + dry, text: `${told} thing${told === 1 ? '' : 's'} in the letter, and the bonnet ${dry ? 'dry' : 'wet'}` }) },
    init(G) {
      list = THINGS.map((q, i) => ({ ...q, z: 2.5 + i * GAP + (i > 7 ? .1 : 0), told: 0, at: 0, px: -1.7, dir: 1 }));
      G.dbg = () => ({ k, told, dry, cam, note: !!note, things: list.filter(canTap).map(q => { const r = hot(q); return [q.id, r.x + r.w / 2, r.y + r.h / 2]; }), bell: k === 'house' && lit > 1.4 && !bell ? bellAt() : null, gap, run, stop: must(), stun, t, cr: cr.map(c => [c.who, +c.x.toFixed(2), +(c.z - run).toFixed(2)]) });
    },
    start() { C.say('LYDIA', 'Come along! It is only the sea.'); },
    update(G, dt) {
      t += dt; C.update(dt); if (note) { note.t += dt; const was = note.n; note.n = Math.min(note.text.length, note.t * 42); if (note.n < note.text.length && Math.floor(was / 9) !== Math.floor(note.n / 9)) AU.sfx('quill', .22, 1.2); if (note.t > note.text.length / 42 + (post.length ? 1.5 : 2.3)) note = post.length ? { text: post.shift(), t: 0, n: 0 } : null; }
      for (const d of drips) { d.v += 190 * dt; d.y += d.v * dt; } drips = drips.filter(d => d.y < d.to);
      if (k === 'walk') walk(G, dt); else if (k === 'house') house(G, dt); else if (k === 'turn') { turn += dt; if (turn > .9) { k = 'run'; t = 0; } } else if (k === 'run') flee(G, dt);
      else if (k === 'home' || k === 'wet') { if (k === 'wet') wet = Math.min(1, wet + dt * 2.4); if (t > 1.2 && !C.busy() && !note || t > 8) finish(G); }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), back = k === 'run' || k === 'home' || k === 'wet' || k === 'turn' && turn > .45, at = back ? run + 40 : cam, D = back ? MER : ME;
      if (back) shore(T); else { wall(T, 0, HZ + 3); if (eye > 0) { ctx.save(); turned('run_eye', 108, 112, { s: 1.5, ky: eye * (Math.sin(T * 1.3) > .97 ? .1 : 1 - .92 * nod(list[list.length - 1], T, .7)), a: .9 }); ctx.restore(); } }
      road(at);
      { const g = ctx.createLinearGradient(0, HZ + 3, 0, HZ + 78); const c = back ? '206,214,196' : '40,88,90'; g.addColorStop(0, `rgba(${c},.8)`); g.addColorStop(1, `rgba(${c},0)`); ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = back ? .7 : .5; ctx.fillStyle = g; ctx.fillRect(0, HZ + 3, W, 78); ctx.restore(); }
      const all = []; terrace(at, all, back, T);
      if (!back) {
        for (const q of list) { if (q.sky) continue; const { x, d } = place(q); if (d > FAR || d < .5) continue; all.push({ d, f: () => { const s = 1 / d; ctx.save(); ctx.globalAlpha *= shown(d) * (k === 'walk' ? 1 : clamp(1 - t * 1.2, 0, 1)); q.draw(X(x, d), Y(d), s, murk(d), T, q); ctx.restore(); if (q.told) return; if (canTap(q) && G.state === 'play' && d < 2) glint(X(x, d), Y(d) - q.h / d * .6, T); } }); }
        if (k !== 'walk') all.push({ d: hz() + .02, f: () => villa(T) });
        all.push({ d: wick, f: () => Guests.draw('officer', X(wx, wick), Y(wick), { tall: tallAt(wick), dir: wdir, walk: wdir === 'N' && (v > .02 || k === 'house' && wick < hz() - .16) ? T * 1.5 : undefined }) });
      } else for (const c of cr) { const d = c.z - run; if (d < FAR && d > .7 && Math.abs(c.x) < 2.4) all.push({ d, f: () => crosser(c, d, T) }); }
      { const moving = back ? k === 'run' && held() && stun <= 0 : v > .04; if (!(k === 'wet' && wet > .5)) all.push({ d: D, f: () => Guests.draw('lydia', X(back ? 0 : -.2, D) + (stun > 0 ? Math.sin(stun * 40) * 2 : 0), Y(D), { tall: tallAt(D) * 1.08, dir: k === 'home' && t > .5 ? 'S' : 'N', walk: moving ? step * (back ? 2.6 : 1.5) : undefined }) }); }
      all.sort((a, b) => b.d - a.d).forEach(o => o.f());
      if (shade > .01 && !back) rect(0, 0, W, H, '#041216', .5 * shade);
      for (const d of drips) rect(d.x, d.y, 1.4, 5, '#e4f4ee', .85);
      if (back) chase(T);
      if (k === 'turn') rect(0, 0, W, H, '#dcece4', turn < .45 ? clamp(turn / .4, 0, 1) : clamp(1 - (turn - .45) / .45, 0, 1));
      if (G.state !== 'play') return;
      count(`In the letter: ${told}`, 8);
      let y = 24; if (note) y = letter(note) + 5; if (C.now) { C.draw(8, y, W - 16); y += 36; }
      const say = (s, bad) => alarm(s, y, bad ? {} : { fill: '#1f3634', color: '#d8f0e6' });
      if (k === 'walk') { const q = list.find(canTap); if (q && G.teach && !first) { const r = hot(q); if (!C.now) say('TAP the lamp.'); tapping(r.x + r.w / 2, r.y + r.h * .45, TIME); } else if (q && q.sky && !note) say('Something is looking. TAP it.'); }
      else if (k === 'house' && lit > 1.4 && !bell) { const b = bellAt(); if (!C.now && !note) say('TAP the bell.'); tapping(b[0] + 3, b[1] + 6, TIME); }
      else if (k === 'run') { if (must()) alarm('LET GO!', y); else if (!held()) { const c = cr.find(c => c.z - run > MER - .1 && c.z - run < MER + .5 && Math.abs(c.x) < 1 && c.on); say(c ? 'Let them pass...' : run < .3 ? 'The sea is falling! HOLD, and run for the beach!' : 'HOLD to run!', !c); if (!c) glove(150, 318, 1, .5 + .5 * Math.sin(TIME * 6)); } else if (gap < .3) alarm('It is at your heels!', y); }
    },
  };

  // ---------- out ----------
  function walk(G, dt) {
    const q0 = list.find(q => !q.told), wait = G.teach && !first && list[0].z - cam < 1.95 && t < 14; // the first time, she stops for the lamp until it has been noticed
    pace = Math.max(0, pace - dt); const want = wait ? 0 : pace > 0 ? PACE * .22 : PACE; v = lerp(v, want, Math.min(1, dt * 5)); cam += v * dt; step += dt * v / PACE; wdir = pace > .5 || wait ? 'SW' : 'N';
    if (v > .1 && Math.floor(step * 3) !== Math.floor((step - dt) * 3)) AU.sfx('splash1', .1, rnd(1.5, 1.9));
    for (const q of list) { const d = q.z - cam; if (q.own && d < FAR && d > .5) q.z -= q.own * dt; if (!q.told && !q.sky && !q.gone && d < .96) { q.gone = 1; pop('Lydia did not see that.', 108, 300, '#b8ccc4', 1.1); } if (q.cross && d < 2.55) { q.px += q.dir * dt * .3 * (pace > 0 ? .4 : 1); } }
    const e = list[list.length - 1], ed = e.z - cam; eye = lerp(eye, ed < 2.3 && ed > .9 ? 1 : 0, Math.min(1, dt * 2.5)); if (ed < 2.3 && !e.heard) { e.heard = 1; AU.sfx('deep', .6, .7); }
    if (!mid && cam > 6.6 && !C.busy()) { mid = 1; C.say('LYDIA', 'Denny says it never does it twice.'); }
    if (tapped()) {
      const q = list.filter(q => canTap(q) && inRect(inp.x, inp.y, hot(q))).sort((a, b) => a.z - b.z)[0];
      if (q) { q.told = 1; q.at = G.t; told++; first = 1; pace = 2.6; G.learned(); write(q.say); AU.sfx(q.snd[0], .55, q.snd[1]); cheer('', inp.x, inp.y, told % 8); }
      else if (inp.y > HZ && !(inp.x > W - 30 && inp.y < 30)) { const o = plain(inp.x, inp.y); if (o) pop(o, clamp(inp.x, 50, W - 50), inp.y - 14, '#d8f0e6'); }
    }
    if (ed < 1.0 || (e.told && pace < .4)) { k = 'house'; t = 0; cam0 = cam; AU.music('dread'); }
  }
  let cam0 = 0; const hz = () => Math.max(2.78, FAR - .04 - (cam - cam0));
  // the yellow house. He is before her at the door
  function house(G, dt) {
    eye = Math.max(0, eye - dt * 2); const near = hz() <= 2.79; v = near ? 0 : PACE * 1.3; cam += v * dt; step += dt * (v / PACE); if (!near) return;
    if (wick < hz() - .1) { wick = Math.min(hz() - .1, wick + dt * .4); wx = lerp(wx, .26, dt * 1.4); wdir = 'N'; }
    const was = lit; lit += dt; if (was < .3 && lit >= .3) { C.say('KITTY', 'And there was the yellow house.', { now: 1 }); } for (let i = 1; i < 6; i++) if (was < i * .3 && lit >= i * .3) AU.sfx('candle', .3, .7 + i * .06);
    if (!bell && lit > 1.4 && tapped()) { const b = bellAt(); if (Math.hypot(inp.x - b[0], inp.y - b[1]) < 34) { bell = .001; told++; write(SAYS.bell); AU.sfx('hush', .6, .8); cheer('', b[0], b[1], 7); } }
    if (!bell && lit > 12) bell = .001; // she does not ring; somebody comes notwithstanding
    if (bell) { const w = bell; bell += dt; const st = q => w < q && bell >= q;
      if (st(2.2)) { AU.sfx('creakstep', .7, .7); door = .01; } if (door) door = Math.min(1, door + dt * .8); if (st(3.6)) { wdir = 'S'; write(SAYS.no); }
      if (st(6.2)) { C.say('KITTY', 'I should have come back directly.', { now: 1 }); AU.sfx('plop', .9, 1.3); } if (bell > 6.2) { shade = Math.min(1, shade + dt * .35); if (Math.random() < dt * 40) drips.push({ x: rnd(6, W - 6), y: rnd(16, 60), v: 0, to: rnd(170, 370) }); }
      if (st(8.3)) { AU.sfx('rumble', .9); shake(2, .8); C.say('LYDIA', 'La! It is sitting down!', { now: 1 }); note = null; post.length = 0; } if (bell > 8.3 && Math.random() < dt * 8) shake(1.4, .2);
      if (st(9.9)) { k = 'turn'; turn = 0; AU.sfx('splash2', 1, .6); AU.music('run'); setup(G); } }
  }
  const bellAt = () => { const d = hz(); return [X(0, d) - 33, Y(d) - 22]; };

  // ---------- and back ----------
  function setup(G) { run = 0; gap = .85; drips = []; cr = CROSS.map(([who, w], i) => ({ who, w, z: MER + 2.5 + i * 1.75, side: i % 2 ? 1 : -1, x: i % 2 ? 2.6 : -2.6, on: 0, done: 0 })); }
  const END = MER + 2.5 + CROSS.length * 1.75 - .6, LEAD = 1.25, SPD = 1.75 / (LEAD / RUN); // whoever sets out does so that she would run into the very middle of them, if she did not let them pass
  const ahead = () => cr.find(c => !c.done && c.z - run > MER - .02);
  function must() { if (k !== 'run' || stun > 0) return false; const c = ahead(); if (!c || !c.on) return false; const d = c.z - run - MER; if (d > .62) return false; const s = c.x * c.side; const then = s - SPD * Math.max(0, d - .1) / RUN; return s > -c.w && then < c.w + .12 && then > -c.w - .1; }
  function flee(G, dt) {
    const go = held() && stun <= 0; stun = Math.max(0, stun - dt); v = lerp(v, go ? RUN : 0, Math.min(1, dt * (go ? 7 : 13))); 
    for (const c of cr) { const d = c.z - run - MER; if (!c.on && d < LEAD) { c.on = 1; c.x = c.side * 1.75; if (c.who === 'sheep') AU.sfx('sheep', .5); if (c.who === 'fish') AU.sfx('splash1', .5); } if (c.on) c.x -= c.side * SPD * dt;
      if (c.on && !c.done && d < .1 && d > -.12 && Math.abs(c.x) < c.w && v > .1) { c.done = 1; stun = .8; v = 0; gap -= .16; AU.sfx('stumble', .8); shake(1.6, .3); pop('I beg your pardon!', 108, 214, '#ffd8b0', 1.2); } if (d < -.12) c.done = 1; }
    run += v * dt; step += v * dt / RUN; if (v > .2 && Math.floor(step * 5) !== Math.floor((step - v * dt / RUN) * 5)) AU.sfx('splash1', .22, rnd(1.3, 1.7));
    if (t > 1.2) gap += dt * (v > .3 ? .02 : -.12 / G.kind); gap = Math.min(1, gap); if (Math.random() < dt * 1.5) AU.sfx('rumble', .25 + (1 - gap) * .4, 1.1);
    if (gap <= 0) { k = 'wet'; t = 0; dry = 0; v = 0; AU.sfx('splash2', 1, .8); shake(3, .6); C.say('KITTY', 'I should not have minded the bonnet.', { now: 1 }); return; }
    if (run >= END) { k = 'home'; t = 0; v = 0; grand('Home, and dry', '', 210); write('Wickham was there before me, and not at all out of breath.'); AU.music('assembly'); C.say('KITTY', 'I should have gone a great deal farther than Lydia.', { now: 1 }); }
  }
  function finish(G) { if (told < 3) G.fail('Lydia had nothing whatever to say of it. Kitty paid eightpence for a sheet with her own name upon it.'); else G.win(); }

  // ---------- the pictures ----------
  function road(at) { // the cobbles are one length of street, laid over and over, forwards and then backwards, so that no join is seen
    const im = IMG.se_street; if (!im) return; rect(0, HZ, W, H - HZ, '#16302f');
    for (let y = HZ; y < H; y += 1.5) { const d = E / (y - VP), u = d + at, f = ((u % 2) + 2) % 2, q = f > 1 ? 2 - f : f, r = 1 / (1 / 668 + q * (1 / 418 - 1 / 668)) - 305, half = 92 / d, k2 = half / (.133 * r + 63.4), sy = clamp(r, 108, 383);
      ctx.drawImage(im, 0, sy, 216, 1, 108 - 108 * k2 * 2.1, y, 216 * k2 * 2.1, 1.9); ctx.fillStyle = 'rgba(14,34,34,.55)'; ctx.fillRect(0, y, 108 - half * 1.3, 1.9); ctx.fillRect(108 + half * 1.3, y, W, 1.9); ctx.drawImage(im, 0, sy, 216, 1, 108 - 108 * k2, y, 216 * k2, 1.9); }
  }
  const nth = (i, n) => { const a = Math.sin(i * 127.1 + n * 31.7) * 43758.5; return a - Math.floor(a); };
  function terrace(at, all, back, T) { // the houses on both sides, and what stands before them
    const S = .5; for (let i = Math.floor((at + .5) / S); i * S - at < FAR; i++) for (const side of [-1, 1]) { const z = i * S, d = z - at + (side > 0 ? .2 : 0); if (d > FAR || d < .62) continue; const r = nth(i, side), x = side * (1.62 + r * .25), s = 1 / d, l = Math.max(1, murk(d));
      if (!back && k !== 'walk' && d > hz() - .3) continue;
      all.push({ d: d + .1, f: () => { ctx.save(); ctx.globalAlpha *= shown(d); const px = X(x, d), py = Y(d); spr('nd_narrow', px, py, s * (1.75 + r * .5), l, { flip: r > .5 }); if (r > .72) softly(px, py - 96 * s * (1.75 + r * .5) / 2, 13 * s, 12 * s, '255,200,110', .4 + .1 * Math.sin(T * 3 + i)); ctx.restore(); } });
      if (r < .22) all.push({ d: d - .02, f: () => { ctx.save(); ctx.globalAlpha *= shown(d); spr('pa_pail', X(side * 1.18, d), Y(d), s * 1.35, l); if (r < .1) spr('pa_pail', X(side * 1.38, d), Y(d) + 3 * s, s * 1.2, l); ctx.restore(); } }); }
  }
  const plain = (x, y) => { const d = E / (y + 8 - VP), X0 = (x - 108) / 92 * d; return Math.abs(X0) > 1.3 ? 'That is only a house.' : Math.hypot(x - X(wx, wick), y - Y(wick) + 26) < 26 ? 'He says it is not far.' : ''; };
  function glint(x, y, T) { const u = (T * .8) % 1; ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * .9; ctx.fillStyle = '#fff2c0'; const r = 3.4 * Math.sin(u * Math.PI); ctx.fillRect(x + 10 - r, y - 8 - .5, r * 2, 1); ctx.fillRect(x + 10 - .5, y - 8 - r, 1, r * 2); ctx.restore(); }
  function wall(T, lean, bot) { // the sea, upright
    const im = IMG.se_wall; if (!im) return; rect(0, 0, W, 16, '#b8c8c0'); const top = 10 + Math.sin(T * .7) * 1.5, h = bot - top;
    for (let j = 0; j < h; j += 3) { const u = j / h, dx = Math.sin(j * .06 + T * 1.1) * 3 + Math.sin(j * .13 - T * 1.9) * 1.5; ctx.drawImage(im, 60 + ((T * 2.2) % 60), Math.min(184, u * 184), 200, 3, -8 + dx, top + j, W + 16, 3.6); }
    for (let i = 0; i < 6; i++) { const x = ((i * 53 + T * (6 + i * 2)) % 280) - 32, y = 44 + ((i * 37) % 84); swim('fi_trout', x, y + Math.sin(T + i) * 3, { s: .13 + (i % 3) * .05, flip: true, a: .5, dark: .8, t: T * 1.4 + i }); }
  }
  function shore(T) { // the way home: daylight, the cliff, and the company on the beach
    const g = ctx.createLinearGradient(0, 0, 0, HZ + 4); g.addColorStop(0, '#8fa9a6'); g.addColorStop(.7, '#d6dccb'); g.addColorStop(1, '#e8e2c8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HZ + 4); if (IMG.run_sky) { ctx.save(); ctx.globalAlpha = .5; ctx.drawImage(IMG.run_sky, 60, 0, 230, 160, 0, 0, W, HZ + 4); ctx.restore(); }
    const near = clamp((run - END + 3) / 3, 0, 1), s = .32 + near * .3; ['lady2', 'gent1', 'officer', 'lady4', 'jones'].forEach((n, i) => Guests.draw(n, 60 + i * 24, HZ + 4 + near * 12, { tall: 90 * s, dir: 'S' }));
  }
  function chase(T) { // what is behind her
    const im = IMG.se_wall, y0 = k === 'wet' ? lerp(Y(MER) - 6, 60, ease(wet)) : lerp(Y(MER) + 4, H + 16, clamp(gap, 0, 1)); if (y0 > H + 14 || !im) return;
    const top = x => y0 + Math.sin(x * .045 + T * 2.6) * 5 + Math.sin(x * .13 - T * 4.4) * 2.4;
    { const g = ctx.createLinearGradient(0, y0 - 30, 0, y0 + 4); g.addColorStop(0, 'rgba(4,20,22,0)'); g.addColorStop(1, 'rgba(4,20,22,.55)'); ctx.fillStyle = g; ctx.fillRect(0, y0 - 30, W, 36); } // the stones darken before it
    for (let x = 0; x < W; x += 3) { const y = top(x); ctx.drawImage(im, 60 + (x * .9 + Math.sin(T * 1.7 + x * .02) * 14 + 14) % 300, 6, 3, 178, x, y, 3.4, 190); }
    { const g = ctx.createLinearGradient(0, y0 - 6, 0, y0 + 96); g.addColorStop(0, 'rgba(206,236,226,.55)'); g.addColorStop(.25, 'rgba(70,140,136,.25)'); g.addColorStop(1, 'rgba(6,34,38,.62)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, top(x)); ctx.lineTo(W, H); ctx.fill(); }
    // the head of it: one thick white edge, ragged below, and always turning over
    for (let x = 0; x < W; x += 2) { const y = top(x), r = (Math.sin(x * .21 + T * 3.1) + Math.sin(x * .47 - T * 5.3) + Math.sin(x * .09 + T * 1.7)) / 3, a = 7 + r * 5, b = a + 5 + 4 * Math.sin(x * .33 + T * 2.2); rect(x, y - 3 - r * 2, 2, a, '#f4fbf6'); rect(x, y - 3 - r * 2 + a, 2, Math.max(1, b - a), '#b9dad1', .85); if (nth(x, 5) > .55) rect(x, y + b + 3 * nth(x, 6), 2, 2 + 5 * nth(x, 7), '#e2f2ec', .55); if (nth(x, 8) > .8) rect(x, y + 1 + 2 * r, 2, 2, '#9fc8be', .9); }
    for (let i = 0; i < 9; i++) { const y = y0 + 26 + nth(i, 9) * 80, x = (nth(i, 10) * 260 + T * (8 + i)) % 260 - 30; rect(x, y, 14 + nth(i, 11) * 20, 1.4, '#e2f2ec', .28); }
    for (let i = 0; i < 26; i++) { const u = (T * (1.1 + nth(i, 12)) + nth(i, 13)) % 1, x = nth(i, 3) * W; rect(x + u * 6, top(x) - 4 - Math.sin(u * Math.PI) * 30 * nth(i, 4), 1.8, 1.8, '#f4fbf6', 1 - u); }
  }
  function villa(T) { const d = hz(), im = IMG.se_house; if (!im) return; const s = 3.75 / d, x = X(0, d) + 8, y = Y(d); ctx.save(); ctx.globalAlpha *= clamp((FAR - d) * 5, 0, 1); softly(x, y, 66 * s, 9, '2,10,10', .7); ctx.drawImage(im, x - im.width * s / 2, y - im.height * s + 3, im.width * s, im.height * s);
    WIN.forEach(([a, b], i) => { const u = clamp((lit - .3 - i * .12) * 3, 0, 1); if (u) softly(x + (a - 66.5) * s, y + 3 + (b - 118) * s, 7 * s, 8 * s, '255,232,150', .8 * u); });
    if (door) { const o = ease(clamp(door, 0, 1)), dx = x + (DOOR[0] - 66.5) * s, dy = y + 3 + (DOOR[1] - 118) * s, dw = DOOR[2] * s, dh = DOOR[3] * s; rect(dx, dy, dw * o, dh, '#fff0b0'); softly(dx + dw / 2, dy + dh, 26 * s, 20 * s, '255,236,160', .5 * o); ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw * o, dh); ctx.clip(); if (o > .6) turned(black('pr_stoop'), dx + dw / 2, dy + dh + 1, { s: dh * 1.02 / 101, ay: 1, a: (o - .6) * 2.5 }); ctx.restore(); }
    ctx.restore(); if (lit > .8 && !(bell > .5)) { const [bx, by] = bellAt(); softly(bx, by, 20, 20, '255,230,150', .3 + .15 * Math.sin(T * 5)); turned('gr_bell', bx, by - 12, { s: .5, ay: 0, rot: bell ? Math.sin(bell * 30) * .5 : Math.sin(T * 2) * .06 }); } }
  const WIN = [[15, 97], [85, 67], [30, 67], [67, 97], [48, 67], [85, 97], [15, 67], [67, 67], [30, 97]], DOOR = [44, 91, 11, 21];
  function black(n) { const key = n + 'k'; if (!KEPT[key]) { const im = IMG[n], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#0a0806'; g.fillRect(0, 0, c.width, c.height); KEPT[key] = c; } return KEPT[key]; }
  function crosser(c, d, T) { const x = X(c.x, d), y = Y(d), s = 1 / d, l = Math.max(0, murk(d) - 1), r = c.side > 0; if (c.who === 'carpet') { softly(x, y, 46 * s, 7 * s, '2,10,10', .5); spr('s_footmen', x, y - Math.abs(Math.sin(T * 13)) * 3 * s, s * 1.2, l, { flip: r, rot: Math.sin(T * 23) * Math.max(0, Math.sin(T * 3)) * .05 }); }
    else if (c.who === 'pair') { Guests.draw('gent3', x - 13 * s, y, { tall: tallAt(d), dir: r ? 'W' : 'E', walk: T * 2.2 }); Guests.draw('lady1', x + 15 * s, y + 2 * s, { tall: tallAt(d), dir: r ? 'W' : 'E', walk: T * 2.2 + .4 }); }
    else if (c.who === 'sheep') for (let i = 0; i < 3; i++) { const p = Math.abs(Math.sin(T * 9 + i * 1.3)), q = x + (i - 1) * 32 * s; softly(q, y, 20 * s, 5 * s, '2,10,10', .5); spr('run_sheep' + i, q, y + (i % 2) * 3 * s - p * 5 * s, s * .95, l, { flip: r }); }
    else for (let i = 0; i < 5; i++) { const u = (T * 1.5 + i * .37) % 1, j = Math.sin(u * Math.PI), q = x + (i - 2) * 19 * s; softly(q, y + (i % 2) * 5 * s, 13 * s, 4 * s, '2,10,10', .4 * (1 - j * .6)); swim(i % 2 ? 'fi_trout2' : 'fi_trout', q, y - (8 + j * 34) * s + (i % 2) * 5 * s, { s: .3 * s, flip: !r ? true : false, rot: (r ? 1 : -1) * Math.cos(u * Math.PI) * -.7, t: T * 4 + i, amp: 1.8 }); }
    if (c.on && !c.done && d < MER + .75 && c.x * c.side > -.2) txt('!', x, y - 100 * s, { align: 'center', size: 20, sc: true, color: '#ffd070', halo: true }); }
  function letter(n) { // Lydia's own hand
    const o = { size: 12.2, italic: true }, ls = even(n.text, W - 42, o), h = ls.length * 14 + 11, a = clamp(n.t * 6, 0, 1), y = 24 - (1 - a) * 8; ctx.save(); ctx.globalAlpha *= a; rect(9, y + 2, W - 18, h, '#000', .4); rect(8, y, W - 16, h, '#efe3c6'); rect(8, y + h - 2, W - 16, 2, '#cdbb94'); let left = Math.floor(n.n), px = 0, py = 0;
    ls.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length + 1; if (s) { txt(s, 18, y + 15 + i * 14, { ...o, color: '#33241a', shadow: false }); px = 18 + measure(s, o); py = y + 15 + i * 14; } }); if (n.n < n.text.length && px) img('st_quill', px - 1, py - 25, { s: .5 }); ctx.restore(); return y + h; }
  return MiniGame(cfg, onWin);
};

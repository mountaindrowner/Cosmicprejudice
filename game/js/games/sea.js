// Chapter XIV: The Sea Stood Up. The Tuesday of Lydia's letter. The sea has gone up on end, as it does there, and left its floor dry with a town on it, and all Brighton has
// walked out to look. She goes along the street after Mr. Wickham; whatever is touched on the way goes into the letter; he comes to a yellow house, which he seems to know;
// and then the sea comes down again, and she must run for the beach. The street is a good deal longer going home; and all that she passed is still there, and she passes it again.
// There is somebody in the sea, behind the houses. Nothing is said of her. She may be seen between one house and the next, and whoever touches her may write of her; and in Chapter XXII she comes to a window.
// Everything goes by from the side: the wall of water far behind, the roofs before it, and the street before them.
'use strict';
GAMES.sea = onWin => {
  const GY = 288, FOOT = 336, TALL = 66, PATH = 305, TS = 1.05, TOWN = [[1, 150], [2, 720], [1, 1290], [2, 1860], [1, 2430], [2, 3000]], LONG = 448 * TS; // where the houses stand; where she walks; where other people do; the houses, and the gaps between them
  const OUT = 44, RUN = 104, HER = 78, BACK = 128, FROM = 3180, HOME = 310, AIR = .86, UP = 54;
  const nod = (q, T, l = 1.4) => q.told ? Math.sin(Math.PI * clamp((T - q.at) / l, 0, 1)) : 0; // each of them takes some notice of being noticed: up, and down again
  const under = (x, y, w, a = .42) => softly(x, y, w, Math.max(3, w * .2), '12,20,22', a);
  // what there is to be seen, in its order; x: where in the street; w, h: its size; say: what Lydia makes of it
  const THINGS = [
    { id: 'lamp', snd: ['candle', 1.2], x: 262, y: PATH + 7, w: 40, h: 116, say: 'Somebody had left a lamp burning. Under the SEA, Kitty! Only think of the oil.', draw(x, y, T, q) { under(x, y, 15); img('se_lamp', x - 18, y - 107, { s: .86 }); const g = 30 + 30 * nod(q, T); softly(x + .5, y - 81, g, g, '255,214,120', .5 + .08 * Math.sin(T * 9)); } },
    { id: 'window', snd: ['rustle', .8], x: 150 + 234 * TS, y: GY, w: 44, h: 104, house: 1, say: 'A person looked out at a window, and drew the curtain. I suppose we were not expected.', draw(x, y, T, q) { const o = q.told ? ease(clamp((T - q.at) * .9, 0, 1)) : 0, wy = y - 88; softly(x, wy, 30, 26, '255,190,90', .34 * (1 - o)); if (o) { rect(x - 11 * o - .5, wy - 14, 11 * o, 30, '#7a4630'); rect(x + .5, wy - 14, 11 * o, 30, '#6c3c2a'); for (let i = 1; i < 4; i++) { rect(x - 11 * o * i / 4, wy - 14, .8, 30, '#4a261c', .8); rect(x + 11 * o * i / 4, wy - 14, .8, 30, '#4a261c', .8); } } } },
    { id: 'hat', snd: ['rustle', 1.3], x: 610, y: 352, w: 46, h: 40, own: 26, say: 'A hat went by us at a great pace. There was nobody in it.', draw(x, y, T, q) { const j = Math.abs(Math.sin(T * 5)) * 9 + nod(q, T) * 26; under(x, y, 13, .4 - j * .006); turned('se_hat', x, y - 9 - j, { s: .26, rot: Math.sin(T * 5) * .4 }); } },
    { id: 'stone', snd: ['knock1', .7], x: 668, y: PATH + 6, w: 52, h: 56, say: 'One of the stones had LYDIA upon it, quite new cut. It is a very common name.', draw(x, y, T) { under(x, y, 26); img('s_stone', x - 30, y - 58, { s: .94 }); txt('LYDIA', x + 3, y - 33, { align: 'center', size: 9.4, sc: true, color: '#22241e', shadow: false, a: .92 }); } },
    { id: 'horse', snd: ['stamp', 1.2], x: 860, y: 322, w: 84, h: 90, own: 13, say: 'A gentleman on a grey horse asked us the way to Brighton. We told him UP.', draw(x, y, T, q) { const n = nod(q, T, 1), b = Math.abs(Math.sin(T * 4.2)); under(x, y, 38); turned('se_rider', x, y + 2 - b * 1.6 - n * 5, { s: .84, ay: 1, flip: true, rot: n * .08 + Math.sin(T * 4.2) * .012 }); } },
    { id: 'tea', snd: ['clink', 1], x: 720 + 226 * TS, y: PATH + 8, w: 50, h: 52, say: 'There was tea laid out, and it was HOT. I had two cups.', draw(x, y, T, q) { under(x, y - 3, 22); img('se_tea', x - 20, y - 46 - nod(q, T, .5) * 3, { s: .44 }); for (let i = 0; i < 3; i++) { const u = (T * .5 + i / 3) % 1; softly(x + 2 + (i - 1) * 6 + Math.sin(u * 7 + i) * 2.4, y - 44 - u * 24, 5, 7, '244,248,244', .6 * (1 - u)); } } },
    { id: 'carpet', snd: ['stumble', 1.1], x: 1190, y: 324, w: 112, h: 72, own: 15, say: 'Two men were carrying a carpet home. It was kicking.', draw(x, y, T, q) { under(x - 30, y, 16); under(x + 30, y, 16); turned('s_footmen', x, y + 5 - Math.abs(Math.sin(T * 7)) * 1.8, { s: 1.2, ay: 1, rot: Math.sin(T * 23) * Math.max(nod(q, T) * 3, Math.sin(T * 3), 0) * .04 }); } },
    { id: 'arm', snd: ['squelch', 1.2], x: 1238, y: PATH + 8, w: 66, h: 66, say: 'Something took hold of my gown, very civilly, and let go when I said I was engaged.', draw(x, y, T, q) { under(x, y, 28); turned('run_reedarm', x, y + 1, { s: .98, ay: 1, flip: true, rot: Math.sin(T * 1.4) * .03 + nod(q, T, 2) * Math.sin(T * 11) * .1 }); } },
    { id: 'sheep', snd: ['sheep', .8], x: 1420, y: PATH + 7, w: 42, h: 76, own: 5, say: 'A sheep stood up to let me pass. No gentleman in Hertfordshire ever did as much.', draw(x, y, T, q) { under(x, y, 15); turned('run_sheepup', x, y + 1, { s: .86, ay: 1, rot: Math.sin(T * 3) * .03 - nod(q, T, 1.6) * .3 }); } },
    { id: 'tall', snd: ['creakstep', .6], x: 1596, y: PATH + 6, w: 54, h: 122, say: 'The tallest man I ever saw bent down to look at my bonnet. He did not say that he liked it.', draw(x, y, T, q) { under(x, y, 20, .5); turned('pr_stoop', x, y + 1, { s: 1.12, ay: 1, rot: -.03 - (q.told ? .16 * ease(clamp((T - q.at) * 1.2, 0, 1)) : 0) + Math.sin(T * .9) * .02, flip: true }); } },
    { id: 'eye', snd: ['deep', 1.2], sky: 1, x: 1812, y: 214, w: 96, h: 72, say: 'And there was an EYE. I never saw so large a one. It is just the green I want for my sash.' },
  ];
  const SAYS = { lady: 'There was a lady behind the houses, keeping step with us. She was taller than the chimneys, and VERY well dressed.', bell: 'I rang at his door, and it made no noise whatever, so I took the bell down for you.', no: 'Somebody came directly. Wickham said, NOT TO-DAY.' };
  // what lies in the way going home, and how far beyond the last: single, then in pairs, then closer; half as wide, and how high
  const WAY = [['fish', 0], ['tea', 186], ['fish', 182], ['hat', 176], ['arm', 214], ['fish', 138], ['sheep', 226], ['tea', 180], ['fish', 140], ['arm', 214], ['hat', 170], ['sheep', 166], ['fish', 138], ['tea', 206], ['arm', 158]], BIG = { fish: [15, 13], tea: [16, 34], sheep: [18, 30], hat: [10, 16], arm: [13, 24] };
  const GAPS = [[670, .8, .42, 0], [1240, 1.02, .52, 1]], AGAIN = [[2380, .92, .52, 1], [1240, 1.1, .6, 2]]; // where she is seen going out, and going home: at which opening, how large, how plainly, and what she does with her other hand
  const BELL = [95, 232], LAMPS = [[55, 50, 34, 64], [55, 113, 34, 70], [36, 203, 22, 66]], DOOR = [64, 205, 28, 80];
  let k = 'walk', t = 0, lx = 38, v = 0, list = [], told = 0, note = null, pace = 0, eye = 0, step = 0, mid = 0, first = 0, bell = 0, veil = 0, turn = 0, gap = .85, way = [], jt = 0, stun = 0, dry = 1, fallen = 0, folk = [], drops = [], look = 'E', slow = 0, lady = null, met = 0, ridden = 0, longer = 0, deep = null;
  const C = Chat(), KEPT = {}, post = [];
  const homeward = () => k === 'run' || k === 'wet' || k === 'turn' && turn > .5, cam = () => lx - (homeward() ? BACK : HER), hop = () => jt > 0 ? UP * 4 * (jt / AIR) * (1 - jt / AIR) : 0;
  const hot = q => ({ x: q.x - cam() - Math.max(22, q.w / 2 + 4), y: q.y - q.h - 6, w: Math.max(44, q.w + 8), h: q.h + 12 });
  const canTap = q => { if (q.told || k !== 'walk') return false; const x = q.x - cam(); return q.sky ? eye > .3 : x > 14 && x < W - 12; };
  function write(text) { if (note && note.t < note.text.length / 42 + 1.5) post.push(text); else note = { text, t: 0, n: 0 }; } // nothing is put away before there has been time to read it
  const cfg = {
    id: 'sea', title: 'The Sea Stood Up', music: 'moon', amb: 'wind', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'You are Lydia. This morning the sea stood up on end like a wall, and left the bottom of it dry, with a whole town there. All Brighton is walking out to look. Follow Mr. Wickham.', rows: [
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#3f7f78'); softly(x - 6, y - 7, 24, 24, '255,214,120', .6); img('se_lamp', x - 21, y - 20, { s: .7 }); tapping(x + 6, y - 4, q); }, 'TAP whatever is ODD. It goes into your letter home.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#8fc4e6'); rect(x - 25, y + 16, 50, 6, '#8a8878'); img('se_wave', x - 8 + Math.sin(q * 3) * 2, y - 22, { s: .15 }); Guests.draw('lydia', x - 14, y + 19, { tall: 30, dir: 'W', walk: q * 2 }); }, 'Then the sea comes DOWN. Run for the beach!'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#8fc4e6'); rect(x - 25, y + 16, 50, 6, '#8a8878'); const u = (q % 1.6) / 1.6, h = u > .3 && u < .8 ? Math.sin((u - .3) / .5 * Math.PI) * 17 : 0; swim('fi_trout', x - 22 + u * 40, y + 15, { s: .11, t: q * 3 }); Guests.draw('lydia', x - 4, y + 19 - h, { tall: 30, dir: 'W', walk: q * 2, shadow: !h }); glove(x + 14, y + 2 + (u > .26 && u < .4 ? 3 : 0), 1, u > .26 && u < .4 ? .8 : 0); }, 'TAP to JUMP over what is in the way.'],
    ] },
    hint: 'TAP whatever ought not to be there: a lamp, a hat, a horse. Lydia will write it down.',
    winText: 'Lydia put it all upon one sheet, crossed it twice, and was afraid that there was very little news.',
    score: { hi: true, marks: [8, 13], how: 'miss nothing on the way out, and be home before the sea.', get: () => ({ v: told + dry, text: `${told} thing${told === 1 ? '' : 's'} in the letter, ${met ? 'and a lady; ' : 'and '}the bonnet ${dry ? 'dry' : 'wet'}` }) },
    init(G) {
      list = THINGS.map(q => ({ ...q, x0: q.x, told: 0, at: 0 }));
      folk = [['lady2', 96, 1, 15], ['gent1', 118, 1, 15], ['lady4', 210, -1, 12], ['jones', 330, 1, 9], ['gent3', 372, -1, 17], ['lady1', 392, -1, 17]].map(([id, x, d, s], i) => ({ id, x, d, s, y: PATH - 4 + i % 3 * 3, p: i * .3 }));
      G.dbg = () => ({ k, met, lady: lady && [lady.x, lady.y, lady.a], told, dry, lx, note: !!note, things: list.filter(canTap).map(q => { const r = hot(q); return [q.id, r.x + r.w / 2, r.y + r.h / 2]; }), bell: k === 'house' && t > 2.4 && !bell ? BELL : null, gap, jt, stun, t, next: k === 'run' ? Math.min(999, ...way.filter(o => !o.done && o.x < lx).map(o => lx - o.x)) : null });
    },
    start() { C.say('LYDIA', 'Come along! It is only the sea.'); },
    update(G, dt) {
      t += dt; C.update(dt); if (note) { note.t += dt; const was = note.n; note.n = Math.min(note.text.length, note.t * 42); if (note.n < note.text.length && Math.floor(was / 9) !== Math.floor(note.n / 9)) AU.sfx('quill', .22, 1.2); if (note.t > note.text.length / 42 + (post.length ? 1.5 : 2.3)) note = post.length ? { text: post.shift(), t: 0, n: 0 } : null; }
      for (const d of drops) { d.v += 300 * dt; d.x += d.w * dt; d.y += d.v * dt; } drops = drops.filter(d => d.y < d.to);
      if (k === 'walk' || k === 'run') for (const f of folk) { f.x += (k === 'run' ? -(f.s * 1.6 + 52) : f.d * f.s) * dt; const x = f.x - cam(); if (x < -50) f.x += W + 96; if (x > W + 50) f.x -= W + 96; }
      if (k === 'walk') walk(G, dt); else if (k === 'house') house(G, dt); else if (k === 'turn') { turn += dt; if (turn > .5 && !way.length) setup(); if (turn > 1) { k = 'run'; t = 0; } } else if (k === 'run') flee(G, dt);
      else if (k === 'wet') { gap -= dt * 1.5; if (t > 1.1) ashore(); } else if (k === 'beach' && (t > 3.2 && !C.busy() && !note || t > 10)) finish(G);
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0);
      if (k === 'house' || k === 'turn' && turn <= .5) corner(T); else if (k === 'beach') beach(T); else street(G, T);
      if (k === 'walk' && veil || k === 'house' && t < .5) rect(0, 0, W, H, '#08110f', k === 'walk' ? veil : 1 - t / .5);
      if (k === 'turn') rect(0, 0, W, H, '#eef8f4', turn < .5 ? ease(clamp(turn / .4, 0, 1)) : clamp(1 - (turn - .5) / .5, 0, 1));
      if (k === 'beach' && t < .8) rect(0, 0, W, H, '#eef8f4', 1 - t / .8);
      if (G.state !== 'play') return;
      count(`In the letter: ${told}`, 8);
      let y = 24; if (note) y = letter(note) + 5; if (C.now) { C.draw(8, y, W - 16); y += 36; }
      const say = (s, bad) => alarm(s, y, bad ? {} : { fill: '#1f3634', color: '#d8f0e6' });
      if (k === 'walk') { const q = list.find(canTap); if (q && G.teach && !first) { const r = hot(q); if (!C.now) say(list.indexOf(q) ? 'TAP it. It is odd.' : 'TAP the lamp.'); tapping(r.x + r.w / 2, r.y + r.h * .3, TIME); } else if (q && q.sky && !note) say('Something is looking. TAP it.'); }
      else if (k === 'house' && t > 2.4 && !bell) { if (!C.now && !note) say('TAP the bell.'); tapping(BELL[0] + 3, BELL[1] + 6, TIME); }
      else if (k === 'run') { if (slow > 0) { say('TAP, to jump!', 1); glove(150, 262, 1, .5 + .5 * Math.sin(TIME * 7)); } else if (gap < .32) alarm('It is at your heels!', y); else if (t < 1.6) say('Run for the beach!', 1); if (t > 1.6) meter(W - 118, 13, 78, fallen, 'The beach', { back: true, size: 9 }); }
    },
  };

  // ---------- out ----------
  function walk(G, dt) {
    const lamp = list[0], wait = G.teach && !first && lamp.x - lx < 62 && t < 16; // the first time, she stops for the lamp until it has been noticed
    pace = Math.max(0, pace - dt); const want = wait || pace > .5 ? 0 : OUT; v = lerp(v, want, Math.min(1, dt * 5)); lx += v * dt; step += v * dt / 40; if (v > 8) look = 'E';
    if (v > 12 && Math.floor(step * 2) !== Math.floor((step - v * dt / 40) * 2)) AU.sfx('splash1', .07, rnd(1.6, 2));
    for (const q of list) { const x = q.x - cam(); if (q.own && x < W + 60 && x > -80) q.x -= q.own * dt; if (!q.told && !q.sky && !q.gone && x < -20) { q.gone = 1; pop('Lydia did not see that.', 74, 262, '#e8f4ee', 1.1); } }
    const e = list[list.length - 1], ex = e.x - cam(); eye = lerp(eye, ex < W - 20 && ex > -10 ? 1 : 0, Math.min(1, dt * 2.5)); if (ex < W - 20 && !e.heard) { e.heard = 1; AU.sfx('deep', .6, .7); }
    if (!mid && lx > 1010 && !C.busy()) { mid = 1; C.say('LYDIA', 'Denny says it never does it twice.'); }
    if (tapped()) {
      const q = list.filter(q => canTap(q) && inRect(inp.x, inp.y, hot(q))).sort((a, b) => Math.abs(a.x - cam() - inp.x) - Math.abs(b.x - cam() - inp.x))[0];
      if (q) { q.told = 1; q.at = G.t; told++; first = 1; pace = 1.7; look = q.y > FOOT ? 'S' : q.x - lx > 26 ? 'NE' : q.x - lx < -26 ? 'NW' : 'N'; G.learned(); write(q.say); AU.sfx(q.snd[0], .55, q.snd[1]); cheer('', inp.x, inp.y, told % 8); }
      else if (lady && !met && lady.a > .1 && Math.abs(inp.x - lady.x) < 34 && Math.abs(inp.y - lady.y) < 74) { met = 1; pace = 1.9; look = 'N'; write(SAYS.lady); AU.sfx('deep', .5, .6); AU.sfx('glasswater', .5, .7); cheer('', inp.x, inp.y, 6); }
      else if (inp.y > 90 && !(inp.x > W - 30 && inp.y < 30)) { const o = plain(inp.x, inp.y); if (o) pop(o, clamp(inp.x, 56, W - 56), inp.y - 14, '#e8f4ee'); }
    }
    if (ex < 60 || e.told && pace < .2) { if (!veil) AU.music('dread'); veil = Math.min(1, veil + dt * 1.8); if (veil >= 1) { k = 'house'; t = 0; v = 0; } }
  }
  const plain = (x, y) => { if (Math.hypot(x - (HER + 76), (y - FOOT + 30) * .7) < 24) return 'He says it is not far.'; if (y > PATH - 56 && y < PATH + 6 && folk.some(f => Math.abs(f.x - cam() - x) < 12)) return 'They have only come to look.'; return y < GY && TOWN.some(([, a]) => x + cam() > a && x + cam() < a + LONG) ? 'That is only a house.' : ''; };
  // the yellow house. He is before her at the steps
  function house(G, dt) {
    if (t - dt < .7 && t >= .7) C.say('KITTY', 'And there was the yellow house.', { now: 1 });
    if (!bell && t > 2.4 && tapped() && Math.hypot(inp.x - BELL[0], inp.y - BELL[1]) < 34) { bell = .001; told++; write(SAYS.bell); AU.sfx('hush', .6, .8); cheer('', BELL[0], BELL[1], 7); }
    if (!bell && t > 13) bell = .001; // she does not ring; somebody comes notwithstanding
    if (!bell) return; const w = bell; bell += dt; const st = q => w < q && bell >= q;
    for (let i = 0; i < 3; i++) if (st(1 + i * .45)) AU.sfx('candle', .4, .7 + i * .1);
    if (st(2.6)) AU.sfx('creakstep', .7, .7); if (st(3.9)) write(SAYS.no); if (st(6.2)) { C.say('KITTY', 'I should have come back directly.', { now: 1 }); AU.sfx('plop', .9, 1.3); }
    if (bell > 6.2 && Math.random() < dt * 34) drops.push({ x: rnd(6, W - 6), y: rnd(-20, 30), v: 60, w: 0, to: rnd(290, 380) });
    if (st(8.2)) { AU.sfx('rumble', .9); shake(2, .8); note = null; post.length = 0; C.say('LYDIA', 'Oh! It is coming down! Run!', { now: 1 }); } if (bell > 8.2 && Math.random() < dt * 8) shake(1.4, .2);
    if (st(11.2)) { k = 'turn'; turn = 0; AU.sfx('splash2', 1, .6); AU.music('run'); }
  }

  // ---------- and back ----------
  function setup() { lx = FROM; gap = .9; drops = []; look = 'W'; { let x = FROM - 236; way = WAY.map(([who, d]) => ({ who, x: x -= d, done: 0, hit: 0 })); } ridden = 0; lady = null; folk.forEach((f, i) => f.x = FROM - 120 + i * 50); }
  function flee(G, dt) {
    const o = way.find(o => !o.done && o.x < lx), d = o ? lx - o.x : 999; slow = G.teach && o === way[0] && d < 46 && !jt && slow < 9 ? slow + dt : 0; // the first of them waits for her
    stun = Math.max(0, stun - dt); v = lerp(v, stun > 0 ? RUN * .35 : slow ? 3 : RUN, Math.min(1, dt * (slow || stun ? 12 : 6))); lx -= v * dt; step += v * dt / 46;
    if (tapped() && !jt && !(inp.x > W - 30 && inp.y < 30)) { jt = .001; AU.sfx('rustle', .5, 1.5); G.learned(); }
    if (jt) { jt += dt; if (jt >= AIR) { jt = 0; AU.sfx('splash1', .4, 1.3); splash(BACK, FOOT, 6); } } else if (v > 40 && Math.floor(step * 3) !== Math.floor((step - v * dt / 46) * 3)) { AU.sfx('splash1', .16, rnd(1.4, 1.8)); splash(BACK + 6, FOOT, 2); }
    if (o) { const [w, h] = BIG[o.who]; if (Math.abs(d) < w + 3 && hop() < h * .72) { o.done = o.hit = 1; o.at = G.t; stun = .55; gap -= .2 / G.kind; AU.sfx(o.who === 'tea' ? 'clink' : o.who === 'sheep' ? 'sheep' : 'stumble', .8); AU.sfx('stumble', .6); shake(1.6, .3); pop('I beg your pardon!', 108, 236, '#ffe2c0', 1.2); } else if (d < -w - 2 || lx < o.x - w) o.done = 1; }
    if (way.some(o => o.x > lx && !o.over && !o.hit && o.x - lx > 16 && (o.over = 1))) cheer('', BACK, FOOT - 80, way.filter(o => o.over).length);
    if (!slow) gap = Math.min(1, gap + dt * (stun ? 0 : .026)); fallen = clamp((FROM - lx) / (FROM - HOME), 0, 1); if (Math.random() < dt * 1.6) AU.sfx('rumble', .25 + (1 - gap) * .4, 1.1);
    if (!longer && lx < 2790) { longer = 1; pop('It was not so long a street when we came.', W / 2, 150, '#e8f4ee', 2.2); }
    if (!ridden && lx < 1090) { ridden = .001; AU.sfx('hoof', .5, 1.1); pop('He had found the way.', 118, 214, '#e8f4ee', 1.8); } if (ridden) { const w = ridden; ridden += dt; if (ridden < 3 && Math.floor(w * 3.4) !== Math.floor(ridden * 3.4)) AU.sfx('hoof', .34, rnd(.95, 1.15)); } // the gentleman on the grey horse
    if (gap <= 0) { k = 'wet'; t = 0; dry = 0; AU.sfx('splash2', 1, .8); shake(3, .6); return; }
    if (lx <= HOME) ashore();
  }
  function ashore() { k = 'beach'; t = 0; drops = []; AU.music('assembly'); if (dry) { grand('Home, and dry', '', 156); write('Wickham was there before me, and not at all out of breath.'); C.say('KITTY', 'I should have gone a great deal farther than Lydia.', { now: 1 }); } else { write('My bonnet was wet through. Wickham was there before me, and quite dry.'); C.say('KITTY', 'I should not have minded the bonnet.', { now: 1 }); } }
  function splash(x, y, n) { for (let i = 0; i < n; i++) drops.push({ x: x + rnd(-8, 8), y: y - 2, v: -rnd(40, 90), w: rnd(-30, 50), to: y + 4 }); }
  function finish(G) { if (told < 3) G.fail('Lydia had nothing whatever to say of it. Kitty paid eightpence for a sheet with her own name upon it.'); else G.win(); }

  // ---------- the pictures ----------
  function faded(name, key, side, n, y1 = 1e9) { // the same picture, going off to nothing on one side
    if (KEPT[key]) return KEPT[key]; const im = IMG[name]; if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-out';
    const q = side < 0 ? g.createLinearGradient(0, 0, n, 0) : g.createLinearGradient(im.width, 0, im.width - n, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(side < 0 ? 0 : im.width - n, 0, n, Math.min(y1, im.height)); return KEPT[key] = c;
  }
  function wall(T, c) { // the sea, upright: the painting itself, far off, so that it hardly moves as she goes along
    const im = IMG.i_sea; if (!im) return; const s = 1.31, down = ease(fallen) * 110, x0 = -(c + 60) * .045 - 2, w = im.width * s; rect(0, 0, W, GY, '#79c1f6');
    const strip = (sy, sh, y, h, dx) => { ctx.drawImage(im, 0, sy, 216, sh, x0 + dx, y, w, h); if (x0 + w + dx < W) { ctx.save(); ctx.translate(x0 + dx + w * 2 - .5, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, sy, 216, sh, 0, y, w, h); ctx.restore(); } };
    strip(0, 44, down, 44 * s + .5, 0); for (let r = 44; r < 219; r += 3) { const y = down + r * s; if (y > GY) break; strip(r, 3, y, 3 * s + .6, Math.sin(r * .11 + T * 1.2) * 1.3 + Math.sin(r * .05 - T * .8) * 1.2); }
    for (let i = 0; i < 9; i++) { const f = .1 + (i % 3) * .05, x = ((i * 67 + T * (5 + i % 4 * 3) - c * f) % 300 + 300) % 300 - 40; swim('fi_trout', x, 92 + down * .6 + ((i * 47) % 170) + Math.sin(T * .7 + i) * 4, { s: .1 + (i % 3) * .07, flip: true, a: .42, dark: .85, t: T * 1.2 + i }); }
    if (fallen || k === 'run') { const p = .35 + fallen * .65; for (let x = -4; x < W; x += 5) { const n = nth(x, 3), y = down + 42 * s, u = (T * (.7 + n * .5) + n * 7) % 1; rect(x, y + u * (GY - y), 2 + n * 3, 26 + n * 50, '#eaf7f4', (.5 - Math.abs(u - .5)) * p); } for (let x = 0; x < W; x += 3) rect(x, down + 42 * s - 4 - nth(x, 4) * 7 * p - Math.sin(T * 7 + x) * 1.6, 3.2, 8 + nth(x, 5) * 14 * p, '#f6fdfb', .92); }
    somebody(T, c, down);
    const g = ctx.createLinearGradient(0, 150, 0, GY); g.addColorStop(0, 'rgba(206,232,226,0)'); g.addColorStop(1, 'rgba(206,232,226,.3)'); ctx.fillStyle = g; ctx.fillRect(0, 150, W, GY - 150); // air between it and the roofs
  }
  // Somebody in the sea, a long way in, and a great deal larger than the houses. She goes along as Lydia goes, and stops when she stops, and is to be seen at an opening between two roofs, by whoever looks up
  function somebody(T, c, down) {
    lady = null; for (const [gx, s, most, does] of homeward() ? AGAIN : GAPS) {
      const u = gx - c - W / 2, x = W / 2 + u * .34, a = most * ease(clamp((150 - Math.abs(u)) / 90, 0, 1)) * (.86 + .14 * Math.sin(T * .8)); if (a < .01) continue;
      const up = does && clamp((homeward() ? 90 + u : 70 - u) / 70, 0, 1), top = down + 64, head = (homeward() ? top + 34 * s : 78), y = head - 100 * s + Math.sin(T * .7) * 2.5; lady = { x, y: head + 62 * s, a }; // y: so that her head is over the chimneys, and never out of the water
      if (!deep) { deep = document.createElement('canvas'); deep.width = W; deep.height = H; } const d = deep.getContext('2d'); d.imageSmoothingEnabled = false;
      const lay = (name, b) => { const im = IMG[name]; if (!im || b <= .01) return; d.clearRect(0, 0, W, H); for (let q = Math.ceil(Math.max(top, y + 72 * s)); q < Math.min(GY, y + 330 * s); q++) { const r = (q - y) / s; d.drawImage(im, 0, r, 216, 1 / s, Math.round(x - 109 * s + Math.sin(r * .06 + T * 1.1) * 2 + Math.sin(r * .021 - T * .7) * 2.4), q, Math.round(216 * s), 1); } ctx.save(); ctx.globalAlpha *= b; ctx.drawImage(deep, 0, 0); ctx.restore(); };
      const h = ease(up || 0); lay('sl_lady', a * (1 - h)); lay(does > 1 ? 'sl_long' : 'sl_hand', a * h);
    }
  }
  const nth = (i, n) => { const a = Math.sin(i * 127.1 + n * 31.7) * 43758.5; return a - Math.floor(a); };
  function street(G, T) {
    const c = cam(), back = homeward(), on = (x, w = 80) => x > -w && x < W + w; wall(T, c);
    { const e = list[list.length - 1], x = e.x - c; if (eye > .02 && on(x)) turned('run_eye', x, e.y - 30, { s: 1.5, ky: eye * (Math.sin(T * 1.3) > .97 ? .1 : 1 - .92 * nod(e, T, .7)), a: .95 }); }
    if (146 - c > 0) { const im = faded('se_shore', 'shore', 1, 24); if (im) { rect(0, GY, 168 - c, H - GY, '#ead4ab'); ctx.drawImage(im, -42 - c, GY - 310); for (let i = 0; i < 90; i++) { const x = nth(i, 1) * 176 - 46 - c, y = GY + 3 + nth(i, 2) ** 1.4 * 94, w = 1 + nth(i, 3) * 3; rect(x, y, w, 1, nth(i, 4) > .6 ? '#c9ab7c' : nth(i, 4) > .25 ? '#dcc394' : '#a98f6c', .9); } } } // where the beach leaves off, and the sea begins to stand up
    for (const [n, x] of TOWN) if (on(x + LONG / 2 - c, LONG / 2)) { const im = IMG['se_town' + n]; if (im) ctx.drawImage(im, x - c, GY - (n === 1 ? 217 : 207) * TS, im.width * TS, im.height * TS); }
    for (let i = Math.floor((c - 116) / 448); i * 448 + 116 - c < W; i++) { if (i < 0) continue; const im = i ? IMG.se_road : faded('se_road', 'road', -1, 46), x = i * 448 + 116 - c; if (!im) continue; ctx.save(); ctx.translate(x + (i % 2 ? 448 : 0), GY); if (i % 2) ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, 448.5, 112); ctx.restore(); }
    for (const [n, x] of TOWN) if (on(x + LONG / 2 - c, LONG / 2)) { const im = IMG['se_town' + n], r = n === 1 ? 214 : 205; if (im) ctx.drawImage(im, 0, r, 448, im.height - r, x - c, GY + (r - (n === 1 ? 217 : 207)) * TS, 448 * TS, (im.height - r) * TS); const g = ctx.createLinearGradient(0, GY + 3, 0, GY + 15); g.addColorStop(0, 'rgba(14,20,24,.42)'); g.addColorStop(1, 'rgba(14,20,24,0)'); ctx.fillStyle = g; ctx.fillRect(x - c, GY + 3, LONG, 12); } // the houses throw some shade upon the pavement
    if (back) { const p = clamp(.3 + fallen, 0, 1); rect(0, GY + 18, W, H, '#5fa39c', .34 * p); for (let i = 0; i < 16; i++) { const y = GY + 22 + nth(i, 9) * 74, x = (nth(i, 10) * 300 - (T * 60 * (1 + nth(i, 11))) - c * .2) % 300; rect((x + 300) % 300 - 40, y, 18 + nth(i, 12) * 34, 1.4, '#eefaf6', .55 * p); } } // the first of the water is there before the rest
    for (let i = 0; i < 7; i++) { const u = Math.sin(T * 2.4 + i * 1.9), x = ((i * 83 - c) % 260 + 260) % 260 - 20; if (u > .4) rect(x, GY + 34 + (i * 29) % 40, 5, 1, '#ffffff', (u - .4) * .9); }
    const all = [];
    for (const f of folk) { const x = f.x - c; if (on(x, 30) && !(back && x > W)) all.push({ y: f.y, f: () => Guests.draw(f.id, x, f.y, { tall: 57, dir: back || f.d < 0 ? 'W' : 'E', walk: T * (back ? 2.6 : f.s / 15) + f.p }) }); }
    if (!back) {
      for (const q of list) { if (q.sky) continue; const x = q.x - c; if (!on(x)) continue; all.push({ y: q.house ? GY : q.y, f: () => { q.draw(x, q.y, T, q); if (canTap(q) && G.state === 'play') glint(x, q.y - q.h * .72, T); } }); }
      const still = v < 6; all.push({ y: FOOT - 2, f: () => Guests.draw('officer', HER + 76, FOOT - 2, { tall: TALL, dir: still ? 'SW' : 'E', walk: still ? undefined : step }) });
      all.push({ y: FOOT, f: () => Guests.draw('lydia', HER, FOOT, { tall: TALL, dir: still ? look : 'E', walk: still ? undefined : step + .2 }) });
    } else {
      for (const q of list) { if (q.sky || ['hat', 'horse', 'carpet'].includes(q.id)) continue; const x = q.x0 - c; if (on(x)) all.push({ y: q.y, f: () => q.draw(x, q.y, T, { told: q.id === 'tall' && x < W - 20, at: q.bow = x < W - 20 ? q.bow || T : 0 }) }); }
      if (ridden && ridden < 3.4) { const x = W + 50 - ridden * 104, b = Math.abs(Math.sin(T * 9)); all.push({ y: 321, f: () => { under(x, 321, 38); turned('se_rider', x, 323 - b * 5, { s: .84, ay: 1, flip: true, rot: Math.sin(T * 9) * .05 }); } }); }
      for (const o of way) { const x = o.x - c; if (on(x)) all.push({ y: FOOT + 1, f: () => lying(o, x, T) }); }
      const h = hop(); all.push({ y: FOOT + 2, f: () => { under(BACK, FOOT, 15 - h * .1, .45 - h * .005); ctx.save(); ctx.translate(BACK, FOOT - h); ctx.rotate(stun > .2 ? -.16 : h ? -.07 : -.05); Guests.draw('lydia', 0, 0, { tall: TALL, dir: 'W', walk: h ? .18 : step, shadow: false }); ctx.restore(); } });
    }
    all.sort((a, b) => a.y - b.y).forEach(o => o.f());
    if (!back) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const x = ((i * 120 - c * .3) % 360 + 360) % 360 - 90, g = ctx.createLinearGradient(0, 20, 0, 350); g.addColorStop(0, 'rgba(255,246,214,0)'); g.addColorStop(.3, `rgba(255,246,214,${.1 + .03 * Math.sin(T * .6 + i)})`); g.addColorStop(1, 'rgba(255,246,214,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x + 34, 20); ctx.lineTo(x + 122, 350); ctx.lineTo(x + 62, 350); ctx.fill(); } ctx.restore(); }
    for (const d of drops) rect(d.x, d.y, 1.6, 1.6, '#f2fbf8', .9);
    if (back) wave(T); const g = ctx.createLinearGradient(0, 330, 0, H); g.addColorStop(0, 'rgba(8,16,18,0)'); g.addColorStop(1, 'rgba(8,16,18,.4)'); ctx.fillStyle = g; ctx.fillRect(0, 330, W, H - 330);
  }
  function lying(o, x, T) { const y = FOOT + 1, j = o.hit ? clamp((T - o.at) * 2, 0, 1) : 0; under(x, y, BIG[o.who][0] + 3);
    if (o.who === 'fish') for (let i = 0; i < 2; i++) { const u = (T * 1.7 + i * .5) % 1, h = Math.sin(u * Math.PI) * 5; swim(i ? 'fi_trout2' : 'fi_trout', x + (i ? 7 : -6), y - 5 - h - i * 3, { s: .2, flip: !!i, t: T * 4 + i, amp: 1.7, rot: Math.cos(u * Math.PI) * (i ? .3 : -.3) }); }
    else if (o.who === 'tea') turned('se_tea', x, y + 2, { s: .42, ay: 1, rot: j * 1.2 }); else if (o.who === 'hat') turned('se_hat', x, y - 9, { s: .27, rot: Math.sin(T * 4) * .25 + j * 2 });
    else if (o.who === 'arm') turned('run_reedarm', x, y + 3, { s: .5, ay: 1, flip: true, rot: Math.sin(T * 5 + o.x) * .12 - j * .5 });
    else turned('run_sheep0', x, y + 1 - Math.abs(Math.sin(j * 9)) * 4, { s: .8, ay: 1, flip: true });
  }
  function wave(T) { // what is behind her: one painting, always coming on
    const im = IMG.se_wave; if (!im) return; const s = 1.26, x = lerp(BACK - 16, 170, clamp(gap, -3, 1)) + (k === 'run' ? 80 * (1 - ease(clamp(t / 1.6, 0, 1))) : k === 'turn' ? 80 : 0) + Math.sin(T * 2.1) * 4, y = H - 319 * s + 6 + Math.sin(T * 3.3) * 4; if (x > W + 30) return;
    { const g = ctx.createLinearGradient(x - 60, 0, x + 30, 0); g.addColorStop(0, 'rgba(10,30,34,0)'); g.addColorStop(1, 'rgba(10,30,34,.45)'); ctx.fillStyle = g; ctx.fillRect(x - 60, 0, W, H); } // it stands between her and the sun
    ctx.save(); ctx.translate(x, y + 319 * s); ctx.rotate(Math.sin(T * 1.7) * .02 - .02); ctx.drawImage(im, 0, -319 * s, 216 * s, 319 * s); ctx.restore(); rect(x + 214 * s - 4, 0, 400, H, '#1c3636');
    for (let i = 0; i < 34; i++) { const u = (T * (1.2 + nth(i, 12)) + nth(i, 13)) % 1, a = nth(i, 3); const px = x + a * 46 - u * 34, py = (i % 3 ? H - 16 - a * 60 : 150 + a * 40) - Math.sin(u * Math.PI) * 34 * nth(i, 4) + (i % 3 ? 0 : u * 60); rect(px, py, 2, 2, '#f6fdfa', .9 * (1 - u)); }
    for (let i = 0; i < 7; i++) softly(x + 8 + i * 9, H - 16 - (i % 3) * 14 + Math.sin(T * 6 + i) * 4, 24, 15, '246,253,250', .5);
  }
  function corner(T) { // he knows the place
    const a = IMG.i_yellow, b = IMG.i_yellow2; if (!a || !b) return; ctx.drawImage(a, 0, 0, W, H); const lit = (r, u) => { if (u <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, u); ctx.drawImage(b, ...r, ...r); ctx.restore(); };
    if (bell) { LAMPS.forEach((r, i) => { const u = clamp((bell - 1 - i * .45) * 4, 0, 1); lit(r, u); softly(r[0] + r[2] / 2, r[1] + r[3] / 2, 30, 38, '255,206,110', .22 * u); }); const u = clamp((bell - 2.6) * 1.4, 0, 1); lit(DOOR, u); if (u) { softly(82, 288, 46, 22, '255,200,100', .34 * u * (.9 + .1 * Math.sin(T * 6))); } }
    else { softly(...BELL, 13 + Math.sin(T * 4) * 2, 13, '255,240,170', .5); }
    for (let i = 0; i < 4; i++) { const r = ((T * .35 + i * .25) % 1) * 20, w = bell > 6.2 ? .6 : .16; ctx.strokeStyle = `rgba(230,244,236,${w * (1 - r / 20)})`; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(74 + i * 13, 346 - (i % 2) * 7, r, r * .3, 0, 0, Math.PI * 2); ctx.stroke(); }
    if (bell > 6.2) { const p = clamp((bell - 6.2) / 3, 0, 1); for (let x = 84; x < W; x += 3) { const n = nth(x, 3), u = (T * (.6 + n * .5) + n * 5) % 1; rect(x, 19 + u * 74 * p, 1.6 + n * 2, 8 + n * 26 * p, '#f0faf7', .7 * p * (1 - u)); rect(x, 15 - nth(x, 4) * 6 * p - Math.sin(T * 7 + x) * 1.4, 3.2, 5 + nth(x, 5) * 9 * p, '#f6fdfb', .92 * p); } }
    const near = ease(clamp(t / 2, 0, 1)), turned_ = bell > 3.9, x = lerp(232, 152, near); Guests.draw('officer', 118, 318, { tall: 63, dir: turned_ ? 'SE' : 'NW', filter: 'brightness(.86)' });
    Guests.draw('lydia', x, 342, { tall: 70, dir: near < 1 ? 'W' : bell > 8.2 ? 'NE' : 'NW', walk: near < 1 ? t * 1.5 : undefined, filter: 'brightness(.9)' });
    for (const d of drops) rect(d.x, d.y, 1.3, 6, '#e8f6f2', .85);
    if (bell > 7) rect(0, 0, W, H, '#041416', .28 * clamp((bell - 7) / 3, 0, 1));
  }
  function beach(T) { // and there it is, lying down, as if it had never done anything else
    const im = IMG.i_sea0; if (!im) return; ctx.drawImage(im, 0, 0, W, H); for (let r = 194; r < 284; r += 2) { const u = (r - 194) / 90; ctx.drawImage(im, 0, r, 216, 2, Math.sin(r * .3 + T * 1.8) * (.5 + u * 1.6) - 2, r + Math.sin(T * 1.1) * u * 1.4, W + 4, 2.5); }
    for (let i = 0; i < 12; i++) { const u = Math.sin(T * 2 + i * 1.7); if (u > 0) rect((i * 47) % W, 198 + (i * 23) % 70, 6, 1, '#ffffff', u * .7); }
    Guests.draw('officer', 124, 373, { tall: 57, dir: 'SW' }); Guests.draw('lydia', 98, 376, { tall: 58, dir: 'S' }); if (!dry) for (let i = 0; i < 5; i++) { const u = (T * 1.4 + i * .2) % 1; rect(88 + i * 5, 326 + u * 46, 1.3, 3.4, '#7fb6d2', 1 - u); }
  }
  function glint(x, y, T) { const u = (T * .8) % 1, r = 4 * Math.sin(u * Math.PI); ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * .95; ctx.fillStyle = '#fff6cc'; ctx.fillRect(x + 12 - r, y - .5, r * 2, 1); ctx.fillRect(x + 11.5, y - r, 1, r * 2); ctx.restore(); }
  function letter(n) { // Lydia's own hand
    const o = { size: 12.2, italic: true }, ls = even(n.text, W - 42, o), h = ls.length * 14 + 11, a = clamp(n.t * 6, 0, 1), y = 24 - (1 - a) * 8; ctx.save(); ctx.globalAlpha *= a; rect(9, y + 2, W - 18, h, '#000', .4); rect(8, y, W - 16, h, '#efe3c6'); rect(8, y + h - 2, W - 16, 2, '#cdbb94'); let left = Math.floor(n.n), px = 0, py = 0;
    ls.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length + 1; if (s) { txt(s, 18, y + 15 + i * 14, { ...o, color: '#33241a', shadow: false }); px = 18 + measure(s, o); py = y + 15 + i * 14; } }); if (n.n < n.text.length && px) img('st_quill', px - 1, py - 25, { s: .5 }); ctx.restore(); return y + h; }
  return MiniGame(cfg, onWin);
};

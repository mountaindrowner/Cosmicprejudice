// Chapter VII: The Last Carriage. The Longbourn party are the last to go home from the ball, and the gentlemen who made up the sets would like to be taken too.
// Elizabeth has the carriage door. It opens by itself at every stop; somebody comes up the path; and there is one thing she can do, which is to shut it.
// Who comes, in what order: `plan`. Everybody is a row of eight steps in cg_people0 to 3 (tools/make_carriage.py), and is as tall as they are near.
'use strict';
DATA.scenes.push('cg_people0', 'cg_people1', 'cg_people2', 'cg_people3', 'cg_after', 'cg_coach', 'cg_steps', 'cg_avenue', 'cg_lane', 'cg_sat'); DATA.sprites.push('k_carriage');
// ---------- somebody, at any distance, in whatever light there is ----------
const Folk = (() => {
  const TALL = 250, TWELVE = ['jane', 'sirw', 'mary', 'collins', 'harr', 'lydia', 'denny', 'long', 'kitty', 'char', 'mrb', 'mrsb'], cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const ROW = { stoop: ['cg_after', 0, 8, 192], crawl: ['cg_after', 1, 8, 192] };
  TWELVE.forEach((k, i) => { ROW[k] = [i < 6 ? 'cg_people0' : 'cg_people1', i % 6, 8, 120]; });
  [1, 2, 3, 4].forEach(i => { ROW['g' + i] = ['cg_people2', i * 2 - 2, 8, 120]; ROW['x' + i] = ['cg_people2', i * 2 - 1, 8, 120]; ROW['t' + i] = ['cg_people3', i - 1, 13, 120]; });
  const small = {}, sc = cv(192, 256), sg = sc.getContext('2d', { willReadFrequently: true }), mc = cv(192, 256), mg = mc.getContext('2d', { willReadFrequently: true });
  function half(name, n) { // the sheet at a half, a quarter, an eighth: made once, and properly
    if (!n) return IMG[name]; const k = name + n; if (small[k]) return small[k]; const s = half(name, n - 1); if (!s) return null;
    const c = small[k] = cv(s.width / 2, s.height / 2), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(s, 0, 0, c.width, c.height); return c;
  }
  // light: [r, g, b], what the light of the place leaves of each colour. big: nearer than the door is. sink: a breath let out, one pixel at the shoulders
  function figure(key, ph, h, x, feet, dark = 0, a = 1, { light = null, big = 1, sink = 0 } = {}) {
    const [sheet, row, n, cw] = ROW[key], s = Math.min(1, h / TALL), f = ((Math.floor(ph) % n) + n) % n; let l = 0; while (l < 4 && s * (2 << l) <= 1) l++;
    const im = half(sheet, l), k = 1 << l, w = Math.max(3, Math.round(cw * s)), hh = Math.max(6, Math.round(256 * s)); if (!im) return;
    sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, 192, 256); sg.imageSmoothingEnabled = s * k < 1; sg.drawImage(im, f * cw / k, row * 256 / k, cw / k, 256 / k, 0, 0, w, hh);
    if (s < 1) { const d = sg.getImageData(0, 0, w, hh), q = d.data; for (let i = 3; i < q.length; i += 4) q[i] = q[i] > 110 ? 255 : 0; sg.putImageData(d, 0, 0); } // whole pixels, whatever the distance
    if (light) { mg.globalCompositeOperation = 'copy'; mg.drawImage(sc, 0, 0); sg.globalCompositeOperation = 'multiply'; sg.fillStyle = `rgb(${light.map(v => Math.round(v * 255)).join()})`; sg.fillRect(0, 0, w, hh); sg.globalCompositeOperation = 'destination-in'; sg.drawImage(mc, 0, 0); }
    if (dark > .01) { sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = `rgba(9,12,28,${dark})`; sg.fillRect(0, 0, w, hh); }
    const X = Math.round(x - w * big / 2), Y = Math.round(feet - 254 * s * big), c = Math.round(hh * .42);
    ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false; if (sink) { ctx.drawImage(sc, 0, c, w, hh - c, X, Y + c, w, hh - c); ctx.drawImage(sc, 0, 0, w, c, X, Y + 1, w, c); } else ctx.drawImage(sc, 0, 0, w, hh, X, Y, Math.round(w * big), Math.round(hh * big)); ctx.restore();
  }
  return { TALL, TWELVE, ROW, cv, figure };
})();

// ---------- before it: they wait for the carriage, and somebody else comes out ----------
LIVE.cg_steps = [{ fx: 'glow', at: [[108, 136, 22], [84, 134, 12], [132, 134, 12], [29, 134, 12], [55, 134, 12], [160, 134, 12], [186, 134, 12], [108, 86, 12], [160, 87, 11]], a: .3 }];
{ const L = DATA.script.cuts.c7c; if (L) L[0].lines[1][4] = { fx: [{ s: 'bootstep', at: 'gentlemen', v: .14, r: .9 }, { s: 'bootstep', at: 'made', v: .16, r: .86 }, { s: 'bootstep', at: 'taken', v: .18, r: .84 }], linger: .8 }; }
{ const scene = drawScene, OURS = [['jane', 68, 226], ['kitty', 149, 227], ['mary', 47, 234], ['lydia', 168, 236], ['mrb', 25, 243], ['mrsb', 187, 245]], THEIRS = [['g2', 108, 176, .2], ['g1', 124, 185, 1.4], ['g3', 92, 185, 2.6]]; let line = null, from = 0, was = 0, blown = false;
  drawScene = (name, t, o = {}) => {
    scene(name, t, o); const l = window.CUT_LINE || ''; if (name !== 'cg_steps' || !l.startsWith('c7c')) return;
    const at = o.at === undefined ? t : o.at; if (l !== line || at < was || at - was > .6) { line = l; from = at; blown = false; } was = at; if (!blown && at - from > 1.1) { blown = true; AU.ambVol(6); } const u = at - from, second = l === 'c7c_02';
    ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z);
    if (second) for (const [k, x, y, d] of THEIRS) { const q = clamp((u - d) / 2.6, 0, 1); if (u < d) continue; const X = lerp(108, x, q), Y = lerp(153, y, q), h = lerp(23, 24 + (y - 164) * .72, q); softly(X, Y, h * .2, h * .04, '4,5,12', .5); Folk.figure(k, q < 1 ? u * 8 : 0, h, X, Y, .16, clamp((u - d) * 3, 0, 1), { light: [.84, .7, .58] }); } // out of the light, one after another; and then they stand
    OURS.forEach(([k, x, y], i) => { const h = 24 + (y - 188) * 1.52; softly(x, y, h * .2, h * .035, '4,5,12', .55); Folk.figure(k, 0, h, x, y, .1, 1, { light: [.62, .57, .6], sink: Math.sin(at * 1.7 + i * 1.9) > .35 ? 1 : 0 }); }); // nobody looks round
    ctx.restore(); }; }

GAMES.carriage = onWin => {
  // ---------- the company ----------
  const { TWELVE, ROW, TALL, figure } = Folk;
  const WHO = { // what they are called; what is said when they are in (aloud, if it is in quotation marks); how long they take to walk up
    jane: ['Jane', 'her', 'Jane hoped that nobody was being left behind.', 6.4],
    sirw: ['Sir William', 'him', '\u201cCapital! Room for one more, Miss Eliza. There is always room for one more.\u201d', 6.6],
    mary: ['Mary', 'her', 'Mary had stayed to finish the verse.', 8],
    collins: ['Mr. Collins', 'him', '\u201cPray do not move. I am accustomed to the smaller sort of carriage.\u201d', 6.8],
    harr: ['Mr. Harrington', 'him', 'Mr. Harrington had brought a little of the floor with him.', 8.4],
    lydia: ['Lydia', 'her', '\u201cLord, how he ran! I do not think it was Denny at all.\u201d', 4.4],
    denny: ['Mr. Denny', 'him', 'Mr. Denny had not been running. He had been asleep in the card-room.', 6],
    long: ['Mrs. Long', 'her', 'Mrs. Long had held very good cards where she was.', 7],
    kitty: ['Kitty', 'her', '\u201cSomebody had hold of my shawl. I thought it was you.\u201d', 4.6],
    char: ['Charlotte', 'her', '\u201cShut it, Eliza, if you please. I had rather not look round.\u201d', 7.4],
    mrb: ['Mr. Bennet', 'him', '\u201cI saw no occasion to run. We have not been introduced.\u201d', 9.4],
    mrsb: ['Mrs. Bennet', 'her', '\u201cShut the door, Lizzy, do! We shall all catch our deaths.\u201d', 8] };
  const OUT = { g1: 'He begged their pardon. He had lost his hat.', g2: 'He was not at all offended. He went on smiling.', g3: 'He walked away, with his face to them.', g4: 'She could have reached the handle, from where she stood.',
    stoop: 'Very likely he had only wished to know the time.', crawl: 'Very likely he had dropped something.', all: 'No doubt there would be other carriages.' };
  // ---------- the three places. y0, h0: where the path begins, and how tall anybody is there ----------
  const PLACES = [{ pic: 'cg_steps', y0: 188, h0: 24, light: [.8, .7, .66], say: 'Netherfield, at a quarter to two.' }, { pic: 'cg_avenue', y0: 163, h0: 17, light: [.6, .68, .86], say: 'The avenue. Some of them had walked on.' }, { pic: 'cg_lane', y0: 185, h0: 18, light: [.55, .64, .86], say: 'Longbourn lane. It was not much farther.' }];
  const SILL = 331, DROP = 70, // the floor of the carriage; and how far below it the road is: up to the knee of anybody who stands there
     DOOR = { x: 56, y: 37, w: 105, h: 295 }, BTN = { x: 22, y: 343, w: 164, h: 36 }, REPLAY = !!BEST.get('carriage');
  const easeIn = q => q * q, cv = Folk.cv, shuffled = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rint(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function plan() {
    if (!REPLAY) return [[{ who: 'jane' }, { bad: 2 }, { who: 'sirw' }, { who: 'mary' }, { bad: 3 }],
      [{ who: 'collins' }, { who: 'harr' }, { bad: 1 }, { who: 'lydia', after: 'stoop' }, { who: 'denny' }, { who: 'long' }, { who: 'kitty', late: true }],
      [{ again: 'collins' }, { who: 'char', after: 'stoop' }, { bad: 4 }, { who: 'mrb', after: 'crawl' }, { who: 'mrsb', after: 'all' }]];
    // another night: the same company, in another order; and more of those who are in the carriage already come up the path to it
    const g = shuffled([1, 2, 3, 4]), chase = shuffled(['stoop', 'crawl', 'stoop']), A = shuffled(['jane', 'sirw', 'mary', 'long']).map(who => ({ who })), B = shuffled(['collins', 'harr', 'lydia', 'denny', 'kitty']).map(who => ({ who })), C = shuffled(['char', 'mrb']).map(who => ({ who }));
    pick(B).after = chase[0]; pick(B.filter(s => !s.after)).late = true; pick(C).after = chase[1]; const into = (L, s, from) => L.splice(rint(from, L.length), 0, s);
    into(A, { bad: g[0] }, 1); into(A, { again: true }, 2); into(B, { bad: g[1] }, 0); into(B, { again: true }, 1); into(B, { bad: g[2] }, 2); into(C, { again: true }, 0); into(C, { bad: g[3] }, 1);
    return [A, B, C.concat({ who: 'mrsb', after: 'all' })];
  }
  const heads = {}; // a face for the row along the ceiling
  function head(key) {
    if (heads[key]) return heads[key]; const [sheet, row, , cw] = ROW[key], im = IMG[sheet]; if (!im) return null;
    const c = cv(cw, 256), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, row * 256, cw, 256, 0, 0, cw, 256); const d = g.getImageData(0, 0, cw, 256).data; let y = 0; while (y < 200 && !d.slice(y * cw * 4, (y + 1) * cw * 4).some((v, i) => i % 4 === 3 && v)) y++;
    const o = cv(17, 19), q = o.getContext('2d'); q.imageSmoothingEnabled = true; q.drawImage(c, 43, y - 1, 34, 38, 0, 0, 17, 19); return heads[key] = o;
  }
  // ---------- the state of things ----------
  const PLAN = plan(), seat = {}; TWELVE.forEach(k => { seat[k] = 'out'; }); // out, in, left; or the name of whoever is in the place
  let leg = 0, n = -1, stop = null, phase = 'come', t = 0, F = [], door = 0, view = 0, vv = 0, dip = 0, dv = 0, said = null, idle = 0, wait = false, sats = 0, G0 = null, gone = [], clock = 0, side = 1, order = [], sat = null, place = 0, pressed = 0, hoof = 0, open = 0, after = null;
  const inside = () => TWELVE.filter(k => seat[k] === 'in'), name = k => WHO[k][0], leaves = Array.from({ length: 7 }, (_, i) => ({ x: rnd(50, 170), y: rnd(0, 330), v: rnd(9, 20), p: i }));
  const tell = (s, sec) => { const loud = s[0] === '\u201c', v = loud ? sayLine(s.slice(1, -1)) : null; after = null; said = { s, loud, t: Math.max(sec || 0, v ? v.dur + .5 : 1.4 + s.length * .052), of: 0 }; };
  const height = (u, P) => { const a = P.h0 * Math.pow(TALL / P.h0, u), b = 1 / lerp(1 / P.h0, 1 / TALL, u); return lerp(a, b, .35); }, feet = (h, P) => P.y0 + (SILL + DROP - P.y0) * (h - P.h0) / (TALL - P.h0);
  const add = (o, T, delay = 0, u = 0) => { const f = { T, d: delay, u, u0: u, ph: rnd(0, 7), x: 0, off: 0, hold: 0, ...o }; F.push(f); return f; };

  const STOOD = [[0, 0, 0, 1, 0], [0, 1, 0, 0, 1, 1, 2], [1, 0, 2, 2, 3]]; let stood = []; // how many are standing by the road, on the way to each stop
  function next() { // on to the next place where somebody is waiting
    if (leg < 3 && ++n >= PLAN[leg].length) { leg++; n = 0; } F = []; gone = []; open = 0; idle = 0; wait = false;
    if (leg > 2) { phase = 'home'; t = 0; AU.sfx('hoof', .3); return; }
    stop = { ...PLAN[leg][n] }; phase = 'come'; t = 0; place = leg; { const c = REPLAY ? rint(0, leg + 1) : (STOOD[leg] || [])[n] || 0, k = shuffled(['x1', 'x2', 'x3', 'x4']); stood = Array.from({ length: c }, (_, i) => [k[i], 206 + i * 25, 92 - i * 8]); } if (!n) tell(PLACES[leg].say, 2.8); if (leg === 2 && !n) AU.music('dread', 2);
    if (stop.again) { // somebody who is in the carriage already. If he is not (he was left behind), it is only himself, who has caught them up
      const has = inside(), k = stop.again === true ? (has.length ? pick(has.filter(q => q !== 'jane' || has.length < 2)) : null) : stop.again;
      if (!k) stop = { bad: rint(1, 4) }; else stop = seat[k] === 'in' ? { twin: k } : { who: k }; }
  }
  function begin() { // the door is open
    const k = G0.kind, slower = 1 + (k - 1) * .5; phase = 'wait'; t = 0; open = 0; const s = stop;
    if (s.who) {
      const T = WHO[s.who][3] * slower * (REPLAY ? .8 : s.who === 'jane' ? 1 : .86), delay = s.late ? 3.4 : .3, side0 = s.late ? pick([-1, 1]) : 0; add({ kind: 'one', who: s.who, key: s.who, off: side0, run: s.who === 'lydia' || s.late }, s.late ? T * .8 : T, delay, s.late ? .3 : 0);
      const at = delay + (s.late ? T * .56 : T); // when they will be at the step
      if (s.after) { const reach = at + 1 + (REPLAY ? 1.45 : 2.1) * k, from = s.after === 'crawl' ? reach - 5.2 : Math.max(1, reach - T - 1); // whoever is behind gets there a little after they are in
        if (s.after === 'all') [1, 2, 3, 4].forEach(i => add({ kind: 'after', key: 'x' + i, all: true, lane: [-.34, .36, -1.02, 1.04][i - 1] }, reach - from + i * .22, from + i * .15)); else add({ kind: 'after', key: s.after, run: true }, reach - from, from); }
    } else if (s.twin) add({ kind: 'twin', key: s.twin, who: s.twin }, WHO[s.twin][3] * slower * (REPLAY ? .8 : .88)); else add({ kind: 'bad', g: s.bad, key: 'g' + s.bad }, (REPLAY ? 6 : 7) * slower);
    order.push(s.who || (s.twin ? 'twin ' + s.twin : 'g' + s.bad));
  }
  const nobodyYet = () => !F.some(f => f.kind !== 'after' && !f.done);
  function shut() {
    if (phase !== 'wait') return; const one = F.find(f => f.kind === 'one' && !f.done);
    if (one && one.b > 0) { wait = true; return; } // not upon her skirts
    if (F.some(f => f.kind !== 'one' && !f.done && f.b >= UPTO)) return; // he is in
    if (G0.teach && one && one.who === 'jane') { tell('Not yet. Jane was not in.', 2); return; }
    phase = 'shut'; t = 0; wait = false; AU.sfx('doorshut', .9); dv -= 14; pressed = .3; // whoever is speaking goes on with it, on the road
    if (one || (stop.who && !order.includes('in ' + stop.who))) { const k = stop.who; seat[k] = 'left'; stop.lost = k; }
    else if (F.some(f => f.kind !== 'one')) { stop.kept = true; G0.learned(); }
    gone = F.filter(f => !f.done && f.u > .02); gone.forEach(f => { f.back = f.b > 0 ? rise(f.b) : 0; f.b = 0; }); // whoever had a foot upon the step gets down again
     (G0.log = G0.log || []).push(order[order.length - 1] + (stop.lost ? ' LEFT' : ' shut') + ' ' + F.filter(f => !f.done).map(f => f.u.toFixed(2)).join());
  }
  function aboard(f) { // up the step, past her, and into a seat
    f.done = true; if (f.kind === 'one') { seat[f.who] = 'in'; order.push('in ' + f.who); idle = 0; AU.sfx('good', .3, .8 + inside().length * .03); tell(WHO[f.who][2]); if (wait) shut(); return; }
    sats++; const has = inside(), out = has.length ? has[has.length - 1] : null, her = f.kind === 'twin' && WHO[f.who][1] === 'her'; if (out) seat[out] = 'taken'; // there is not room for both
    sat = { line: f.kind === 'twin' ? `${her ? 'She' : 'He'} had been ${name(f.who)} until ${her ? 'she' : 'he'} sat down.` : f.g === 4 || f.key === 'x4' ? 'She was not a lady, once she was in. He thanked them, and sat down.' : 'He thanked her, and sat down.', two: out ? `There was not room for both. ${name(out)} got down, and walked.` : 'Nobody else cared for that side of the carriage.', out };
    G0.log = (G0.log || []).concat('SAT ' + f.key); phase = 'sat'; t = 0; said = null; AU.stopVoice(); AU.sfx('sting', 1); AU.sfx('deep', .9, .8); shake(5, .5); flash('#05060c', .35, .9); G0.learned(); F = [];
  }

  // ---------- drawing the carriage ----------
  function outside() { // what is to be seen through the doorway, the coach standing or going
    const P = PLACES[place], im = IMG[P.pic], moving = Math.abs(vv) > 4, x0 = Math.round(view), up = -Math.round(dip); rect(DOOR.x - 2, 0, DOOR.w + 6, 340, '#070912'); if (!im) return;
    if (moving || Math.abs(view) > 40) { const r = place === 2 ? [IMG.cg_lane, 170, 46] : [IMG.cg_avenue, 0, 60], p = r[2] * 2; // the side of the road: trees, and trees
      for (let x = ((view % p) + p) % p - p; x < W; x += p) { const X = Math.round(x); ctx.drawImage(r[0], r[1], 0, r[2], H, X, up, r[2], H); ctx.save(); ctx.translate(X + p, up); ctx.scale(-1, 1); ctx.drawImage(r[0], r[1], 0, r[2], H, 0, 0, r[2], H); ctx.restore(); } }
    if (Math.abs(view) < W) { ctx.drawImage(im, 0, 0, W, H, Math.round(view), up, W, H); if (moving) for (const x of [view, view + W]) softly(x, 120 + up, 13, 130, '5,8,16', .85); } // the one house, or lane, that we have come to
    if (phase === 'come') for (const [key, off, h] of stood) Folk.figure(key, 0, h, view + off, feet(h, P) + up, .38, 1, { light: PLACES[place].light }); // nobody mentions them
    if (moving) rect(DOOR.x - 2, 0, DOOR.w + 6, 340, '#05070f', clamp(Math.abs(vv) / 260, 0, .5));
    if (place === 2 || moving) for (let i = 0; i < 4; i++) softly(((i * 71 + clock * (7 + i * 2)) % 240) - 12, 196 + i * 22 + up, 62, 11, '150,170,205', .085); // the mist on the lane
    if (place === 1) for (const l of leaves) { const y = (l.y + clock * l.v) % 340; rect(Math.round(l.x + Math.sin(clock * 1.1 + l.p) * 9), Math.round(y), 2, 1, l.p % 2 ? '#6c6a3a' : '#7d5a34', .75); }
    if (!place) for (const [x, y] of [[94, 90], [116, 90], [94, 122], [122, 122]]) softly(x + x0, y + up, 9, 9, '255,190,100', .05 + .03 * Math.sin(clock * 5 + x));
  }
  const LAMP = [.98, .88, .74], lit = u => { const k = ease(clamp((u - .6) / .4, 0, 1)) * .8; return PLACES[place].light.map((v, i) => lerp(v, LAMP[i], k)); }; // the light of the place, till they come into the light of the carriage lamp
  function people() { // the farther off, the sooner drawn
    const P = PLACES[place], x0 = view;
    for (const f of F.concat(phase === 'wait' ? [] : gone.filter(g => !F.includes(g))).filter(f => !f.done && f.d <= 0 && !(f.b > 0)).sort((a, b) => a.u - b.u)) {
      const h = height(f.u, P), y = feet(h, P) - dip - (f.up || 0) * (f.key === 'crawl' ? 120 : 64) - (f.back || 0), x = 108 + x0 + f.x * (h / TALL) + (f.lane || 0) * h * .42 * (1 - .44 * (f.close || 0)) - (f.key === 'stoop' ? 50 * f.u * f.u * h / TALL : 0), dark = clamp(.78 - f.u * .95, 0, .78) * (f.kind === 'after' ? 1.05 : f.away ? .3 : 1);
      if (!f.up) softly(x, y, h * .17, h * .03, '4,5,12', .5); figure(...pose(f), h, x, y, dark, clamp((f.u - f.u0) / .035, 0, 1), { light: lit(f.u) }); }
  }
  const HEAVY = { sirw: 1.7, collins: 1.4, mrsb: 1.5, long: 1.3, mrb: 1.1, lydia: .8, kitty: .8 }, UPTO = .58; // how the carriage takes them; and how much of getting in is the climb
  const rise = b => { const q = clamp(b / UPTO, 0, 1); return DROP * (.46 * ease(clamp(q / .42, 0, 1)) + .54 * ease(clamp((q - .52) / .48, 0, 1))); }; // how far up they are
  function climb(f) { // first a foot upon the step, then the other over the sill; then they are in, and go by her to a seat
    const q = clamp(f.b / UPTO, 0, 1), two = ease(clamp((q - .52) / .48, 0, 1)), m = ease(clamp((f.b - UPTO) / (1 - UPTO), 0, 1)), low = DROP - rise(f.b);
    const lean = (Math.sin(clamp(q / .5, 0, 1) * Math.PI) - Math.sin(clamp((q - .5) / .5, 0, 1) * Math.PI)) * 5; // the weight goes over one foot, and then the other
    figure(...pose(f), TALL, 108 + lean * f.side + f.side * 172 * m, SILL + low - (f.b < UPTO ? dip : 0) + 3 * Math.sin(f.b * 19) * m + 84 * m, .8 * Math.sqrt(m), 1, { light: LAMP, big: 1 + .05 * two + .29 * m });
  }
  function pose(f) { // which row, and which step of it
    if (f.kind !== 'bad') return [f.key, f.still ? 0 : f.ph]; const A = .46, B = .76; if (f.away) return ['x' + f.g, f.ph];
    return f.u < A ? [f.key, f.ph] : f.u < B ? ['t' + f.g, Math.min(12, (f.u - A) / (B - A) * 13)] : ['x' + f.g, f.still ? 0 : f.ph];
  }
  function coach_() {
    const im = IMG.cg_coach; if (!im) return; ctx.save(); ctx.imageSmoothingEnabled = false;
    if (door > .02) { const w = Math.max(3, Math.round(DOOR.w * door)); ctx.drawImage(im, W + DOOR.x - 1, 34, DOOR.w + 3, 300, DOOR.x - 1, 34, w + 3, 300); // hung upon its left side
      if (door < .99) rect(DOOR.x, DOOR.y, w, DOOR.h, '#05060a', .5 * (1 - door)); }
    ctx.drawImage(im, 0, 0, W, H, 0, 0, W, H); ctx.restore();
    const by = F.find(f => f.b > .25 && !f.done), fl = (by ? .55 : 1) * (.13 + .02 * Math.sin(clock * 9) + .015 * Math.sin(clock * 23)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; softly(37, 108, 44, 52, '255,170,80', fl); ctx.restore();
  }
  function company() { // the twelve, along the ceiling: dark till they are in
    rect(0, 0, W, 27, '#0b0806', .8);
    TWELVE.forEach((k, i) => { const x = 3 + i * 17.6, s = seat[k], im = head(s === 'taken' ? 'x2' : k); if (!im) return; const here = s === 'out' && stop && stop.who === k && phase === 'wait';
      if (s === 'in') rect(x - .5, 2, 17.5, 20, '#4a3418', .9); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha *= s === 'in' || s === 'taken' ? 1 : s === 'left' ? .16 : here ? .62 : .42; ctx.drawImage(im, x, 3, 17, 19); ctx.restore();
      if (s === 'in') rect(x - .5, 22, 17.5, 1.5, '#ffd27a'); if (!REPLAY && phase === 'wait' && stop.twin === k && F[0] && F[0].u > .5) { ctx.save(); ctx.globalAlpha *= .8 + .2 * Math.sin(clock * 7); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.strokeRect(x - 1, 1.5, 18.5, 22.5); softly(x + 8, 12, 22, 20, '255,214,130', .3 + .14 * Math.sin(clock * 7)); ctx.restore(); } if (s === 'taken') rect(x - .5, 22, 17.5, 1.5, '#c0503c'); });
  }
  function words() {
    if (!said) return; const f = { size: 13, italic: true }, l = even(said.s, 186, f), h = l.length * 15 + 9, a = clamp(Math.min(said.of * 5, said.t * 4), 0, 1), y = 338 - h;
    rect(8, y, W - 16, h, '#0b0806', .84 * a); l.forEach((q, i) => txt(q, W / 2, y + 15 + i * 15, { align: 'center', ...f, color: INK, a }));
  }
  function mini(x, y, key, q) { ctx.save(); ctx.translate(x, y); rect(-25, -22, 50, 44, '#141b30'); ctx.fillStyle = '#4b3a34'; ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(5, -4); ctx.lineTo(20, 22); ctx.lineTo(-20, 22); ctx.fill(); figure(...key, 42, 0, 21); ctx.restore(); } // for the instructions

  const home = () => inside().length;
  return MiniGame({
    id: 'carriage', title: 'The Last Carriage', music: 'night', amb: 'wind', composureBar: false, pauseAt: [W - 16, H - 16],
    how: { goal: 'Everybody is going home in one carriage, and you are Elizabeth, at the door of it. The door opens by itself.', rows: [
      [(x, y, q) => mini(x, y, ['jane', q * 8]), 'Let your own party IN. Then SHUT THE DOOR.'],
      [(x, y, q) => { const p = q % 3.4; mini(x, y, p < 1 ? ['g2', q * 8] : p < 2 ? ['t2', (p - 1) * 13] : ['x2', q * 8]); }, 'If anybody is NOT QUITE RIGHT, shut it before they reach you.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#1a120c'); ['jane', 'sirw'].forEach((k, i) => { const im = head(k); if (!im) return; ctx.save(); ctx.globalAlpha *= i ? .45 : 1; ctx.drawImage(im, x - 20 + i * 21, y - 10, 19, 21); ctx.restore(); }); rect(x - 20, y + 12, 19, 2, '#ffd27a'); }, 'The TWELVE FACES above are yours. A LIT one is ALREADY IN.'],
    ] },
    hint: 'Watch them as they come into the LIGHT. If a face is wrong, or is IN already, SHUT THE DOOR.',
    winText: 'One more got down at Longbourn than had got in. Nobody could be brought to say which.',
    score: { hi: true, marks: [9, 12], how: 'bring all twelve home, and nobody else.', get: () => { const v = home(); return { v, text: v === 12 ? 'All twelve brought home, and nobody else' : `${['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven'][v]} of the twelve brought home` }; } },
    near: () => home() ? `She had ${home()} of the twelve in when they gave it up.` : '',
    init(G) {
      G0 = G; AU.preload(Object.values(WHO).filter(w => w[2][0] === '\u201c').length ? Object.keys(DATA.script.game_lines).filter(k => k.startsWith('g_cg_')).map(k => AU.voUrl(k)) : []); door = 1; { const a = new URLSearchParams(location.search), l = +a.get('leg') || 0, m = +a.get('stop') || 0; if (!PUBLIC && (l || m)) { leg = l; n = m - 1; PLAN.flatMap((q, i) => q.filter((s, j) => i < l || i === l && j < m)).forEach(s => { if (s.who) seat[s.who] = 'in'; }); } } next(); // (?leg=, &stop=: for looking at one part of it)
      G.dbg = () => ({ phase, t, leg, n, stop, door, F: F.filter(f => !f.done).map(f => ({ kind: f.kind, key: f.key, u: +f.u.toFixed(3), b: f.b || 0, d: f.d })), home: home(), sats, seat: { ...seat }, btn: [BTN.x + BTN.w / 2, BTN.y + 18], order, replay: REPLAY });
    },
    start() { t = 0; },
    update(G, dt) {
      if (Math.floor(clock / 2) !== Math.floor((clock + dt) / 2)) AU.ambVol(phase === 'wait' ? 6 : 3); // the wind comes in at the door
      clock += dt; t += dt; pressed = Math.max(0, pressed - dt); if (said) { said.of += dt; if ((said.t -= dt) <= 0) { said = null; if (after) tell(after, 2.2); } }
      dv += (-dip * 90 - dv * 7) * dt; dip += dv * dt; // the springs
      const target = phase === 'go' ? 300 : phase === 'home' ? 320 : 0;
      if (phase === 'come') { const D = 1.4, q = clamp(t / D, 0, 1); view = -Math.pow(1 - q, 2.2) * 300; vv = (1 - q) * 320; if (q >= 1) vv = view = 0; } else { vv += clamp(target - vv, -500 * dt, 260 * dt); view += vv * dt; }
      if (vv > 40) { if ((hoof -= dt * clamp(vv / 260, .45, 1.1)) <= 0) { hoof = .27; AU.sfx('hoof', .26, rnd(.9, 1.06)); dv += rnd(-9, 9); } }
      if (phase === 'come') { door = Math.min(1, door + dt * 3); if (t > 1.5) { phase = 'open'; t = 0; AU.sfx('creakstep', .5, .7); AU.sfx('hatch', .4, .8); } }
      else if (phase === 'open') { door = 1 - easeOut(clamp(t / .5, 0, 1)); if (t > .5) { door = 0; begin(); } }
      else if (phase === 'wait') {
        open += dt;
        for (const f of F) { if (f.done) continue; if ((f.d -= dt) > 0) continue;
          if (f.b > 0) { const b0 = f.b, w = HEAVY[f.key] || 1; f.b += dt / (f.run ? 1.05 : f.who === 'mrb' ? 1.7 : 1.35); f.ph += dt * (f.b < UPTO ? 5 : 9);
            if (b0 < UPTO * .5 && f.b >= UPTO * .5) { AU.sfx('creakstep', .55, .74); dv += 46 * w; } else if (b0 < UPTO && f.b >= UPTO) { AU.sfx('bootstep', .5, .8); dv += 30 * w; } // the second foot; and the floor
            if (f.b >= 1 || f.kind !== 'one' && f.b > UPTO + .1) aboard(f); if (phase !== 'wait') return; continue; } // getting in
          const was = f.ph; f.u = Math.min(1, f.u + dt * (1 - f.u0) / f.T); if (f.off) f.x = f.off * 330 * Math.pow(1 - clamp((f.u - f.u0) / .34, 0, 1), 1.4);
          f.still = f.u >= 1; if (!f.still) f.ph += dt * (f.run ? 13 : f.who === 'mrb' ? 6 : 8);
          if (Math.floor(was / 4) !== Math.floor(f.ph / 4) && f.kind !== 'twin') { const near = height(f.u, PLACES[leg]) / TALL, v = .05 + .5 * near; AU.sfx(f.key === 'crawl' ? 'drycrack' : 'bootstep', (f.all ? .4 : 1) * v * (f.key === 'crawl' ? .6 : 1), f.key === 'stoop' ? .62 : f.key === 'crawl' ? rnd(1.1, 1.5) : WHO[f.key] && WHO[f.key][1] === 'her' ? 1.2 : .95); } // the second Mr. Collins makes no noise upon the gravel
          if (f.still) { f.hold += dt; const stay = f.kind === 'one' ? .05 : G.teach ? 4 : .55 * G.kind; // he stands at the step a moment, to be asked in
            if (f.hold > stay && !F.some(q => q.b > 0 && !q.done)) { f.b = .001; f.side = side = -side; AU.sfx('creakstep', .6, .62); dv += 60 * (HEAVY[f.key] || 1); } }
        }
        if (stop.late && !stop.heard && open > 1.5) { stop.heard = true; tell('There was nobody. Somebody was running, a little way off.', 3); }
        if (stop.late && open > 1.2 && F[0] && F[0].d > 0 && Math.floor(open / .32) !== Math.floor((open - dt) / .32)) AU.sfx('run1', .1 + .05 * open, 1.1);
        if (!F.some(f => !f.done)) { idle += dt; if (idle > (G.teach ? 9 : 3.6 * G.kind)) { idle = 0; const k = pick(['stoop', 'crawl']); add({ kind: 'after', key: k, run: true }, 3.6 * G.kind, 0); } } // a door left open at that hour is an invitation
        if (inp.hit.Space || inp.hit.Enter || tapIn({ x: BTN.x - 8, y: BTN.y - 4, w: BTN.w + 12, h: H - BTN.y + 4 }) || tapIn({ x: 164, y: 205, w: 40, h: 40 })) { inp.tap = false; inp.hit = {}; shut(); }
      } else if (phase === 'shut') { door = easeIn(clamp(t / .3, 0, 1));
        for (const f of gone) { const near = f.u > .5; f.back = Math.max(0, (f.back || 0) - dt * 230); if (f.g === 3 && f.kind === 'bad' && t > .75) { f.away = true; f.still = false; f.u = Math.max(.5, f.u - dt * .4 * f.u); f.ph += dt * 9; continue; } // as it is said: he walks away, with his face to them
          f.d = 0; if (near || f.kind === 'one') f.u = Math.min(1, f.u + dt * (f.run ? .55 : .4)); f.still = f.u >= 1; if (f.all) f.close = Math.min(1, (f.close || 0) + dt * 2.5); if (!f.still) f.ph += dt * 9; else if (f.key === 'crawl' || f.key === 'stoop') { f.up = Math.min(1, (f.up || 0) + dt * 1.7); if (f.up < 1) { f.still = false; f.ph += dt * 11; } } } // he comes up the door, to look in at the window
        if (t > .34 && !stop.told) { stop.told = true; const k = stop.lost, lead = gone.slice().sort((a, b) => b.u - a.u)[0];
          if (k) { oops(`${name(k)} was left to walk.`, W / 2, 312); } else if (stop.kept) { cheer('', W / 2, 200, Math.min(7, home() >> 1)); const s = stop.twin ? stop.twin === 'collins' ? '\u201cWhat a very respectable-looking man.\u201d' : `There were two of ${WHO[stop.twin][1]}. They had kept the first.` : lead ? OUT[lead.all ? 'all' : lead.kind === 'after' ? lead.key : 'g' + lead.g] : 'Nobody came.'; if (said && said.loud) after = s; else tell(s); } }
        const look = gone.some(f => f.u > .5); if (look && t > (stop.bad === 3 ? .45 : 1) && !stop.knock) { stop.knock = true; AU.sfx('knock1', .5, .9); }
        if (t > (stop.lost ? 1.9 : stop.kept ? stop.bad === 3 ? 2.7 : look ? 1.9 : 1.1 : .5)) { phase = 'go'; t = 0; dv += 30; } }
      else if (phase === 'go') { door = 1; if (t > (n + 1 < PLAN[leg].length || !said ? .8 : Math.min(3.4, .8 + said.t))) next(); }
      else if (phase === 'sat') { door = 1; if (t > 5.4 || t > 2 && tapped()) { inp.tap = false; if (sats >= 3) return G.fail('By the turnpike there were three of them in the carriage, and they had begun to talk among themselves.'); phase = 'go'; t = 0; vv = 60; } }
      else if (phase === 'home') { if (t > .5 && !stop.home) { stop.home = true; tell('They were all very tired, and nobody counted.', 3.4); } if (t > 4) { AU.sfx('rumble', .3, 1.2); G.win(); } }
    },
    draw(G) {
      if (phase === 'sat') { const im = IMG.cg_sat, z = 1 + .05 * clamp(t / 5, 0, 1); if (im) { ctx.save(); ctx.translate(W / 2, 120); ctx.scale(z, z); ctx.drawImage(im, -W / 2, -120, W, H); ctx.restore(); }
        const f = { size: 13.5, italic: true }, A = even(sat.line, 188, f), B = even(sat.two, 188, f), h = (A.length + B.length) * 16 + 18, y = 352 - h; rect(0, y, W, h, '#07060a', .86 * clamp(t * 2 - .8, 0, 1));
        A.forEach((l, i) => txt(l, W / 2, y + 17 + i * 16, { align: 'center', ...f, color: '#f0d0b0', a: clamp(t * 2 - 1, 0, 1) })); B.forEach((l, i) => txt(l, W / 2, y + 23 + (A.length + i) * 16, { align: 'center', ...f, color: INK, a: clamp(t * 2 - 3, 0, 1) })); company(); return; }
      outside(); ctx.save(); ctx.beginPath(); ctx.rect(DOOR.x - 2, DOOR.y - 6, DOOR.w + 5, SILL - DOOR.y + 7); ctx.clip(); people(); for (const f of F) if (f.b > 0 && f.b < UPTO && !f.done) climb(f); ctx.restore(); coach_(); // whoever is upon the road, or the step, is behind the sill
      for (const f of F) if (f.b >= UPTO && !f.done) climb(f); // in, and past her
      company(); words();
      const live = phase === 'wait' && G.state === 'play', need = live && (idle > .4 || G.teach && F.some(f => f.kind !== 'one' && f.u > .76)); button(BTN, 'SHUT THE DOOR', { size: 16, pulse: need, a: live ? 1 : pressed > 0 ? .9 : .5, fill: need ? 'rgba(88,34,20,.95)' : undefined });
      if (live && G.teach) { const bad = F.find(f => f.kind !== 'one' && f.u > .8); if (idle > .5 || bad) coach('tap', BTN.x + BTN.w / 2 + 34, BTN.y + 20); }
    },
  }, onWin);
};

// later.js: Chapters IV to VII. Here it is no longer a doubt. One absurd thing to a chapter, followed to its end, and nobody in the room is frightened but you.
// IV the mud has not done with her. V Mr. Collins's neck. VI everybody leans the way the needle does. VII the hands will not come apart.
// Loaded after moments.js. Every picture is made from pictures the game had already (tools/build_nacht.py). See design/NACHT.md
'use strict';
const BY = 280; // where the people's shoulders end, in the story (cut.js keeps this to itself)
Object.assign(HA, { neck: 0, sway: 0, neckG: 0, lean: 0, leanS: 0, leanG: 0, eye: 0, turned: false, follow: false, under: false, tiltS: 0, sT: -9, gT: -9 });
// what a scene or a game has set holds only while that scene or game is still setting it (sT, gT: when it last did)
const inStory = k => HA.t - HA.sT < .3 ? HA[k] : 0, inGame = k => HA.t - HA.gT < .3 ? HA[k] : 0;
const inWords = n => n < 20 ? ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'][n] : ['twenty', 'thirty', 'forty', 'fifty'][Math.floor(n / 10) - 2] + (n % 10 ? '-' + inWords(n % 10) : '');
// what o'clock it is, where the telephone is, as it would have been said
const theHour = () => { const d = new Date(), h = d.getHours(), m = d.getMinutes(), H12 = n => inWords(n % 12); if (m === 0) return `${H12(h)} o\u2019clock exactly`; if (m === 15) return `a quarter past ${H12(h)}`; if (m === 30) return `half past ${H12(h)}`; if (m === 45) return `a quarter to ${H12(h + 1)}`; return m < 30 ? `${inWords(m)} minute${m > 1 ? 's' : ''} past ${H12(h)}` : `${inWords(60 - m)} minute${m < 59 ? 's' : ''} to ${H12(h + 1)}`; };

// ---------- people, as they are drawn ----------
// Mr. Collins has a neck. One row of him is drawn out as far as is wanted, and his head goes up on the end of it. In Meryton everybody leans.
{
  const JAW = [[-12, 66], [36, 66], [38, 70], [42, 76], [46, 79.5], [55, 82], [63, 80.5], [70, 76.5], [76, 71.5], [81, 65], [84, 61], [93, 62], [140, 62]]; // where his face leaves off, and his collar begins
  const po1 = portrait; portrait = (ch, x, y, o = {}) => {
    const sz = 128 * (o.s || 1), lean = inStory('lean'), N = ch === 'COLLINS' ? inStory('neck') : 0; if (!lean && N < .5) return po1(ch, x, y, o);
    ctx.save(); if (lean) { ctx.translate(x + sz / 2, y + sz); ctx.rotate(lean); ctx.translate(-(x + sz / 2), -(y + sz)); }
    if (N < .5) { po1(ch, x, y, o); ctx.restore(); return; }
    const s = sz / 128, T = IMG.n_throat, n = Math.round(N / s), sw = inStory('sway'), wave = Math.min(1, n / 60) * 5, off = q => Math.round(sw * q * .8 + (Math.sin(q * .055 + HA.t * .6) - Math.sin(HA.t * .6)) * wave), lit = o.dim ? 'brightness(.55) saturate(.7)' : 'none';
    ctx.translate(x, y); ctx.scale(s, s); if (o.flip) { ctx.translate(128, 0); ctx.scale(-1, 1); } if (o.a !== undefined) ctx.globalAlpha *= o.a;
    const him = () => po1(ch, 0, 0, { ...o, s: 1, flip: false, a: undefined }), jaw = below => { ctx.beginPath(); JAW.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.lineTo(140, below ? 140 : -20); ctx.lineTo(-12, below ? 140 : -20); ctx.clip(); };
    ctx.save(); ctx.beginPath(); ctx.moveTo(41, 72); ctx.lineTo(46, 80); ctx.lineTo(80, 76); ctx.lineTo(90, 63); ctx.lineTo(80, 62); ctx.fillStyle = '#0c0a10'; ctx.fill(); ctx.restore();   // the inside of his collar
    if (T) { const smooth = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.filter = lit; for (let q = 0; q <= n + 14; q++) { const row = (T.height - 1 - q % T.height), o_ = off(Math.max(0, q - 8)); ctx.drawImage(T, 0, row, T.width, 1, 46 + o_, 81 - q, T.width, 1.06); } ctx.filter = 'none'; ctx.imageSmoothingEnabled = smooth; }
    { const o_ = off(n), g = ctx.createLinearGradient(0, 78 - n, 0, 92 - n); g.addColorStop(0, 'rgba(40,14,14,.62)'); g.addColorStop(1, 'rgba(40,14,14,0)'); ctx.fillStyle = g; ctx.fillRect(47 + o_, 76 - n, 31, 16); }   // his chin's shadow on it
    ctx.save(); jaw(true); him(); ctx.restore();                                            // what is below the collar stays at table
    ctx.save(); ctx.translate(off(n), -n); jaw(false); him(); ctx.restore(); ctx.restore();  // and the head, at the top of it
  };
  const gd1 = Guests.draw; Guests.draw = (id, x, y, o = {}) => {
    if (inGame('turned') && id === 'eliz' && o.tall === 66) return gd1(id, 92, 194, { ...o, dir: 'S', walk: undefined, filter: 'brightness(.5) saturate(.45)' }); // in the glass she has stopped, and turned round
    const lean = inGame('leanG'), N = id === 'collins' ? inGame('neckG') : 0; if (!lean && N < .5) return gd1(id, x, y, o);
    ctx.save(); if (lean) { ctx.translate(x, y); ctx.transform(1, 0, -lean, 1, 0, 0); ctx.translate(-x, -y); }
    if (N >= .5) {
      const tall = o.tall || 60, y0 = y - tall * .822;
      ctx.save(); ctx.beginPath(); ctx.rect(x - tall, y0, tall * 2, tall * 1.2); ctx.clip(); gd1(id, x, y, o); ctx.restore();
      { const th = IMG.n_throat, nw = tall * .1; if (th) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.filter = (o.filter || '') + ' brightness(.68) saturate(1.15)'; ctx.globalAlpha *= o.a === undefined ? 1 : o.a; ctx.drawImage(th, 0, 8, th.width, Math.min(th.height - 8, (N + 3) * 3.4), x - nw / 2, y0 - N - 1, nw, N + 3.4); rect(x - nw / 2, y0 - N - 1.5, nw, 2.2, '#2a1512', .45); ctx.restore(); } } // the same neck, at the distance he is
      ctx.save(); ctx.translate(0, -N); ctx.beginPath(); ctx.rect(x - tall, y - tall * 1.4, tall * 2, y0 - (y - tall * 1.4)); ctx.clip(); gd1(id, x, y, { ...o, shadow: false }); ctx.restore();
    } else gd1(id, x, y, o);
    ctx.restore();
  };
  // the room leans with them; and over the church, when it has opened, there is an eye that minds where your finger is
  // it is dark here from the first page: every room is seen by less light than in the other game, colder, and closing in at the corners
  const night = n => { if (/^(title|n_)/.test(n) || /^n_/.test(HA.swap[n] || HA.base[n] || '')) return; const w = HA.slow[n], L = w && IMG[w.img] ? (/^n_(ext1|drawing1)$/.test(w.img) ? .15 : .55) * clamp(w.k, 0, 1) : 0; /* where the picture is no longer what it was there is more light, or nobody would see it */ ctx.save(); ctx.globalAlpha *= 1 - L; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#969cb8'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; const g = ctx.createRadialGradient(W / 2, H * .42, 60, W / 2, H * .42, 250); g.addColorStop(0, 'rgba(4,5,12,0)'); g.addColorStop(1, 'rgba(4,5,12,.54)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); };
  const ds1 = drawScene; drawScene = (n, t, o) => {
    const a = inStory('leanS') + HA.tiltS; if (a && n !== 'title') { const z = Math.cos(a) + H / W * Math.sin(Math.abs(a)); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(a); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ds1(n, t, o); ctx.restore(); } else ds1(n, t, o);
    if (HA.mode === 'cut' && HA.drawing) { HA.due = n; return; } night(n); sky(n);
  };
  // in a scene the night falls after the things that have been touched are put down, so that they are in the same light as the table
  const post1 = drawPost; drawPost = (...a) => { if (HA.due) { const n = HA.due; HA.due = null; night(n); sky(n); } return post1(...a); };
  const sky = n => {
    const eye = inStory('eye'); if (eye > .01 && n === 'meryton' && IMG.n_eye && !HA.swap[n]) {
      const z = CAM.z, w = 60 * z, h = 31 * z, x = CAM.x + 82 * z, y = CAM.y + 31 * z, cx = x + w * .5, cy = y + h * .585, dx = clamp((inp.x - cx) / 40, -1, 1), dy = clamp((inp.y - cy) / 90, -.5, 1), P = IMG.n_pupil;
      ctx.save(); ctx.globalAlpha *= .92 * eye; ctx.drawImage(IMG.n_eye, x, y, w, h); if (P) { ctx.beginPath(); ctx.ellipse(cx, cy - .5 * z, 17.5 * z, 6.6 * z, 0, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(P, cx + dx * 9 * z - 8.5 * z, cy + dy * 2.4 * z - 8.5 * z, 17 * z, 17 * z); } ctx.restore();
    }
  };
  // the fish on the dish draws one breath
  const img1 = img; img = (n, x, y, o) => { const b = inGame('breathe'), im = b && n === b.pic && IMG[n]; if (!im) return img1(n, x, y, o); const cx = x + im.width / 2, cy = y + im.height / 2; ctx.save(); ctx.translate(cx, cy); ctx.scale(1 + b.k * .025, 1 + b.k * .13); ctx.translate(-cx, -cy); img1(n, x, y, o); ctx.restore(); };
  // a second pair of feet; and a second voice under hers
  const sfx1 = AU.sfx; AU.sfx = (n, v, r) => { if (inGame('follow') && n === 'run1') HA.sfx('run1', { at: .2, vol: 1, rate: .64, low: 1000, pan: inp.x > W / 2 ? -.6 : .6 }); return sfx1(n, v, r); };
  const say1 = AU.say; AU.say = id => { if (inGame('under')) HA.voice(id, { rate: .8, vol: .62, low: 1300, wet: .55, at: .09 }); return say1(id); };
}

// ---------- in the story: something that steps in at a line, and holds the scene till it has done ----------
const STEPIN = {}; let stepped = null, steppedIn = new Set(), mudN = -1;
{
  const g0 = FIXED.guard, o0 = FIXED.over, b0 = FIXED.begin;
  FIXED.begin = () => { b0(); stepped = null; steppedIn = new Set(); mudN = -1; MUD.deep = 0; };
  const release = () => { stepped = null; HA.hush = 0; };
  FIXED.guard = dt => {
    if (g0(dt)) return true; story(dt); if (!stepped && tapped() && !inRect(inp.x, inp.y, BTNS) && HA.hasten()) inp.tap = false;
    if (!stepped) return false; const S = stepped; S.t += dt; const tap = tapped() && !inRect(inp.x, inp.y, BTNS) ? { x: inp.x, y: inp.y } : null; inp.tap = false;
    if (S.guard(S, dt, tap) === 'done') { release(); if (S.then) S.then(); return false; } return true;
  };
  FIXED.over = () => { o0(); if (stepped && stepped.over) stepped.over(stepped); };
}
const stepIn = (line, S) => { STEPIN[line] = S; const f = FIXED.line[line]; FIXED.line[line] = () => { if (f) f(); if (steppedIn.has(line)) return; steppedIn.add(line); HA.held(40); AU.stopVoice(); stepped = { ...S, t: 0, line }; if (S.start) S.start(stepped); }; };
const sayAgain = id => () => { if (HA.line === id) AU.say(id); };

// ---------- what goes on through a whole scene: the mud, the neck, the leaning ----------
const ORDER = id => { const ls = DATA.script.cuts[id].flatMap(p => p.lines.map(l => l[0])); return l => ls.indexOf(l); };
const at4 = ORDER('c4b'), at5 = ORDER('c5a'), at6a = ORDER('c6a'), at6b = ORDER('c6b');
function story(dt) {
  const l = HA.line, c = HA.cutId; if (HA.mode !== 'cut') return; HA.sT = HA.t;
  // IV. Six inches deep when she arrived; and a little higher at every line
  if (c === 'c4b' && HA.scene === 'netherfield_drawing') {
    const n = at4(l), last = at4('c4b_15b'); if (n > mudN && n <= last) { if (mudN >= 0) HA.sfx('squelch', { vol: .35, rate: .7, low: 1600 }); mudN = n; }
    if (mudN >= 0) MUD.rise(mudN < 3 ? 1.6 + mudN * 1.4 : Math.min(44, 6 + (mudN - 3) * 40 / (last - 5)), mudN, dt);
  } else if (c !== 'c4b') { mudN = -1; MUD.deep = 0; }
  // V. He looks for the Patron's place; and, being asked a question, gives a very long answer
  if (c === 'c5a' && HA.scene === 'longbourn_dining') {
    const n = at5(l), up = n >= at5('c5a_12') ? (l === 'c5a_13' ? 34 + Math.min(92, HA.lineT * 26) : 34) : n >= at5('c5a_05') ? 20 + (n - at5('c5a_05')) * 2.5 : 0;
    HA.neck = lerp(HA.neck, up, Math.min(1, dt * (up > HA.neck ? 1.4 : 6))); HA.sway = HA.neck > 2 ? Math.sin(HA.t * (l === 'c5a_05' ? 1.5 : .7)) * (l === 'c5a_05' ? .34 : .1) * Math.min(1, HA.neck / 20) : 0;
  } else if (c === 'c5b' && HA.scene === 'longbourn_drawing') { HA.neck = 5; HA.sway = 0; } else { HA.neck = 0; HA.sway = 0; }
  // VI. A little more at every line; and by the card-party they had grown so. The eye stays where it opened
  if (c === 'c6a' || c === 'c6b') {
    const n = c === 'c6a' ? Math.max(0, at6a(l) - 3) : 10 + at6b(l), k = clamp(n / 34, 0, 1); HA.lean = lerp(HA.lean, k * .3, Math.min(1, dt)); HA.leanS = lerp(HA.leanS, k * .075, Math.min(1, dt));
    const seen = c === 'c6a' ? at6a(l) >= at6a('c6a_08') : at6b(l) <= at6b('c6b_08'); HA.eye = lerp(HA.eye, seen && HA.scene === 'meryton' ? 1 : 0, Math.min(1, dt * .7));
  } else { HA.lean = HA.leanS = 0; HA.eye = 0; }
}
// The mud is level, and lies in the room: it is behind the sofa and before it, and up the legs of the tea-table (n_mudmap says at what depth each point of the picture is under it: tools/nacht_mud.py).
// It shines a little, so that the room is seen in it upside down. The hands are of the size that hands are
const MUD = (() => {
  const Y0 = 150, HH = H - Y0, M = { deep: 0 }; let cv, g, out, src, T, lit, na, nb, foot, last = -1, t = 0, n = 0;
  const size = y => .42 + .0022 * (y - 190), TONES = [[62, 38, 19], [90, 58, 30], [112, 75, 40], [142, 98, 55], [188, 138, 86]];
  const ARMS = [[80, 250, 1, 4], [143, 275, 5, 7], [166, 238, 0, 9], [90, 283, 3, 11], [146, 222, 1, 13], [190, 246, 2, 14], [68, 262, 0, 15], [110, 290, 4, 17], [172, 254, 2, 18], [54, 250, 2, 19], [134, 236, 0, 20]].map(([x, y, i, from], k) => ({ x, y, i, from, k, up: 0 })); // where on the floor; which of them; and from which line
  const read = im => { const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, W, H); return q.getImageData(0, 0, W, H).data; };
  function make() {
    if (cv) return true; if (!IMG.n_mudmap || !IMG.n_mudarms || !IMG.netherfield_drawing) return false;
    src = read(IMG.netherfield_drawing); const m = read(IMG.n_mudmap); cv = document.createElement('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); out = g.createImageData(W, HH);
    T = new Float32Array(W * H); lit = new Float32Array(W * H); na = new Float32Array(W * H); nb = new Float32Array(W * H);
    for (let y = Y0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, far = .5 / size(y); T[i] = m[i * 4] / 4; const near = (a, b, r) => Math.max(0, 1 - Math.hypot(x - a, (y - b) * 1.4) / r); lit[i] = .8 + .75 * near(196, 214, 74) + .3 * near(132, 200, 34) + .35 * near(206, 262, 44) - .16 * near(20, 270, 80);
      na[i] = (x - 108) * .06 * far + y * .7 * far + 1.3 * Math.sin(x * .05 + y * .11); nb[i] = (x - 108) * .12 * far - y * 1.15 * far + 1.8 * Math.sin(y * .19 * far + x * .045);
    }
    return true;
  }
  function paint() {
    const d = out.data, L = M.deep, sw = Math.min(1, L / 9); d.fill(0);
    for (let x = 0; x < W; x++) {
      let top = -1; const Lx = L + sw * (.45 * Math.sin(t * .8 + x * .07) + .3 * Math.sin(t * 1.3 - x * .19));
      for (let y = Y0; y < H; y++) {
        const i = y * W + x, o = ((y - Y0) * W + x) * 4;
        if (T[i] > Lx) { top = -1; if (T[i] < Lx + 3.5 && T[i] > 7) { d[o] = 20; d[o + 1] = 14; d[o + 2] = 9; d[o + 3] = 120; } continue; }                       // it has been a little higher than this
        if (top < 0) top = y; const under = y - top, a = Math.sin(na[i] + t * .22), b = Math.sin(nb[i] - t * .31), v = a + b * .8 + ((x * 7 + y * 13) % 5 - 2) * .06;
        let c = TONES[v > 1.62 ? 4 : v > 1.2 ? 3 : v > .1 ? 2 : v > -1 ? 1 : 0]; if (under === 0) c = TONES[y > 222 && (x + y) % 7 ? 3 : 2]; else if (under === 1 && T[Math.max(0, i - 2 * W)] > 6) c = TONES[0];
        const ry = top - 1 - Math.round(under * 1.05), k = under && ry > Y0 - 60 ? .26 * Math.max(0, 1 - under / 30) : 0, rx = clamp(x + Math.round(Math.sin(under * .9 + t * 1.6 + x * .02) * Math.min(1.6, under * .16)), 0, W - 1), j = (Math.max(0, ry) * W + rx) * 4, l = lit[i];
        d[o] = c[0] * l * (1 - k) + src[j] * k; d[o + 1] = c[1] * l * (1 - k) + src[j + 1] * k; d[o + 2] = c[2] * l * (1 - k) * .97 + src[j + 2] * k; d[o + 3] = 255;
      }
    }
    g.clearRect(0, 0, W, H); g.putImageData(out, 0, Y0);
    const im = IMG.n_mudarms, w = im.width / 6, h = im.height;
    for (const A of ARMS) {
      if (A.up <= .02) continue; const sy = Math.round(A.y - L * size(A.y)), turn = n >= 20 ? 1 : Math.round(1 + Math.sin(t * (.5 + A.k * .06) + A.k * 2.1)), f = (A.i > 2 ? 3 : 0) + turn, v = Math.round((h - 6) * clamp(A.up, 0, 1) * (A.i > 2 ? 1 : .8)), x = Math.round(A.x + Math.sin(t * .4 + A.k) * .8), first = h - (A.i > 2 ? 36 : 30);
      g.save(); g.translate(x, sy); if (A.k % 2) g.scale(-1, 1);
      const ring = (r, col) => { g.fillStyle = col; for (let q = -r; q <= r; q++) { const e = Math.round(Math.sqrt(1 - (q / r) ** 2) * r * .36); g.fillRect(q, e, 1, 1); if (Math.abs(q) > 5) g.fillRect(q, -e, 1, 1); } }, r0 = 7 + Math.round((t * 1.6 + A.k) % 4);
      g.drawImage(im, f * w, first, w, v, -Math.round(w / 2), -v, w, v); ring(6, 'rgb(30,22,15)'); ring(r0, 'rgba(170,138,98,.7)'); g.restore();
    }
  }
  M.rise = (to, line, dt) => { n = line; t += dt; M.deep += clamp(to - M.deep, -20 * dt, 2.6 * dt); for (const A of ARMS) A.up = clamp(A.up + (line >= A.from ? dt * .55 : -dt), 0, 1); };
  M.draw = back => {
    if (M.deep < .3 || !make()) return; if (Math.abs(t - last) > .085) { last = t; paint(); }
    ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); if (back) { ctx.translate(W, 0); ctx.scale(-1, 1); ctx.filter = 'brightness(.46) saturate(.65)'; } ctx.drawImage(cv, 0, 0); ctx.restore(); // nobody has lit the candles in the other room
  };
  const d0 = drawScene; drawScene = (name, tt, o) => { d0(name, tt, o); if (name === 'netherfield_drawing' && HA.cutId === 'c4b' && HA.mode === 'cut') M.draw(!!HA.swap[name]); };
  return M;
})();
FIXED.line.c4b_03 = () => { HA.held(30); HA.words.push({ from: 'Six inches', to: 'Nine inches', when: () => HA.line === 'c4b_03' && HA.lineT < 2.6 }); HA.wait(2.6, () => { if (HA.line === 'c4b_03') HA.sfx('quill', { vol: .6, rate: .8 }); }); };
FIXED.line.c4b_07 = () => HA.wait(wordTime('c4b_07', 'vexed') + .4, () => { if (HA.line === 'c4b_07') HA.remark('Nobody liked to mention the carpet.', 3); });
fixed('mud', 'IV. The mud has not done with her', { cut: 'c4b', line: 'c4b_14' }, { tip: 'It rises at every line' });

// IV. The false disaster. At "Pray make haste" there is only the title page; and no story is in progress
stepIn('c4b_20', {
  start() { HA.silence(30); HA.sfx('nb_dead', { vol: .8, fade: .4 }); KNOWN.disaster = 1; },
  guard(S, dt, tap) { if (S.t > 1 && tap && inRect(tap.x, tap.y, { x: 30, y: 254, w: W - 60, h: 40 }) || S.t > 14) { S.out = S.out || S.t; AU.sfx('ui_tap', .5); } if (S.out && S.t > S.out + .05) return 'done'; },
  over(S) {
    rect(-9, -9, W + 18, H + 18, '#000'); ds0title(S.t); const a = clamp(S.t * 1.4, 0, 1); txt(NACHT.name, W / 2, 108, { align: 'center', size: 54, italic: true, color: INK, a, halo: true }); txt('and Things Not Spoken Of', W / 2, 127, { align: 'center', size: 13.5, italic: true, color: '#d8c8a8', a, halo: true });
    if (S.t > 1) { button({ x: 30, y: 254, w: W - 60, h: 40 }, 'BEGIN', { size: 16, pulse: true }); txt('No story is in progress.', W / 2, 314, { align: 'center', size: 12.5, italic: true, color: '#c8b896', halo: true, a: clamp((S.t - 2.6) * 1.2, 0, 1) }); if (KNOWN.name) txt(`Welcome, ${KNOWN.name}.`, W / 2, 334, { align: 'center', size: 12.5, italic: true, color: '#c8b896', halo: true, a: clamp((S.t - 4.4) * 1.2, 0, 1) }); }
  },
  then: sayAgain('c4b_20'),
});
function ds0title(t) { const im = IMG[HA.base.title] || IMG.title; if (im) ctx.drawImage(im, 0, 0, W, H); rect(0, 0, W, H, '#050403', .35); }
fixed('disaster', 'IV. No story is in progress', { cut: 'c4b', line: 'c4b_19' }, { tip: 'Go on from here' });

FIXED.game.meadow = cfg => {
  let st = 0, t = 0, paused = false, told = false;
  return {
    guard(dt, G) {
      HA.gT = HA.t;
      if (G.state === 'win' && st === 2 && !told && G.st > 2.6) { told = true; HA.remark('Two sets of muddy footprints were found in the hall. Only one of them was Elizabeth\u2019s.', 4, 44); }
      if (G.state !== 'play') { HA.follow = false; return false; }
      if (G.paused) { if (!paused && HA.follow) { paused = true; for (const at of [.25, .8]) HA.sfx('run1', { at, vol: 1, rate: .64, low: 1000, pan: inp.x > W / 2 ? -.6 : .6 }); HA.sfx('nb_breath', { at: 1.5, vol: .7, to: 1.6, pan: inp.x > W / 2 ? -.6 : .6 }); } return false; } paused = false;
      const d = G.dbg(); if (st === 0 && d.dist / d.TOTAL > .34 && !d.lesson) { st = 1; t = 0; HA.held(60); HA.follow = true; }
      if (st === 1 && (t += dt) > 17) { st = 2; HA.follow = false; }
      return false;
    },
  };
};
fixed('steps', 'IV. Lower Meadows: a second pair of feet', { game: 'meadow' }, { tip: 'A third of the way. Pause, and listen' });

const img0_ = img; let sashOut = null; img = (n, ...a) => { if (n === 'sash_upper' && sashOut && gameIs('sash')) sashOut(); return img0_(n, ...a); };
FIXED.game.sash = cfg => {
  let st = 0, t = 0, lt = 0; const taps = [];
  const M = {
    guard(dt, G) {
      HA.gT = HA.t;
      if (G.state !== 'play' || G.paused) return false; const lifting = G.dbg().phase === 'lift'; if (lifting) lt += dt;
      if (lifting && inp.tap && inp.y > 40 && inp.y < 300 && !taps.some(q => Math.hypot(q[0] - inp.x, q[1] - inp.y) < 14)) { taps.push([inp.x, inp.y]); if (taps.length > 5) taps.shift(); }
      if (st === 0 && lifting && lt > 5 && taps.length >= 4) { st = 1; t = 0; HA.held(60); HA.silence(4.4); for (let i = 0; i < taps.length; i++) HA.sfx('nb_scratch', { at: .3 + i * .42, vol: .5, from: .2, to: .75, rate: 1.5 }); if (!HA.soft()) HA.sfx('knock1', { at: 2.75, vol: 1, rate: .6 }); }
      if (st === 1) { t += dt; inp.tap = false; if (t > 4.2) { st = 2; t = 0; HA.remark('The marks were on the other side of the glass.', 3, 296); } return true; }
      if (st === 2) t += dt; return false;
    },
    // outside the glass: behind both sashes and the frame, and behind whoever is in the room
    outside() {
      const a = st === 1 ? 1 : clamp(1 - (t - 3) / 4, 0, 1); if (!st || a <= 0) return;
      if (st === 1 && t > 2.7 && t < 3.5 && !HA.soft() && IMG.n_peep) { const u = Math.min(1, (t - 2.7) * 9, (3.5 - t) * 5), y = 58 + 16 * (1 - ease(u)); ctx.save(); ctx.globalAlpha *= u; ctx.filter = 'brightness(.62) saturate(.55) hue-rotate(175deg)'; ctx.drawImage(IMG.n_peep, 94, y, 96, 96); ctx.restore(); } // somebody is at the pane, for as long as it takes to be sure
      taps.forEach(([x, y], i) => { const im = IMG[i % 2 ? 'n_print_r' : 'n_print_l'], k = st > 1 ? 1 : clamp((t - .3 - i * .42) * 3, 0, 1); if (!im || !k) return; ctx.save(); ctx.globalAlpha = .9 * k * a; ctx.filter = 'brightness(1.5)'; ctx.translate(x < 108 ? clamp(x, 72, 92) : clamp(x, 124, 152), y > 150 ? 128 + (y + i * 29) % 74 : y); ctx.scale(-1, 1); ctx.rotate((i % 3 - 1) * .22); ctx.drawImage(im, -im.width / 2, -im.height * .6); ctx.restore(); }); // upon the panes above where they were; and seen from behind: they are on the outside
    },
  }; sashOut = () => { if (window.__G && window.__G.state === 'play') M.outside(); }; return M;
};
fixed('prints', 'IV. The Sash: where your fingers have been', { game: 'sash' }, { tip: 'When the window is going up, after four touches' });

// ---------- Chapter V ----------
// a place is laid for him; and a box is opened for him to speak in. It stays open
stepIn('c5a_11', {
  start() { HA.silence(8); HA.sfx('chairscrape', { vol: .5, rate: .7, at: .5, low: 1800 }); HA.sfx('nb_breath', { vol: .8, at: 1.9, to: 2.4 }); HA.sfx('nb_presently', { vol: .95, at: 2.7, pan: -.35 }); /* one word, from the empty place: "Presently." */ },
  guard(S, dt, tap) { if (tap && S.t < 3.4) HA.sfx('ui_tap', { vol: .4, rate: .6, at: .25, low: 1400 }); if (S.t > 3.4 && tap || S.t > 9) return 'done'; },
  over(S) {
    const a = clamp(S.t * 3, 0, 1); rect(0, 0, W, BY, '#04050a', .3 * a); rect(4, 280, W - 8, H - 286, '#0c0907'); box(4, 280, W - 8, H - 286, { fill: 'rgba(12,9,7,.97)' });
    txt('The Patron', 14, 297, { size: 11, sc: true, color: GOLD, a }); if (Math.floor(S.t * 1.6) % 2) rect(15, 306, 5, 11, '#eee4cc', .8 * a);
    if (S.t > 3.4) txt('He has not yet done us that honour.', W / 2, 368, { align: 'center', size: 11.5, italic: true, color: DIM, a: clamp((S.t - 3.4) * 2, 0, 1) });
  },
  then: sayAgain('c5a_11'),
});
fixed('patron', 'V. A box is opened for the Patron', { cut: 'c5a', line: 'c5a_10' }, { tip: 'Go on from here' });
// the page turn. He has been asked a question to which he can give a very long answer
FIXED.line.c5a_13 = () => { HA.held(60); const t = wordTime('c5a_13', 'long') + .5; HA.wait(t, () => { if (HA.line !== 'c5a_13') return; const soft = HA.soft(), sec = 3.3;
  HA.act({ dur: sec + .5, name: 'neck', freeze: true, start() { HA.silence(sec + .6); if (!soft) HA.sfx('deep', { vol: 1 }); HA.sfx('nb_drag', { vol: .7, at: .3, rate: .8 }); HA.sfx('nb_strike', { vol: .5, at: 1.6 }); },
    draw(a) { const k = soft ? clamp(a.t * 1.6, 0, 1) : 1, o = clamp((sec + .5 - a.t) * 4, 0, 1); rect(-9, -9, W + 18, H + 18, '#000', k * o); const im = IMG.n_neck; if (im) { const z = 1 + a.t * .012; ctx.globalAlpha = k * o; ctx.drawImage(im, (W - W * z) / 2, (H - H * z) * .7, W * z, H * z); } },
    after() { HA.neck = 0; HA.remark('Mrs. Bennet had never seen a better bow.', 3.2); } }); }); };
fixed('neck', 'V. A very long answer', { cut: 'c5a', line: 'c5a_12' }, { tip: 'Wait for the word' });

FIXED.game.devotions = cfg => {
  let st = 0, t = 0, was = '', note = null, R2 = null;
  return {
    guard(dt, G) {
      HA.gT = HA.t;
      if (G.state !== 'play') { HA.neckG = 0; return false; } const d = G.dbg(); HA.neckG = 3 + d.room * 5 + d.caught * 4; // a little more of it in every room; and more when he has had somebody to read to
      if (G.paused) return false;
      if (st === 0 && d.room === 2 && !d.out) { st = 1; R2 = d.r; was = R2.was; note = R2.note; R2.note = null; R2.was = KNOWN.name ? `${KNOWN.name} is reading this by a light that is not her own.` : 'You are reading this by a light that is not your own.'; }
      if (st === 1 && d.room === 2 && d.phase === 'read') { st = 2; t = 0; HA.held(60); HA.silence(3); }
      if (st === 2) { t += dt; if (t > 2.3) { st = 3; R2.was = was; R2.note = note; HA.sfx('quill', { vol: .8, rate: .8 }); HA.hush = 0; } else if (d.phase === 'read') { inp.tap = false; } }
      if (st < 3 && R2 && d.room !== 2) { R2.was = was; R2.note = note; st = 3; }
      return false;
    },
    over(dt, G) { if (st === 2 && G.state === 'play') { const g = ctx.createRadialGradient(W / 2, H + 20, 4, W / 2, H + 20, 150); g.addColorStop(0, `rgba(190,230,200,${.3 * clamp(t * 2, 0, 1)})`); g.addColorStop(1, 'rgba(190,230,200,0)'); ctx.fillStyle = g; ctx.fillRect(0, H - 150, W, 150); } },
  };
};
fixed('page', 'V. Original Readings: the third page', { game: 'devotions' }, { tip: 'The dining-room' });

FIXED.game.soup = cfg => {
  let breathed = -1, b = null, told = false;
  return {
    guard(dt, G) {
      HA.gT = HA.t;
      if (G.state === 'win' && !told && G.st > 2.6) { told = true; HA.remark('One of the small bones had a ring on. Her ladyship counted it with the rest.', 4.2, 44); }
      if (G.state !== 'play' || G.paused) return false; const d = G.dbg();
      if (d.fish && d.bare && !d.pull && !d.drawn && breathed !== d.step) { breathed = d.step; b = { t: 0, f: d.fish }; HA.held(40); HA.silence(3.4); HA.sfx('nb_breath', { vol: 1, at: .2 }); }
      if (b) { b.t += dt; inp.tap = false; inp.down = false; HA.breathe = { pic: b.f.pic, k: Math.sin(clamp(b.t / 3.3, 0, 1) * Math.PI * 2 - Math.PI / 2) * .5 + .5 }; if (b.t > 3.3) { b = null; HA.breathe = null; pop('It was only drawing breath. Pray go on.', W / 2, 268, INK); } return true; }
      return false;
    },
  };
};
fixed('sole', 'V. The fish draws breath', { game: 'soup' }, { tip: 'When the skin is off' });

// ---------- Chapter VI ----------
FIXED.line.c6b_25 = () => { HA.held(40); HA.wait(Math.max(1.8, (DATA.vo.c6b_25 || { d: 2 }).d + .5), () => { if (HA.line === 'c6b_25') { HA.silence(3); HA.sfx('nb_strike', { vol: .7 }); HA.remark(`It was ${theHour()}, where you are sitting.`, 4.2); } }); };
fixed('hour', 'VI. He asked her the time', { cut: 'c6b', line: 'c6b_24' }, { tip: 'The next line' });
fixed('lean', 'VI. Everybody leans; and the eye minds your finger', { cut: 'c6a', line: 'c6a_08' }, { tip: 'It grows, to the card-party' });

FIXED.game.needle = cfg => {
  let st = 0, t = 0;
  return {
    guard(dt, G) {
      HA.gT = HA.t;
      if (G.state !== 'play') { HA.leanG = 0; return false; } const d = G.dbg(); HA.leanG = lerp(HA.leanG, (Math.cos(d.dir || 0) >= 0 ? 1 : -1) * Math.min(.3, .06 + G.t * .004), Math.min(1, dt * 1.5));
      if (G.paused) return false;
      if (st === 0 && G.t > 27) { st = 1; t = 0; HA.held(60); HA.silence(4.6); HA.sfx('nb_heart', { vol: .9, at: .8 }); }
      if (st === 1) { t += dt; inp.tap = false; if (t > 4.4) { st = 2; pop('He said that it was often wrong.', W / 2, 150, INK); } return true; }
      return false;
    },
    over(dt, G) {
      if (st !== 1 || G.state !== 'play') return; const a = clamp(Math.min(t * 3, (4.4 - t) * 3), 0, 1), im = IMG.nd_compass; rect(0, 0, W, H, '#050403', .82 * a); if (!im) return;
      const s = Math.min(2, (W - 8) / im.width), x0 = Math.round((W - im.width * s) / 2), y0 = 24, k = clamp((t - 1) / 1.3, 0, 1), ang = -1.1 + Math.sin(t * 9) * (1 - k) * .5; ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, x0, y0, im.width * s, im.height * s);
      // the needle, in the compass's own grain: it shortens as it comes round, and what is left is the point of it, nearer than the glass
      const e = easeOut(k), L = lerp(21, 0, e), c = Math.cos(ang), n = Math.sin(ang), near = clamp((t - 2) / 1.6, 0, 1), px = (i, j, col) => { ctx.fillStyle = col; ctx.fillRect(x0 + (36 + i) * s, y0 + (83 + j) * s, s + .2, s + .2); };
      for (let j = -24; j < 24; j++) for (let i = -24; i < 24; i++) { const u = i * c + j * n, v = -i * n + j * c, f = L > 2 ? 3.4 * (1 - Math.abs(u) / L) + e * 1.5 : 0; if (L > 2 && Math.abs(u) < L && Math.abs(v) < f) px(i, j, Math.abs(v) > f - 1 ? (u > 0 ? '#4a1410' : '#14161c') : u > 0 ? (v < 0 ? '#d8543c' : '#a83022') : v < 0 ? '#5a6474' : '#343c4a'); }
      if (k > .6) { const r = lerp(2.5, 9 + Math.sin(t * 7) * .6, near); for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { const m = Math.abs(i) + Math.abs(j); if (m <= r) px(i, j, m > r - 1.2 ? '#3a0f0c' : m < r * .22 ? '#ffe0cc' : i < 0 ? (j < 0 ? '#ee6a4e' : '#b83626') : j < 0 ? '#cc4630' : '#84221a'); } } ctx.restore();
      if (t > 2.3) txt('It points at you.', W / 2, 318, { align: 'center', size: 15, italic: true, color: '#eee4cc', a: clamp((t - 2.3) * 2, 0, 1) * a });
    },
  };
};
fixed('compass', 'VI. The Needle: it points out of the glass', { game: 'needle' }, { tip: 'Half a minute in' });

FIXED.game.ceremonies = cfg => {
  let st = 0, mine = null, t = 0;
  return {
    guard(dt, G) {
      HA.gT = HA.t;
      if (G.state !== 'play') { HA.leanG = 0; return false; } HA.leanG = .16; if (G.paused) return false; const d = G.dbg();
      if (st === 0 && d.idx === 4 && d.phase === 'stamp') { st = 1; mine = { name: KNOWN.name || 'Yourself', face: 'n_nothing', words: '\u00a0', vo: '', walk: 'nobody', no: 'It has gone round to the kitchen door.', get kind() { return inp.x > W / 2 ? 'unlisted' : undefined; } }; d.line.splice(5, 0, mine); // whichever you do is right
        HA.words.push({ from: 'Mrs. Long', to: mine.name, whole: true, when: () => st === 2 }, { from: 'The name was not on the list.', to: 'The ink was not dry.', when: () => st === 3 }); }
      const here = mine && d.line[d.idx] === mine;
      if (here && st === 1 && d.phase !== 'stamp' && d.phase !== 'news') { st = 2; HA.held(80); HA.silence(40); HA.sfx('nb_heart', { vol: .6, at: 1 }); }
      if (here && st === 2 && d.phase === 'stamp') { st = 3; t = 0; HA.hush = 0; const admit = inp.x < W / 2; HA.wait(1.6, () => { if (admit) HA.remark(KNOWN.name ? `It thanked you by name, ${KNOWN.name}, and went up.` : 'It thanked you, and went up.', 3.2, 44); else for (const at of [0, .3, .6]) HA.sfx('knock1', { at, vol: .9, rate: .7, pan: .9, wet: .3 }); }); }
      if (st === 3 && !here) st = 4;
      return false;
    },
    over(dt, G) { if (st === 2 && G.state === 'play' && mine && G.dbg().phase === 'wait') { rect(0, 206, W, 17, '#0b0907', .92); txt('It is on the list. The ink is wet.', W / 2, 218, { align: 'center', size: 12, italic: true, color: '#ffd27a' }); } },
  };
};
fixed('yourself', 'VI. The Master of Ceremonies: your own card', { game: 'ceremonies' }, { tip: 'The sixth knock' });

// ---------- Chapter VII ----------
FIXED.line.c7b_15 = () => { HA.held(40); const w = { from: 'sister', to: 'other', when: () => HA.line === 'c7b_15' }; HA.words.push(w); HA.faces.listener = () => HA.line === 'c7b_15' ? 'stare' : (delete HA.faces.listener, null);
  HA.act({ dur: 30, quiet: true, update(dt, a) { if (HA.line !== 'c7b_15') a.t = 99; else if (w.met && HA.t - w.met > 2) { a.t = 99; HA.sfx('quill', { vol: .6, rate: .8 }); } }, undo() { HA.words = HA.words.filter(q => q !== w); } }); };
fixed('neither', 'VII. Which of the Bingleys', { cut: 'c7b', line: 'c7b_14' }, { tip: 'The next line' });

FIXED.game.reel = cfg => {
  let told = 0, was = false, armT = 0, keptT = 0;
  return {
    guard(dt, G) {
      HA.gT = HA.t;
      if (G.state !== 'play') { HA.turned = false; return false; } if (G.paused) return false; const d = G.dbg(), g = d.grip;
      HA.turned = d.fig === 2 && d.notes.some(n => n.f === 2 && n.at < -3.4) && d.notes.some(n => n.f === 2 && n.at > -.5) || d.fig === 3 && !was;
      if (g && g.on) was = true; if (was && g && !g.on && !told) { told = 1; HA.held(30); HA.remark('You may let go now. It has not.', 3, 224); }
      if (told) keptT += dt; if (d.fig === 4) armT += dt;
      return false;
    },
    over(dt, G) {
      if (G.state !== 'play') return; const im = IMG.n_longarm, hd = IMG.rl_hands;
      if (told && hd) { const a = clamp((keptT - .4) / 1.2, 0, 1) * .9, z = .17 + Math.sin(HA.t * 2.2) * .004; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(hd, 108 - hd.width * z / 2, 322 - hd.height * z / 2, hd.width * z, hd.height * z); ctx.restore(); } // it keeps hold, to the end of the dance
      if (armT > 0 && im) { // by the last figure there are no hands: only the one long arm, that goes round the room
        const a = clamp(armT / 2.5, 0, 1) * .96, n = 14, sw = im.width / n; ctx.save(); ctx.globalAlpha = a;
        for (const [y0, z, dir] of [[228, .5, 1], [150, .36, -1]]) for (let i = 0; i < n; i++) { const w = sw * z * (W + 30) / (im.width * z), x = dir > 0 ? -15 + i * w : W + 15 - (i + 1) * w, y = y0 + Math.sin(HA.t * 2.1 + i * .8) * 1.6 * z; ctx.save(); if (dir < 0) { ctx.translate(x + w, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); } ctx.drawImage(im, i * sw, 0, sw, im.height, x, y, w + .6, im.height * z); ctx.restore(); }
        ctx.restore();
      }
    },
  };
};
fixed('glass', 'VII. The Northern Reel: she turns round; and the one long arm', { game: 'reel' }, { tip: 'The great glass; and the last figure' });

// ---------- Lady Lucas, again. She is nearer in every room; she is in a hurry; and there is somebody speaking under her ----------
{
  const l0 = FIXED.game.lucas; FIXED.game.lucas = cfg => {
    const x = l0(cfg); let room = -1, wait = 0, dealt = -1, T = 0; const mix = a => a.map(v => [HA.rand(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    return {
      guard(dt, G) {
      HA.gT = HA.t;
        if (x.guard(dt, G)) return true; if (G.state !== 'play') { HA.under = false; return false; } if (G.paused) return false; const d = G.dbg(); room = d.room; HA.under = room >= 1; T += dt;
        // harder cards in the second room and the last: they can be won, but only by looking in the spoon first
        if (d.phase === 'news' && dealt !== room && (room === 1 || room === 3) && d.hand.length === 3 && d.hers.length === 3) { dealt = room; const [a, b] = room === 1 ? [['R', 4, 7], [10, 9, 5]] : [[8, 5, 10], [9, 7, 4]]; mix(a).forEach((v, i) => { d.hand[i].v = v; }); mix(b).forEach((v, i) => { d.hers[i].v = v; }); }
        // she does not like to be kept waiting; but she does not play your cards for you
        if (d.phase === 'you' && room >= 1) { const w0 = wait; wait += dt; if (w0 < 9 && wait >= 9 || w0 < 17 && wait >= 17) { for (const at of [0, .22, .44]) HA.sfx('knock1', { at, vol: .5, rate: 1.5, low: 2400 }); if (wait >= 17) HA.sfx('nb_breath', { vol: .8, at: .7 }); } } else wait = 0;
        return false;
      },
      over(dt, G) {
        if (x.over) x.over(dt, G); if (G.state !== 'play' || room < 1) return; const im = IMG['port/LADYL_rest'] || IMG['port/LADYL']; if (!im) return;
        // nearer, and the room darker; and she does not take her eyes off you
        const z = [1, 1.16, 1.36, 1.6][room] + clamp((wait - 9) / 30, 0, .22), sz = 112 * z, x0 = W / 2 - sz / 2, y0 = 30 - (z - 1) * 34 + Math.sin(HA.t * .7) * .6; ctx.save(); ctx.beginPath(); ctx.rect(0, 33, W, 81); ctx.clip(); rect(0, 33, W, 81, '#06050a', .28 + room * .16); ctx.filter = `brightness(${[1, .8, .62, .46][room]}) saturate(${[1, .8, .6, .4][room]})`; ctx.drawImage(im, x0, y0, sz, sz); ctx.filter = 'none';
        const e = .55 + .25 * Math.sin(HA.t * 1.3); for (const ex of [55, 69.2]) { ctx.fillStyle = `rgba(255,236,190,${room > 1 ? e : e * .5})`; ctx.fillRect(x0 + ex * sz / 128 - 1, y0 + 40.3 * sz / 128 - 1, 2, 2); } ctx.restore();
        if (wait > 9) txt('She is waiting.', W / 2, 136, { align: 'center', size: 11.5, italic: true, color: '#ffb09a', halo: true, a: clamp((wait - 9) * 2, 0, 1) });
      },
    };
  };
}
fixed('lucas2', 'III. Lady Lucas: nearer in every room', { game: 'lucas' }, { tip: 'From the second room; and keep her waiting' });

// ---------- loose ones, for the later chapters: it copies; and then it takes part ----------
Object.assign(slipOf, { netherfield_drawing: 'n_netherfield_drawing', longbourn_dining: 'n_longbourn_dining', meryton: 'n_meryton', phillips_party: 'n_phillips_party', nf_ball: 'n_nf_ball' });
Object.assign(ALTERED, { c4b_05: ['nobody', 'somebody'], c6b_03: ['little,', 'great,'], c7a_06: ['speak', 'scream'] });
// a ring of light where a finger has come down: but it was not yours
const ring = (x, y, at = 0) => HA.act({ dur: at + .7, quiet: true, draw(a) { const u = (a.t - at) / .7; if (u < 0) return; if (!a.snd) { a.snd = 1; HA.sfx('ui_tap', { vol: .6, rate: .7, low: 1800 }); } ctx.globalAlpha = (1 - u) * .8; ctx.strokeStyle = '#cfe0d4'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 4 + u * 16, 0, Math.PI * 2); ctx.stroke(); } });
LOOSE.push(
  { id: 'taptoo', name: 'It taps too', level: 1, kind: 'tap', from: 4, where: ['play', 'cut', 'howto'], when: () => HA.touch && HA.t - HA.touch.t < 6, run() { const q = HA.touch; ring(W - q.x, q.y, .5); ring(W - q.x + 6, q.y - 3, 1.15); }, at: { game: 'meadow' } },
  { id: 'handprint', name: 'Your touch leaves a hand', level: 2, kind: 'hand', from: 4, where: ['cut', 'howto', 'result', 'card'], when: () => HA.touch && HA.t - HA.touch.t < 5, run() { const t = HA.touch, q = { x: t.x, y: HA.mode === 'cut' ? Math.min(t.y, 244) : t.y }, im = IMG[q.x > W / 2 ? 'n_print_r' : 'n_print_l']; HA.sfx('nb_scratch', { vol: .4, from: .2, to: .8, rate: 1.4 }); HA.act({ dur: 7, name: 'print', draw(a) { if (!im) return; const s = 1.35, k = Math.max(0, a.t - 1); ctx.filter = 'brightness(1.6)'; ctx.globalAlpha = .85 * clamp(Math.min(a.t * 2, (7 - a.t) / 1.5), 0, 1); ctx.drawImage(im, q.x - im.width * s / 2, q.y - im.height * s * .6 + k * 1.5, im.width * s, im.height * s); } }); }, at: { cut: 'c4a', line: 'c4a_02' } },
  { id: 'glove2', name: 'A second hand shews you', level: 2, kind: 'hand', from: 4, where: ['howto', 'play'], when: () => HA.t - HA.gloved < .3 && HA.gloveAt, run() { HA.act({ dur: 3.6, name: 'glove2', draw(a) { if (HA.t - HA.gloved > .3) return; const [x, y] = HA.gloveAt, g = HA.glove, was = HA.gloved; HA.glove = 1; ctx.save(); ctx.translate(x * 2, 0); ctx.scale(-1, 1); glove(x + 3, y + 4, clamp(Math.min(a.t * 2, (3.6 - a.t) * 2), 0, 1) * .9, false); ctx.restore(); /* the other hand; but it points to the same thing, for a hand that shews the wrong one would only be a lie */ HA.glove = g; HA.gloveAt = [x, y]; HA.gloved = was; } }); }, at: { game: 'sash' } },
  { id: 'score', name: 'It has kept its own score', level: 1, kind: 'words', from: 4, where: ['result'], run() { HA.remark(HA.pick(['Somebody else has been playing. They are not far behind you.', 'There were two scores. The other was a little the better.']), 3.6, 44); }, at: { game: 'meadow' } },
  { id: 'mirror', name: 'The room, the wrong way round', level: 2, kind: 'room', from: 4, where: ['cut'], when: () => /^n_(netherfield|longbourn_dining|meryton|phillips|nf_)/.test(slipOf[HA.scene] || ''), run() { HA.slip(HA.scene, slipOf[HA.scene], 1.5, { stare: 'stare' }); }, at: { cut: 'c4b', line: 'c4b_09' } },
  { id: 'tilt', name: 'The floor is not level', level: 1, kind: 'room', from: 5, where: ['cut'], when: () => HA.cutId[1] !== '6', run() { const s = HA.rand() < .5 ? -1 : 1; HA.act({ dur: 7, quiet: true, update(dt, a) { HA.tiltS = s * .045 * clamp(Math.min(a.t / 2.5, (7 - a.t) / 1.5), 0, 1); }, undo() { HA.tiltS = 0; } }); HA.sfx('nb_drag', { vol: .5, rate: .7 }); }, at: { cut: 'c5b', line: 'c5b_03' } },
  { id: 'allowme', name: '\u201cAllow me.\u201d It takes a turn', level: 2, kind: 'tap', from: 6, where: ['play'], run() { const x = lerp(40, W - 40, HA.rand()), y = lerp(150, 300, HA.rand()); ring(x, y); ring(x, y, .22); HA.wait(.5, () => pop('Allow me.', clamp(x, 50, W - 50), y - 22, '#cfe0d4')); }, at: { game: 'needle' } },
  { id: 'named', name: 'Your name, where hers should be', level: 2, kind: 'words', from: 6, where: ['cut'], when: () => KNOWN.name && ahead(namedLines()), run() { HA.armed.push(function f(l) { if (!namedLines().includes(l)) return; HA.armed.splice(HA.armed.indexOf(f), 1); const rule = { from: 'Elizabeth', to: KNOWN.name }; HA.words.push(rule); HA.act({ dur: 60, quiet: true, update(dt, a) { if (rule.met && HA.t - rule.met > 1.8 || HA.line !== l) a.t = 99; }, undo() { HA.words = HA.words.filter(w => w !== rule); if (HA.line === l) HA.sfx('quill', { vol: .5, rate: .8 }); } }); }); }, at: { cut: 'c6a', line: 'c6a_10' } },
);
function namedLines() { const p = DATA.script.cuts[HA.cutId]; return p ? p.flatMap(q => q.lines).filter(l => l[1] === 'N' && /Elizabeth/.test(l[2])).map(l => l[0]) : []; }

// indoors.js: Chapters XVI to XX. It was coming, and has been let in; and it is very well-behaved, and wants what any visitor wants: to be waited for, to be fed, and to be asked to sit down
// Laid over the game from outside, like the rest. Nothing in it was bought. See design/NACHT.md, "As built (Chapters XVI to XX)"
'use strict';

// ---------- small things the five chapters share ----------
Object.assign(DUSK, { pails: '#a6acc6', below: '#c6c8d6', quarter: '#b2b6cc', shoot: '#8f97ba', shadow: '#949cc0' });
const lineIs = id => HA.line === id, after_ = (id, sec, f) => HA.wait(sec, () => { if (lineIs(id)) f(); });
const inStage = f => { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 281); ctx.clip(); f(); ctx.restore(); };
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// a feather, coming down as a feather does: from side to side, and in no hurry
const PLUMES = {}; function plume(tone) { const im = IMG.k_shoot; if (PLUMES[tone] || !im) return PLUMES[tone]; const c = PLUMES[tone] = canvasOf(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = tone; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return c; }
const TONES = ['#c98a58', '#b4aea6', '#9a7650'];
function featherAt(x, y, t, s, i) { const a = Math.sin(t * 1.9 + i); turned(plume(TONES[i % 3]), x + a * 15, y - Math.abs(Math.cos(t * 1.9 + i)) * 5, { s, rot: .5 + a * .75, ky: .75 }); }
function shedding(x, n, o = {}) { for (let i = 0; i < n; i++) { const X = x + (HA.rand() - .5) * (n > 1 ? 46 : 8), v = 30 + HA.rand() * 14, k = Math.floor(HA.rand() * 9), y0 = o.y === undefined ? -20 : o.y; HA.act({ dur: (o.to || 292) / v + i * .5 + .6, quiet: true, behind: o.over ? 0 : 2, draw(a) { const t = a.t - i * .5; if (t > 0) featherAt(X, y0 + t * v, t, o.s || .3, k); } }); } }

// ================= XVI. The pail =================
// He asked whether she had gone in. He is told; and he asks it again
FIXED.line.c16a_13 = () => { after_('c16a_13', wordTime('c16a_13', 'go') + 1.3, () => { HA.voice('c16a_12', { vol: 1 }); HA.remark('He asked it again. He was not looking at Elizabeth.', 3.4); }); };
fixed('asked', 'XVI. "Did she go in?"', { cut: 'c16a', line: 'c16a_12' }, { tip: 'Go on from here, and do not hurry' });

{ // The landlady put a pail over a little puddle. This is how it was in the puddle
  const COUNT = [['g_pa_one', 1.3, 'That is one.'], ['g_pa_two', 3.2, 'Two. Mind the grey.'], ['g_pa_three', 5.6, 'Three.'], ['g_pa_and4', 7.2, 'And four.']], cv = canvasOf(216, 284);
  const DOWN = 3.1, SHUT = 3.75; // the pail begins to come; and is down
  function above(who, t, near) { // what can be seen from under the water: the eaves, the lit windows, and whoever is looking in
    const g = cv.getContext('2d'), y = IMG.hy_yard, im = IMG[who]; g.imageSmoothingEnabled = false; g.fillStyle = '#0b1016'; g.fillRect(0, 0, 216, 284); if (y) { g.globalAlpha = .55; g.drawImage(y, 150, 0, 216, 120, -30, -6, 276, 153); g.globalAlpha = 1; } const q = g.createLinearGradient(0, 40, 0, 160); q.addColorStop(0, 'rgba(8,14,20,0)'); q.addColorStop(1, 'rgba(8,14,20,.95)'); g.fillStyle = q; g.fillRect(0, 0, 216, 284);
    if (im) { const s = near * 128; g.filter = 'brightness(.78) saturate(.75)'; g.drawImage(im, 112 - s * .46, 132 - s * .42, s, s); g.filter = 'none'; }
    for (let i = 0; i < 284; i += 2) { const a = 1.6 + 2.6 * Math.max(0, 1 - t * .8) + Math.max(0, .5 - Math.abs(t - DOWN)) * 8; ctx.drawImage(cv, 0, i, 216, 2, Math.sin(i * .07 + t * 3.1) * a + Math.sin(i * .19 - t * 2.2) * a * .4, i, 216, 2.4); }
    ctx.save(); ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const x = 40 + i * 34 + Math.sin(t * .8 + i * 2) * 10; softly(x, 60 + i * 28, 26, 5, '150,190,190', .12 + .06 * Math.sin(t * 2.3 + i)); } ctx.restore(); // the light upon the top of it
    const e = ctx.createRadialGradient(108, 138, 78, 108, 138, 150); e.addColorStop(0, 'rgba(3,4,6,0)'); e.addColorStop(.62, 'rgba(3,4,6,.86)'); e.addColorStop(1, 'rgba(3,4,6,1)'); ctx.fillStyle = e; ctx.fillRect(0, 0, W, 284);
  }
  let ring_ = null; const canvasLit = () => { // where the rim of it comes down upon the stones there is a little light, more in some places than in others; and the staves can just be made out
    if (ring_) return ring_; ring_ = canvasOf(216, 284); const g = ring_.getContext('2d'), d = g.createImageData(216, 284); for (let y = 0; y < 284; y++) for (let x = 0; x < 216; x++) { const u = (x - 108) / 100, v = (y - 138) / 118, q = Math.hypot(u, v), t = Math.atan2(v, u), gap = .5 + .5 * Math.sin(t * 5 + 1.7) * Math.sin(t * 13 + .4), low = clamp(.35 + v * .9, 0, 1), stave = Math.abs((t * 22 / Math.PI + 88) % 1 - .5) > .44 ? .55 : 1; let l = q < 1 ? Math.exp(-(1 - q) * 9) * .55 * stave + Math.exp(-(1 - q) * 60) * gap : Math.exp(-(q - 1) * 120) * gap; l = Math.round(l * low * 14) / 14; const k = (y * 216 + x) * 4; d.data[k] = 226; d.data[k + 1] = 178; d.data[k + 2] = 116; d.data[k + 3] = 255 * clamp(l, 0, 1) * .8; } g.putImageData(d, 0, 0); return ring_; };
  function lid(k, hit) { // k: how far down it is
    const r = lerp(170, 0, easeIn(k)); ctx.save(); ctx.fillStyle = '#020203'; ctx.beginPath(); ctx.rect(0, 0, W, 284); if (r > .5) ctx.ellipse(108, 138, r, r * .92, 0, 0, Math.PI * 2, true); ctx.fill('evenodd'); if (r > .5 && k > .05) { ctx.strokeStyle = 'rgba(196,170,120,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(108, 138, r, r * .92, 0, 0, 7); ctx.stroke(); }
    if (k >= 1) { const w = canvasLit(), a = .3 + .07 * Math.sin(HA.t * 1.3) + hit * .7; ctx.globalAlpha = Math.min(1, a); if (w) ctx.drawImage(w, 0, 0); } ctx.restore(); // it does not sit quite true upon the stones
  }
  stepIn('c16a_19', {
    open: true, start(S) { Object.assign(S, { c: 0, n: 0, hit: 0, wet: 0, up: 0 }); HA.silence(90); HA.sfx('glasswater', { vol: .6 }); HA.sfx('splash2', { vol: .3, rate: .6, low: 800 }); },
    guard(S, dt, tap) {
      const was = S.t - dt, at = q => was < q && S.t >= q; S.hit = Math.max(0, S.hit - dt * 3); if (at(DOWN)) HA.sfx('rustle', { vol: .3, rate: .6, low: 900 }); if (at(SHUT)) { HA.sfx('stamp', { vol: 1, rate: .6, low: 1500 }); HA.sfx('clink', { vol: .7, rate: .5, wet: .4 }); shake(3, .35); }
      while (S.c < 4 && S.t > SHUT + COUNT[S.c][1]) { HA.voice(COUNT[S.c][0], { vol: 1, low: 620, wet: .3 }); for (let i = 0; i < 4; i++) HA.sfx('hoof', { at: .5 + i * .24, vol: .45, rate: .7, low: 420 }); S.c++; }
      if (!S.wet && tap && S.t > SHUT + .7) { S.n++; S.hit = 1; HA.sfx('knock1', { vol: 1, rate: .7, wet: .5 }); shake(1.2, .15); if (S.n >= 3 && S.c > 1) S.ask = true; } if (!S.wet && (S.ask && S.t > SHUT + COUNT[S.c - 1][1] + 1.7 || S.t > SHUT + 13)) { S.wet = S.t; HA.voice('g_pa_wet', { vol: 1, low: 760, wet: .3 }); }
      if (S.wet && !S.up && S.t > S.wet + 4.4) { S.up = S.t; HA.sfx('clink', { vol: .4, rate: .6 }); HA.sfx('nb_breath', { vol: .8, at: .5 }); } if (S.up) { const u = S.t - S.up; if (u > 2 && !S.back) { S.back = true; HA.sfx('stamp', { vol: 1, rate: .55, low: 1300 }); shake(3, .35); } if (u > 4.4) { HA.hush = 0; return 'done'; } }
    },
    over(S) {
      const u = S.up ? S.t - S.up : 0; inStage(() => { rect(0, 0, W, 281, '#020203'); if (S.t < SHUT) { above('port/HOST_rest', S.t, 1.85 + S.t * .16); lid(clamp((S.t - DOWN) / (SHUT - DOWN), 0, 1), 0); } else if (u && u < 2) { above('n_landlady', S.t, 1.98 + u * .16); lid(1 - easeOut(clamp(u / .45, 0, 1)) * clamp((2 - u) / .18, 0, 1), 0); } else lid(1, S.hit); });
      const L = COUNT[S.c - 1], fresh = L ? S.t - SHUT - L[1] : 9; told(u ? u > 2 ? 'And was put back again.' : 'It was lifted, to see whether you had done.' : S.wet ? '\u201cNever mind that. It does it in wet weather.\u201d' : S.t < SHUT ? 'She looked into the puddle first. There was somebody in it.' : L && fresh < 1.7 ? `\u201c${L[2]}\u201d` : 'She put a pail over it, and went on with the number of horses.', !S.wet && S.t > SHUT + 1 ? S.n ? 'Knock again' : 'Touch, and knock' : '', S.t < SHUT ? S.t : 9); doors();
    },
    then: sayAgain('c16a_19'),
  });
}
fixed('pail', 'XVI. She put a pail over a little puddle', { cut: 'c16a', line: 'c16a_18' }, { tip: 'Go on from here; and knock' });

{ // The Number of Horses. The horses will not cross it while it boils; and it may now be seen why. And there is somebody walking about with him up stairs
  const b0 = Yard.boil, d0 = Yard.draw; let horse = 0; const on = () => gameIs('pails') && window.__G.state !== 'intro' && window.__G.dbg;
  Yard.boil = (cam, heat, t, only) => {
    b0(cam, heat, t, only); if (!on() || heat < .3) return; const k = ease(clamp((heat - .3) / .55, 0, 1)), P = IMG.n_grip_l, Q = IMG.n_grip_r; if (!P || !Q) return;
    Yard.PUD.forEach(([x, y, r], i) => { if (only !== undefined && only !== i || x - cam < -60 || x - cam > W + 60) return; const X = x - cam, s = .46, w = P.width * s, h = P.height * s, up = h * 1.1 * k, j = Math.sin(t * 9 + i) * .6 * k; ctx.save(); ctx.beginPath(); ctx.rect(X - 60, y - 70, 120, 75); ctx.clip(); ctx.filter = 'brightness(.8) saturate(.7)'; ctx.drawImage(P, X - r * .62 - w * .5 + j, y + 5 - up, w, h); ctx.drawImage(Q, X + r * .5 - w * .5 - j, y + 6 - up * .92, w, h); ctx.restore(); });
  };
  Yard.draw = (cam, t, inside) => d0(cam, t, inside && (() => { if (on() && horse > 0) { const d = window.__G.dbg(), x = cam + (Math.sin(t * .5) > 0 ? 40 : 52) + Math.sin(t * .5) * 8; ctx.save(); ctx.globalAlpha *= clamp(horse, 0, 1); Yard.upstairs('nobody', x, cam, { dir: d.mood === 'walk' ? 'S' : 'E', filter: 'brightness(.55) saturate(.5)' }); ctx.restore(); } inside(); }));
  also('pails', () => { horse = 0; let told_ = 0; return { guard(dt, G) { if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg(); if (d.n >= 2) horse = Math.min(1, horse + dt * .6); if (!told_ && d.mood === 'turn' && d.n >= 1) { told_ = 1; HA.wait(1.6, () => { if (gameIs('pails')) HA.remark('Tom was told to mind his feet, and not to be shaking hands.', 3, 192); }); } return false; } }; });
}
fixed('hands', 'XVI. The Number of Horses: why they will not cross it', { game: 'pails' }, { tip: 'Look at the puddles when they boil; and at the window, from the third horse' });

// ================= XVII. Immediately below =================
FIXED.line.c17a_02C = () => after_('c17a_02C', said('c17a_02C') + .3, () => { HA.sfx('laugh', { vol: .5, low: 900, wet: .3, rate: .9 }); HA.remark('It was a good deal nearer than the parlour. It was under the glass.', 3.6); });
fixed('under', 'XVII. Then she is under the parlour', { cut: 'c17a', line: 'c17a_02C' }, { tip: 'Let her finish, and listen' });
{ // Immediately Below. What is knocked upon, knocks. And at the back of the press there is not only linen
  const i0 = img; img = (n, x, y, o) => i0(n === 'linen' && gameIs('below') && window.__G.dbg && window.__G.dbg().k === 'end' && IMG.n_linen ? 'n_linen' : n, x, y, o);
  also('below', () => { let n = 0, end = 0; return {
    ready(G) { const w = G.win; G.win = s => w.call(G, s && s.replace('there was more linen.', 'there was somebody holding it up.')); },
    guard(dt, G) { if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg(); if (tapped() && d.fl < 2 && (d.k === 'free' || d.k === 'hear')) { n++; HA.sfx('knock1', { at: 1.35, vol: .5 + Math.min(.4, n * .1), rate: .72, low: 700, wet: .4 }); if (n > 2) HA.sfx('knock1', { at: 1.6, vol: .7, rate: .72, low: 700, wet: .4 }); if (n === 3) HA.wait(2, () => { if (gameIs('below')) HA.remark('It knocked back. That was not Lydia.', 2.8, 262); }); } if (d.k === 'end') { if (!end) { HA.silence(6); HA.sfx('nb_breath', { vol: .9, at: .9 }); } if (end < 1.9 && end + dt >= 1.9 && !HA.soft()) HA.shock('n_face', .55, { dark: .5 }); end += dt; } return false; },
  }; });
}
fixed('press', 'XVII. Immediately Below: what knocks back, and who is behind the linen', { game: 'below' }, { tip: 'Touch the floor three times; and win it' });
FIXED.line.c17b_01 = () => slowly('linen', 'n_linen', 1.4, 5.5);
fixed('linen', 'XVII. There was nothing in the press but linen', { cut: 'c17b', line: 'c17b_01' }, { tip: 'Look between the shelves, before you shut it' });

// He pushed a book towards her. The ink was still wet; and there was a good deal of it left
let inky = false; const PRINTS = [];
{
  delete TOUCH.c17b_09; const Z = 2.7, X0 = 0, Y0 = 6, ROWS = [80, 114, 148, 182, 212], hand = (s, y, a, size, dark, cx = 101, wide = 136) => { const f = { size, italic: true, color: dark || '#241a12', shadow: false }, w = Math.min(size, size * wide / measure(s, f)); ctx.save(); ctx.translate(cx, y); ctx.rotate(-.035); txt(s, 0, 0, { ...f, align: 'center', size: w, a }); ctx.restore(); };
  const OLD = [['Jos. Tranter', 'half past eleven', 42], ['Wm. Loveday', 'twenty past nine', 57]]; // those who were before him, and have been there some time
  const entry = () => [KNOWN.name || 'You', theHour()], two = (e, k, y, a, dark) => { const [n, h] = e; hand(n.slice(0, k), y, a, 17, dark); if (k > n.length) hand(h.slice(0, k - n.length), y + 12, a, 11.5, dark); }, len = e => e[0].length + e[1].length;
  stepWhen('c17b_09', () => HA.lineT > said('c17b_09') - .1, {
    start(S) { Object.assign(S, { s: entry(), n: 0, w: 0, rub: 0, k: 'write', kt: 0, idle: 0, sm: [], full: 0 }); HA.silence(90); HA.sfx('page', { vol: .7 }); },
    guard(S, dt) {
      S.kt += dt; const y = ROWS[S.n + 1] || ROWS[4];
      if (S.k === 'write') { if (S.t < 1.6) return; const was = Math.floor(S.w); S.w = Math.min(len(S.s), S.w + dt * (11 + S.n * 7)); if (Math.floor(S.w) > was && Math.floor(S.w) % 5 === 1) HA.sfx('nb_scratch', { vol: .55, to: .5, rate: .9 + HA.rand() * .3 }); if (S.w >= len(S.s)) { S.k = 'rub'; S.kt = S.idle = 0; } return; }
      if (S.k === 'rub') { const h = holding() && inp.y < 276; S.idle += dt; if (h) { S.idle = 0; const v = Math.hypot(inp.x - (S.px || inp.x), inp.y - (S.py || inp.y)); if (Math.abs(inp.y - y + 5) < 30) { S.rub += v / 230 + dt * .05; if (v > 1.5 && S.sm.length < 90) S.sm.push({ x: inp.x, y: clamp(inp.y, y - 13, y + 14), r: 3 + HA.rand() * 5, l: v }); if (v > 6 && HA.t - (S.snd || 0) > .3) { S.snd = HA.t; HA.sfx('rustle', { vol: .35, rate: 1.3 }); } } S.px = inp.x; S.py = inp.y; } else S.px = S.py = 0;
        if (S.rub >= 1 || S.idle > 8) { S.rubbed = (S.rubbed || 0) + (S.rub >= 1 ? 1 : 0); S.n++; S.rub = 0; if (S.n >= 3) { S.k = 'full'; S.kt = 0; HA.sfx('nb_scratch', { vol: 1, to: 2.6, rate: 1.4 }); HA.sfx('nb_heart', { vol: .7 }); } else { S.s = entry(); S.w = 0; S.k = 'write'; S.kt = 0; } } return; }
      if (S.k === 'full') { S.full = clamp(S.kt / 2.2, 0, 1); if (S.kt > 5.6) { inky = true; PRINTS.length = 0; HA.hush = 0; AU.sfx('page', .7); return 'done'; } }
    },
    over(S) {
      const im = IMG.n_ledger, a = clamp(S.t * 2.5, 0, 1); inStage(() => { ctx.globalAlpha = a; rect(0, 0, W, 281, '#150d08'); if (im) ctx.drawImage(im, X0, Y0, im.width * Z, im.height * Z);
        { const g = ctx.createRadialGradient(70, 90, 40, 100, 120, 190); g.addColorStop(0, 'rgba(10,6,4,.05)'); g.addColorStop(1, 'rgba(10,6,4,.66)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 281); }
        for (const [n, h, y] of OLD) hand(n + ', ' + h, y, .46, 11.5, 0, 93, 116); hand('a quarter to four', ROWS[0] + 12, .6 - .5 * S.full, 11.5); hand('George Wickham', ROWS[0], .95 - .7 * S.full, 17); for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(101, 67 + i * 34); ctx.rotate(-.035); rect(-70, 0, 140, .5, '#7a6240', .4); ctx.restore(); }
        for (let i = 0; i < S.n && i < 3; i++) two(S.s, 99, ROWS[i + 1], .12); // what was rubbed out
        for (const q of S.sm) softly(q.x, q.y, q.r * 1.7, q.r * .8, '30,22,16', .2);
        if (S.n < 3) { const s = Math.floor(S.w), y = ROWS[S.n + 1], wet = S.k === 'write' ? 1 : clamp(1 - S.rub, 0, 1); if (s) { two(S.s, s, y, .25 + .75 * wet, '#0c0a10'); if (wet > .4) rect(150, y - 8, 1.4, 1.4, '#dfe6ee', .5 + .4 * Math.sin(HA.t * 3)); } }
        if (S.k === 'full') { const N = KNOWN.name || 'You', c = Math.ceil(S.full * 34); for (let i = 0; i < c; i++) { const y = 46 + (i % 12) * 15, x = [101, 56, 146][Math.floor(i / 12)] + (chance(i, 2) - .5) * 7; ctx.save(); ctx.translate(x, y + (chance(i, 4) - .5) * 5); ctx.rotate((chance(i, 7) - .5) * .16 - .03); txt(N, 0, 0, { align: 'center', size: Math.min(15, 15 * 62 / measure(N, { size: 15, italic: true })), italic: true, color: '#0c0a10', shadow: false, a: .9 }); ctx.restore(); } } });
      const y = ROWS[S.n + 1]; if (S.k === 'rub' && S.kt > .8 && !holding() && S.n < 1) glove(70 + (Math.sin(HA.t * 3) + 1) * 30, y - 2, .95, .7);
      told(S.k === 'full' ? 'It had been entered. There was no occasion to press so hard.' : S.n > 1 ? 'And again. It appeared to be no trouble.' : S.n ? S.rubbed ? 'It was put down again, upon the next line, with the right time.' : 'It was put down again, to be sure of it.' : S.t < 1.6 ? 'There was room under his name for another.' : 'The next was being written as she looked. The ink was still wet.', S.k === 'rub' ? 'Rub it out' : '', S.kt); doors();
    },
    then: () => { HA.remark('It does not come off the fingers.', 3); },
  });
  // and for the rest of the chapter it is upon everything you touch
  const THUMB = (() => { const c = canvasOf(17, 22), g = c.getContext('2d'); for (let y = 0; y < 22; y++) for (let x = 0; x < 17; x++) { const u = (x - 8) / 8, v = (y - 11) / 10.6, r = u * u + v * v; if (r > 1) continue; const w = Math.hypot(u * 8, (v + .12) * 7.4) + Math.sin(y * .5) * .5; if (Math.floor(w * .82) % 2 === 0 && chance(x * 23 + y, 3) > .1) { g.fillStyle = `rgba(14,12,20,${.95 - r * .35})`; g.fillRect(x, y, 1, 1); } } return c; })();
  const SHINE = (() => { const c = canvasOf(17, 22), g = c.getContext('2d'); g.drawImage(THUMB, 0, 0); g.globalCompositeOperation = 'source-in'; const q = g.createLinearGradient(0, 0, 17, 22); q.addColorStop(0, '#c4d0f0'); q.addColorStop(1, '#5c688e'); g.fillStyle = q; g.fillRect(0, 0, 17, 22); return c; })(); // it is wet, and takes the light
  const b1 = FIXED.begin; FIXED.begin = () => { b1(); inky = false; PRINTS.length = 0; };
  let seen = 0; const f0 = fxUpdate; fxUpdate = dt => { if (inky && !OVER && HA.mode === 'cut') { const q = HA.touch; if (q && q.t > seen) { seen = q.t; if (q.y < 280 && !inRect(q.x, q.y, BTNS)) { PRINTS.push({ x: q.x, y: q.y, r: (HA.rand() - .5) * .9, a: Math.max(.3, .95 - PRINTS.length * .05) }); if (PRINTS.length > 22) PRINTS.shift(); } } if (PRINTS.length) { clipFrame(); for (const p of PRINTS) { softly(p.x, p.y, 9, 12, '8,8,14', .75 * p.a); turned(THUMB, p.x + .6, p.y + .8, { rot: p.r, s: 1.1, a: p.a * .9 }); turned(SHINE, p.x, p.y, { rot: p.r, s: 1.1, a: p.a * .25 }); } ctx.restore(); } } f0(dt); };
}
fixed('ink', 'XVII. The ink was still wet', { cut: 'c17b', line: 'c17b_09' }, { tip: 'Let him finish; rub it out; then touch the picture' });

{ // The sky was at no great distance from her face. Two of the stars are farther apart than stars should be; and they shut
  const OF = ['c17b_22', 'c17b_23', 'c17b_24'];
  FIXED.line.c17b_22 = () => HA.act({ dur: 60, quiet: true, behind: 1, start(a) { a.k = 0; HA.sfx('deep', { vol: .5, rate: .6, at: 2 }); }, update(dt, a) { if (!OF.includes(HA.line) || HA.scene !== 'lawn_night') { a.t = 99; return; } a.k = Math.min(1, a.k + dt / 7); a.b = (a.b || 5.5) - dt; if (a.b < -.16) a.b = 3.4 + HA.rand() * 2; if (a.b < 0 && !a.said) { a.said = 1; HA.sfx('nb_breath', { vol: .7 }); } }, draw(a) {
    const f = ghost(), k = a.k, s = 1.5 + k * .3, X = 112, Y = 84 + k * 4, shut = a.b < 0; if (!f || k <= 0) return; ctx.save(); ctx.globalAlpha = .55 * ease(k); softly(X, Y + 4, 34 * s, 46 * s, '6,8,18', .9); ctx.globalAlpha = .24 * ease(clamp(k * 1.5 - .5, 0, 1)); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'brightness(.8)'; ctx.drawImage(f, X - 64 * s, Y - 63 * s, 128 * s, 128 * s); ctx.restore();
    if (!shut) for (const e of [-1, 1]) { const x = X + e * 11.4 * s, y = Y - 5 * s, q = clamp(k * 2, 0, 1); softly(x, y, 9, 9, '190,206,236', .35 * q); rect(x - 1.5, y - 1.5, 3, 3, '#eef4ff', q); rect(x - 4, y - .5, 8, 1, '#cfdcf4', .55 * q); rect(x - .5, y - 4, 1, 8, '#cfdcf4', .55 * q); }
  } });
  FIXED.line.c17b_24 = () => after_('c17b_24', said('c17b_24') + .2, () => HA.remark('She did not say in which direction.', 3));
}
fixed('sky', 'XVII. The sky was not at any great distance', { cut: 'c17b', line: 'c17b_21' }, { tip: 'Look up; then wait, and look at the last two' });

// ================= XVIII. Above a quarter of an hour =================
{ // She was asked to wait. There is a good deal of dust; and a finger is all there is to wipe it with
  const GW = 12, GH = 15, ROOMS = ['qs_day', 'qs_dusk', 'qs_night', 'qs_who', 'qs_night'], SAY = ['She was asked to be so good as to wait.', 'It was not yet a quarter of an hour.', 'Somebody had been in, and lighted a candle.', 'And somebody had sat down.', 'He had only got up to see who it was.'];
  let dust = null; const film = canvasOf(216, 281);
  function dustOf() { if (dust) return dust; dust = canvasOf(216, 281); const g = dust.getContext('2d'); g.fillStyle = '#857a69'; g.fillRect(0, 0, 216, 281); for (let i = 0; i < 9000; i++) { const x = chance(i, 1) * 216, y = chance(i, 2) * 281, w = chance(i, 3); g.fillStyle = w < .4 ? 'rgba(70,62,52,.5)' : w < .8 ? 'rgba(164,152,130,.5)' : 'rgba(196,186,164,.55)'; g.fillRect(Math.floor(x), Math.floor(y), 1, w > .97 ? 2 : 1); } for (let i = 0; i < 40; i++) { const x = chance(i, 5) * 216, y = chance(i, 6) * 281, q = g.createRadialGradient(x, y, 2, x, y, 34); q.addColorStop(0, i % 2 ? 'rgba(60,52,44,.22)' : 'rgba(190,180,158,.18)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 216, 281); } return dust; } // it lies thicker in some places than in others
  const wipe = (S, x0, y0, x, y) => { const g = film.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out'; const d = Math.max(1, Math.hypot(x - x0, y - y0)); for (let q = 0; q <= d; q += 4) { const X = lerp(x0, x, q / d), Y = lerp(y0, y, q / d), e = g.createRadialGradient(X, Y, 9, X, Y, 22); e.addColorStop(0, 'rgba(0,0,0,.95)'); e.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = e; g.fillRect(X - 22, Y - 22, 44, 44); for (let i = 0; i < GW * GH; i++) { const cx = (i % GW + .5) * 18, cy = (Math.floor(i / GW) + .5) * 18.7; if (Math.hypot(cx - X, cy - Y) < 19) S.g[i] = 1; } } g.restore(); };
  const settle = S => { const g = film.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(dustOf(), 0, 0); g.globalCompositeOperation = 'source-over'; S.g = new Uint8Array(GW * GH); S.a = 0; S.auto = 0; S.pass = 0; S.idle = 0; S.px = 0; };
  stepWhen('c18a_12', () => HA.lineT > said('c18a_12') - .1, {
    start(S) { Object.assign(S, { n: 0, end: 0 }); settle(S); HA.silence(120); HA.sfx('doorshut', { vol: .6, low: 1600 }); HA.clockT = 0; },
    guard(S, dt) {
      S.tick = (S.tick || 0) + dt; if (S.tick > 1 && !S.end) { S.tick = 0; HA.sfx('clock', { vol: .3 }); } if (S.end) { S.end += dt; if (S.end > 1.5 && !S.dark) { S.dark = true; HA.sfx('nb_snuff', { vol: .8 }); } if (S.end > 4.8) { HA.hush = 0; return 'done'; } return; }
      S.a = Math.min(1, S.a + dt / 1.5); if (S.a < .75) return; const h = holding() && inp.y < 282; S.idle = h ? 0 : S.idle + dt;
      if (h) { S.auto = 0; const x0 = S.px || inp.x, y0 = S.px ? S.py : inp.y; if (Math.hypot(x0 - inp.x, y0 - inp.y) > .5 || !S.px) { wipe(S, x0, y0, inp.x, inp.y); if (HA.t - (S.snd || 0) > .34) { S.snd = HA.t; HA.sfx('rustle', { vol: .3, rate: 1.2 + HA.rand() * .3 }); } } S.px = inp.x; S.py = inp.y; } else S.px = 0;
      if (S.idle > 7) { const was = S.auto; S.auto += dt; const p = S.pass || 0, at = t => [108 + Math.sin(t * 2.6 + p * 1.9) * 84, clamp(30 + p * 19 + t * 52, 20, 262)]; if (!was) HA.sfx('nb_wet', { vol: .5 }); const [x0, y0] = at(was), [x, y] = at(S.auto); wipe(S, x0, y0, x, y); S.hand = [x, y]; if (S.auto > 4.6) { S.auto = 1e-3; S.pass = p + 1; } } else S.hand = null; // if you will not, it is done for you, from the other side
      const got = S.g.reduce((a, b) => a + b, 0) / S.g.length, need = S.n === 4 ? .34 : .5; if (got > need) { if (S.n === 4) { S.end = .001; if (!HA.soft()) { HA.sfx('nb_shock', { vol: .5, to: .6 }); shake(3, .3); } else HA.sfx('nb_heart', { vol: .8 }); return; } S.w = (S.w || 0) + dt; if (S.w > 1.5 && !h || S.w > 2.6) { S.w = 0; S.n++; settle(S); HA.sfx(S.n === 3 ? 'chairscrape' : S.n === 4 ? 'creakstep' : 'clock', { vol: .6, rate: S.n > 2 ? .8 : 1 }); if (S.n === 4) HA.sfx('nb_breath', { vol: .7, at: .6 }); } }
    },
    over(S) {
      const a = clamp(S.t * 2, 0, 1), im = IMG[ROOMS[S.n]], pv = IMG[ROOMS[S.n - 1]]; inStage(() => { ctx.globalAlpha = a; rect(0, 0, W, 281, '#0b0806'); const k = S.a, near = S.end ? 1 + easeOut(clamp(S.end * 5, 0, 1)) * (HA.soft() ? .08 : .5) : 1; ctx.imageSmoothingEnabled = false; if (im) ctx.drawImage(im, 0, -26, W, H); if (pv && k < .5) { ctx.save(); ctx.globalAlpha = 1 - k * 2; ctx.drawImage(pv, 0, -26, W, H); ctx.restore(); } rect(0, 0, W, 281, '#05060c', .28);
        // he has come to look; and it is still the back of his head
        if (S.n === 4 && k > .5) { const p = IMG.n_sitter, s = 2.2 * near; if (p) { ctx.save(); ctx.filter = 'brightness(.9)'; ctx.drawImage(p, 108 - 46 * s, 58 - (near - 1) * 44, 92 * s, 105 * s); ctx.restore(); } }
        ctx.save(); ctx.globalAlpha *= .93 * k * (S.end ? clamp(1 - S.end * 3, 0, 1) : 1); ctx.drawImage(film, 0, 0); ctx.restore(); dusk('#7e86a4'); if (S.hand && IMG.n_print_l) turned('n_print_l', S.hand[0], S.hand[1], { s: 1.3, a: .8 }); if (S.end > 1.5) rect(0, 0, W, 281, '#020203', clamp((S.end - 1.5) * 9, 0, 1)); });
      const wiped = S.g.reduce((q, b) => q + b, 0) / S.g.length > .2; told(S.end > 1.9 ? 'Mr. Wickham would be up directly.' : S.end ? SAY[4] : S.n && !wiped ? ['', 'There was a little more dust.', 'It settled very quickly in that room.', 'She waited.', 'She was obliged to wait a little longer.'][S.n] : SAY[S.n], S.end || S.a < .75 || wiped ? '' : 'Wipe the glass', S.end ? 9 : S.t); if (!S.n && S.a >= .75 && !wiped && !holding()) glove(80 + (Math.sin(HA.t * 2.6) + 1) * 28, 150, .95, .7); doors();
    },
  });
}
fixed('dust', 'XVIII. Be so good as to wait', { cut: 'c18a', line: 'c18a_12' }, { tip: 'Let her finish; then wipe the glass' });

{ // Above a Quarter of an Hour. There is a visiting card among the things that are played for
  let real = null; const g0 = GAMES.quarter; const cardOf = () => { const w = 57, h = 85, c = canvasOf(w, h), g = c.getContext('2d'), k = IMG.n_card, N = KNOWN.name || 'You'; if (!k) return null; g.imageSmoothingEnabled = false; g.translate(w / 2, h / 2); g.rotate(Math.PI / 2 - .1); g.drawImage(k, -41, -25, 82, 51); g.rotate(-Math.PI / 2 + .1); g.rotate(Math.PI / 2 - .1); let z = 26; g.font = `italic ${z}px Fell`; z = Math.min(26, 26 * 66 / g.measureText(N).width); g.font = `italic ${z}px Fell`; g.fillStyle = '#2a1c10'; g.textAlign = 'center'; g.fillText(N, 0, z * .3); return c; };
  GAMES.quarter = w => { real = real || IMG.qs_purse; const c = cardOf(); IMG.qs_purse = c || real; return g0(w); };
  also('quarter', () => { let s = 0, was = 4; return { guard(dt, G) { if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg(); if (!s && d.n >= 1 && d.k === 'deal' && d.t > 1.2) { s = 1; HA.remark('There is a visiting card among her things. It is yours.', 3.6, 96); HA.sfx('nb_breath', { vol: .4 }); } if (d.things < was) { was = d.things; HA.wait(1.3, () => { if (gameIs('quarter')) HA.remark(['', 'Yours is next.', 'It put the card a little nearer to itself first.', 'It has looked at your card again.'][d.things] || '', 3, 96); }); } return false; } }; });
}
fixed('stake', 'XVIII. Above a Quarter of an Hour: what is played for', { game: 'quarter' }, { tip: 'From the second hand. Look at the far end of the table' });

// He asked for a glass, looked in it a little while
stepWhen('c18b_03', () => HA.lineT > said('c18b_03') - .1, {
  start(S) { Object.assign(S, { k: 0, side: -1, seen: 0, sent: 0, up: 0 }); HA.silence(90); HA.sfx('clink', { vol: .5, rate: .7 }); },
  guard(S, dt, tap) {
    if (S.end) { S.end += dt; if (S.end > 3.6) { HA.hush = 0; return 'done'; } return; } if (S.t < 5) return; const h = holding(); if (h && S.k > .12) { S.k = 0; S.side = -S.side; S.up = -.7; S.sent++; HA.sfx('nb_snuff', { vol: .35 }); } S.up += dt; if (!h && S.up > 0) { if (S.k === 0) HA.sfx('nb_breath', { vol: .3 + S.sent * .2, pan: S.side * .7 }); S.k = Math.min(1, S.k + dt / 3.4); } S.beat = (S.beat || 0) + dt * (1 + S.sent * .2); if (S.beat > 1.1) { S.beat = 0; HA.sfx('nb_heart', { vol: .35 + S.sent * .1 }); } if (S.sent >= 3 && S.k > .8 || S.t > 21) S.end = .001;
  },
  over(S) {
    const im = IMG.rl_glass, a = clamp(S.t * 1.6, 0, 1), f = ghost(); inStage(() => { ctx.globalAlpha = a; rect(0, 0, W, 281, '#000'); const z = 1.5, X = 108 - 108 * z, Y = 140 - 126 * z; ctx.imageSmoothingEnabled = false; if (im) ctx.drawImage(im, X, Y, W * z, H * z); rect(0, 0, W, 281, '#06060c', .5); const g = [X + 39 * z, Y + 58 * z, 137 * z, 136 * z]; rect(...g, '#000', clamp(S.t - .5, 0, 1)); // as black as it can be made, so that it is a looking-glass
      if (f && S.k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(...g); ctx.clip(); const s = .86 + S.sent * .2, q = S.end ? clamp(1 - S.end * 1.5, 0, 1) : 1; ctx.globalAlpha = (.12 + S.sent * .05) * ease(S.k) * q + .02; ctx.drawImage(f, 108 + S.side * (56 - S.sent * 6) - 64 * s, 128 - 60 * s, 128 * s, 128 * s); ctx.restore(); } });
    told(S.end ? 'There was nobody behind you. It was in the glass.' : S.sent > 1 ? 'It had only gone to the other side.' : S.sent ? 'It was very civil, and went away.' : S.t > 9 ? 'There was somebody else who wished to look.' : S.t > 3.4 ? 'So may you. It is a very dark glass. Look over your own shoulder.' : 'He looked in it a little while.', S.end || S.t < 8.4 ? '' : 'Touch, and it will go', S.t); doors();
  },
});
fixed('blackglass', 'XVIII. He asked for a glass', { cut: 'c18b', line: 'c18b_03' }, { tip: 'In the dark. Look at yourself' });

// ================= XIX. The vacant place =================
{ // Everybody who has had some of the partridge. It comes out a little more at every line, and is not remarked upon
  // (at the table nobody is seen near to: there are only the feathers. It is afterwards, in the drawing-room, that one sees whose they were)
  const VIS = [''].concat(DATA.vis.map(v => '_' + v)), made = {}, at = ORDER('c19b'), stageOf = ch => { const l = HA.line; if (HA.mode !== 'cut' || HA.cutId !== 'c19b' || !l) return 0; const n = at(l), q = id => at(id); if (ch === 'BINGLEY') return n > q('c19b_09') ? 3 : n >= q('c19b_08') ? 3 : n >= q('c19b_05') ? 2 : 1; if (ch === 'JANE') return n >= q('c19b_14') ? 3 : n >= q('c19b_12') ? 2 : 1; return 0; };
  const p0 = portrait; portrait = (ch, x, y, o = {}) => { const st = stageOf(ch), sh = st && IMG['n_plume_' + ch]; if (!sh) return p0(ch, x, y, o); const v = '_' + (o.vis || 'rest'), i = Math.max(0, VIS.indexOf(v)), key = `${v}~${st}`; if (!IMG[`port/${ch}${key}`]) { const im = IMG[`port/${ch}${VIS[i]}`] || IMG['port/' + ch]; if (!im) return p0(ch, x, y, o); const c = canvasOf(im.width, im.height), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0); g.drawImage(sh, i * 128, (st - 1) * 128, 128, 128, 0, 0, c.width, c.height); IMG[`port/${ch}${key}`] = c; } return p0(ch, x, y, { ...o, vis: key.slice(1) }); };
  FIXED.line.c19b_01 = () => { after_('c19b_01', 4, () => shedding(60 + HA.rand() * 90, 1)); };
  FIXED.line.c19b_02 = () => { after_('c19b_02', 2.6, () => { shedding(150, 2); HA.sfx('rustle', { vol: .3, rate: 1.4 }); }); };
  FIXED.line.c19b_04 = () => { after_('c19b_04', 1.2, () => { shedding(70, 2); HA.remark('It was agreed to be an excellent bird. Nobody could leave it alone.', 3.6); }); };
  FIXED.line.c19b_08 = () => after_('c19b_08', 1, () => shedding(120, 4));
  FIXED.line.c19b_20 = () => after_('c19b_20', said('c19b_20') + .3, () => { shedding(60, 1); HA.remark('He begged her pardon, and picked it up.', 3); });
}
fixed('partridge', 'XIX. Some more partridge', { cut: 'c19b', line: 'c19b_01' }, { tip: 'Go on from line to line, and look at what comes down' });
fixed('plumage', 'XIX. Those who had some', { cut: 'c19b', line: 'c19b_12' }, { tip: 'Look at Jane; and then at Mr. Bingley' });

{ // The vacant place. There is a card upon it
  const COVERS = [1.2, .82, .5], SAY = ['The vacant place had been laid for somebody. There was a card upon it.', 'There was another under it.', 'And another. Everybody was looking at the plate.', 'It had been a very small bird.'];
  stepIn('c19b_06', {
    open: true, start(S) { Object.assign(S, { n: 0, u: 0, w: 0 }); HA.silence(90); HA.sfx('chairscrape', { vol: .8, rate: .8 }); },
    guard(S, dt, tap) { S.w += dt; if (S.u > 0) { S.u += dt * 1.7; if (S.u >= 1) { S.u = 0; S.n++; S.w = 0; if (S.n === 3) HA.sfx('nb_dead', { vol: .4, to: 1.6 }); } return; } if (S.n < 3) { if (tap && S.t > 1.2 && S.w > .35 || S.w > 8) { S.u = .001; HA.sfx('clink', { vol: .8, rate: .7 + S.n * .25 }); HA.sfx('nb_breath', { vol: .15 + S.n * .2, at: .3 }); } return; }
      if (S.w > 3 && !S.f) { S.f = S.w; HA.sfx('rustle', { vol: .4, rate: 1.5 }); } if (S.w > 9.4) { HA.hush = 0; return 'done'; } },
    over(S) {
      const a = clamp(S.t * 2, 0, 1); inStage(() => { ctx.globalAlpha = a; longTable(20, 1.5); const X = 104, Y = 132 - (1 - easeOut(clamp(S.t / .9, 0, 1))) * 26, N = KNOWN.name || 'You'; rect(0, 0, W, 281, '#05060c', .2);
        softly(X + 3, Y + 9, 84, 82, '8,4,2', .55); turned('so_dish', X, Y, { s: 1.52 }); if (S.n >= 3 || S.n === 2 && S.u > 0) turned(plume(TONES[0]), X + 2, Y + 2, { s: .62, rot: .3 });
        for (let i = 2; i >= S.n; i--) { if (i > S.n && !(i === S.n + 1 && S.u > 0)) continue; const go = i === S.n ? S.u : 0, s = COVERS[i] * (1 + go * .7), y = Y - easeIn(go) * 210; softly(X + 4 + go * 16, Y + 8 + go * 26, 64 * s, 62 * s, '8,4,2', .5 * (1 - go)); turned('so_cloche', X - go * 26, y, { s, rot: -go * .25 }); }
        visiting(165, 236, .72, 1, N, '', clamp(S.t * 2 - .8, 0, 1)); if (S.f) { const t = S.w - S.f; featherAt(120, -20 + t * 46, t, .62, 0); } const g = ctx.createRadialGradient(108, 140, 90, 108, 140, 200); g.addColorStop(0, 'rgba(4,3,6,0)'); g.addColorStop(1, 'rgba(4,3,6,.8)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 281); });
      told(S.f && S.w > 4.6 ? 'That one did not come off the bird. You had been helped already.' : SAY[S.n], S.n < 3 && !S.u && S.t > 1.4 ? 'Lift the cover' : '', S.w); doors();
    },
    then: sayAgain('c19b_06'),
  });
}
fixed('laid', 'XIX. The vacant place', { cut: 'c19b', line: 'c19b_05' }, { tip: 'Look at it, as you are asked; then lift the cover' });

{ // Mr. Bingley Shoots. There is somebody else in the field, who would like to be asked to dinner. Every miss, he comes nearer; and he does not mind being hit
  const AT = [[158, 249, 24], [62, 256, 36], [152, 270, 56], [54, 292, 88], [70, 326, 142]], M = { i: -1, k: 0, y: 0 }; let drawn = false; const i0 = img;
  const him = () => { drawn = true; if (M.i < 0 || !IMG.n_edge) return; const [x, y, h] = AT[M.i], e = IMG.n_edge, w = h * e.width / e.height, a = clamp(M.k, 0, 1); softly(x + 2, y, w * .7, h * .035 + 1, '50,34,14', .5 * a); ctx.save(); ctx.globalAlpha *= a; gent(M.bow > 0 ? 'bow' : M.i === 4 ? 'hat' : '', x, y, h, { filter: `brightness(${lerp(1.05, .8, M.i / 4)})`, flip: x > 108 }); ctx.restore(); };
  img = (n, ...a) => { if (!drawn && typeof n === 'string' && n.startsWith('sg_man') && gameIs('shoot') && window.__G.state !== 'intro') him(); return i0(n, ...a); }; // he stands behind Mr. Bingley, who does not see him
  const t0 = tag; tag = (...a) => { if (!drawn && gameIs('shoot') && window.__G.state !== 'intro') him(); return M.bow > 0 && gameIs('shoot') ? undefined : t0(...a); }; // nor does he stand upon the words; nor they upon him, when he bows
  also('shoot', () => { M.i = -1; M.k = 0; M.bow = 0; let mis = 0, shots = 0, said_ = 0, down = null; return {
    guard(dt, G) { drawn = false; if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg(); M.k = Math.min(1, M.k + dt * 2.2); if (M.bow > 0 && (M.bow -= dt) <= 0) { M.i = Math.max(0, M.i - 1); M.k = 0; } if (tapped() && d.reload <= 0) down = [inp.x + d.off[0], inp.y + d.off[1]];
      if (d.shots > shots) { shots = d.shots; const q = M.i >= 0 && AT[M.i], hit = q && down && Math.abs(down[0] - q[0]) < Math.max(12, q[2] * .16) && down[1] < q[1] + 4 && down[1] > q[1] - q[2] - 8; // he is hit; he takes it very well, and goes back a little
        if (hit) { M.bow = 2.2; HA.sfx('nb_wet', { vol: .5 }); HA.sfx('rustle', { vol: .4, rate: .7, at: .2 }); HA.wait(.4, () => { if (gameIs('shoot')) HA.remark(['He bowed. He did not appear to mind it.', 'He was very much obliged to you.', 'He bowed again. It was a pleasure.'][said_++ % 3], 2.6, 318); }); mis = d.misses; }
        else if (d.misses > mis) { mis = d.misses; HA.wait(.9, () => { if (gameIs('shoot') && M.i < 4 && !(M.bow > 0)) { M.i++; M.k = 0; HA.sfx('drywalk', { vol: .3 + M.i * .12, rate: .7 }); if (M.i === 1) HA.remark('There was somebody in the stubble. He had not been asked.', 3, 318); if (M.i === 4) { HA.sfx('nb_breath', { vol: .9 }); HA.remark('He would be very happy to stay to dinner.', 3, 318); } } }); } } return false; },
  }; });
}
fixed('guest', 'XIX. Mr. Bingley Shoots: somebody else in the field', { game: 'shoot' }, { tip: 'Miss once or twice. Then try to hit him' });

// ================= XX. No promise of the kind =================
// the shadow of an arm and a hand, all in one piece: the sleeve is wider the farther it is from the ground
const ARM = canvasOf(216, 284), WRIST = [[-22, -5], [-23, -7], [-19, -5]];
let LAWN = null; // she who stands on the grass is only the darker for a shadow; the grass is as dark as under the house's own
function stands() { const im = IMG.lc_shade; if (LAWN || !im) return LAWN; LAWN = canvasOf(W, 100); const g = LAWN.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H); const q = g.getImageData(0, 0, W, 100), d = q.data; for (let i = 0; i < d.length; i += 4) { const x = i / 4 % W; d[i + 3] = x > 96 && x < 134 && i / 4 / W > 16 && d[i + 1] - d[i + 2] < 34 ? 150 : 0; } g.putImageData(q, 0, 0); return LAWN; }
function armShade(x, y, s, n, a, r, ink) {
  const g = ARM.getContext('2d'), h = IMG['sd_hand' + n], [p, q] = WRIST[n]; if (!h || a <= 0) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 216, 284); g.imageSmoothingEnabled = false; g.translate(x, y); g.rotate(r || 0); g.scale(s, s); g.drawImage(h, -32, -41); g.fillStyle = '#0a1020';
  g.beginPath(); for (const [i, X, Y] of [[0, p, -40], [1, p - 1, -50], [1, p - 5, -52], [1, p - 9, -120], [1, p - 34, -420], [1, q + 26, -420], [1, q + 6, -120], [1, q + 4, -52], [1, q + 1, -50], [1, q, -40]]) i ? g.lineTo(X, Y) : g.moveTo(X, Y); g.fill(); if (ink) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = ink; g.fillRect(0, 0, 216, 284); const e = stands(); g.globalCompositeOperation = 'destination-out'; if (e) g.drawImage(e, 0, 0); g.globalCompositeOperation = 'source-over'; } ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(ARM, 0, 0); ctx.restore();
}
const SHADE = { on: false, a: 0, x: 108, y: 180, big: null };
{ // The sun is upon the wrong side of things. Your finger has a shadow, and it falls upon the picture; and after it there is another
  const OF = ['c20a', 'c20q', 'c20b'], b1 = FIXED.begin; FIXED.begin = () => { b1(); if (!OF.includes(HA.cutId) || HA.cutId === 'c20a') { SHADE.on = false; SHADE.big = null; SHADE.a = 0; } if (HA.cutId === 'c20b' || HA.cutId === 'c20q') SHADE.on = true; };
  // they lie upon the picture, under the buttons and the people who are speaking; and upon the grass, with the shadow of the house
  const CAST = [], d1 = drawScene; drawScene = (name, tt, o) => { d1(name, tt, o); if (!CAST.length || HA.mode !== 'cut') return; const grass = name === 'lc_shade'; ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); for (const [x, y, s, n, a, r] of CAST) armShade(x, y, s, n, a * (grass ? 1.9 : 1), r, grass ? '#1e3036' : ''); ctx.restore(); };
  const f0 = fxUpdate; fxUpdate = dt => { CAST.length = 0;
    if (SHADE.on && HA.mode === 'cut' && !OVER && !stepped && OF.includes(HA.cutId)) { const S = SHADE, h = inp.down && inp.y < 280 && !inRect(inp.x, inp.y, BTNS); if (S.uninvited > 0) S.uninvited -= dt; if (h) { S.x = inp.x; S.y = inp.y; } S.a = clamp(S.a + dt * (h ? 9 : -2.4), 0, S.big && S.big.got ? .001 : 1);
      const X = x => (x - CAM.x) / CAM.z, Y = y => (y - CAM.y) / CAM.z, arm = (x, y, s, a, n, r) => CAST.push([X(x), Y(y), s, +n.slice(-1), a, r]);
      if (S.uninvited > 0) { const t = 5 - S.uninvited, k = Math.min(1, t / 1.6, (5 - t) / 1.2); arm(120, lerp(-60, 150, ease(clamp(k, 0, 1))), 1.5, .42, 'sd_hand0', .1); }
      if (S.a > .01) arm(S.x + 3, S.y + 4, .95, .42 * S.a, 'sd_hand0', 0);
      if (S.big) { const B = S.big; B.t += dt; if (!B.got) { const tx = h ? S.x : 108, ty = h ? S.y + 10 : 150; B.y = lerp(B.y, ty, Math.min(1, dt * (h ? 1.3 : .35))); B.x = lerp(B.x, tx, Math.min(1, dt * 1.6)); if (h && Math.hypot(B.x - S.x, B.y - S.y - 10) < 20 && B.t > 1) { B.got = .001; HA.sfx('nb_heart', { vol: .9 }); HA.sfx('rustle', { vol: .6, rate: .5 }); HA.remark('It had only wished to take your hand.', 3.2, 236); } } else { B.got += dt; B.y -= dt * (B.got > 1.4 ? 150 : 0); } arm(B.x + 6, B.y, 2.3, .5 * clamp(B.t, 0, 1), 'sd_hand' + (B.got ? B.got > .25 ? 2 : 1 : 0), .06); if (B.y < -190 || B.t > 14 && !B.got) S.big = null; } }
    f0(dt);
  };
  FIXED.line.c20a_02B = () => { SHADE.on = true; after_('c20a_02B', Math.max(2, wordTime('c20a_02B', 'sun')), () => { SHADE.uninvited = 5; HA.sfx('deep', { vol: .4, rate: .7 }); after_('c20a_02B', 3, () => HA.remark('Yours is upon the wrong side, too. Hold your finger on the picture.', 4, 236)); }); };
  FIXED.line.c20b_01 = () => after_('c20b_01', 2.4, () => { SHADE.big = { t: 0, x: 108, y: -110 }; HA.sfx('creakstep', { vol: .5, rate: .5 }); });
}
fixed('handshade', 'XX. The sun was upon the other side', { cut: 'c20a', line: 'c20a_02B' }, { tip: 'Hold your finger on the picture' });
fixed('takes', 'XX. Another hand', { cut: 'c20b', line: 'c20b_01' }, { tip: 'Hold your finger on the picture, and wait' });

{ // The Wrong Side of the Sun. She has a shadow, as people have in the sun. After a while there is another beside it, and nobody beside her
  let two = 0, sil = null; const g0 = Guests.draw, ink = () => { const e = IMG.n_edge; if (sil || !e) return sil; sil = canvasOf(e.width, e.height); const g = sil.getContext('2d'); g.drawImage(e, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0a1020'; g.fillRect(0, 0, sil.width, sil.height); return sil; };
  Guests.draw = (id, x, y, o = {}) => {
    if (id === 'eliz' && o.tall === 62 && gameIs('shadow') && window.__G.state !== 'intro') { const e = ink(), h = 67, w = e ? h * e.width / e.height * 1.15 : 0; ctx.save(); ctx.translate(x, y - 2); ctx.transform(1, 0, .16, -1, 0, 0); ctx.globalAlpha *= .3; ctx.save(); ctx.scale(1, .86); g0('eliz', 0, 0, { ...o, shadow: false, filter: 'brightness(0)' }); ctx.restore(); if (e && two > 0) { ctx.globalAlpha *= ease(clamp(two, 0, 1)); ctx.drawImage(e, lerp(26, 13, clamp(two - 1, 0, 1)) - w / 2, -h, w, h); } ctx.restore(); }
    return g0(id, x, y, o);
  };
  also('shadow', () => { two = 0; let told_ = 0; return { guard(dt, G) { if (G.state !== 'play' || G.paused || !G.dbg) return false; const d = G.dbg(); if (d.i >= 5 || d.lost) two = Math.min(d.i >= 12 || d.lost > 1 ? 2 : 1, two + dt * .4); if (!told_ && two >= 1) { told_ = 1; HA.sfx('nb_breath', { vol: .5 }); HA.remark('One of the two shadows was hers.', 3.2, 152); } return false; } }; });
}
fixed('twoshadows', 'XX. The Wrong Side of the Sun: her shadow, and the other', { game: 'shadow' }, { tip: 'Keep her in the sun for half a minute, and look at the grass before her' });

{ // "And will you promise me?" She has had one answer
  const YES = { x: 14, y: 240, w: 91, h: 33 }, NO = { x: 111, y: 240, w: 91, h: 33 };
  stepIn('c20b_03', {
    open: true, start(S) { S.a = ''; HA.silence(90); HA.sfx('nb_heart', { vol: .6 }); S.v = 0; },
    guard(S, dt, tap) { if (!S.v && S.t > 2.6) { S.v = S.t; HA.voice('c20q_05', { vol: 1 }); } S.beat = (S.beat || 0) + dt; if (S.beat > 1.3 && !S.a) { S.beat = 0; HA.sfx('nb_heart', { vol: .4 }); }
      if (!S.a) { if (S.t > 6) { if (tap && inRect(tap.x, tap.y, YES)) S.a = 'yes'; else if (tap && inRect(tap.x, tap.y, NO)) S.a = 'no'; else if (S.t > 19) S.a = 'none'; if (S.a) { S.at = S.t; KNOWN.stays = 1; KNOWN.save(); HA.sfx(S.a === 'yes' ? 'quill' : 'nb_strike', { vol: .8 }); } } } else if (S.t > S.at + 4.6) { HA.hush = 0; return 'done'; } },
    over(S) {
      const im = IMG['port/LADYC_rest'] || IMG['port/LADYC'], a = clamp(S.t * 1.4, 0, 1), k = ease(clamp(S.t / 12, 0, 1)); inStage(() => { ctx.globalAlpha = a; rect(0, 0, W, 281, '#0d1410'); if (im) { const s = 1.72 + k * .16 + (S.a ? clamp((S.t - S.at) / 4, 0, 1) * .12 : 0); ctx.save(); ctx.filter = 'brightness(.88)'; ctx.drawImage(im, 108 - 64 * s, 118 - 62 * s, 128 * s, 128 * s); ctx.restore(); } const g = ctx.createRadialGradient(108, 118, 60, 108, 118, 168); g.addColorStop(0, 'rgba(6,8,10,0)'); g.addColorStop(1, 'rgba(6,8,10,1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 281); const sh = IMG.lc_shadow; if (sh) { ctx.globalAlpha = a * .62; const y = lerp(270, 60, k); ctx.drawImage(sh, 0, y, W, H); } });
      if (!S.a && S.t > 6) { const t = inp.tap; inp.tap = false; button(YES, 'I PROMISE', { size: 12.5, pulse: true }); button(NO, 'I WILL NOT', { size: 12.5, pulse: true }); inp.tap = t; }
      told(S.a === 'yes' ? 'She was very much obliged to you. She would stay, and see it kept.' : S.a === 'no' ? 'She was in no hurry. She would stay until you did.' : S.a ? 'She did not require it in words. She would stay.' : S.t > 2.6 ? '\u201cAnd will you promise me never to enter into such an engagement?\u201d' : 'She had not quite done. She was not looking at Elizabeth.', !S.a && S.t > 6 ? 'Answer her' : '', S.a ? S.t - S.at : S.t > 2.6 ? S.t - 2.6 : S.t); doors();
    },
    then: sayAgain('c20b_03'),
  });
  // she takes no leave: she is seen to have gone, and has not
  FIXED.line.c20b_04 = () => { HA.act({ dur: 90, quiet: true, behind: 1, update(dt, a) { if (!lineIs('c20b_04')) a.t = 99; }, draw(a) { const k = clamp((a.t - 2.2) / 2.4, 0, 1); if (k) { ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); softly(184, 267, 21, 5, '6,8,10', .55 * k); ctx.globalAlpha = k; Guests.draw('ladyc', 183, 268, { tall: 92, dir: 'S', shadow: false, filter: 'brightness(.72) saturate(.7)' }); } } }); after_('c20b_04', Math.max(4, wordTime('c20b_04', 'London') + .5), () => HA.remark('She had got into it. She had not gone.', 3.4)); };
}
fixed('promise', 'XX. And will you promise me?', { cut: 'c20b', line: 'c20b_03' }, { tip: 'Answer her, or do not' });
fixed('noleave', 'XX. She takes no leave', { cut: 'c20b', line: 'c20b_04' }, { tip: 'Wait a little, and look to the right' });

// ================= after Chapter XX: they have let themselves in =================
function Supper(then) {
  let t = 0, n = 0, u = 0, blink = 0, turn = -1; HA.nextMode = 'supper'; AU.music('none', 1.5); AU.ambience('clock', .4);
  const SAY = ['Supper had been laid in the dining-room. Nobody had ordered it.', 'There were some people in the room already.', 'They had let themselves in. They were all standing.', 'It would not have been civil to sit down before you.', 'Everybody sat down.'];
  const CO = [[[126, 184, 79], [79, 187, 78]], [[126, 184, 79], [79, 187, 78], [158, 208, 92], [188, 236, 112]]], NEAR = [[13, 300, 164], [43, 338, 192], [203, 356, 206]]; // where there is floor to stand upon: beyond the table, and then upon this side of it, each behind a chair
  const next = () => { n++; u = 0; blink = .15; HA.sfx(n === 4 ? 'nb_snuff' : 'nb_heart', { vol: .7 }); if (n === 3) { HA.silence(60); HA.sfx('nb_dead', { vol: .6, to: 2.2 }); } if (n === 4) for (let i = 0; i < 7; i++) HA.sfx('chairscrape', { at: 1 + i * .16, vol: .7, rate: .7 + HA.rand() * .4, pan: (i % 3 - 1) * .8 }); };
  return {
    update(dt) { t += dt; u += dt; blink = Math.max(0, blink - dt); if (turn >= 0) turn += dt; if (n < 4 && (u > 1.5 && tapped() && t > 2.4 || u > 9)) { inp.tap = false; next(); } if (n === 4 && u > 5.4 && u - dt <= 5.4) AU.sfx('page', .7); },
    draw() {
      rect(0, 0, W, H, '#040407'); const a = clamp(t / 1.6, 0, 1), im = IMG.g_place; ctx.save(); ctx.globalAlpha = a; if (n < 4) {
        if (im) ctx.drawImage(im, 0, 0, W, H); const F = { dir: 'S', filter: 'brightness(.5) saturate(.45)' }; if (n > 0) for (const [x, y, h] of CO[Math.min(1, n - 1)]) Guests.draw('nobody', x, y, { ...F, tall: h });
        if (n > 1 && KNOWN.stays) Guests.draw('ladyc', 105, 187, { tall: 76, dir: 'S', filter: 'brightness(.75) saturate(.5)' }); if (n > 0 && IMG.n_supper) { ctx.drawImage(IMG.n_supper, 0, 0, W, H); }
        dusk('#8c94b8'); if (n === 3) NEAR.forEach(([x, y, h], i) => gent(['', 'hat', 'hand'][i], x, y + Math.sin(HA.t * .5 + x) * .5, h, { filter: 'brightness(.6)', flip: i === 2 })); } ctx.restore(); if (blink) rect(0, 0, W, H, '#020204');
      const card = n === 4 && u > 4.8, k = card ? easeOut(clamp((u - 4.8) / .8, 0, 1)) : 0; if (k) visiting(W / 2, lerp(-90, 184, k), 1.5, turn < 0 ? 1 : Math.cos(clamp(turn / .7, 0, 1) * Math.PI), KNOWN.name || 'You', 'Here.');
      const s = card ? turn > .7 ? '' : 'Something was laid at your place.' : SAY[n]; if (s) { const f = { size: 13.5, italic: true }, ls = even(s, 188, f); rect(0, 336, W, 48, '#050507', .84 * a); ls.forEach((l, i) => txt(l, W / 2, (ls.length > 1 ? 355 : 363) + i * 16, { align: 'center', ...f, color: n === 3 ? GOLD : '#eadfc6', halo: true, a: clamp(Math.min(t - 1, n === 4 && !card ? u - 1.4 : u * 3), 0, 1) })); }
      if (n < 4 && u > 2 && t > 3) txt(n === 3 ? 'Sit down' : 'Look again', W / 2, 322, { align: 'center', size: n === 3 ? 15 : 13, sc: true, color: GOLD, halo: true, a: .55 + .4 * Math.sin(t * 4) });
      if (card && turn < 0 && u > 6.2) { txt('Turn it over', W / 2, 296, { align: 'center', size: 13, sc: true, color: GOLD, halo: true, a: .55 + .4 * Math.sin(t * 4) }); if (tapped() || u > 20) { turn = 0; AU.sfx('page', .8); HA.sfx('nb_breath', { vol: 1, at: .5 }); } }
      drawPost(); if (turn > 1.8 && button({ x: W / 2 - 78, y: 326, w: 156, h: 34 }, 'GET UP', { size: 13, pulse: true })) go(then);
    },
  };
}
fixed('supper', 'XX. They have let themselves in', { supper: true }, { tip: 'Between the twentieth chapter and the twenty-first. Sit down' });

// ================= the loose ones: it is in the house =================
LOOSE.push(
  { id: 'counting', name: 'They are counting again', level: 1, kind: 'voice', from: 16, where: ['cut', 'howto', 'result', 'card'], run() { HA.voice('g_pa_one', { vol: 1, low: 800, wet: .4 }); HA.wait(1.7, () => HA.remark('They are counting again. There are no horses here.', 3.2)); }, at: { cut: 'c16b', line: 'c16b_03' } },
  { id: 'overtable', name: 'It is walking about overhead', level: 1, kind: 'sound', from: 17, where: ['cut', 'howto', 'result', 'invite', 'play'], run() { const l = HA.rand() < .5 ? 1 : -1; for (let i = 0; i < 6; i++) HA.sfx('creakstep', { at: i * .75, vol: .35 + i * .06, rate: .72, low: 900, pan: l * (1 - i * .4), wet: .3 }); HA.act({ dur: 6, quiet: true, draw(a) { for (let i = 0; i < 6; i++) { const t = a.t - i * .75; if (t < 0 || t > 1.8) continue; const x = l > 0 ? W - 20 - i * 34 : 20 + i * 34; for (let q = 0; q < 7; q++) rect(x + (chance(q, i) - .5) * 22, t * (22 + chance(q, 3) * 30) - 2, 1, 1.6, '#cfc4ac', .7 * (1 - t / 1.8)); } } }); }, at: { cut: 'c17a', line: 'c17a_03' } },
  { id: 'dusty', name: 'It is some time since anybody was here', level: 1, kind: 'glass', from: 18, where: ['cut', 'howto', 'result', 'card'], run() { const D = 9, P = Array.from({ length: 260 }, () => [HA.rand() * W, HA.rand() ** 2 * 90, HA.rand()]); HA.act({ dur: D, quiet: true, draw(a) { const k = clamp(Math.min(a.t / 5, (D - a.t) / .5), 0, 1); const g = ctx.createLinearGradient(0, H - 90, 0, H); g.addColorStop(0, 'rgba(150,138,116,0)'); g.addColorStop(1, `rgba(150,138,116,${.42 * k})`); ctx.fillStyle = g; ctx.fillRect(0, H - 90, W, 90); for (const [x, y, w] of P) rect(x, H - y, 1, 1, w > .5 ? '#d6ccb4' : '#6a604e', .7 * k); } }); HA.wait(5.4, () => HA.remark('There is dust upon you.', 2.8)); }, at: { cut: 'c18b', line: 'c18b_05' } },
  { id: 'runsout', name: 'A watch, near your ear', level: 1, kind: 'sound', from: 18, where: ['cut', 'howto', 'result', 'invite'], run() { let t = 0, g = .5; for (let i = 0; i < 9; i++) { HA.sfx('clock', { at: t, vol: .5, pan: .85 }); t += g; g *= 1.16; } HA.wait(t + .6, () => { HA.silence(2.4); HA.remark(`It has stopped. It was ${theHour()}.`, 3.2); }); }, at: { cut: 'c18b', line: 'c18b_11' } },
  { id: 'moult', name: 'One of yours', level: 1, kind: 'thing', from: 19, where: ['cut', 'howto', 'result', 'card', 'invite'], when: () => !!IMG.k_shoot, run() { const x = clamp(HA.touch ? HA.touch.x : 108, 30, W - 30); shedding(x, 1, { s: .42, over: true, to: H + 30 }); HA.sfx('rustle', { vol: .25, rate: 1.6 }); if (HA.rand() < .5) HA.wait(2.4, () => HA.remark('You have dropped something.', 2.6)); }, at: { cut: 'c19b', line: 'c19b_15' } },
  { id: 'passes', name: 'A hand goes over the picture', level: 2, kind: 'thing', from: 20, where: ['cut', 'howto', 'result', 'card'], when: () => !!IMG.sd_hand0, run() { const D = 4.2, l = HA.rand() < .5; HA.sfx('nb_breath', { vol: .3 }); HA.act({ dur: D, quiet: true, behind: 2, draw(a) { const k = Math.min(1, a.t / 1.8, (D - a.t) / 1.1), y = lerp(-90, 150, ease(clamp(k, 0, 1))), s = 2, x = l ? 76 : 140; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HA.mode === 'cut' ? 280 : 284); ctx.clip(); armShade(x, y, s, a.t > 2.3 ? 1 : 0, .86, 0); ctx.restore(); } }); }, at: { cut: 'c15b', line: 'c15b_03' } },
);

// dread.js: the great frights, of which every chapter owes one; and a few things that only stand and look
// Everybody in them is a whole figure, on the floor of the room he is in, behind the people who are nearer. See design/NACHT.md, "What every chapter owes"
'use strict';
{
  const way = () => HA.struck && inRect(HA.struck.x, HA.struck.y, BTNS), quiet = a => { if (!a.kept) a.kept = AU.hold(); }, go_on = a => { if (a.kept && !HA.clearing) AU.release(a.kept); a.kept = null; };
  // the story stands still, and whoever is speaking stops, and goes on afterwards from the same word. MENU and SKIP put an end to it at once
  const still = o => { const st = o.start, up = o.update, un = o.undo; return HA.act({ ...o, freeze: true, start(a) { quiet(a); if (st) st.call(a, a); }, update(dt, a) { if (way()) { a.off = true; a.after = null; a.t = a.dur; return; } if (up) up.call(a, dt, a); }, undo(a) { HA.hush = 0; go_on(a); if (un) un.call(a, a); } }); };
  // the floor of each room: a far place, one half way, and one very near. x, where his feet are, how tall he is there
  const N_ = [108, 376, 268], tea = [[92, 180, 76], [48, 198, 92], N_], grass = [[70, 256, 26], [100, 278, 62], N_], parsonage = [[168, 208, 88], [126, 252, 134], N_], FLOOR = HA.floors = {
    longbourn_drawing: [[112, 158, 64], [146, 218, 112], N_], longbourn_evening: [[136, 180, 78], [150, 220, 112], N_], netherfield_drawing: [[140, 204, 84], [176, 226, 108], N_], longbourn_breakfast: tea, longbourn_dining: tea, gracechurch: [[88, 182, 76], [36, 214, 104], N_], lucas_room: [[88, 186, 80], [40, 226, 114], N_],
    assembly_carpet: [[104, 168, 56], [100, 222, 108], N_], library: [[122, 207, 84], [28, 232, 120], N_], library_night: [[122, 207, 84], [28, 232, 120], N_], hunsford: parsonage, hunsford_e: parsonage, char_room: [[110, 246, 128], [108, 276, 158], N_], grosvenor: [[30, 186, 76], [88, 246, 128], N_],
    pem_ball: [[64, 178, 42], [108, 262, 76], N_], mrsb_room: [[190, 214, 100], [110, 270, 148], N_], hs_grove: [[170, 198, 50], [104, 268, 118], N_], lane: [[60, 198, 50], [100, 262, 116], N_], shrubbery: grass, longbourn_spring: [[150, 188, 84], [142, 222, 114], N_], lawn_night: grass, stubble: [[100, 250, 24], [104, 272, 60], N_],
    harringtons: [[123, 172, 72], [92, 184, 86], N_], rosings_room: [[96, 172, 70], [122, 244, 124], N_], meryton: [[128, 184, 40], [140, 236, 90], N_], phillips_party: [[96, 186, 78], [24, 214, 104], N_],
  };
  const floor = () => HA.mode === 'cut' && !HA.swap[HA.scene] && FLOOR[HA.scene];
  const OPEN = ['pem_ball', 'assembly_carpet', 'stubble', 'shrubbery', 'lawn_night'], small = () => { Comer.make(); return Comer.small.length > 0; };
  const stand = (q, o = {}) => { const [x, y, h] = q; Comer.draw(h, x - 107, y - Comer.feet(h), { still: true, ...o }); };
  const inRoom = f => { const c = CAM; ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.z, c.z); f(); ctx.restore(); }; // he stands in the picture, and moves with it
  const last = (pic, sec, say) => () => HA.shock(pic, sec, { say });
  HA.atGlass = () => { if (!IMG.n_atglass && IMG.n_peep) { const c = IMG.n_atglass = canvasOf(W, H), g = c.getContext('2d'); g.fillStyle = '#040406'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.drawImage(IMG.n_peep, -84, 8, 384, 384); } return 'n_atglass'; };

  // ---------- the lights go out; and every time there is a light, he is nearer. A touch strikes a light ----------
  const nearer = () => { const F = floor(), q = { on: true, n: -1 };
    HA.act({ dur: 60, quiet: true, behind: 1, draw(b) { if (!q.on) { b.t = 99; return; } if (q.n >= 0 && F[q.n]) inRoom(() => stand(F[q.n])); } });
    still({ dur: 60, name: 'nearer', k: 0, u: 0, st: 'out', start() { HA.silence(30); HA.sfx('nb_snuff', { vol: 1 }); }, update(dt, a) { a.u += dt; const to = s => { a.st = s; a.u = 0; };
        if (a.st === 'out') { a.k = Math.min(1, a.k + dt * 9); if (a.u > .5 && HA.struck || a.u > (q.n < 0 ? 1.5 : 1.15)) { if (q.n >= 2) { q.on = false; a.t = a.dur; return; } q.n++; to('lit'); HA.sfx('nb_strike', { vol: .22, rate: 2.2, to: .3 }); if (q.n) HA.sfx('nb_breath', { vol: .35 + q.n * .25, to: 1.4 }); HA.sfx('nb_heart', { vol: .5 + .2 * q.n, rate: 1 + .2 * q.n }); } }
        else { a.k = Math.max(0, a.k - dt * 12); if (a.u > (q.n > 1 ? .75 : 1.25) || a.u > .45 && HA.struck) { to('out'); a.k = 1; HA.sfx('nb_snuff', { vol: .9 }); } } },
      undo() { q.on = false; }, draw(a) { rect(-4, -4, W + 8, H + 8, '#030407', a.st === 'lit' ? lerp(.26, 1, a.k) : a.k); }, after: last(HA.pick(['n_face', 'n_face2']), .62, 'The candles were lit again. It was agreed to have been the draught.') }); };

  // ---------- he is at the far end of the room; and he runs ----------
  const runs = () => { const F = floor(), q = { on: true, at: F[0], ph: 0, run: false };
    HA.act({ dur: 60, quiet: true, behind: 1, draw(b) { if (!q.on) { b.t = 99; return; } if (!q.front) inRoom(() => stand(q.at, { still: !q.run, run: true, ph: q.ph })); } });
    still({ dur: 60, name: 'runs', n: 0, start() { HA.silence(20); HA.dimTo = .3; }, update(dt, a) { const T = 1.5, u = clamp((a.t - T) / 1.25, 0, 1); if (u > 0) { q.run = true; const z = u * u, A = F[0], B = [W / 2, 470, 420], h = 1 / lerp(1 / A[2], 1 / B[2], ease(u)), k = (h - A[2]) / (B[2] - A[2]); q.at = [lerp(A[0], B[0], k), lerp(A[1], B[1], k), h]; q.ph += dt * 2.6; q.front = z > .72; if (a.t > T + a.n * .165 && u < 1) { a.n++; HA.sfx('creakstep', { vol: .35 + .65 * u, rate: 1.1, low: 1800 + 3000 * u }); shake(.6 + 2 * u, .1); } if (u >= 1) a.t = a.dur; } },
      undo() { q.on = false; HA.dimTo = 0; }, draw() { if (q.front) stand(q.at, { still: false, run: true, ph: q.ph }); }, after: last('n_face2', .55, 'He had been told that there was dancing.') }); };

  // the marks of two hands, wet: the dots of them filled in
  const palms = {}; const palm = n => { const im = IMG[n]; if (!palms[n] && im) { const c = palms[n] = canvasOf(im.width + 2, im.height + 2), g = c.getContext('2d'); g.globalAlpha = .5; for (const [x, y] of [[0, 1], [1, 0], [2, 1], [1, 2]]) g.drawImage(im, x, y); g.globalAlpha = 1; g.drawImage(im, 1, 1); } return palms[n]; };

  // ---------- hands upon the glass, from within, nearer and nearer to where yours was ----------
  const slap = () => { const t = HA.touch || { x: W / 2, y: 190 }, tx = clamp(t.x, 46, W - 46), ty = clamp(t.y, 70, H - 70), P = [], AT = [0, .95, 1.55, 1.9, 2.12, 2.32]; AT.forEach((at, i) => { const r = lerp(150, 14, i / (AT.length - 1)), w = i * 2.3 + (tx > W / 2 ? Math.PI : 0); P.push({ at: at + .5, x: clamp(tx + Math.cos(w) * r, 26, W - 26), y: clamp(ty + Math.sin(w) * r, 40, H - 40), r: ((i * 7) % 5 - 2) * .16, l: i % 2 }); });
    still({ dur: 4.3, name: 'slap', n: 0, start() { HA.silence(5); HA.sfx('nb_dead', { vol: .8, to: 4 }); }, update(dt, a) { while (a.n < P.length && a.t >= P[a.n].at) { const p = P[a.n++]; HA.sfx('knock1', { vol: 1, rate: 1.25 - a.n * .05, pan: (p.x - W / 2) / W }); HA.sfx('nb_heart', { vol: .8, rate: 1.4 }); shake(1.6 + a.n * .4, .16); HA.buzz(45); } if (a.t > 3 && !a.b) { a.b = 1; HA.sfx('nb_breath', { vol: .8, to: 1.2 }); } },
      draw(a) { rect(-4, -4, W + 8, H + 8, '#04060a', clamp(a.t * 2, 0, .5)); for (const p of P) if (a.t >= p.at) { const im = palm(p.l ? 'n_print_r' : 'n_print_l'), u = a.t - p.at, s = 1.6 + .5 * Math.max(0, 1 - u * 14); if (!im) continue; ctx.save(); ctx.filter = 'brightness(1.7)'; ctx.globalAlpha = .8; ctx.translate(p.x, p.y + Math.max(0, u - .4) * 2.4); ctx.rotate(p.r); ctx.scale(-1, 1); ctx.drawImage(im, -im.width / 2 * s, -im.height * .55 * s, im.width * s, im.height * s); ctx.restore(); } if (a.t > 3.4) rect(-4, -4, W + 8, H + 8, '#020204', clamp((a.t - 3.4) * 3, 0, .94)); }, after: () => HA.shock(HA.atGlass(), .7, { say: HA.pick(['The glass was found to be quite clean, upon this side.', 'A servant was desired to wipe it. It would not be wiped.']) }) }); };

  // a full page face, with no corners to it, so that it can come from somewhere
  let loose = null; const cornerless = () => { if (!loose && IMG.n_face2) { const c = canvasOf(W, H), g = c.getContext('2d'); g.drawImage(IMG.n_face2, 0, 0, W, H); g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, H / W * .94, 0, 0); const q = g.createRadialGradient(W / 2, W * .53, W * .3, W / 2, W * .53, W * .5); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); loose = c; } return loose; };

  // ---------- whoever is speaking leaves off, and has no face; and then has one ----------
  const lunge = () => { const d = HA.drawn.speaker, X = d.x + 48, Y = d.y + 40; still({ dur: 2.05, name: 'lunge', start() { HA.silence(3.4); if (HA.has('speaker', 'blank')) HA.faces.speaker = 'blank'; HA.sfx('nb_dead', { vol: 1, to: 2 }); HA.dimTo = .3; }, undo() { delete HA.faces.speaker; HA.dimTo = 0; }, draw(a) { const u = clamp((a.t - 1.83) / .22, 0, 1), im = cornerless(); if (u <= 0 || !im) return; const k = u * u, w = lerp(34, W * 1.04, k), h = w * H / W; rect(-4, -4, W + 8, H + 8, '#000', k); ctx.drawImage(im, lerp(X, W / 2, k) - w / 2, lerp(Y, H / 2, k) - h / 2, w, h); }, after: last('n_face2', .6, 'Everybody was very civil about it.') }); };

  // ---------- one is told not to ----------
  const down = () => { HA.remark(HA.pick(['Do not look down.', 'There is something under your thumb.']), 2.5, 60); HA.sfx('nb_scratch', { vol: .5, low: 1800, at: .5, to: 1.6 }); still({ dur: 3.1, name: 'down', p: HA.pick(['n_face', 'n_face2']), start() { HA.silence(5); }, draw(a) { const u = clamp((a.t - 2.9) / .2, 0, 1), im = IMG[a.p]; rect(-4, -4, W + 8, H + 8, '#04050a', .3 * clamp(a.t * 2, 0, 1)); if (u && im) ctx.drawImage(im, -4, H * (1 - easeOut(u)), W + 8, H + 14); }, after(a) { HA.shock(a.p, .6, { say: 'You had been told.' }); } }); };

  // ---------- there is a head behind whoever is listening. It is best not touched ----------
  const over = () => { const d = HA.drawn.listener, L = d.x < W / 2, X = L ? d.x + 32 : d.x - 60, Y = 156, pic = HA.pick(['n_peep', 'n_maid']), l = HA.line; HA.act({ dur: 11, name: 'over', quiet: true, behind: 1, k: 0, start() { HA.sfx('nb_breath', { vol: .4, low: 1500 }); HA.trap = (x, y) => { if (inRect(x, y, { x: X + 14, y: Y, w: 96, h: 116 }) && !HA.soft()) { HA.trap = null; HA.shock(pic === 'n_maid' ? 'n_face2' : HA.atGlass(), .6, { say: 'It did not like to be pointed at.' }); this.t = 99; return true; } return false; }; }, undo() { HA.trap = null; },
      update(dt, a) { const lives = HA.mode === 'cut' && ['listener', 'speaker'].some(w => { const q = HA.drawn[w]; return q && q.x === d.x && HA.t - q.t < .2; }); a.k = clamp(a.k + dt * (a.t < 8 && lives ? .7 : -2.5), 0, 1); if (a.t > 1 && !a.k) a.t = 99; }, draw(a) { const im = IMG[pic]; if (!im || !a.k) return; ctx.globalAlpha *= clamp(a.k * 2, 0, 1); ctx.filter = 'brightness(.66) saturate(.7)'; ctx.drawImage(im, X, Y + (1 - ease(a.k)) * 90, 124, 124); } }); };

  // ---------- they are all here. They are gone ----------
  const crowd = () => { const F = floor(), q = { on: true, show: false }, [A, B] = F, far_ = [A, [A[0] - 26, A[1] + 3, A[2] * 1.03], [A[0] + 27, A[1] + 5, A[2] * 1.05], B, [clamp(W - B[0] + 8, 24, 194), B[1] + 6, B[2] * 1.05]].sort((a, b) => a[1] - b[1]);
    HA.act({ dur: 30, quiet: true, behind: 1, draw(b) { if (!q.on) { b.t = 99; return; } if (q.show) inRoom(() => far_.forEach(p => stand(p))); } });
    still({ dur: 3.7, name: 'crowd', start() { HA.silence(4); HA.sfx('nb_snuff', { vol: 1 }); }, update(dt, a) { q.show = a.t > 1 && a.t < 3; if (q.show && !a.b) { a.b = 1; HA.sfx('nb_dead', { vol: 1, to: 2 }); } }, undo() { q.on = false; }, draw(a) { rect(-4, -4, W + 8, H + 8, '#030407', a.t < 1 ? clamp(a.t * 9, 0, 1) : a.t < 3 ? .3 : 1 - clamp((a.t - 3.4) * 4, 0, 1)); }, after() { HA.remark('It was only the gentlemen, for the cards.', 3); } }); };

  // ---------- in the dark, one after another, they open their eyes ----------
  let lids = null; const eyes = () => { if (!lids && IMG.n_peep) { const c = canvasOf(48, 18), g = c.getContext('2d'), z = canvasOf(128, 128), y = z.getContext('2d'); y.drawImage(IMG.n_peep, 0, 0); const s = y.getImageData(40, 52, 48, 18), o = g.createImageData(48, 18); for (let i = 0; i < s.data.length; i += 4) { const x = i / 4 % 48, y_ = i / 192 | 0; for (const X of [11, 37.5]) if (((x - X) / 5.6) ** 2 + ((y_ - 8) / 4.2) ** 2 < 1) for (let k = 0; k < 4; k++) o.data[i + k] = s.data[i + k]; } g.putImageData(o, 0, 0); lids = c; } return lids; };
  const watch = () => { const im = eyes(), P = []; for (let i = 0; i < 9; i++) P.push([lerp(30, 186, ((i * 5) % 9) / 8), lerp(54, 330, i / 8) + ((i * 3) % 4) * 6, .55 + ((i * 7) % 5) * .16, .9 + i * .27]); still({ dur: 5.4, name: 'watch', n: 0, start() { HA.silence(6); HA.sfx('nb_snuff', { vol: 1 }); HA.sfx('whisper', { vol: .6, pan: [-.8, .8], at: 1.6 }); }, update(dt, a) { while (a.n < P.length && a.t > P[a.n][3]) { a.n++; HA.sfx('ui_tap', { vol: .22, rate: .5 }); } },
      draw(a) { rect(-4, -4, W + 8, H + 8, '#020203', a.t > 4.9 ? clamp((5.4 - a.t) * 4, 0, 1) : clamp(a.t * 8, 0, 1)); if (!im || a.t > 4.7) return; P.forEach(([x, y, s, at], i) => { const u = a.t - at; if (u < 0) return; const k = clamp(u * 5, 0, 1), wink = a.t > 4 && a.t < 4.12 ? .1 : 1; ctx.globalAlpha = .9; ctx.drawImage(im, x - 24 * s, y - 9 * s * k * wink, 48 * s, 18 * s * k * wink); }); }, after() { HA.remark('They had been there all the evening.', 3); } }); };

  // ---------- and what is being said is not what was being said ----------
  const says = () => { const T = ['Look at me.', 'Not at the words.'], who = HA.drawn.speaker.ch; still({ dur: 5, name: 'says', start() { HA.silence(5.4); if (HA.has('speaker', 'blank')) HA.faces.speaker = 'blank'; else if (HA.has('speaker')) HA.faces.speaker = 'stare'; if (HA.has('listener')) HA.faces.listener = 'stare'; HA.stitch(SAYINGS.look, { vol: 1, rate: .76, low: 2600, wet: .3, at: .7 }); }, undo() { delete HA.faces.speaker; delete HA.faces.listener; }, update(dt, a) { if (a.t > 3 && !a.b) { a.b = 1; HA.sfx('nb_breath', { vol: 1, pan: far(), to: 1.8 }); } },
      draw(a) { box(4.01, 280, W - 8, H - 286, { fill: '#0c0907' }); txt(NAMES[who] || who, 13, 294, { size: 11, sc: true, color: GOLD }); if (a.t > .7) txt(T[0], 13, 311, { size: 13, color: INK }); if (a.t > 2.9) txt(T[1], 13, 326.6, { size: 13, color: INK }); } }); };

  const HERE = { where: ['cut'], when: () => !!floor() && small() }, faced = who => { const d = HA.drawn[who]; return !!d && HA.t - d.t < .1; };
  LOOSE.push(
    { id: 'nearer', name: 'The lights go out, and he is nearer', level: 3, kind: 'shock', from: 1, ...HERE, run: nearer, at: { cut: 'c1a', line: 'c1a_04' } },
    { id: 'runs', name: 'He runs', level: 3, kind: 'shock', from: 2, ...HERE, run: runs, at: { cut: 'c2m', line: 'c2a_10' } },
    { id: 'slap', name: 'Hands upon the glass', level: 3, kind: 'shock', from: 1, where: ['cut', 'howto', 'result', 'card'], run: slap, at: { cut: 'c3b', line: 'c3b_03' } },
    { id: 'lunge', name: 'Whoever is speaking leaves off', level: 3, kind: 'shock', from: 2, where: ['cut'], when: () => faced('speaker') && HA.has('speaker', 'blank'), run: lunge, at: { cut: 'c1a', line: 'c1a_05' } },
    { id: 'down', name: 'Do not look down', level: 3, kind: 'shock', from: 2, where: ['cut', 'howto', 'result'], run: down, at: { cut: 'c3a', line: 'c3a_05' } },
    { id: 'over', name: 'A head behind whoever is listening. Touch it', level: 2, kind: 'face', from: 1, where: ['cut'], when: () => faced('listener'), run: over, at: { cut: 'c3a', line: 'c3a_02' } },
    { id: 'crowd', name: 'They are all here', level: 2, kind: 'figure', from: 2, where: ['cut'], when: () => !!floor() && OPEN.includes(HA.scene) && small(), run: crowd, at: { cut: 'c22a', line: 'c22a_10' } },
    { id: 'watch', name: 'In the dark they open their eyes', level: 2, kind: 'dark', from: 1, where: ['cut', 'howto', 'result', 'card'], run: watch, at: { cut: 'c1a', line: 'c1a_05' } },
    { id: 'says', name: '\u201cNot at the words.\u201d', level: 2, kind: 'portrait', from: 2, where: ['cut'], when: () => faced('speaker') && HA.has('speaker', 'blank'), run: says, at: { cut: 'c1a', line: 'c1a_05' } },
  );
  // ---------- what was only heard, or only said, is seen afterwards: and not twice running in the same way ----------
  let last_ = ''; HA.glimpse = () => { const cut = HA.mode === 'cut', F = floor(), can = ['edge', 'peep']; if (cut && F && small()) can.push('far', 'near', 'far', 'near'); if (cut && HA.has('listener')) can.push('stare'); if (!cut && HA.mode !== 'game') can.push('edge'); const how = HA.pick(can.filter(c => c !== last_)); last_ = how;
    if (how === 'edge') return HA.edge(1.5); if (how === 'peep') return HA.peep(2.4, { img: HA.pick(['n_peep', 'n_maid']) });
    if (how === 'stare') return HA.act({ dur: 2.2, start() { HA.faces.listener = 'stare'; if (HA.has('speaker')) HA.faces.speaker = 'stare'; HA.sfx('nb_dead', { vol: .6, to: 2 }); }, undo() { delete HA.faces.listener; delete HA.faces.speaker; } });
    const q = F[how === 'near' ? 1 : 0]; HA.sfx('nb_snuff', { vol: .8 }); HA.act({ dur: .16, draw() { rect(-4, -4, W + 8, H + 8, '#030407'); } }); return HA.act({ dur: 2.1, behind: 1, start() { HA.dimTo = .22; }, undo() { HA.dimTo = 0; }, draw(a) { ctx.globalAlpha *= clamp((2.1 - a.t) * 6, 0, 1); inRoom(() => stand(q)); } }); };
  for (const [id, at] of [['situp', 3.4], ['late', 3], ['step', 2.6], ['tally', 2.6], ['score', 2.4], ['counting', 3.6], ['overtable', 4.6], ['stillasks', 4.2], ['strokes', 4], ['runsout', 5], ['dusty', 6.8], ['saltby', 6]]) { const m = LOOSE.find(m => m.id === id); if (!m) throw Error('no moment ' + id); const was = m.run; m.level = 2; m.run = () => { was(); HA.wait(at, () => HA.glimpse()); }; }
}

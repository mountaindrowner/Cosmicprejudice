// Chapter VIII: Sitting Up. Charlotte is seven-and-twenty, and till she is married to-morrow she may be called for (Chapter I). She will be gone from home: her sister Maria must be told how the cake is made, and writing keeps her awake. Hold to write it out; when the light under the door goes, let go and keep still.
// A pen holds about a line of ink. The inkstand is on the table: it is best gone to while the thing is still on the stairs, for at the door it hears glass.
'use strict';
GAMES.sitting = onWin => {
  const LINES = ['For Maria. The plum cake.', 'Flour, two pounds, well dried.', 'Currants, one pound, washed.', 'Eight eggs, and beat them.', 'Butter. Do not be sparing.', 'Brandy, and some for the cook.', 'Sugar, three quarters of a pound.'];
  const DOOR = { x: 69, w: 78, y: 215 }, KNOB = { x: 83, y: 142 }, LEN = 104, INK = { x: 12, y: 198, w: 80, h: 56, at: [57, 226] }, PEN = 27; // PEN: letters to a dip
  const inInk = (x, y) => x > INK.x && x < INK.x + INK.w && y > INK.y && y < INK.y + INK.h; let ink = 1, dip = 0, onInk = false, dryT = 0, dips = 0;
  const OTHER = [['Only Sir William, snoring.', 'snore', .5, 1], ['Only an owl.', 'owl', .5, 1], ['Only Maria, turning over.', 'rustle', .5, 1], ['Only somebody\u2019s dog.', 'dog', .4, 1]]; // each with a sound of its own, and none of them at all like a step
  let line = 0, n = 0, speed = 0, v = null, next = 3.2, visits = 0, sus = 0, still = 0, other = null, otherIn = 6, turn = 0, idle = 0, last = false, done = 0, quillT = 0, heard = rint(0, 3), steps = 0, rel = 0, was = false, extra = 0; let ease = 0; const C = Chat(), lim = () => LEN + extra + ease;
  // it has been well brought up, and has found that asking sometimes answers
  const ASKS = { 3: 'Charlotte? It is only Mama.', 5: 'Might I trouble you for a little sugar?', last: 'There is no hurry, my dear.' };
  const cfg = {
    id: 'sitting', title: 'Sitting Up', music: 'night', amb: 'clock', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'You are Charlotte, and marry to-morrow. To-night is the last night you can be called for, and something is trying the doors. Write out a cake for your sister Maria, to keep awake.', rows: [
      [(x, y, t) => { rect(x - 20, y + 1, 40, 18, '#d9c9a4'); const n = Math.floor((t * 9) % 26); for (let i = 0; i < 2; i++) rect(x - 15, y + 7 + i * 6, clamp(n - i * 14, 0, 12) * 2.4, 1, '#4a3826'); const i = n < 14 ? 0 : 1; img('st_quill', x - 16 + (n - i * 14) * 2.2, y - 24 + i * 6 + Math.sin(t * 20), { s: .6 }); }, 'HOLD your finger down to write.'],
      [(x, y, t) => { const im = IMG.st_room, k = im.width / W; ctx.drawImage(im, 20 * k, 200 * k, 62 * k, 55 * k, x - 25, y - 22, 50, 44); tapping(x + 2, y + 2, t); }, 'When the pen is DRY, TAP the INKSTAND.'],
      [(x, y, t) => { const im = IMG.st_room, k = im.width / W; ctx.drawImage(im, 78 * k, 186 * k, 60 * k, 53 * k, x - 25, y - 22, 50, 44); rect(x - 25, y + 1, 50, 3.5, '#ffcf7a'); const s = Math.sin(t * 1.3) * 5; for (const o of [-10, 4]) rect(x + s + o, y, 7, 5, '#0a0706'); }, 'FEET under the door? LET GO. Keep still until they leave.'],
    ] },
    hint: 'Dip the pen while the STEPS are still on the stairs. When FEET show, let go and wait.',
    winText: 'Charlotte waited till it was quiet, and went on with the quantity of sugar. By daylight Maria had a very good plum cake, on paper, and nobody had been asleep.',
    score: { hi: true, marks: [30, 46], how: 'write until it is at the very door, then start again at once.', get: G => { const s = Math.max(0, Math.round(lim() - G.t)); return { v: s, text: `${s} seconds of candle to spare` }; } },
    near: () => `She had got as far as line ${line + 1} of ${LINES.length}.`,
    init(G) { ease = (G.kind - 1) * 60; G.dbg = () => ({ ink, dip, INK, v: v && v.k, vt: v && v.t, line, n, sus, last, left: lim() - G.t, near: v && v.k === 'near' ? v.t / v.dur : 0 }); },
    start(G) { if (G.kind > 1) return; next = 7.5; C.say('CHAR', 'If I stop writing, Eliza, I shall fall asleep.'); C.say('ELIZ', 'Then pray do not stop.'); },
    update(G, dt) {
      C.update(dt); if (v && C.busy()) C.clear(); const press = inp.down && inp.grace <= 0, atInk = press && inInk(inp.sx, inp.sy), hold = press && !atInk, there = v && v.k === 'there';
      // the inkstand: a touch upon it, and the pen goes over and comes back full
      if (atInk && !onInk && dip <= 0 && !done) { dip = .55; dips++; AU.sfx('clink', .3, 1.7); if (there) { sus += .3; shake(.8, .15); pop('It heard the inkstand.', W / 2, 196, '#ffb09a', 1.05); } } onInk = atInk;
      if (dip > 0 && (dip -= dt) <= 0) { ink = 1; dryT = 0; } turn = lerp(turn, there && v.last ? 1 : 0, Math.min(1, dt * (there ? 1.1 : 5)));
      idle = hold || v ? 0 : idle + dt;
      if (done) { done += dt; if (done > 1.4) G.win(); return; }
      if (G.t > lim()) return G.fail('The candle went out a line too soon. They sat the rest of the night by the light under the door, which was not always there.');
      if (was && !hold && v && v.k === 'near') rel = v.t / v.dur; if (hold) rel = 0; was = hold;
      // the visitor
      if (!v) { next -= dt * (hold ? 1 : .55); if (!last && (next <= 0 || line === LINES.length - 1 && n > 8)) { const L = line === LINES.length - 1 && n > 8; last = L; // after the last of them it is quiet, and she goes on with the sugar
         visits++; other = null; otherIn = Math.max(otherIn, 7); v = { k: 'near', t: 0, dur: L ? 1.8 : visits === 1 ? 2.9 : visits === 2 ? 2.2 : lerp(1.9, 1.15, clamp(visits / 8, 0, 1)) * rnd(.85, 1.2), side: Math.random() < .5 ? -1 : 1, stay: L ? 4.8 : ASKS[visits] ? 3.9 : rnd(1.5, 3.1), last: L, ask: L ? ASKS.last : ASKS[visits] }; steps = 0; } }
      else {
        v.t += dt;
        if (v.k === 'near') { const q = v.t / v.dur * 3; if (q >= steps && steps < 3) { AU.sfx('bootstep', .5 + steps * .22, 1 - steps * .06); shake(.3 + steps * .2, .1); steps++; } } // three steps, each nearer than the last
        if (v.k === 'near' && v.t >= v.dur) { v.k = 'there'; v.t = 0; still = 0; AU.music('none', .3); AU.sfx('deep', .5); if (v.last) AU.sfx('drycrack', .5, .6); if (rel > .62) { extra += 2; cheer('Just in time!', W / 2, 300, 4); pop('Two more seconds of candle', W / 2, 326, GOLD, 1.05); } rel = 0; }
        else if (v.k === 'there') {
          still += dt; if (v.ask && !v.said && v.t > .7) { v.said = v.t; sayLine(v.ask); }
          if (hold) { if (still > .4) { sus += dt * (visits < 3 ? .7 : 1.15) / G.kind; quillT += dt; if (Math.random() < dt * 6) { AU.sfx('knock1', .3, .6); shake(.7, .15); } } }
          else if (inp.tap && !inInk(inp.sx, inp.sy)) sus += .12;
          if (sus >= 1) return G.fail('It heard the pen. It tried the door, found that somebody was sitting up, and came in to keep them company.');
          if (v.t >= v.stay) { v.k = 'gone'; v.t = 0; AU.sfx('bootstep', .5, .9); G.after(.45, () => AU.sfx('bootstep', .25, .85)); AU.music('night', 1); cheer(v.last ? 'It was quiet.' : visits === 3 ? 'It was not her Mama.' : pick(['It has gone down again.', 'Not a page stirred.', 'It was only asking.', 'They might go on.']), W / 2, 84, Math.min(6, visits - 1)); sus = Math.max(0, sus - .3); }
        } else if (v.k === 'gone' && v.t > .5) { v = null; next = lerp(4.6, 2.6, clamp(visits / 8, 0, 1)) * rnd(.65, 1.3); }
      }
      // what is only the house
      otherIn -= dt; if (otherIn <= 0 && !v) { otherIn = rnd(6, 10); const o = OTHER[heard++ % OTHER.length]; other = { s: o[0], t: 0 }; AU.sfx(o[1], o[2], o[3]); } if (other) { other.t += dt; if (other.t > 2.6) other = null; }
      // the pen
      if (hold && !(there && still <= .4)) {
        if (dip > 0) { }
        else if (ink <= 0) { if (!dryT) AU.sfx('quill', .25, .55); dryT += dt; quillT += dt * .6; } // it scratches, and leaves nothing
        else if (!(v && v.k === 'there')) {
          speed = Math.min(1, speed + dt / 2.6); const c0 = Math.floor(n), dn = lerp(4.6, 11.7, speed) * dt; n += dn; ink = Math.max(0, ink - dn / PEN); quillT += dt * (1 + speed);
          if (Math.floor(n / 4) !== Math.floor(c0 / 4)) AU.sfx('quill', .3 + speed * .2, .9 + speed * .35);
          if (n >= LINES[line].length) { n = 0; line++; G.learned(); AU.sfx('page', .4); if (line >= LINES.length) { line = LINES.length; done = .01; grand('The quantity of sugar', 'three quarters of a pound.'); return; } cheer(['', 'The flour.', 'The currants.', 'The eggs.', 'The butter.', 'The brandy.'][line - 1] || '', W / 2, 250, line - 1); }
        }
      } else { speed = Math.max(0, speed - dt * 3); }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), there = v && v.k === 'there', near = v && v.k === 'near' ? v.t / v.dur : 0, gone = v && v.k === 'gone' ? 1 - v.t / .5 : 0, dread = there ? 1 : Math.max(near * near * .5, gone * .6);
      img(Live.get('st_room', t), 0, 0);
      // somebody has left a light on the landing
      const sx = there ? 0 : v && v.k === 'near' ? (1 - near) * v.side * 60 : v && v.k === 'gone' ? -(1 - gone) * v.side * 60 : 999, br = 1 - .72 * dread;
      ctx.save(); ctx.beginPath(); ctx.rect(DOOR.x, DOOR.y - 1, DOOR.w, 4); ctx.clip(); rect(DOOR.x, DOOR.y - 1, DOOR.w, 4, '#ffcf7a', br); rect(DOOR.x, DOOR.y - 1, DOOR.w, 1, '#fff0c0', br);
      if (sx < 900) for (const [o, w] of [[-13, 11], [6, 11]].concat(visits > 4 ? [[-1, 5]] : [])) rect(DOOR.x + DOOR.w / 2 + sx + o, DOOR.y - 2, w, 6, '#0a0706', .96); ctx.restore();
      { const g = ctx.createLinearGradient(0, DOOR.y + 2, 0, DOOR.y + 18); g.addColorStop(0, `rgba(255,190,100,${.42 * br})`); g.addColorStop(1, 'rgba(255,190,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(DOOR.x, DOOR.y + 2); ctx.lineTo(DOOR.x + DOOR.w, DOOR.y + 2); ctx.lineTo(DOOR.x + DOOR.w + 12, DOOR.y + 18); ctx.lineTo(DOOR.x - 12, DOOR.y + 18); ctx.fill(); }
      // the handle
      if (IMG.st_handle) { ctx.save(); ctx.translate(KNOB.x, KNOB.y); ctx.rotate((there ? (v.last ? turn * 1.05 : Math.max(0, sus - .2) * .5 + Math.sin(t * 34) * .03 * sus) : 0)); img('st_handle', HANDLE.x, HANDLE.y, { s: HANDLE.s }); ctx.restore(); }
      // what is written
      const shown = LINES.slice(Math.max(0, line - 4), line).concat(line < LINES.length ? [LINES[line].slice(0, Math.floor(n))] : []); let ex = 73, ey = 262;
      shown.forEach((l, i) => { const y = 262 + i * 10, x = 75 - i * 2.6, g = { size: 5.3 + i * .32, italic: true }; txt(l, x, y, { ...g, color: '#2e2014', shadow: false }); ex = x + measure(l, g); ey = y; });
      const wob = inp.down && G.state === 'play' && !(there) && dip <= 0 ? 1 : 0, du = dip > 0 ? Math.sin(clamp(1 - dip / .55, 0, 1) * Math.PI) : 0; // over to the inkstand, and back
      if (IMG.st_quill) img('st_quill', lerp(ex, INK.at[0], du) + Math.sin(quillT * 22) * 1.2 * wob + QUILL.x, lerp(ey, INK.at[1], du) + Math.cos(quillT * 26) * .9 * wob + QUILL.y, { s: QUILL.s });
      // the candle: how much of it is left, and how it leans away from the door
      const left = clamp((lim() - G.t) / LEN, 0, 1); rect(0, 0, W, H, '#05040a', .1 + .42 * dread + .22 * (1 - left)); { const cx = 178, cy = 202, r = lerp(150, 78, dread) * (.75 + .25 * left) * (1 + .03 * Math.sin(t * 12)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r); g.addColorStop(0, 'rgba(255,170,70,.34)'); g.addColorStop(1, 'rgba(255,150,50,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (G.state !== 'play' && G.state !== 'win') return;
      // the line in hand, large
      if (line < LINES.length) { const f = { size: Math.min(14.5, 14.5 * 184 / measure(LINES[line], { size: 14.5, italic: true })), italic: true }, l = LINES[line], x = W / 2 - measure(l, f) / 2; box(6, 338, W - 12, 38); txt(l, x, 362, { ...f, color: '#a3927a' }); txt(l.slice(0, Math.floor(n)), x, 362, { ...f, color: '#ffe6b0' });
        txt('Ink', 13, 349.5, { size: 8.5, color: ink > .18 ? '#b8a888' : '#ffb09a' }); rect(29, 344.5, 42, 4, '#0c0806'); rect(29.5, 345, 41 * ink, 3, ink > .18 ? '#7a8ec8' : '#e0563c'); } // how much is in the pen
      if (C.now) C.draw(8, 34, W - 16);
      meter(8, 12, 70, left, 'Candle', { back: true, labelColor: '#e0d2b4', size: 9 }); count(`Line ${Math.min(line + 1, LINES.length)} of ${LINES.length}`, 88);
      if (there && (still < 1.6 || inp.down)) alarm(inp.down ? 'LET GO!' : 'Good. Keep still.', 34, inp.down ? {} : { fill: '#3a2a16', color: '#ffe0a0' });
      else if (v && v.k === 'near') alarm(visits < 3 ? 'STEPS on the stairs! LET GO at the door.' : 'Steps on the stairs!', 34, { fill: '#5a3a10', color: '#ffe8c0' });
      else if (other) tag(other.s + (heard < 9 ? ' Keep writing.' : ''), W / 2, 48, { size: 12.5, color: '#cfe0b4', a: clamp(Math.min(other.t * 4, (2.6 - other.t) * 3), 0, 1) });
      if (there && v.said) { const a = clamp(Math.min((v.t - v.said) * 4, (v.stay - v.t) * 3), 0, 1); wrap('\u201c' + v.ask + '\u201d', 170, { size: 13.5, italic: true }).forEach((l, i) => txt(l, DOOR.x + DOOR.w / 2 + Math.sin(t * 2 + i) * .8, 172 + i * 16, { align: 'center', size: 13.5, italic: true, color: '#cfe0d4', halo: true, a })); }
      if (sus > .02) { rect(DOOR.x, 226, DOOR.w, 3, '#000', .6); rect(DOOR.x, 226, DOOR.w * sus, 3, '#d0503c'); }
      if (ink <= 0 && dip <= 0 && !done && !there) { const p = .5 + .5 * Math.sin(t * 8); ctx.save(); ctx.strokeStyle = '#ffd070'; ctx.globalAlpha = .6 + .4 * p; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(INK.at[0] - 4, INK.at[1] + 2, 30 + p * 2, 20 + p * 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); tag('The pen is DRY. TAP the inkstand.', W / 2, 190, { size: 12.5, color: '#ffd27a' }); if (!inp.down || dryT > 1.2) coach('tap', INK.at[0] - 2, INK.at[1] + 6); }
      else if (!v && !done && !inp.down && (G.teach || idle > 1.6)) { coach('tap', W / 2, 296); tag('HOLD to write', W / 2, 332, { size: 13, color: '#ffd27a' }); }
    },
  };
  const HANDLE = { x: -4, y: -3.6, s: .62 }, QUILL = { x: -1, y: -34, s: .7 };
  return MiniGame(cfg, onWin);
};

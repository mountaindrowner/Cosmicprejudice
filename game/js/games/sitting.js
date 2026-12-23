// Chapter VIII: Sitting Up. Hold to write out Maria's receipt; when the light under the door goes, let go and keep still.
'use strict';
GAMES.sitting = onWin => {
  const LINES = ['A Very Good Plum Cake, for Maria.', 'Take two pounds of flour, well dried.', 'Currants one pound, washed and picked over.', 'Eight eggs. Leave out half the whites.', 'Butter one pound. It is no time to be sparing.', 'A little brandy, and a little for the cook.', 'Of sugar, three quarters of a pound.'];
  const DOOR = { x: 69, w: 78, y: 215 }, KNOB = { x: 83, y: 142 }, LEN = 95;
  const OTHER = ['Sir William is snoring.', 'An owl.', 'Maria turns over.', 'The clock on the stairs clears its throat.', 'Somebody\u2019s dog.'];
  let line = 0, n = 0, speed = 0, v = null, next = 3.2, visits = 0, sus = 0, still = 0, other = null, otherIn = 6, turn = 0, last = false, done = 0, quillT = 0, rel = 0, was = false, extra = 0; const lim = () => LEN + extra;
  // it has been well brought up, and has found that asking sometimes answers
  const ASKS = { 3: 'Charlotte? It is only Mama.', 5: 'Might I trouble you for a little sugar?', last: 'There is no hurry, my dear.' };
  const total = LINES.reduce((s, l) => s + l.length, 0), written = () => LINES.slice(0, line).reduce((s, l) => s + l.length, 0) + n;
  const cfg = {
    id: 'sitting', title: 'Sitting Up', music: 'night', amb: 'clock', pauseAt: [W - 16, 4], composureBar: false,
    tips: ['Charlotte is writing out a receipt for her sister. HOLD your finger down to write. The longer you hold, the faster she goes.', 'Watch the light under the DOOR. When something stands in it, LET GO, and keep perfectly still until it has gone, whatever it may say.', 'Finish the receipt before the candle burns out.'],
    winText: 'Charlotte waited till it was quiet, and went on with the quantity of sugar. By daylight there was a very good plum cake, on paper.',
    score: { hi: true, marks: [32, 50], how: 'write until it is at the very door, and take up the pen again at once.', get: G => { const s = Math.max(0, Math.round(lim() - G.t)); return { v: s, text: `${s} seconds of candle to spare` }; } },
    near: () => `She had got as far as line ${line + 1} of ${LINES.length}.`,
    init(G) { G.dbg = () => ({ v: v && v.k, vt: v && v.t, line, n, sus, last, left: lim() - G.t, near: v && v.k === 'near' ? v.t / v.dur : 0 }); },
    update(G, dt) {
      const hold = inp.down && inp.grace <= 0, there = v && v.k === 'there'; turn = lerp(turn, there && v.last ? 1 : 0, Math.min(1, dt * (there ? 1.1 : 5)));
      if (done) { done += dt; if (done > 1.4) G.win(); return; }
      if (G.t > lim()) return G.fail('The candle went out a line too soon. They sat the rest of the night by the light under the door, which was not always there.');
      if (was && !hold && v && v.k === 'near') rel = v.t / v.dur; if (hold) rel = 0; was = hold;
      // the visitor
      if (!v) { next -= dt * (hold ? 1 : .55); if (next <= 0 || (last === false && line === LINES.length - 1 && n > 10)) { const L = line === LINES.length - 1 && n > 10; last = last || L; visits++; v = { k: 'near', t: 0, dur: L ? 1.5 : lerp(1.5, .85, clamp(visits / 8, 0, 1)) * rnd(.85, 1.2), side: Math.random() < .5 ? -1 : 1, stay: L ? 4.8 : ASKS[visits] ? 3.9 : rnd(1.5, 3.1), last: L, ask: L ? ASKS.last : ASKS[visits] }; AU.sfx('creakstep', .8, rnd(.8, 1)); } }
      else {
        v.t += dt;
        if (v.k === 'near' && v.t >= v.dur) { v.k = 'there'; v.t = 0; still = 0; AU.music('none', .3); AU.sfx('deep', .5); if (v.last) AU.sfx('drycrack', .5, .6); if (rel > .62) { extra += 2; cheer('To the very last letter!', W / 2, 300, 4); pop('two more seconds of candle', W / 2, 318, GOLD, .9); } rel = 0; }
        else if (v.k === 'there') {
          still += dt; if (v.ask && !v.said && v.t > .7) { v.said = v.t; sayLine(v.ask); }
          if (hold) { if (still > .28) { sus += dt * (visits < 3 ? .8 : 1.35); quillT += dt; if (Math.random() < dt * 6) { AU.sfx('knock1', .3, .6); shake(.7, .15); } } }
          else if (inp.tap) sus += .12;
          if (sus >= 1) return G.fail('It heard the pen. It tried the door, found that somebody was sitting up, and came in to keep them company.');
          if (v.t >= v.stay) { v.k = 'gone'; v.t = 0; AU.sfx('creakstep', .5, .75); AU.music('night', 1); cheer(v.last ? 'It was quiet.' : visits === 3 ? 'It was not her Mama.' : pick(['It has gone down again.', 'Not a page stirred.', 'It was only asking.', 'They might go on.']), W / 2, 84, Math.min(6, visits - 1)); sus = Math.max(0, sus - .3); }
        } else if (v.k === 'gone' && v.t > .5) { v = null; next = lerp(4.6, 2.6, clamp(visits / 8, 0, 1)) * rnd(.65, 1.3); }
      }
      // what is only the house
      otherIn -= dt; if (otherIn <= 0) { otherIn = rnd(6, 10); other = { s: pick(OTHER), t: 0 }; AU.sfx(pick(['hush', 'rustle', 'creakstep']), .35, rnd(1.1, 1.4)); } if (other) { other.t += dt; if (other.t > 1.8) other = null; }
      // the pen
      if (hold && !(there && still <= .28)) {
        if (!(v && v.k === 'there')) {
          speed = Math.min(1, speed + dt / 2.6); const c0 = Math.floor(n); n += lerp(6.5, 16.5, speed) * dt; quillT += dt * (1 + speed);
          if (Math.floor(n / 6) !== Math.floor(c0 / 6)) AU.sfx('quill', .3 + speed * .2, .9 + speed * .35);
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
      shown.forEach((l, i) => { const y = 262 + i * 10, x = 73 - i * 2.6; txt(l, x, y, { size: 4.9, italic: true, color: '#3a2a1a', shadow: false }); ex = x + measure(l, { size: 4.9, italic: true }); ey = y; });
      const wob = inp.down && G.state === 'play' && !(there) ? 1 : 0; if (IMG.st_quill) img('st_quill', ex + Math.sin(quillT * 22) * 1.2 * wob + QUILL.x, ey + Math.cos(quillT * 26) * .9 * wob + QUILL.y, { s: QUILL.s });
      // the candle: how much of it is left, and how it leans away from the door
      const left = clamp((lim() - G.t) / LEN, 0, 1); rect(0, 0, W, H, '#05040a', .1 + .42 * dread + .22 * (1 - left)); { const cx = 178, cy = 202, r = lerp(150, 78, dread) * (.75 + .25 * left) * (1 + .03 * Math.sin(t * 12)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r); g.addColorStop(0, 'rgba(255,170,70,.34)'); g.addColorStop(1, 'rgba(255,150,50,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (G.state !== 'play' && G.state !== 'win') return;
      // the line in hand, large
      if (line < LINES.length) { const f = { size: 11.5, italic: true }, L = wrap(LINES[line], 176, f); box(10, 336, W - 20, 40); let k = Math.floor(n); L.forEach((l, i) => { const y = 353 + i * 14 + (L.length === 1 ? 6 : 0), x = W / 2 - measure(l, f) / 2, a = l.slice(0, Math.max(0, k)); txt(l, x, y, { ...f, color: '#6d5f48' }); txt(a, x, y, { ...f, color: '#ffe6b0' }); k -= l.length + 1; }); }
      meter(8, 12, 74, left, 'Candle', { back: true, labelColor: '#e0d2b4' }); txt(`line ${Math.min(line + 1, LINES.length)} of ${LINES.length}`, 92, 14, { size: 7.5, italic: true, color: DIM, halo: true });
      if (there) { const b = .5 + .5 * Math.sin(t * 9); if (still < .9 || inp.down) { rect(0, 40, W, 22, '#5a140c', .8 + .15 * b); txt(inp.down ? 'LET GO. Keep still.' : 'Keep still.', W / 2, 55, { align: 'center', size: 12, italic: true, color: '#ffe0d0' }); } }
      else if (v && v.k === 'near') tag('Somebody is on the stairs.', W / 2, 54, { size: 9.5, a: clamp(near * 4, 0, 1) });
      else if (other) tag(other.s, W / 2, 54, { size: 8.5, color: DIM, a: clamp(Math.min(other.t * 4, (1.8 - other.t) * 3), 0, 1) });
      if (there && v.said) { const a = clamp(Math.min((v.t - v.said) * 4, (v.stay - v.t) * 3), 0, 1); wrap('\u201c' + v.ask + '\u201d', 150, { size: 11, italic: true }).forEach((l, i) => txt(l, DOOR.x + DOOR.w / 2 + Math.sin(t * 2 + i) * .8, 176 + i * 14, { align: 'center', size: 11, italic: true, color: '#cfe0d4', halo: true, a })); }
      if (sus > .02) { rect(DOOR.x, 226, DOOR.w, 3, '#000', .6); rect(DOOR.x, 226, DOOR.w * sus, 3, '#d0503c'); }
      if (G.teach && !v && !inp.down) { coach('tap', W / 2, 290); tag('Hold to write', W / 2, 328, { size: 9.5, color: GOLD }); }
    },
  };
  const HANDLE = { x: -4, y: -3.6, s: .62 }, QUILL = { x: -1, y: -34, s: .7 };
  return MiniGame(cfg, onWin);
};

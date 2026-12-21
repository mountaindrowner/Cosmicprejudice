// Chapter 5: Original Readings. Hold the candle close to read what was printed under the ink.
// Tap every altered direction to copy the original for Mary, before Mr. Collins comes down.
'use strict';
GAMES.devotions = onWin => {
  // [numeral, words... ] a word wrapped in [] was scratched out; ink = what was written over it
  const ENTRIES = [
    { n: 'I', text: 'His place is laid first at every table, and cleared last.' },
    { n: 'II', text: 'When he is heard beneath the floor, the family shall [speak of other things].', ink: 'be silent and attend' },
    { n: 'III', text: '[He cannot abide laughter.]', ink: 'He is never to be laughed at.' },
    { n: 'IV', text: 'A lady distinguished by the ribbon may be called for. Marriage puts an end to the claim.' },
    { n: 'V', text: 'A debt may be discharged [by a friend] until the first new moon after the introduction of a substitute.', ink: 'An encouragement to interference.' },
    { n: 'VI', text: 'No stranger from below may sit down at table until a guest has introduced him [and the family has asked him to stay].', ink: 'or he has introduced himself' },
  ];
  const PX = 12, PY = 52, PW = W - 24, TX = PX + 22, TW = PW - 30, FS = 8.4, LH = 10.2;
  const LEN = 55, COLLINS = 26;
  let cx = W / 2, cy = 200, laid = false, copied = 0, toCopy = ENTRIES.filter(e => e.ink).length, said = false, stepT = 0;

  // lay out the words of every entry once the fonts are ready
  function layout() {
    let y = PY + 46;
    for (const e of ENTRIES) {
      const toks = []; let scr = false;
      for (let w of e.text.split(' ')) {
        let s0 = scr;
        if (w.startsWith('[')) { scr = true; s0 = true; w = w.slice(1); }
        let end = false; if (w.includes(']')) { w = w.replace(']', ''); end = true; }
        toks.push({ w, s: scr || s0 }); if (end) scr = false;
      }
      let x = TX, line = 0; e.words = [];
      const o = { size: FS };
      for (const tk of toks) {
        const ww = measure(tk.w, o), sp = measure(' ', o);
        if (x + ww > TX + TW && x > TX) { x = TX; line++; }
        e.words.push({ ...tk, x, y: y + line * LH, ww });
        x += ww + sp;
      }
      e.y0 = y - LH + 1; e.lines = line + 1;
      e.y1 = y + line * LH + (e.ink ? LH + 2 : 2);
      if (e.ink) e.inkY = y + (line + 1) * LH;
      e.cyc = (e.y0 + e.y1) / 2; e.done = false; e.flash = 0;
      y = e.y1 + 11;
    }
    laid = true;
  }
  function lightAt(x, y) { const d = Math.hypot(x - cx, (y - cy) * 1.3); return clamp(1.25 - d / 46, 0, 1); }

  const cfg = {
    id: 'devotions', title: 'Original Readings', music: 'night', amb: 'fire',
    tips: ['Several of the directions were altered in ink. Mary wishes to copy out what the book said before.',
      'DRAG the candle over the page. Hold it over a scratched passage to read the print beneath.',
      'Then TAP that direction to copy the original. Leave the unaltered ones alone. Mr. Collins will want his book back.'],
    winText: 'There. That is what it said before.',
    composureBar: false,
    init() { },
    update(G, dt) {
      if (!laid) layout();
      if (inp.down) { cx = lerp(cx, clamp(inp.x, 10, W - 10), 1 - Math.pow(.000001, dt)); cy = lerp(cy, clamp(inp.y - 18, 40, H - 40), 1 - Math.pow(.000001, dt)); }
      for (const e of ENTRIES) {
        e.flash = Math.max(0, e.flash - dt);
        // reading: the print under the scratches must be held in the light a moment
        if (e.ink && !e.done) {
          let L = 0; for (const wd of e.words) if (wd.s) L = Math.max(L, lightAt(wd.x + wd.ww / 2, wd.y - 3));
          e.read = clamp((e.read || 0) + (L > .45 ? dt / .6 : -dt * .5), 0, 1);
        }
      }
      if (tapped()) {
        const tx = inp.x, ty = inp.y;
        for (const e of ENTRIES) {
          if (ty < e.y0 - 3 || ty > e.y1 + 3 || e.done) continue;
          if (!e.ink) { G.t += 5; e.flash = .8; e.bad = true; AU.sfx('ui_bad', .6); pop('That direction was never altered.', W / 2, e.y0 - 2, '#a04030'); break; }
          if ((e.read || 0) < 1) { pop('Hold the candle to it first.', W / 2, e.y0 - 2, '#6a4a30'); break; }
          e.done = true; e.flash = .8; e.bad = false; copied++; AU.sfx('quill', .9); AU.sfx('page', .4);
          pop('Copied.', W / 2, e.y0 - 2, '#4a3010');
          if (copied >= toCopy) { G.win(); setTimeout(() => AU.say('g_mary_thanks'), 400); }
          break;
        }
      }
      if (!said && G.t > COLLINS) { said = true; AU.say('g_collins_coming'); AU.sfx('stairs', .6); }
      if (said) { stepT -= dt; if (stepT <= 0) { AU.sfx('creakstep', .25 + (G.t - COLLINS) / (LEN - COLLINS) * .6, .9); stepT = Math.max(.7, 2.6 - (G.t - COLLINS) * .1); } }
      if (G.t >= LEN) G.fail('Mr. Collins came down for his Devotions.');
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      if (!laid) layout();
      drawScene('mary_desk', t * .3);
      rect(0, 0, W, H, '#000', .45);
      // the book's page
      paper(PX, PY, PW, H - PY - 46);
      ctx.save(); ctx.globalAlpha = .12; for (let i = 0; i < 6; i++) rect(PX + rnd(PW), PY + rnd(H - PY - 46), 1, 1, '#5a3a1a'); ctx.restore();
      txt('DIRECTIONS', W / 2, PY + 15, { align: 'center', size: 11, sc: true, color: '#2a1a0c', shadow: false });
      txt('for the Reception of the Patron in Private Families', W / 2, PY + 26, { align: 'center', size: 7, italic: true, color: '#3a2a18', shadow: false });
      rect(W / 2 - 30, PY + 31, 60, .5, '#3a2a18');
      for (const e of ENTRIES) {
        const done = e.done;
        if (e.flash > 0) rect(PX + 4, e.y0 - 2, PW - 8, e.y1 - e.y0 + 4, e.bad ? '#a04030' : '#c9a46a', e.flash * .35);
        txt(e.n + '.', TX - 4, e.words[0].y, { align: 'right', size: FS, sc: true, color: '#2a1a0c', shadow: false });
        for (const wd of e.words) {
          if (!wd.s) { txt(wd.w, wd.x, wd.y, { size: FS, color: '#24160a', shadow: false }); continue; }
          // scratched print: faint unless lit or restored
          const L = done ? 1 : Math.max(lightAt(wd.x + wd.ww / 2, wd.y - 3), e.read || 0);
          txt(wd.w, wd.x, wd.y, { size: FS, color: done ? '#5a2a08' : '#24160a', shadow: false, a: .1 + .9 * L });
          if (!done) {
            ctx.save(); ctx.strokeStyle = 'rgba(20,12,8,.85)'; ctx.lineWidth = .9; ctx.beginPath();
            for (let k = 0; k < 3; k++) { ctx.moveTo(wd.x - 1, wd.y - 2 - k * 1.3 + Math.sin(wd.x + k) * .6); ctx.lineTo(wd.x + wd.ww + 1, wd.y - 2.6 - k * 1.1 + Math.cos(wd.x * 2 + k) * .6); }
            ctx.stroke(); ctx.restore();
          } else rect(wd.x, wd.y + 1, wd.ww + 2, .5, '#8a5a20');
        }
        if (e.ink) {
          if (!done && e.read >= 1) txt('read: tap to copy', TX + TW, e.inkY, { align: 'right', size: 6, sc: true, color: '#7a5020', shadow: false, a: .6 + .4 * Math.sin(t * 5) });
          if (!done) txt('^ ' + e.ink, TX + 8, e.inkY, { size: FS + .3, italic: true, color: '#14243a', shadow: false, a: .85 });
          else txt('restored', TX + TW, e.inkY, { align: 'right', size: 6, sc: true, color: '#7a5020', shadow: false });
        }
      }
      // the candle's light: everything else is dim
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 80);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.55, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(6,4,2,.8)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const fl = .85 + .15 * Math.sin(t * 8) * Math.sin(t * 3.3);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, 34); g2.addColorStop(0, `rgba(255,170,80,${.16 * fl})`); g2.addColorStop(1, 'rgba(255,170,80,0)');
      ctx.fillStyle = g2; ctx.fillRect(cx - 40, cy - 40, 80, 80); ctx.restore();
      img('candle', cx - 8, cy + 6, { s: .5 });
      if (G.state === 'play') {
        // the stairs: time until Mr. Collins
        const left = clamp(1 - G.t / LEN, 0, 1);
        meter(8, 12, 70, left, 'Before he comes down', { color: left < .3 ? '#c0503c' : GOLD });
        meter(W - 78, 12, 70, copied / toCopy, 'Copied', { color: GOLD });
        txt(said ? 'Someone is on the stairs.' : 'Drag the candle. Tap what was altered.', W / 2, H - 22, { align: 'center', size: 8, italic: true, color: said ? '#e0b090' : DIM });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

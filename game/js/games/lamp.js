// Chapter X: A Lamp for Miss de Bourgh. Across the lane she sits up by herself. Callers come for her in the dark; anybody who finds himself in a good light recollects an engagement.
'use strict';
GAMES.lamp = onWin => {
  const WIN = { x: 113, y: 82 }, LAMP = { x: 108, y: 376 }, LEN = 72, IDS = ['gent1b', 'lady1c', 'nobody', 'lady3b', 'gent2b', 'mrslong', 'harrington', 'lady4', 'gent3b'].filter(i => Guests.ids.includes(i));
  // how each of them pays his call. hat: comes back for something. pair: two together. first: she is engaged to him, and he does not go for a glance
  const PLAN = { 7: 'hat', 11: 'pair', 15: 'hat', 19: 'pair', 24: 'hat', 27: 'pair' };
  const SORRY = ['\u201cI beg your pardon.\u201d', '\u201cSome other evening.\u201d', '\u201cI mistook the house.\u201d', '\u201cI was only passing.\u201d', '\u201cMy compliments to her mother.\u201d', '\u201cPray do not get up.\u201d'], COL = [21, 41, 58];
  let them = [], next = 1.2, lx = 108, ly = 270, on = 0, hers = 3, sent = 0, run = 0, runT = 0, col = null, ci = 0, talked = 0, flick = 0, dk = null, gone = 0, came = 0, firstAt = 61.6, spokeAt = -9, lastWord = -9;
  let note = null, lastSaid = '';
  const VOICED = ['\u201cI beg your pardon.\u201d', '\u201cI mistook the house.\u201d'], bare = s => s.replace(/[\u201c\u201d]/g, '');
  const tallAt = y => lerp(44, 66, clamp((y - 286) / 60, 0, 1));
  function come(G) {
    const side = Math.random() < .5 ? -1 : 1, y0 = rnd(318, 336), hard = G.t / LEN, kind = PLAN[++came]; them.push({ id: pick(IDS), kind, x: side < 0 ? 26 : 190, y: y0, tx: WIN.x + rnd(-26, 26), ty: rnd(284, 294), k: 'lane', lit: 0, need: lerp(.75, 1.3, hard) * (Math.random() < .2 ? 1.35 : 1), v: lerp(14, 26, hard) * rnd(.9, 1.15) / G.kind, w: rnd(1), p: rnd(6), t: 0 }); const a = them[them.length - 1];
    if (kind === 'pair') { a.need *= .9; them.push({ ...a, id: IDS.filter(i => i !== a.id)[rint(0, IDS.length - 2)], x: a.x + side * 15, y: y0 + 3, tx: a.tx + side * 13, w: a.w + .5, p: a.p }); }
  }
  const cfg = {
    id: 'lamp', title: 'A Lamp for Miss de Bourgh', music: 'moon', amb: 'wind', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Strangers are calling on Miss de Bourgh, in the middle of the night.', rows: [
      [(x, y, t) => { const a = Math.sin(t * 1.8) * 15; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + a, y - 12, 1, x + a, y - 12, 17); g.addColorStop(0, 'rgba(255,200,110,.7)'); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 40, 80, 80); ctx.restore(); img('lm_lamp', x - 7, y - 6, { w: 14, h: 38 }); glove(x + a, y - 12, 1, .5); }, 'HOLD and DRAG to shine the lamp.'],
      [(x, y, t) => { const k = (t % 2) / 1.6; Guests.draw(IDS[0], x, y + 20, { tall: 34, dir: 'S', shadow: false, filter: `saturate(.4) brightness(${.6 + Math.min(1, k) * .7})` }); ctx.save(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffd070'; ctx.beginPath(); ctx.arc(x + 15, y - 11, 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k)); ctx.stroke(); ctx.restore(); }, 'Keep it ON a caller until the ring fills. Then they go home.'],
      [(x, y) => headIcon('COLLINS', x - 19, y - 19, 38), 'If MR. COLLINS comes upstairs, LET GO, or he will talk.'],
    ] },
    hint: 'Go to whoever is nearest the window first. Keep the light ON them until the ring fills.',
    winText: 'It grew light at last. Miss de Bourgh put up her hand to the glass, and then drew the curtain, like anybody else.',
    score: { hi: true, marks: [2, 3], how: 'let nobody reach her window.', get: () => ({ v: hers, text: `${sent} callers sent home, ${3 - hers === 0 ? 'none' : 3 - hers} at the window` }) },
    near: G => `It would have been morning in ${Math.max(1, Math.ceil(LEN - G.t))} second${Math.ceil(LEN - G.t) > 1 ? 's' : ''}.`,
    init(G) { G.dbg = () => ({ them, col, hers, lx, ly, on }); },
    update(G, dt) {
      const hush = talked > 0, held = inp.down && inp.grace <= 0 && !hush; on = lerp(on, held ? 1 : 0, Math.min(1, dt * 12)); if (held) { // the light goes where the finger is, and leans to whoever is standing nearest it
        let ax = inp.x, ay = inp.y - 6; const q = them.filter(c => c.k === 'lane' || c.k === 'rise').map(c => [Math.hypot(c.x - ax, c.y - tallAt(c.y) * .5 - ay), c]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 44) { ax = lerp(ax, q[1].x, .75); ay = lerp(ay, q[1].y - tallAt(q[1].y) * .5, .75); }
        lx = lerp(lx, clamp(ax, 14, W - 14), Math.min(1, dt * 16)); ly = lerp(ly, clamp(ay, 70, 340), Math.min(1, dt * 16)); }
      talked = Math.max(0, talked - dt); flick = Math.max(0, flick - dt); runT -= dt; if (runT < 0) run = 0;
      if (G.t >= LEN) { gone += dt; for (const c of them) if (c.k !== 'home') { c.k = 'home'; c.t = 0; c.side = c.x < WIN.x ? -1 : 1; } if (gone > 1.6) return G.win(); }
      else { next -= dt; const most = G.t < 7 ? 1 : G.t < 19 ? 2 : G.t < 34 ? 3 : G.t < 52 ? 4 : 5; if (next <= 0 && them.filter(c => c.k !== 'home' && c.k !== 'bow' && c.kind !== 'first').length < most) { come(G); next = lerp(3, 1, G.t / LEN) * rnd(.75, 1.2); } }
      if (G.t > firstAt && firstAt) { firstAt = 0; them.push({ id: 'partner', kind: 'first', x: 26, y: 330, tx: WIN.x, ty: 290, k: 'lane', lit: 0, need: 2.6, v: 24, w: 0, p: 0, t: 0 }); const v = sayLine('She is engaged to me for the two first.'); note = { s: '\u201cShe is engaged to me for the two first.\u201d', t: v ? v.dur + .5 : 3 }; }
      if (note && (note.t -= dt) <= 0) note = null;
      // Mr. Collins
      if (!col && ci < COL.length && G.t > COL[ci] && G.t < LEN) { ci++; col = { t: 0, k: 'stairs' }; AU.sfx('stairs', .8); }
      if (col) { col.t += dt; if (col.k === 'stairs' && col.t > 1.7) { col.k = 'in'; col.t = 0; AU.sfx('creakstep', .6); } else if (col.k === 'in') { if (held && col.t > .15) { talked = Math.max(4.6, (sayLine('I was observing to Mrs. Collins only this morning, that a lamp, properly considered\u2026') || { dur: 0 }).dur); col = null; oops('Mr. Collins has a remark to make.', W / 2, 150); } else if (col.t > 1.7) { col = null; cheer('He has gone to bed.', W / 2, 150, 2); } } }
      for (const c of them) {
        c.t += dt; const inLight = on > .6 && Math.hypot(c.x - lx, (c.y - tallAt(c.y) * .5 - ly) * .85) < 27; c.now = inLight;
        if (c.k === 'lane' || c.k === 'rise') {
          if (inLight) { c.lit += dt; if (Math.random() < dt * 9) burst(c.x + rnd(-8, 8), c.y - rnd(10, 50), 1, '#ffe6a8');
            if (c.lit >= c.need) { c.k = 'bow'; c.t = 0; sent++; run++; runT = 4; G.learned(); cheer(run % 5 ? '' : `${run} running!`, clamp(c.x, 50, W - 50), c.y - 66, run - 1); const s = c.kind === 'first' ? '\u201cAnother time, then.\u201d' : pick(SORRY.filter(q => q !== lastSaid)); lastSaid = s; if (VOICED.includes(s) && G.t - spokeAt > 7 && !(AU.voice && !AU.voice.done())) { spokeAt = G.t; sayLine(bare(s)); } if (c.kind === 'first' || G.t - lastWord > 1.1) { lastWord = G.t; pop(s, clamp(c.x, 60, W - 60), c.y - 52, INK); } } }
          else {
            c.lit = Math.max(0, c.lit - dt * .25);
            if (c.k === 'lane') { const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy); c.w += dt * .9; if (d < 2) { c.k = 'rise'; c.t = 0; AU.sfx('hush', .35, .8); } else { c.x += dx / d * c.v * dt; c.y += dy / d * c.v * dt; } }
            else { c.y -= c.v * 1.45 * dt; c.x += (WIN.x + Math.sin(c.p) * 12 - c.x) * dt * .5; if (c.y < 142) { c.k = 'home'; c.hit = 1; hers--; flick = 1.4; run = 0; AU.sfx('knock3', .8); shake(1.6, .3); pop(hers > 0 ? `Somebody has reached her window. ${hers} left.` : 'Somebody has reached her window.', W / 2, 158, '#ffb09a', 1.15); if (hers <= 0) return G.fail('Miss de Bourgh went down to see who it was. They had been expecting her for some time.'); } }
          }
        } else if (c.k === 'bow' && c.t > .7) { c.k = 'home'; c.t = 0; c.side = c.x < WIN.x ? -1 : 1; if (c.kind === 'hat') G.after(1.5, () => { if (G.t > LEN - 4) return; them.push({ ...c, kind: 'back', k: 'lane', t: 0, lit: 0, a: 1, hit: 0, need: .55, x: c.side < 0 ? 26 : 190, y: rnd(320, 334), v: 34 }); sayLine('I forgot my hat.'); pop('\u201cI forgot my hat.\u201d', c.side < 0 ? 56 : 160, 262, '#ffe0b0'); }); }
        else if (c.k === 'home') { if (c.y < 284 && !c.hit) c.y += 60 * dt; else { c.x += (c.side || (c.x < WIN.x ? -1 : 1)) * 30 * dt; c.w += dt * 1.6; } c.a = Math.max(0, 1 - c.t / 1.6); }
      }
      them = them.filter(c => !(c.k === 'home' && c.t > 1.6));
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), dawn = clamp((G.t - LEN + 8) / 8, 0, 1); img(Live.get('lm_lane', t), 0, 0); anne(t, dawn);
      for (const c of [...them].sort((a, b) => a.y - b.y)) {
        const tall = tallAt(c.y), up = c.y < 283, bow = c.k === 'bow' ? Math.sin(clamp(c.t / .7, 0, 1) * Math.PI) : 0, a = c.k === 'home' ? c.a : 1, seen = c.now ? 1 : 0, dir = c.k === 'rise' ? 'N' : c.k === 'bow' ? 'S' : c.k === 'home' ? (c.side || 1) < 0 ? 'W' : 'E' : Guests.quarter(c.tx - c.x, c.ty - c.y);
        ctx.save(); ctx.translate(c.x, c.y); if (bow) { ctx.rotate(bow * .1); ctx.scale(1, 1 - bow * .12); } ctx.translate(-c.x, -c.y);
        Guests.draw(c.id, c.x + (up ? Math.sin(t * 1.4 + c.p) * 2 : 0), c.y, { tall, dir, walk: c.k === 'lane' && !c.now || c.k === 'home' && !up ? c.w : undefined, a, shadow: !up, halo: seen ? undefined : 'rgba(150,190,255,.85)', filter: `saturate(${.2 + seen * .3}) brightness(${1.15 + seen * .05}) contrast(1.1) sepia(.15) hue-rotate(${seen ? 0 : 110}deg)` }); ctx.restore();
        if (c.lit > .03 && (c.k === 'lane' || c.k === 'rise')) { const k = c.lit / c.need, yy = c.y - tall - 9; ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(c.x, yy, 7, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#ffd070'; ctx.beginPath(); ctx.arc(c.x, yy, 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore(); }
      }
      // the dark, and the light let into it
      if (!dk) { dk = document.createElement('canvas'); dk.width = W * 2; dk.height = H * 2; } const d = dk.getContext('2d'); d.setTransform(2, 0, 0, 2, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = `rgba(7,10,24,${lerp(.42, .06, dawn)})`; d.fillRect(0, 0, W, H); d.globalCompositeOperation = 'destination-out';
      const pool = (x, y, r, a) => { const g = d.createRadialGradient(x, y, r * .35, x, y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(x - r, y - r, r * 2, r * 2); };
      const herL = flick > 0 ? .3 + .5 * Math.abs(Math.sin(t * 17)) : .9; pool(WIN.x, WIN.y, 46, herL);
      const cone = c2 => { const a = Math.atan2(ly - LAMP.y, lx - LAMP.x), n = a + Math.PI / 2, r = 24; c2.beginPath(); c2.moveTo(LAMP.x + Math.cos(n) * 3, LAMP.y - 24); c2.lineTo(lx + Math.cos(n) * r, ly + Math.sin(n) * r); c2.lineTo(lx - Math.cos(n) * r, ly - Math.sin(n) * r); c2.lineTo(LAMP.x - Math.cos(n) * 3, LAMP.y - 24); c2.fill(); };
      if (on > .02) { d.save(); d.filter = 'blur(5px)'; d.fillStyle = `rgba(0,0,0,${.55 * on})`; cone(d); d.restore(); pool(lx, ly, 40, on); } pool(LAMP.x, LAMP.y - 20, 34, .5 + .4 * on);
      ctx.drawImage(dk, 0, 0, W, H);
      if (on > .02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(lx, ly, 3, lx, ly, 36); g.addColorStop(0, `rgba(255,190,96,${.36 * on})`); g.addColorStop(.7, `rgba(255,170,80,${.16 * on})`); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.filter = 'blur(3px)'; ctx.fillStyle = `rgba(255,190,110,${.1 * on})`; cone(ctx); ctx.restore(); }
      if (dawn > 0) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; rect(0, 0, W, H, '#ffd8b0', dawn * .7); ctx.restore(); }
      // how her own candle does
      ctx.save(); ctx.translate(WIN.x, WIN.y + 38); ctx.scale(1.9, 1.9); candleRow(-8.5, 0, hers, 3); ctx.restore();
      if (IMG.lm_lamp) { const im = IMG.lm_lamp, h = 62, w = im.width * h / im.height; ctx.save(); if (on < .9) ctx.filter = `brightness(${.5 + .5 * on})`; img('lm_lamp', LAMP.x - w / 2, H - h + 3, { w, h }); ctx.restore(); }
      if (col || talked > 0) { const k = talked > 0 ? 1 : col.k === 'in' ? 1 : clamp(col.t / 1.7, 0, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(W, 0, W - 90, 0); g.addColorStop(0, `rgba(255,170,80,${.34 * k})`); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (G.state !== 'play') return;
      if (talked > 0) bubble('COLLINS', 'I was observing to Mrs. Collins only this morning, that a lamp, properly considered\u2026', 6, 24, { w: 166, size: 10.5 });
      else if (col) alarm(inp.down ? 'Mr. Collins! LET GO!' : 'Good. Keep it dark.', 28, inp.down ? {} : { fill: '#3a2a16', color: '#ffe0a0' });
      { const c = them.find(c => c.k === 'rise' && !c.now); if (c && !col && talked <= 0) tag('At her wall! Quick!', clamp(c.x, 62, W - 62), c.y + 14, { size: 12, color: '#ffc0a8' }); }
      if (note && !col && talked <= 0) tag(note.s, W / 2, 46, { size: 12, color: '#cfe0f4', a: clamp(note.t * 3, 0, 1) });
      meter(8, 12, 70, clamp(1 - G.t / LEN, 0, 1), 'Night', { back: true, labelColor: '#e0d2b4', size: 9, color: GOLD }); count(G.t < LEN ? `Morning in ${Math.ceil(LEN - G.t)}` : 'Morning', 88);
      if (G.teach && them[0] && !inp.down) coach('drag', LAMP.x, 330, them[0].x, them[0].y - 20);
    },
  };
  // Miss de Bourgh, against her own candle. She looks to see whether the lamp is there
  function anne(t, dawn) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(102, 57); ctx.lineTo(123, 54); ctx.lineTo(123, 107); ctx.lineTo(102, 108); ctx.clip();
    Guests.draw('lady3', 112 + Math.sin(t * .4) * 1.2, 148 + Math.sin(t * .9) * .5, { tall: 80, dir: on > .5 || dawn > .2 ? 'S' : 'SW', shadow: false, filter: 'brightness(.2) saturate(.5)' }); ctx.globalAlpha = .55; for (const x of [108.5, 115.5]) rect(x, 54, 1.2, 54, '#2a2a34'); for (const y of [68, 81, 95]) rect(102, y, 21, 1.2, '#2a2a34'); ctx.restore();
  }
  return MiniGame(cfg, onWin);
};

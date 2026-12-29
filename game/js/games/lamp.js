// Chapter X: A Lamp for Miss de Bourgh. Across the lane she sits up by herself. Gentlemen come for her in the dark: in at the gate and up the stairs, past the two windows under hers.
// She is seven-and-twenty and unmarried, and wears no ribbon (Chapter X), so she may be called for (Chapter I). Elizabeth has Charlotte's lamp.
// Anybody who finds himself in a good light recollects an engagement.
DATA.scenes.push('cnd_on', 'cnd_off');
'use strict';
GAMES.lamp = onWin => {
  const WIN = { x: 113, y: 82 }, GATE = { x: 108, y: 291 }, LAMP = { x: 108, y: 376 }, LEN = 72, IDS = ['gent1b', 'gent2b', 'nobody', 'gent3b', 'harrington', 'gent1', 'gent3'].filter(i => Guests.ids.includes(i));
  // the stairs are behind the two windows under hers. He is seen going up past each of them, first one way and then the other, and between them he is not seen
  const PANES = [{ x: 101, y: 227, w: 23, h: 30, d: 1 }, { x: 102, y: 148, w: 22, h: 48, d: -1 }], TALL = 42;
  const seen = c => c.k === 'lane' || c.k === 'rise' && c.hide <= 0, pane = c => PANES[Math.min(1, c.st)], mid = c => c.k === 'rise' ? [c.x, pane(c).y + pane(c).h * .5] : [c.x, c.y - tallAt(c.y) * .5], top = c => c.up ? PANES[Math.min(1, c.st)].y - 3 : c.y - tallAt(c.y);
  const place = c => { const P = PANES[c.st], a = P.x - 7, b = P.x + P.w + 7; c.x = P.d > 0 ? lerp(a, b, c.u) : lerp(b, a, c.u); c.y = lerp(P.y + P.h + 17, P.y + P.h + 6, c.u); };
  // how each of them pays his call. hat: comes back for something. pair: two together. first: she is engaged to him, and he does not go for a glance
  const PLAN = { 7: 'hat', 11: 'pair', 15: 'hat', 19: 'pair', 24: 'hat', 27: 'pair' };
  const SORRY = ['\u201cI beg your pardon.\u201d', '\u201cSome other evening.\u201d', '\u201cI mistook the house.\u201d', '\u201cI was only passing.\u201d', '\u201cMy compliments to her mother.\u201d', '\u201cPray do not get up.\u201d'], COL = [21, 41, 58];
  let them = [], next = 1.2, lx = 108, ly = 270, on = 0, hers = 3, sent = 0, run = 0, runT = 0, col = null, ci = 0, talked = 0, flick = 0, dk = null, gone = 0, came = 0, firstAt = 61.6, spokeAt = -9, lastWord = -9;
  let note = null, lastSaid = '', motes = [], inroom = null, told = 0, faced = 0; const C = Chat();
  const stride = (c, v, dt) => { c.w += v * dt / (tallAt(c.y) * .52); }; // so many steps to the yard, and the feet do not slide
  // there is no face on any of them. The sheets are made by tools/make_faceless.py; 'nobody' never had one
  const BLANK = ['gent1b', 'gent2b', 'gent3b', 'harrington', 'gent1', 'gent3', 'partner'], man = (id, x, y, o) => Guests.draw(id, x, y, BLANK.includes(id) ? { ...o, sheet: 'lm_men_', row: BLANK.indexOf(id) } : o);
  const VOICED = ['\u201cI beg your pardon.\u201d', '\u201cI mistook the house.\u201d'], bare = s => s.replace(/[\u201c\u201d]/g, '');
  const tallAt = y => lerp(44, 66, clamp((y - 286) / 60, 0, 1));
  function come(G) {
    const side = Math.random() < .5 ? -1 : 1, y0 = rnd(318, 336), hard = G.t / LEN, kind = PLAN[++came]; them.push({ id: pick(IDS), kind, x: side < 0 ? 26 : 190, y: y0, tx: GATE.x + rnd(-5, 5), ty: rnd(288, 294), k: 'lane', lit: 0, need: lerp(.75, 1.12, hard) * (Math.random() < .2 ? 1.35 : 1), v: lerp(14, 26, hard) * rnd(.9, 1.15) / G.kind, w: rnd(1), p: rnd(6), t: 0 }); const a = them[them.length - 1];
    if (kind === 'pair') { a.need *= .9; them.push({ ...a, id: IDS.filter(i => i !== a.id)[rint(0, IDS.length - 2)], x: a.x + side * 15, y: y0 + 3, tx: a.tx + side * 8, ty: a.ty + 2, w: a.w + .5, p: a.p }); }
  }
  const cfg = {
    id: 'lamp', title: 'A Lamp for Miss de Bourgh', music: 'moon', amb: 'wind', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Miss de Bourgh is twenty-seven and not married, so gentlemen from below may come and take her. Elizabeth sits up with Charlotte\u2019s lamp. They hate to be seen: shine it on them, and they go home.', rows: [
      [(x, y, t) => { const a = Math.sin(t * 1.8) * 15; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + a, y - 12, 1, x + a, y - 12, 17); g.addColorStop(0, 'rgba(255,200,110,.7)'); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 40, y - 40, 80, 80); ctx.restore(); img('lm_lamp', x - 7, y - 6, { w: 14, h: 38 }); glove(x + a, y - 12, 1, .5); }, 'HOLD and DRAG to shine the lamp.'],
      [(x, y, t) => { const k = (t % 2) / 1.6; man(IDS[0], x, y + 20, { tall: 34, dir: 'S', shadow: false, filter: `saturate(.4) brightness(${.6 + Math.min(1, k) * .7})` }); ctx.save(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffd070'; ctx.beginPath(); ctx.arc(x + 15, y - 11, 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k)); ctx.stroke(); ctx.restore(); }, 'Keep it ON one, at the GATE or on the STAIRS, till the ring fills.'],
      [(x, y) => headIcon('COLLINS', x - 19, y - 19, 38), 'If MR. COLLINS comes upstairs, LET GO, or he will talk.'],
    ] },
    hint: 'Whoever is highest on the STAIRS first. Keep the light ON him until the ring fills.',
    winText: 'It grew light at last. Miss de Bourgh put up her hand to the glass, and then drew the curtain, like anybody else.',
    score: { hi: true, marks: [2, 3], how: 'let nobody get up to her.', get: () => ({ v: hers, text: `${sent} callers sent home, ${3 - hers === 0 ? 'none' : 3 - hers} let up to her` }) },
    near: G => `It would have been morning in ${Math.max(1, Math.ceil(LEN - G.t))} second${Math.ceil(LEN - G.t) > 1 ? 's' : ''}.`,
    init(G) { G.dbg = () => ({ them: them.map(c => ({ ...c, seen: seen(c), mid: mid(c) })), col, hers, lx, ly, on }); },
    start(G) { if (G.kind > 1) return; next = 4.6; C.say('CHAR', 'They are from below, and have come for Anne. They do not like to be looked at.'); },
    update(G, dt) {
      C.update(dt); const hush = talked > 0, held = inp.down && inp.grace <= 0 && !hush; on = lerp(on, held ? 1 : 0, Math.min(1, dt * 12)); if (held) { // the light goes where the finger is, and leans to whoever is standing nearest it
        let ax = inp.x, ay = inp.y - 6; const q = them.filter(seen).map(c => [Math.hypot(mid(c)[0] - ax, mid(c)[1] - ay), c]).sort((a, b) => a[0] - b[0])[0]; if (q && q[0] < 44) { ax = lerp(ax, mid(q[1])[0], .75); ay = lerp(ay, mid(q[1])[1], .75); }
        lx = lerp(lx, clamp(ax, 14, W - 14), Math.min(1, dt * 16)); ly = lerp(ly, clamp(ay, 70, 340), Math.min(1, dt * 16)); }
      talked = Math.max(0, talked - dt); flick = Math.max(0, flick - dt); runT -= dt; if (runT < 0) run = 0; if (inroom && (inroom.t += dt) > 2.4) inroom = null; for (const m of motes) { m.t += dt; m.x += m.vx * dt + Math.sin(m.t * 3 + m.p) * 5 * dt; m.y += m.vy * dt; } motes = motes.filter(m => m.t < m.life);
      if (G.t >= LEN) { gone += dt; for (const c of them) if (c.k !== 'home') { c.gone = c.k === 'rise' && c.hide > 0; c.inside = c.up; c.k = 'home'; c.t = 0; c.side = c.x < WIN.x ? -1 : 1; } if (gone > 1.6) return G.win(); }
      else { next -= dt; const most = G.t < 8 ? 1 : G.t < 24 ? 2 : G.t < 50 ? 3 : 4; if (next <= 0 && them.filter(c => c.k !== 'home' && c.k !== 'bow' && c.kind !== 'first').length < most) { come(G); next = lerp(3, 1, G.t / LEN) * rnd(.75, 1.2); } }
      if (G.t > firstAt && firstAt) { firstAt = 0; them.push({ id: 'partner', kind: 'first', x: 26, y: 330, tx: WIN.x, ty: 290, k: 'lane', lit: 0, need: 2.6, v: 24, w: 0, p: 0, t: 0 }); const v = sayLine('She is engaged to me for the two first.'); note = { s: '\u201cShe is engaged to me for the two first.\u201d', t: v ? v.dur + .5 : 3 }; }
      if (note && (note.t -= dt) <= 0) note = null;
      // Mr. Collins
      if (!col && ci < COL.length && G.t > COL[ci] && G.t < LEN) { ci++; col = { t: 0, k: 'stairs' }; AU.sfx('stairs', .8); }
      if (col) { col.t += dt; if (col.k === 'stairs' && col.t > 1.7) { col.k = 'in'; col.t = 0; AU.sfx('creakstep', .6); } else if (col.k === 'in') { if (held && col.t > .15) { talked = Math.max(4.6, (sayLine('I was observing to Mrs. Collins only this morning, that a lamp, properly considered\u2026') || { dur: 0 }).dur); col = null; oops('Mr. Collins has a remark to make.', W / 2, 150); } else if (col.t > 1.7) { col = null; cheer('He has gone to bed.', W / 2, 150, 2); } } }
      for (const c of them) {
        c.t += dt; const m = mid(c), inLight = seen(c) && on > .6 && Math.hypot(m[0] - lx, (m[1] - ly) * .85) < 27; c.now = inLight; c.face = lerp(c.face || 0, inLight ? 1 : 0, Math.min(1, dt * 10)); if (inLight && !c.was) { c.start = .3; if (c.lit < .1) AU.sfx('rustle', .3, 1.5); if (!faced && G.kind <= 1 && G.t > 2) { faced = 1; C.say('ELIZ', 'I do not wonder at it. He has no face.'); C.say('CHAR', 'They never have, in this part of the kingdom. One leaves off remarking it.'); } } c.was = inLight; c.start = Math.max(0, (c.start || 0) - dt);
        if (c.k === 'lane' || c.k === 'rise') {
          if (inLight) { c.lit += dt; if (Math.random() < dt * 9) burst(m[0] + rnd(-8, 8), m[1] + rnd(-18, 18), 1, '#ffe6a8');
            if (c.lit >= c.need) { c.k = 'bow'; c.t = 0; sent++; run++; runT = 4; G.learned(); cheer(run % 5 ? '' : `${run} running!`, clamp(c.x, 50, W - 50), top(c) - 22, run - 1); const s = c.kind === 'first' ? '\u201cAnother time, then.\u201d' : pick(SORRY.filter(q => q !== lastSaid)); lastSaid = s; if (VOICED.includes(s) && G.t - spokeAt > 7 && !(AU.voice && !AU.voice.done())) { spokeAt = G.t; sayLine(bare(s)); } if (c.kind === 'first' || G.t - lastWord > 1.1) { lastWord = G.t; pop(s, clamp(c.x, 60, W - 60), top(c) - 8, INK); } } }
          else {
            c.lit = Math.max(0, c.lit - dt * .25);
            if (c.k === 'lane') { const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy); stride(c, c.v, dt); if (d < 2) { c.k = 'rise'; c.up = 1; c.st = 0; c.u = 0; c.hide = .8; c.t = 0; AU.sfx('hush', .35, .8); } else { c.x += dx / d * c.v * dt; c.y += dy / d * c.v * dt; } }
            else if (c.hide > 0) {
              if ((c.hide -= dt) > 0) continue;
              if (c.st < 2) { place(c); AU.sfx('creakstep', .3, c.st ? 1.3 : 1.05); continue; } // a stair, and there he is at the next window
              c.k = 'home'; c.hit = c.gone = 1; hers--; flick = 2.4; run = 0; inroom = { id: c.id, t: 0 }; AU.sfx('knock3', .8); AU.sfx('candle', .7); shake(1.6, .3); pop(hers > 0 ? `Somebody has got up to her room. ${hers} candle${hers > 1 ? 's' : ''} left.` : 'Somebody has got up to her room.', W / 2, 140, '#ffb09a', 1.1); if (hers <= 0) return G.fail('Miss de Bourgh went down to see who it was. They had been expecting her for some time.');
            }
            else { stride(c, c.v, dt); c.u += c.v * .72 * dt / 37; place(c); if (c.u >= 1) { c.st++; c.u = 0; c.hide = .75; } }
          }
        } else if (c.k === 'bow' && c.t > .7) { c.k = 'home'; c.t = 0; c.inside = c.up; c.side = c.x < WIN.x ? -1 : 1; if (c.kind === 'hat') G.after(1.5, () => { if (G.t > LEN - 4) return; them.push({ ...c, kind: 'back', k: 'lane', t: 0, lit: 0, a: 1, hit: 0, up: 0, inside: 0, hide: 0, need: .55, x: c.side < 0 ? 26 : 190, y: rnd(320, 334), v: 34 }); sayLine('I forgot my hat.'); pop('\u201cI forgot my hat.\u201d', c.side < 0 ? 56 : 160, 262, '#ffe0b0'); }); }
        else if (c.k === 'home') {
          if (c.inside) { c.a = Math.max(0, 1 - c.t / .5); if (c.t > .5) { c.inside = c.up = 0; c.x = GATE.x + rnd(-4, 4); c.y = 292; c.t = 0; } continue; } // he goes down again, and out at the gate
          stride(c, 34, dt); if (!c.hit && Math.random() < dt * 26 * clamp(c.t, 0, 1)) motes.push({ x: c.x + rnd(-7, 7), y: c.y - rnd(4, 50), vx: rnd(-5, 5), vy: rnd(-14, -4), p: rnd(6), t: 0, life: rnd(.7, 1.5) }); c.x += (c.side || (c.x < WIN.x ? -1 : 1)) * 34 * dt; c.a = clamp(Math.min(c.t * 5, 1 - c.t / 1.6), 0, 1);
        }
      }
      them = them.filter(c => !(c.k === 'home' && c.t > 1.6));
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), dawn = clamp((G.t - LEN + 8) / 8, 0, 1); img(Live.get('lm_lane', t), 0, 0); anne(t, dawn);
      for (const c of [...them].sort((a, b) => a.y - b.y)) {
        if (c.gone || c.k === 'rise' && c.hide > 0) continue;
        const inside = c.up && (c.k !== 'home' || c.inside), P = inside ? PANES[Math.min(1, c.st)] : null, tall = inside ? TALL : tallAt(c.y), bow = c.k === 'bow' ? ease(clamp(Math.min(c.t / .22, (.7 - c.t) / .22), 0, 1)) : 0, hop = c.start > 0 ? Math.sin(c.start / .3 * Math.PI) * (inside ? 2 : 5) : 0, step = Math.abs(Math.sin(c.w * Math.PI * 2)) * 1.2, a = c.k === 'home' ? c.a : 1, lit = c.now ? 1 : 0;
        const dir = c.k === 'bow' || (c.k === 'lane' || c.k === 'rise') && (c.face || 0) > .5 || c.inside ? 'S' : c.k === 'rise' ? P.d > 0 ? 'E' : 'W' : c.k === 'home' ? (c.side || 1) < 0 ? 'W' : 'E' : Guests.quarter(c.tx - c.x, c.ty - c.y);
        ctx.save(); if (inside) { ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip(); } // he is behind the glass
        ctx.translate(c.x, c.y); if (bow) { ctx.transform(1, 0, bow * .1, 1 - bow * .2, 0, 0); } ctx.translate(0, -hop - (c.now ? 0 : step)); ctx.translate(-c.x, -c.y);
        man(c.id, c.x, c.y, { tall, dir, walk: (c.k === 'lane' || c.k === 'rise') && !c.now || c.k === 'home' && !c.inside ? c.w : undefined, a, shadow: !inside, halo: lit ? undefined : 'rgba(150,190,255,.85)', filter: `saturate(${.2 + lit * .3}) brightness(${1.15 + lit * .05}) contrast(1.1) sepia(.15) hue-rotate(${lit ? 0 : 110}deg)` }); ctx.restore();
      }
      img(glazing(), 0, 0); // the bars of the two windows, in front of whoever is on the stairs
      for (const c of them) if (c.lit > .03 && seen(c)) { const k = c.lit / c.need, yy = top(c) - 9; ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(c.x, yy, 7, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#ffd070'; ctx.beginPath(); ctx.arc(c.x, yy, 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore(); }
      for (const m of motes) { const k = 1 - m.t / m.life; rect(m.x, m.y, 1.4, 1.4, '#c8d6f0', k * .8); }
      // where the first of them is going
      if (G.state === 'play' && G.t < 14) { const c = them.find(c => c.k === 'lane'); if (c && !c.now) { const pts = [[c.x, c.y - tallAt(c.y) - 6], [GATE.x, 276], [112, 242], [113, 172], [113, 120]]; for (let i = 0; i < 13; i++) { const u = (i + (t * 1.1) % 1) / 13 * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)), f = u - k; rect(lerp(pts[k][0], pts[k + 1][0], f) - 1, lerp(pts[k][1], pts[k + 1][1], f) - 1, 2.6, 2.6, '#ffc890', .75 * Math.sin(u / (pts.length - 1) * Math.PI)); } } }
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
      for (let i = 0; i < 3; i++) { const x = WIN.x - 4.6 + (i - 1) * 10, y = 93.6 - (i - 1) * .7, lit = i < hers, f = .8 + .2 * Math.sin(t * 11 + i * 2.1) * Math.sin(t * 6.3 + i); img(lit ? 'cnd_on' : 'cnd_off', x, y, { s: .36 }); // they stand along her window-sill, which slopes a little
        if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + 4.6, y + 1.3, 0, x + 4.6, y + 1.3, 10); g.addColorStop(0, `rgba(255,196,110,${.5 * f})`); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(x - 6, y - 10, 24, 24); ctx.restore(); }
        else if (i === hers && flick > 0) for (let j = 0; j < 5; j++) { const u = ((2.4 - flick) * .7 + j / 5) % 1; rect(x + 4 + Math.sin(u * 7 + j) * 1.6, y + 1 - u * 13, 1.3, 1.3, '#c8ccd8', (1 - u) * .5 * clamp(flick, 0, 1)); } } // the one just put out smokes a little
      if (IMG.lm_lamp) { const im = IMG.lm_lamp, h = 62, w = im.width * h / im.height; ctx.save(); if (on < .9) ctx.filter = `brightness(${.5 + .5 * on})`; img('lm_lamp', LAMP.x - w / 2, H - h + 3, { w, h }); ctx.restore(); }
      if (col || talked > 0) { const k = talked > 0 ? 1 : col.k === 'in' ? 1 : clamp(col.t / 1.7, 0, 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(W, 0, W - 90, 0); g.addColorStop(0, `rgba(255,170,80,${.34 * k})`); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (G.state !== 'play') return;
      if (C.now) C.draw(8, 340, W - 16);
      if (G.t < 9 && !col) { tag('Miss de Bourgh', WIN.x, 42, { size: 12, color: '#ffe0a8' }); const c = them[0]; if (c && !sent && (c.now || c.k === 'lane')) tag(c.now ? 'Hold it there...' : 'Somebody is at her gate.', W / 2, 210, { size: 12.5, color: '#ffe8c0' }); }
      if (talked > 0) bubble('COLLINS', 'I was observing to Mrs. Collins only this morning, that a lamp, properly considered\u2026', 6, 24, { w: 166, size: 10.5 });
      else if (col) alarm(inp.down ? 'Mr. Collins! LET GO!' : 'Good. Keep it dark.', 28, inp.down ? {} : { fill: '#3a2a16', color: '#ffe0a0' });
      { const c = them.find(c => c.k === 'rise' && c.hide <= 0 && !c.now); if (c && !col && talked <= 0) tag('On the stairs!', 164, PANES[c.st].y + PANES[c.st].h * .5 - 6, { size: 12, color: '#ffc0a8' }); }
      if (note && !col && talked <= 0) tag(note.s, W / 2, 46, { size: 12, color: '#cfe0f4', a: clamp(note.t * 3, 0, 1) });
      meter(8, 12, 70, clamp(1 - G.t / LEN, 0, 1), 'Night', { back: true, labelColor: '#e0d2b4', size: 9, color: GOLD }); count(G.t < LEN ? `Morning in ${Math.ceil(LEN - G.t)}` : 'Morning', 88);
      if (G.teach && them[0] && seen(them[0]) && !inp.down) coach('drag', LAMP.x, 330, mid(them[0])[0], mid(them[0])[1] + 6);
    },
  };
  let glass = null; // what is not glass in the two windows, kept to be drawn over whoever is behind it
  function glazing() {
    if (glass) return glass; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(IMG.lm_lane, 0, 0); const d = g.getImageData(0, 0, W, H), px = d.data;
    for (let i = 0; i < px.length; i += 4) { const x = (i / 4) % W, y = Math.floor(i / 4 / W); if (!PANES.some(P => x >= P.x && x < P.x + P.w && y >= P.y && y < P.y + P.h) || px[i] + px[i + 1] + px[i + 2] < 132) px[i + 3] = 0; }
    g.putImageData(d, 0, 0); return glass = c;
  }
  // Miss de Bourgh, against her own candle. She looks to see whether the lamp is there
  function anne(t, dawn) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(102, 57); ctx.lineTo(123, 54); ctx.lineTo(123, 107); ctx.lineTo(102, 108); ctx.clip();
    Guests.draw('lady3', 112 + Math.sin(t * .4) * 1.2, 148 + Math.sin(t * .9) * .5, { tall: 80, dir: on > .5 || dawn > .2 ? 'S' : 'SW', shadow: false, filter: 'brightness(.2) saturate(.5)' });
    if (inroom) { const q = inroom.t, a = clamp(Math.min(q * 2, (2.4 - q) * 2), 0, 1); man(inroom.id, 101 + ease(clamp(q / 1.2, 0, 1)) * 5, 146, { tall: 86, dir: q < 1.3 ? 'E' : 'S', shadow: false, a, filter: 'brightness(.12) saturate(.3)' }); } // somebody is standing by her
    ctx.globalAlpha = .55; for (const x of [108.5, 115.5]) rect(x, 54, 1.2, 54, '#2a2a34'); for (const y of [68, 81, 95]) rect(102, y, 21, 1.2, '#2a2a34'); ctx.restore();
  }
  return MiniGame(cfg, onWin);
};

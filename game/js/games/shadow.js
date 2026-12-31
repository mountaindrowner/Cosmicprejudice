// Chapter XX: The Wrong Side of the Sun. Lady Catherine says what she came to say, in the little wilderness, and the shadow of the house
// comes out to hear it, one chimney at a time. The conversation is the clock, as the quarrel was in The Pane.
'use strict';
DATA.scenes.push('sd_lawn', 'sd_hand0', 'sd_hand1', 'sd_hand2');
{ let kept = +(new URLSearchParams(location.search).get('from') || 0), broken = 0; // the speech they had got to, and how often she had been in the shade before it
GAMES.shadow = done => {
  const onWin = () => { kept = broken = 0; done(); };
  const TALK = (DATA.script.cuts.c20q || []).flatMap(p => p.lines).map(l => ({ id: l[0], who: l[1], text: l[2] })), N = TALK.length;
  // what the house does, at which word of which speech: how many chimneys, and how long the grass darkens first. 'hand': they are not chimneys
  const DO = {
    1: [['wonder', 1, 2.1]], 2: [['contradiction', 1], ['engaged', 2]], 5: [['promise', 2], ['engagement', 1]], 7: [['end', 1]],
    8: [['intended', 1], ['cradles', 2], ['union', 1]], 12: [['Every', 1], ['Every', 1], ['receive', 2], ['invite', 2], ['known', 1]],
    14: [['head', 'hand', 1.9]], 17: [['never', 1], ['uneasiness', 2]], 19: [['meaning', 2], ['brought', 1], ['due', 2], ['never', 1], ['answered', 3]],
  };
  const STILL = 10, IDLE = { 2: 1, 5: 1, 8: 1, 12: 1, 17: 1, 19: 1 };   // while she speaks of her mother it stands still; where it will not wait to be given a word
  const X0 = 40, DX = 34, LX = c => X0 + c * DX, HALF = 15, EY = 250, V = 165, WARN = 1.15, HOLD = .55, INKC = '#0a1020';
  const sc = document.createElement('canvas'); sc.width = W; sc.height = H; const g = sc.getContext('2d'); g.imageSmoothingEnabled = false;
  let i = 0, st = 0, dur = 3, vh = null, vAt = -1, saveAt = 0, todo = [], pos = 0, idle = 0, ex = 108, tx = 108, lx = 78, E = 84, k = 'talk', t = 0, lost = 0, cold = 0, safe = 0, scroll = 0, step = 0, cut = null, moved = 0, dodged = 0, ev = 0, word = null, told = 0, sun = 0, laughD = 2.4, lastX = 108;
  let cols = [0, 1, 2, 3, 4].map(() => ({ k: 'none', t: 0 }));
  const pagesOf = {}; // a long speech is shown a sentence or two at a time
  function pages(s) { if (pagesOf[s]) return pagesOf[s]; const out = []; let cur = '', at = 0; for (const q of s.match(/[^.!?]+[.!?]+\s*|[^.!?]+$/g) || [s]) { if (cur && (cur + q).length > 112) { out.push([at, cur.trim()]); at += cur.length; cur = ''; } cur += q; } if (cur.trim()) out.push([at, cur.trim()]); return pagesOf[s] = out; }
  function speak(n) { i = n; st = 0; vAt = -1; saveAt = n; pos = 0; idle = 0; todo = (DO[n + 1] || []).slice(); const v = vh = DATA.vo[TALK[n].id] ? AU.say(TALK[n].id) : null; dur = v ? v.dur + .45 : TALK[n].text.length / 16.5 + .7; }
  const heard = () => vh && vh.src && !vh.held && !vh.ended && AU.voice === vh; // a recording is being played: it keeps the time (unless it has stopped dead, when the game must not)
  function spoken() { // how many letters of it have been said: by the recording, if there is one
    const s = TALK[i].text, v = DATA.vo[TALK[i].id], ws = s.split(' '); if (!v || !v.w || v.w.length !== ws.length) return s.length * clamp(st / (dur - .45), 0, 1);
    let c = 0; for (let q = 0; q < ws.length; q++) { if (v.w[q][1] > st) break; c += ws[q].length + 1; } return Math.min(c, s.length); }
  const lane = () => clamp(Math.round((ex - X0) / DX), 0, 4), In = c => c >= 0 && c <= 4;
  // somewhere to go: a strip within two of her that is light, and nothing older coming down between her and it
  const light = c => In(c) && cols[c].k !== 'warn' && cols[c].k !== 'down';
  function fire(G, n, wt) { // the grass darkens where they are coming. Not if it would leave her nowhere to stand: then it waits
    const me = lane(), outs = [me - 1, me + 1, me - 2, me + 2].filter(f => light(f) && light(me + Math.sign(f - me)));
    if (!outs.length) return false;
    const out = pick(outs), hand = n === 'hand', near = [0, 1, 2, 3, 4].filter(c => c !== me && c !== out && cols[c].k === 'none').sort((a, b) => Math.abs(a - me) - Math.abs(b - me) || Math.random() - .5);
    const set = [me].concat(near.slice(0, hand ? 4 : n - 1));
    ev++; idle = 0; let any = false; for (const c of set) if (cols[c].k === 'none') { cols[c] = { k: 'warn', t: 0, w: (wt || WARN) * G.kind, hand, ev, tip: 0 }; any = true; }
    if (any) AU.sfx('creakstep', hand ? .6 : .3, hand ? .5 : .65);
    return true;
  }
  function caught(G) {
    lost++; G.composure = Math.max(0, G.composure - .25 / G.kind); cut = AU.hold(); k = 'cold'; t = 0; safe = 2.6; word = null;
    AU.sfx('wind', .7, 1.3); shake(2, .4); oops('She is in the shade.', clamp(ex, 60, W - 60), EY - 76); flash('#0a1430', .5, .45);
    for (const c of cols) if (c.k !== 'none') { c.k = 'back'; c.t = 0; c.hit = true; }
    if (G.composure <= .001) { kept = saveAt; broken += lost; G.fail('She was quite cold, and went in. Lady Catherine had a great deal more to say, and said it in the hall.'); }
  }
  const cfg = {
    id: 'shadow', title: 'The Wrong Side of the Sun', music: 'collins', amb: 'none', pauseAt: [W - 16, 4],
    how: { goal: 'Lady Catherine has come to forbid the marriage, and the shadow of the house comes out to support her. You are Elizabeth. Keep in the sun, until she has done.', rows: [
      [(x, y, q) => { lawnIcon(x, y); const dx = Math.sin(q * 2.2) * 13; Guests.draw('eliz', x + dx, y + 20, { tall: 36, dir: 'S', walk: q * 1.6 }); glove(x + dx + 4, y + 6); }, 'DRAG her to one side or the other.'],
      [(x, y, q) => { lawnIcon(x, y); const p = (q % 2.4) / 2.4, u = clamp(p / .55, 0, 1), d = p > .55 && p < .9; rect(x - 20, y - 22, 20, 44, INKC, d ? .62 : .08 + .26 * u); rect(x - 25, y - 22, 50, 6, INKC, .62); Guests.draw('eliz', lerp(x - 10, x + 13, ease(clamp(p * 3 - .5, 0, 1))), y + 20, { tall: 36, dir: 'S', walk: q * 1.6 }); }, 'Where the grass DARKENS, a shadow is coming. Keep her in the SUN.'],
    ] },
    hint: 'Watch the grass. Where it DARKENS, step out of it at once.',
    composureFail: 'She was quite cold, and went in.',
    winText: 'The shadow was back under the eaves before the carriage was out of the paddock. Nobody at Longbourn had missed it.',
    score: { hi: false, marks: [2, 0], how: 'never let the shadow touch her.', get: () => { const v = lost + broken; return { v, text: v ? `Everything heard, and ${['', 'once', 'twice'][v] || (['', '', '', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][v] || v) + ' times'} in the shade` : 'Everything heard, and never once in the shade' }; } },
    near: () => `They will go on from \u201c${TALK[saveAt].text.split(' ').slice(0, 3).join(' ').replace(/[.,?!]$/, '')}\u2026\u201d`,
    init(G) { AU.preload(TALK.map(q => AU.voUrl(q.id)).concat(DATA.vo.g_sd_laugh ? [AU.voUrl('g_sd_laugh')] : [])); lost = 0; i = saveAt = Math.min(kept, N - 1); kept = 0; if (!saveAt) broken = 0; E = 84 + saveAt * 2.6;
      G.dbg = () => ({ i, n: N, k, st, dur, ex, tx, E, cols: cols.map(c => c.k), warn: cols.map(c => c.k === 'warn' ? +(c.w - c.t).toFixed(2) : 0), lost, safe, laugh: [108, 340], composure: G.composure }); },
    start() { speak(saveAt); },
    update(G, dt) {
      t += dt; if (word && (word.t += dt) > 1.2) word = null; safe = Math.max(0, safe - dt); sun = Math.max(0, sun - dt);
      // where she is told to go: wherever the finger is, or was
      if ((inp.down || tapped()) && inp.grace <= 0 && inp.y > 24 && k !== 'laugh' && k !== 'back') { tx = clamp(inp.x, X0 - 4, W - X0 + 4); if (Math.abs(tx - ex) > 12) moved += dt + (tapped() ? .3 : 0); }
      if (inp.hit.ArrowLeft) tx = LX(clamp(lane() - 1, 0, 4)); if (inp.hit.ArrowRight) tx = LX(clamp(lane() + 1, 0, 4)); if (inp.hit.ArrowLeft || inp.hit.ArrowRight) moved += .4;
      if (k === 'cold') { if (t > 1.15) { k = 'talk'; AU.release(cut); cut = null; } }
      else { lastX = ex; ex += clamp(tx - ex, -V * dt, V * dt); if (k !== 'back') { scroll += 22 * dt; step += dt * (Math.abs(ex - lastX) > .2 ? 2.4 : 1.5); } }
      lx = lerp(lx, clamp(ex * .5 + 54 + (ex < 108 ? 22 : -22), 30, W - 30), Math.min(1, dt * .8));
      if (k === 'talk') { // the speech is the clock
        { const vt = heard() ? vh.time() : -1; st = vt > vAt ? vt : st + dt; vAt = vt; } const at = spoken(), still = i + 1 === STILL;
        while (todo.length) { const [w, n, wt] = todo[0], p = TALK[i].text.indexOf(w, pos); if (p < 0) { todo.shift(); continue; } if (at < p + 1 || !fire(G, n, wt)) break; pos = p + w.length; todo.shift(); word = { w: w.replace(/[.,!?]/g, ''), t: 0 }; }
        if (IDLE[i + 1] && cols.every(c => c.k === 'none') && (idle += dt) > 2.3 * G.kind && st < dur - 1.2) fire(G, 1);
        E = lerp(E, 84 + i * 2.6 + (i + 1 === 4 ? -8 : 0), Math.min(1, dt * (still ? 0 : .7)));
        if (st > dur) { if (i < N - 1) speak(i + 1); else { k = 'laugh'; t = 0; for (const c of cols) if (c.k !== 'none') { c.k = 'back'; c.t = 0; c.hit = true; } } }
      } else if (k === 'laugh') { // it comes on, all of it, and there is one thing to do
        E = Math.min(EY - 16, E + dt * (t < 1 ? 4 : 13)); if (Math.random() < dt * 1.5) AU.sfx('creakstep', .25, .5);
        if ((tapIn(LAUGH) || inp.hit.Enter || inp.hit.Space) && t > .5) { k = 'back'; t = 0; AU.sfx('laugh', .6); const v = DATA.vo.g_sd_laugh ? AU.say('g_sd_laugh') : null; laughD = v ? v.dur + .5 : 2.6; cheer('', ex, EY - 40, 5); G.learned(); sun = 3; }
      } else if (k === 'back') { E -= dt * (60 + t * 90); if (t > Math.max(laughD, 2.4)) return G.win(); }
      // the chimneys
      for (let c = 0; c < 5; c++) { const q = cols[c]; if (q.k === 'none') continue; q.t += dt;
        if (q.k === 'warn' && q.t > q.w) { q.k = 'down'; q.t = 0; AU.sfx('deep', .4, 1.25 + c * .05); shake(.8, .15); }
        else if (q.k === 'down') { q.tip = clamp(q.t / .16, 0, 1); if (q.t > .16 + HOLD) { q.k = 'back'; q.t = 0; if (q.ev !== dodged && k === 'talk') { dodged = q.ev; sun = .7; AU.sfx('good', .3, 1 + (ev % 6) * .07); if (G.teach && moved > .2) G.learned(); } }
          else if (q.tip > .55 && Math.abs(ex - LX(c)) < (q.hand ? 12 : HALF - 1) && safe <= 0 && k === 'talk') caught(G); }
        else if (q.k === 'back') { q.tip = Math.max(0, (q.tip || 0) - dt / .3); if (q.tip <= 0) cols[c] = { k: 'none', t: 0 }; }
      }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), im = lawn(), still = i + 1 === STILL && k === 'talk';
      if (im) { for (let o = -(scroll % im.height); o < H; o += im.height) ctx.drawImage(im, 0, Math.round(o)); } else rect(0, 0, W, H, '#6f9a44');
      const e = E + (still || k !== 'talk' ? 0 : Math.sin(T * .9) * 1.5);
      for (let c = 0; c < 5; c++) { const q = cols[c]; if (q.k === 'warn') { const u = q.t / q.w; rect(LX(c) - HALF, e, HALF * 2, H - e, INKC, Math.min(.16, u * 1.6) + .2 * u + (u > .6 ? .05 * Math.sin(TIME * 30) : 0)); } } // the grass darkens a moment before it comes: enough to be seen at once, and more
      // the two ladies; the elder a little nearer the house, which suits her
      const ly = Math.min(e + 46, EY - 36), cold_ = k === 'cold', going = k !== 'back' && !cold_ && G.state !== 'intro';
      Guests.draw('mrslong', lx, ly, { tall: 62, dir: 'S', walk: going ? step : undefined, filter: 'saturate(.28) brightness(.62)' });
      Guests.draw('eliz', ex + (cold_ ? Math.sin(TIME * 46) * .8 : 0), EY, { tall: 62, dir: ex - lastX > .3 ? 'SE' : ex - lastX < -.3 ? 'SW' : 'S', walk: going ? step : undefined, filter: cold_ ? 'saturate(.45) brightness(.8)' : undefined });
      shade(e, T); ctx.save(); ctx.globalAlpha = .66; ctx.drawImage(sc, 0, 0); ctx.restore();
      if (sun > 0) softly(ex, EY - 28, 46, 52, '255,236,170', .3 * clamp(sun, 0, 1)); // she is in the sun, and knows it
      if (cold_) softly(ex, EY - 28, 30, 44, '150,190,255', .3 * clamp(1.15 - t, 0, 1));
      if (G.state !== 'play') return;
      { const w = 86; meter(W - 40 - w, 13, w, Math.min(1, (i + clamp(st / dur, 0, 1)) / N), 'She has said', { back: true, size: 9 }); }
      if (word && k === 'talk') { const u = word.t, s = 24 + 4 * easeOut(clamp(u * 5, 0, 1)), z = Math.min(s, s * 150 / measure(word.w, { size: s, italic: true })); txt(word.w, W / 2, 172, { align: 'center', size: z, italic: true, color: '#fff2d0', a: .75 * clamp((1.2 - u) * 2, 0, 1), halo: true }); }
      const calm = { fill: '#33291a', color: '#ffe6b0' };
      if (k === 'laugh' || k === 'back') {
        if (k === 'laugh') { alarm('There is only one thing to be done.', 32, calm); if (button(LAUGH, 'LAUGH', { size: 16, pulse: true })) { } if (t > 2.5) tapping(LAUGH.x + LAUGH.w - 22, LAUGH.y + 16, TIME); }
        else if (t < laughD) said('ELIZ', 'g_sd_laugh', ((DATA.script.game_lines || {}).g_sd_laugh || [])[1] || 'I beg your pardon, ma\u2019am.', 99, clamp(t * 6, 0, 1));
        return;
      }
      const L = TALK[i], pg = pages(L.text), at = spoken(), n = Math.max(0, pg.findIndex((p, j) => j === pg.length - 1 || at < pg[j + 1][0] - 1));
      said(L.who, L.id, pg[n][1], at - pg[n][0], clamp(st * 6, 0, 1));
      if (cold_) { }
      else if (still) { if (st > 1.2) alarm('It stands still. Only listen.', 32, calm); }
      else if (G.teach && moved < .25) { alarm('DRAG her. Keep her in the sun.', 32, calm); if (!inp.down) { const L = cols.map((c, i) => [c.k, LX(i)]).filter(q => q[0] === 'none').sort((a, b) => Math.abs(a[1] - ex) - Math.abs(b[1] - ex)), to = (L.find(q => Math.abs(q[1] - ex) > 12) || [0, 108])[1]; coach('drag', ex + 4, EY - 30, to, EY - 30); } }
      else if (cols.some(c => c.k === 'warn' && Math.abs(ex - LX(cols.indexOf(c))) < HALF && c.t > c.w * .45)) alarm(cols.some(c => c.hand) ? 'Out! Where it is light!' : 'The grass darkens. Step out!', 32);
    },
  };
  const LAUGH = { x: 43, y: 318, w: 130, h: 40 };
  // the lawn, one pair of mowing stripes wider than it was painted, so that all five of the places she can stand in are grass and not flower-bed
  let wide = null;
  function lawn() {
    const im = IMG.sd_lawn; if (!im || wide) return wide; wide = document.createElement('canvas'); wide.width = W; wide.height = im.height; const c = wide.getContext('2d');
    for (const [s, w, d] of [[14, 94, 0], [79, 29, 94], [108, 93, 123]]) c.drawImage(im, s, 0, w, im.height, d, 0, w, im.height); return wide;
  }
  function lawnIcon(x, y) { const im = IMG.sd_lawn; if (im) ctx.drawImage(im, 12, 60, 50, 44, x - 25, y - 22, 50, 44); else rect(x - 25, y - 22, 50, 44, '#6f9a44'); }
  // what is being said, at the foot of the lawn: each word lit as it is said
  function said(who, id, s, at, a) {
    const f = { size: 11.5, italic: true }, cen = who === 'N', Ls = wrap(s, cen ? 184 : 152, f), h = Math.max(36, Ls.length * 13.5 + 13), y = H - h - 6; box(6, y, W - 12, h, { a });
    if (!cen && a > .5) headIcon(who, 11, y + (h - 28) / 2, 28, AU.voice && AU.voice.id === id ? mouth(who, id, AU.voice.time()) : 'rest'); let c = 0;
    Ls.forEach((l, n) => { let x = cen ? W / 2 - measure(l, f) / 2 : 46; for (const w of l.split(' ')) { txt(w, x, y + 16 + n * 13.5 + (h - Ls.length * 13.5 - 13) / 2, { ...f, a: a * (at >= c ? 1 : .66) }); x += measure(w + ' ', f); c += w.length + 1; } });
  }
  // the shadow of the house: all of one darkness, so it is made on a sheet of its own and laid over the lawn and whoever is on it
  function shade(e, T) {
    g.clearRect(0, 0, W, H); g.fillStyle = INKC; g.fillRect(0, 0, W, Math.max(0, e)); if (e < -20) return;
    g.fillRect(0, e, 10, 5); g.fillRect(W - 10, e, 10, 5); g.beginPath(); g.moveTo(62, e - 1); g.lineTo(108, e + 9); g.lineTo(154, e - 1); g.fill(); // the ends of the roof, and the pediment over the door
    for (let c = 0; c < 5; c++) { const x = LX(c), q = cols[c], warn = q.k === 'warn' ? q.t / q.w : 0, tw = warn > .5 ? Math.sin(TIME * 34) * 1 : 0, stub = 9 + warn * 12 + tw;
      const y0 = c === 2 ? e + 7 : e; g.fillRect(x - 8, e, 16, stub + y0 - e); g.fillRect(x - 10, y0 + stub - 3, 20, 3); for (const o of [-7, -1.5, 4]) g.fillRect(x + o, y0 + stub, 3, 4); // a stack, and its pots
      if ((q.k === 'down' || q.k === 'back') && q.tip > 0) { const bot = lerp(e + stub, q.hand ? EY + 30 : H + 8, q.tip);
        if (q.hand) { const h = IMG['sd_hand' + c % 3]; g.fillRect(x - 10, e, 20, Math.max(0, bot - 40 - e)); if (h) { g.save(); g.translate(x, bot - 42); if (c % 2) g.scale(-1, 1); g.drawImage(h, -23, 4, 46, 35); g.restore(); } }
        else { g.fillRect(x - HALF, e, HALF * 2, bot - e); } }
    }
    if (k === 'laugh') for (let c = 0; c < 5; c++) { const h = IMG['sd_hand' + c % 3], x = LX(c), d = clamp(t / 4, 0, 1) * 30 + Math.sin(T * 2 + c) * 2; if (h) { g.save(); g.translate(x, e + d - 30); if (c % 2) g.scale(-1, 1); g.drawImage(h, -26, 4, 52, 39); g.restore(); } }
  }
  return MiniGame(cfg, onWin);
}; }

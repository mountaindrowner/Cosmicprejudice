// Chapter XVIII: Above a Quarter of an Hour. Lydia waits in the front parlour of the yellow house, and somebody has dealt for two. The game is Snap, and the house plays for time:
// a pair is a minute gone. The clock allows a quarter of an hour of it; the window behind the other chair allows six days. There is a little more of somebody in the chair each time.
'use strict';
DATA.scenes.push('qs_day', 'qs_dusk', 'qs_night', 'qs_coat', 'qs_coat_dusk', 'qs_coat_night', 'qs_who', 'qs_papa', 'qs_queen', 'qs_officer', 'qs_fish', 'qs_bonnet', 'qs_key', 'qs_house', 'qs_clock', 'qs_blank', 'qs_back', 'qs_glove_l', 'qs_glove_r', 'qs_hand', 'qs_fan', 'qs_ribbon', 'qs_locket', 'qs_purse');
GAMES.quarter = onWin => {
  // the table is a real one: x across it and z away from her, in the units of a card 46 wide; EYE is how high she sits over it, HOR where her eye is level
  const HOR = 136, F = 216, EYE = 160, FAR = 331, px = (x, z) => 108 + x * F / z, py = (z, h = 0) => HOR + (EYE - h) * F / z;
  const CW = 46, MINE = [-27, 236], HIS = [27, 236], STOCK = [[-73, 214], [79, 284]], WON = [[73, 212], [-79, 288]], REST = [[-35, 1], [35, 1]], LEN = 100, STAKES = [['fan', -38, 44], ['ribbon', -2, 30], ['locket', 32, 24], ['purse', 64, 28]], SZ = 181;
  // the five hands. cards: what is in the pack. gap: between one card and the next. quick: how long the other hand takes to see a pair. lapse: what the window does before it
  const HANDS = [
    { cards: ['queen', 'fish', 'bonnet', 'key'], gap: 1.2, quick: 3.4, pic: 'qs_day', day: '' },
    { cards: ['queen', 'fish', 'bonnet', 'key', 'house'], gap: 1.1, quick: 1.9, pic: 'qs_dusk', day: 'Tuesday.', lapse: ['qs_dusk', 'qs_night', 'qs_day', 'qs_dusk'], tell: 'Be QUICKER than the gloves!', say: null },
    { cards: ['queen', 'officer', 'fish', 'key', 'clock'], blank: 1, gap: 1.02, quick: 1.7, pic: 'qs_coat', day: 'Thursday.', lapse: ['qs_night', 'qs_day', 'qs_dusk', 'qs_night', 'qs_coat'], tell: 'The lady with NO FACE pairs with nobody.', say: 'I do think the sun sets very often here.' },
    { cards: ['queen', 'officer', 'house', 'bonnet', 'clock'], blank: 1, bluff: 1, gap: .98, quick: 1.6, pic: 'qs_coat_dusk', day: 'Friday.', lapse: ['qs_coat_dusk', 'qs_coat_night', 'qs_coat', 'qs_coat_dusk'], tell: 'The gloves may PRETEND. Look at the cards.', say: 'What a time he is settling it!' },
    { cards: ['queen', 'officer', 'fish', 'bonnet', 'key', 'clock'], blank: 1, bluff: 1, gap: .92, quick: 1.45, pic: 'qs_who', day: 'Saturday.', lapse: ['qs_coat_night', 'qs_coat', 'qs_coat_dusk', 'qs_who'], tell: 'The last hand!', say: 'I am sure it is above a quarter of an hour.' },
  ];
  const LIGHT = { day: [255, 255, 255], dusk: [255, 206, 172], night: [138, 150, 196] }, hour = p => /night|who/.test(p) ? 'night' : /dusk/.test(p) ? 'dusk' : 'day', body = p => /coat|who/.test(p);
  let k = 'deal', t = 0, n = 0, pic = 'qs_day', was = null, fade = 1, mine = 0, his = 0, things = STAKES.map(s => s[0]), piles = [[], []], fly = [], side = 0, wait = 1.1, till = 2, last = [null, null], reach = 0, who = 0, slapT = 9, feint = 0, fed = 0, taken = null, slips = 0, beaten = 0, lapse = [], limbs = 0, told = 0, first = 0, wonN = [0, 0], day = '', over = 0, sweep = null;
  const C = Chat(), H_ = () => HANDS[n], mins = () => Math.min(15, n * 3 + mine), go_ = q => { k = q; t = 0; }, top = s => piles[s][piles[s].length - 1], pair = () => top(0) && top(1) && top(0).m === top(1).m && top(0).m !== 'blank';
  const quick = G => H_().quick * G.kind;
  const card = (m, x, z, r) => ({ m, x: x + rnd(-1.5, 1.5), z: z + rnd(-2, 2), r: r === undefined ? rnd(-.07, .07) : r });
  function next(s) { // the next card from the pack: a pair when it is time for one, and never by accident
    const o = top(1 - s), h = H_(); if (o && till <= 0 && o.m !== 'blank') { till = rint(1, 3) + (n === 0 ? 0 : rint(0, 1)); return o.m; }
    till--; if (h.blank && o && o.m === 'queen' && Math.random() < .5) return 'blank'; if (h.blank && o && o.m === 'blank' && Math.random() < .5) return 'queen'; if (h.blank && last[s] !== 'blank' && !(o && o.m === 'blank') && Math.random() < .1) return 'blank';
    return pick(h.cards.filter(m => m !== (o && o.m) && m !== last[s]));
  }
  function deal() { const s = side, m = next(s), to = s ? HIS : MINE; side = 1 - side; last[s] = m; fly.push({ m, s, a: STOCK[s], c: card(m, to[0], to[1]), t: 0 }); AU.sfx('cardturn', .45, rnd(.95, 1.1)); }
  function newHand(i) { n = i; mine = his = 0; piles = [[], []]; fly = []; last = [null, null]; till = 2; side = 0; wait = 1.2; fed = 0; feint = 0; first = 1; go_('deal'); }
  function clear(to) { sweep = { cards: piles[0].slice(-1).concat(piles[1].slice(-1)), to: WON[to], t: 0 }; piles = [[], []]; last = [null, null]; till = rint(1, 3); wonN[to]++; }
  // her hand comes down
  function slap(G) {
    slapT = 0; who = 0; feint = 0; AU.sfx('cardput', 1, .7); shake(.6, .12);
    if (k === 'pair') { mine++; G.learned(); const m = mins(); cheer(m >= 15 ? 'A quarter of an hour!' : 'SNAP! A minute gone.', 108, 214, Math.min(6, mine + n)); AU.sfx('clock', .5); go_('took'); over = 1; }
    else { if (n) slips++; if (n === 0) { oops('Those two are not the same.', 108, 226); go_('shy'); } else { oops(top(0) && top(1) && (top(0).m === 'blank' || top(1).m === 'blank') ? 'She has no face. Not a pair.' : 'Not a pair!', 108, 226); go_('shy'); his++; who = 2; } }
  }
  function lose(G) { // three pairs to the other hand: something of hers goes across the table
    const id = things.shift(); taken = { id, t: 0 }; go_('lost'); AU.sfx('rustle', .7); C.say('LYDIA', things.length ? id === 'fan' ? 'When I am married I shall have a dozen fans.' : 'Oh, very well.' : 'I shall go down and hurry him.', { now: 1 });
  }
  const cfg = {
    id: 'quarter', title: 'Above a Quarter of an Hour', music: 'cards', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'You are Lydia, in the front parlour of the yellow house. Mr. Wickham has gone below to settle his account, and somebody has dealt you a hand at Snap. The house plays for TIME: win fifteen minutes of it, and you may go home.', rows: [
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#33482f'); const same = q % 3 > 1.4; small('qs_fish', x - 11, y, .58); small(same ? 'qs_fish' : 'qs_key', x + 11, y, .58); if (same) tapping(x + 4, y + 8, q); }, 'Two cards are turned up. TAP when they are the SAME.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#33482f'); small('qs_key', x - 11, y + 5, .5); small('qs_key', x + 11, y + 5, .5); const im = IMG.qs_glove_r; ctx.save(); ctx.beginPath(); ctx.rect(x - 25, y - 22, 50, 44); ctx.clip(); if (im) img(im, x - 9, y - 58 + Math.max(0, Math.sin(q * 2)) * 16, { s: .42 }); ctx.restore(); }, 'Be quicker than the OTHER HAND. Three pairs win.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#33482f'); const im = IMG.qs_fan; if (im) img(im, x - 21, y - 16 - (q % 3 > 1.6 ? Math.min(12, (q % 3 - 1.6) * 14) : 0), { s: .34, a: q % 3 > 2.4 ? 1 - (q % 3 - 2.4) / .6 : 1 }); }, 'If the other hand wins three, it takes one of your THINGS.'],
    ] },
    hint: 'TAP only when the two cards are the SAME. There is no hurry till then.',
    winText: 'Lydia was taken to her aunt\u2019s in Gracechurch Street. She complained of the wait all the way there.',
    score: { hi: false, marks: [5, 1], how: 'be beaten to no more than one pair.', get: () => ({ v: beaten + slips, text: things.length === 4 ? (beaten + slips ? `She kept all her things. Pairs lost: ${beaten + slips}` : 'She never lost a pair') : `She came home without her ${STAKES.map(s => s[0]).filter(s => !things.includes(s)).join(' or her ')}` }) },
    near: () => { const m = mins(); return `She had won ${m} minute${m === 1 ? '' : 's'} of it.`; },
    init(G) { G.dbg = q => { if (q !== undefined) { newHand(q); pic = H_().pic; limbs = q ? 1 : 0; } return { k, t, n, mine, his, mins: mins(), pair: k === 'pair', things: things.length, slips, beaten, bonnet: [108, 283], tops: [top(0) && top(0).m, top(1) && top(1).m], feint }; }; },
    start() { C.say('LYDIA', 'Lord, how slow he is!'); C.say('LYDIA', 'Who has dealt for two? I shall play both hands.'); },
    update(G, dt) {
      t += dt; slapT += dt; C.update(dt); fade = Math.min(1, fade + dt / .42); feint = Math.max(0, feint - dt); limbs = clamp(limbs + (n > 0 && !['papa', 'fuss'].includes(k) ? dt / 1.6 : -dt), 0, 1); if (sweep && (sweep.t += dt / .45) >= 1) sweep = null;
      for (const f of fly) { f.t += dt / .34; if (f.t >= 1) { f.done = 1; piles[f.s].push(f.c); if (piles[f.s].length > 4) piles[f.s].shift(); AU.sfx('cardput', .5, rnd(.95, 1.1)); } } const landed = fly.some(f => f.done); fly = fly.filter(f => !f.done);
      const tap = tapped() && !(inp.y < 24 && inp.x > W - 34);
      if (k === 'lapse') { if (lapse.length && fade >= 1) { was = pic; pic = lapse.shift(); fade = 0; if (hour(pic) === 'night') AU.sfx('clock', .35); } if (!lapse.length && fade >= 1 && t > 1) { if (n + 1 > 4) { go_('papa'); piles = [[], []]; AU.sfx('knock3', .7); C.say('MRB', 'Lydia. Put on your bonnet.', { now: 1 }); } else { newHand(n + 1); if (H_().say) C.say('LYDIA', H_().say, { now: 1 }); } } return; }
      if (k === 'papa') { if (t > .8 && !piles[0].length) { piles[0] = [card('bonnet', 0, 236, 0)]; AU.sfx('cardturn', .7); } if (tap && t > 1) { slapT = 0; who = 0; AU.sfx('rustle', .7); cheer('', 108, 283, 5); C.say('LYDIA', 'Papa! What a fuss. I have not been here a quarter of an hour.', { now: 1 }); go_('fuss'); } return; }
      if (k === 'fuss') { if (t > 1.4 && !C.busy()) G.win(); return; }
      if (k === 'deal') {
        if (landed && pair()) { go_('pair'); AU.sfx('good', n ? 0 : .3, 1.2); return; }
        if (landed && H_().bluff && !fed && top(0) && top(1) && Math.random() < .34) { feint = .5; fed = 3; } else if (landed && fed) fed--;
        if (tap && top(0) && top(1) && !fly.length && slapT > .5) return slap(G); if (tap && fly.length && fly[0].t > .75 && top(1 - fly[0].s) && top(1 - fly[0].s).m === fly[0].m && fly[0].m !== 'blank') early = .3;
        if (!fly.length && (wait -= dt) <= 0) { deal(); wait = H_().gap * (G.kind > 1 ? 1.1 : 1) - .34; }
      }
      else if (k === 'pair') {
        if (tap || early > 0) { early = 0; slap(G); return; }
        if (n === 0 && !first && t > quick(G)) { pop('That was a pair.', 108, 218, '#ffe0b0', 1.1); go_('deal'); wait = .3; } // there is nobody to take it
        else if (n > 0 && t > quick(G) - .12) { who = 1; slapT = 0; his++; beaten++; AU.sfx('cardput', 1, .55); shake(.8, .16); pop(['The gloves have it.', 'Too slow!', 'The gloves have it.'][beaten % 3], 108, 214, '#ffb09a', 1.2); go_('took'); over = 0; }
      }
      else if (k === 'took') { if (t > .42 && over !== null) { clear(over ? 0 : 1); if (over) first = 0; over = null; } if (t > 1.05) after(G); }
      else if (k === 'shy') { if (t > .3 && who === 2) { who = 1; slapT = 0; AU.sfx('cardput', .8, .6); } if (t > .75 && n > 0 && piles[0].length) clear(1); if (t > 1.2) after(G); }
      else if (k === 'lost') { taken.t += dt; if (t > 1.9 && !(!things.length && C.busy())) { if (!things.length) return G.fail('Lydia had nothing left to play for, and went down to hurry him.'); mine = his = 0; taken = null; piles = [[], []]; go_('deal'); wait = .7; pop('Again. The minutes are to be won over.', 108, 214, '#ffe0b0', 1); } }
      early = Math.max(0, early - dt);
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0), q = ease(fade); if (was && fade < 1) img(was, 0, 0); img(pic, 0, 0, { a: was ? q : 1 });
      const la = LIGHT[hour(was || pic)], lb = LIGHT[hour(pic)], L_ = lb.map((v, i) => Math.round(lerp((was ? la : lb)[i], v, q))), dark = lerp(was && hour(was) === 'night' ? 1 : 0, hour(pic) === 'night' ? 1 : 0, q);
      if (dark > 0) softly(194, 104, 46 + Math.sin(T * 7) * 1.5, 50, '255,190,90', (.16 + Math.sin(T * 11) * .02) * dark); // the candle
      table(G, T, L_, dark);
      if (G.state !== 'play') return;
      const m = mins(); meter(66, 13, 100, m / 15, 'A quarter of an hour', { back: true, size: 9, color: GOLD }); count(`${m} minute${m === 1 ? '' : 's'}`, 8);
      if (k !== 'papa' && k !== 'fuss' && k !== 'lapse') { score(8, 27, mine, 'Lydia', 0); if (n > 0) score(W - 8, 27, his, 'The other hand', 1); }
      if (C.now) C.draw(8, 40, W - 16);
      const say = s => alarm(s, 352, { fill: '#33291a', color: '#ffe6b0' });
      if (k === 'lapse') { const d = n + 1 > 4 ? 'Sunday.' : HANDS[n + 1].day; if (t > .9) txt(d, W / 2, 196, { align: 'center', size: 24, italic: true, color: '#fff2d8', halo: true, a: clamp((t - .9) * 2, 0, 1) }); }
      else if (k === 'pair' && (n === 0 || G.teach)) { alarm('The SAME! TAP!', 352); tapping(110, 280, TIME); }
      else if (k === 'papa') { if (t > 1) { say('TAP the BONNET.'); tapping(112, 284, TIME); } }
      else if (k === 'deal' || k === 'pair') say(n && mine + his === 0 ? H_().tell : n === 0 ? 'Wait for two that are the SAME.' : 'TAP when the two are the SAME.');
    },
  };
  let early = 0;
  function after(G) {
    if (his >= 3) return lose(G);
    if (mine >= 3) { go_('lapse'); lapse = n < 4 ? HANDS[n + 1].lapse.slice() : ['qs_papa']; if (n === 0) lapse.unshift('qs_dusk'); if (lapse[0] === pic) lapse.shift(); AU.sfx('good', .8, 1 + n * .08); burst(108, 270, 16, '#ffe6a8'); return; }
    go_('deal'); wait = .35;
  }

  // ---------- the table ----------
  // everything upon it is laid flat, in the perspective of the table itself; it has a shadow on the baize, and is seen by the light of the hour
  const RES = 2, lay = mk(W * RES, H * RES), lit = mk(W * RES, H * RES), flats = {};
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function small(name, x, y, s) { const im = IMG[name]; if (im) img(im, x - im.width * s * .5 * .6, y - im.height * s * .5 * .6, { s: s * .6 }); }
  // a thing turned as it lies, seen from straight above: 2 to the unit. (Most lie still, and are kept)
  function plan(name, w, r, sx, black) {
    const key = name + w + '|' + Math.round(r * 60) + '|' + Math.round(sx * 20) + (black ? 'k' : ''); if (flats[key]) return flats[key]; const im = black ? shape(name, '#0a0c06', 1) : IMG[name]; if (!im) return null;
    const h = w * im.height / im.width, D = Math.ceil(Math.hypot(w, h)) + 2, c = mk(D * 2, D * 2), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(D, D); g.rotate(r); g.scale(sx, 1); g.drawImage(im, -w, -h, w * 2, h * 2); c.D = D; const ks = Object.keys(flats); if (ks.length > 160) delete flats[ks[0]]; return flats[key] = c;
  }
  // what lies still is drawn once, and kept as it looked
  const kept = new Map();
  function flat(g, name, x, z, w, o = {}) {
    if (!o.still) return project(g, name, x, z, w, o); const key = [name, x.toFixed(2), z.toFixed(2), w, (o.r || 0).toFixed(3), (o.h || 0).toFixed(2), o.black ? 1 : 0].join(); let c = kept.get(key);
    if (!c) { if (!IMG[name]) return; const D = Math.hypot(w, w * IMG[name].height / IMG[name].width) / 2 + 3, near = Math.max(70, z - D), x0 = Math.floor(Math.min(px(x - D, near), px(x - D, z + D)) * RES) - 2, x1 = Math.ceil(Math.max(px(x + D, near), px(x + D, z + D)) * RES) + 2, y0 = Math.floor(py(Math.min(FAR, z + D), o.h || 0) * RES) - 2, y1 = Math.ceil(py(near, o.h || 0) * RES) + 2; c = mk(x1 - x0, y1 - y0); const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.translate(-x0, -y0); project(q, name, x, z, w, o); c.at = [x0, y0]; kept.set(key, c); if (kept.size > 90) kept.delete(kept.keys().next().value); }
    g.drawImage(c, c.at[0], c.at[1]);
  }
  function project(g, name, x, z, w, o = {}) {
    const c = plan(name, w, o.r || 0, o.sx === undefined ? 1 : o.sx, o.black); if (!c) return; const D = c.D, h = o.h || 0, far = Math.min(o.far || FAR, z + D / 2), near = z - D / 2; if (near < 60) return; const y0 = Math.floor(py(far, h) * RES), y1 = Math.min(H * RES, Math.ceil(py(near, h) * RES));
    g.globalAlpha = o.a === undefined ? 1 : o.a;
    for (let y = y0; y < y1; y++) { const zz = (EYE - h) * F / ((y + .5) / RES - HOR), v = (z + D / 2 - zz) * 2; if (v < 0 || v >= D * 2 || zz > far) continue; g.drawImage(c, 0, Math.min(v, D * 2 - 1), D * 2, 1, px(x - D / 2, zz) * RES, y, D * F / zz * RES, 1); } g.globalAlpha = 1;
  }
  function table(G, T, L_, dark) {
    const all = [], put = (name, x, z, w, o = {}) => all.push([name, x, z, w, o]);
    // the packs, and what has been won
    for (const s of [0, 1]) { const [x, z] = STOCK[s]; if (k !== 'papa' && k !== 'fuss') for (let i = 0; i < 4; i++) put('qs_back', x, z, CW, { r: s ? -.06 : .05, h: i * 1.1, low: i, still: 1 }); const [wx, wz] = WON[s]; for (let i = 0; i < Math.min(5, wonN[s]); i++) put('qs_back', wx, wz, CW, { r: (s ? .1 : -.12) + (i % 3 - 1) * .09, h: i * .8, low: i, still: 1 }); }
    // what she plays for
    STAKES.forEach(([id, x, w]) => { if (things.includes(id)) put('qs_' + id, x, SZ, w, { r: id === 'fan' ? -.1 : 0, still: 1 }); });
    for (const p of piles) p.forEach((c, i) => put('qs_' + c.m, c.x, c.z, k === 'papa' || k === 'fuss' ? 58 : CW, { r: c.r, h: i * .6, low: i, still: 1 }));
    if (sweep) { const u = ease(clamp(sweep.t, 0, 1)); sweep.cards.forEach((c, i) => put(u < .4 ? 'qs_' + c.m : 'qs_back', lerp(c.x, sweep.to[0], u), lerp(c.z, sweep.to[1], u), CW, { r: c.r + u * .3, h: 3 + Math.sin(u * Math.PI) * 14 + i })); }
    for (const f of fly) { const u = ease(clamp(f.t, 0, 1)), tn = clamp((f.t - .15) / .6, 0, 1), face = tn > .5; put(face ? 'qs_' + f.m : 'qs_back', lerp(f.a[0], f.c.x, u), lerp(f.a[1], f.c.z, u), CW, { r: f.c.r * u, h: 4 + Math.sin(u * Math.PI) * 26, sx: Math.max(.06, Math.abs(Math.cos(tn * Math.PI))) }); }
    // the other hand: a pair of gloves. They come over the edge of the table with nobody in them; when there is a coat, they lie at the ends of its sleeves
    if (limbs > 0) {
      const edge = body(pic) && fade > .5 ? 322 : FAR, c_ = clamp(limbs * 1.25, 0, 1), eager = k === 'pair' ? clamp(t / quick(G), 0, 1) : 0, down = who === 1 && slapT < .8 ? (slapT < .07 ? slapT / .07 : slapT < .4 ? 1 : 1 - ease((slapT - .4) / .4)) : 0, sham = feint > 0 ? Math.sin((.5 - feint) / .5 * Math.PI) : 0;
      for (const s of [0, 1]) {
        const lead = s === 1; let [x] = REST[s], tip = 268 + (1 - ease(c_)) * 74, h = 1, r = s ? .06 : -.06; tip += Math.sin(T * 1.3 + s * 2) * 1 + (c_ < 1 ? Math.sin(limbs * 30 + s * 2) * 4 * (1 - c_) : 0);
        if (lead) { const u = Math.max(down, sham * .55, eager * .22); x = lerp(x, 4, u); tip = lerp(tip, 214, u); h += (down ? (slapT < .07 ? 20 * (1 - slapT / .07) : 0) : sham * 16 + eager * 9 + (eager ? Math.sin(T * 26) * eager * .8 : 0)); r = lerp(r, -.04, u); if (fly.length && fly[0].s === 1 && fly[0].t < .4) { x += 16 * (1 - fly[0].t / .4); } }
        if (!lead && taken) { const u = taken.t < .7 ? ease(taken.t / .7) : 1, v = clamp((taken.t - .8) / .9, 0, 1), [, sx, w] = STAKES.find(q => q[0] === taken.id), z_ = lerp(SZ, 372, ease(v)); x = lerp(lerp(x, sx, u), REST[0][0], ease(v)); tip = lerp(lerp(tip, SZ + 4, u), 340, ease(v)); h = 6 * Math.sin(u * Math.PI); put('qs_' + taken.id, lerp(sx, REST[0][0], ease(v)), z_, w, { h: 1 }); if (taken.t > 1.7) tip = lerp(tip, 268, clamp((taken.t - 1.7) * 3, 0, 1)); }
        put('qs_glove_' + (s ? 'l' : 'r'), x, tip + LEN / 2, LEN * 58 / 143, { r, h, far: tip + LEN > edge ? edge : FAR });
      }
    }
    // hers
    if (who !== 1 && slapT < .75) { const u = slapT < .09 ? slapT / .09 : slapT < .36 ? 1 : 1 - ease((slapT - .36) / .39); put('qs_hand', 3, lerp(76, 172, u), 56, { r: -.05, h: slapT < .09 ? 26 * (1 - u) + 2 : 2 + (1 - u) * 14 }); }
    // the shadows first, and then the things, in the light
    const a = lay.getContext('2d'), b = lit.getContext('2d'); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, lay.width, lay.height); a.imageSmoothingEnabled = false;
    for (const [name, x, z, w, o] of all) if (!o.low) flat(a, name, x + 2 + (o.h || 0) * .35, z - 2 - (o.h || 0) * .3, w, { ...o, h: 0, black: 1, far: o.far });
    ctx.save(); ctx.globalAlpha *= .42; ctx.drawImage(lay, 0, 0, W, H); ctx.restore();
    a.clearRect(0, 0, lay.width, lay.height); for (const [name, x, z, w, o] of all) flat(a, name, x, z, w, o);
    b.globalCompositeOperation = 'copy'; b.drawImage(lay, 0, 0); a.globalCompositeOperation = 'multiply'; if (dark > .02) { const g = a.createRadialGradient(170 * RES, 250 * RES, 10, 170 * RES, 250 * RES, 190 * RES), w = v => L_.map((c, i) => Math.round(lerp(c, [255, 222, 160][i], v * dark))).join(); g.addColorStop(0, `rgb(${w(.75)})`); g.addColorStop(1, `rgb(${w(.1)})`); a.fillStyle = g; } else a.fillStyle = `rgb(${L_.join()})`; a.fillRect(0, 0, lay.width, lay.height);
    a.globalCompositeOperation = 'destination-in'; a.drawImage(lit, 0, 0); ctx.drawImage(lay, 0, 0, W, H);
  }
  function score(x, y, v, label, right) { // three to the hand
    const f = { size: 9.5, sc: true }, w = measure(label, f) + 38, x0 = right ? x - w : x; rect(x0 - 4, y - 4, w + 8, 14, '#0b0806', .72); txt(label, x0, y + 6, { ...f, color: '#d8c8a8' }); for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(x0 + w - 27 + i * 11, y + 3); ctx.rotate(Math.PI / 4); rect(-3, -3, 6, 6, i < v ? (right ? '#d8705c' : GOLD) : '#6a5a44'); if (i >= v) rect(-1.8, -1.8, 3.6, 3.6, '#17110c'); ctx.restore(); }
  }
  return MiniGame(cfg, onWin);
};

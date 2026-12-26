// Chapter XVIII: Above a Quarter of an Hour. Lydia's account of the front parlour. The clock on the chimney-piece agrees with her; the window does not.
'use strict';
DATA.scenes.push('qu_room', 'qu_fg', 'qu_glass', 'qu_fan', 'qu_tea', 'qu_cup', 'qu_cards', 'qu_hand', 'qu_bonnet', 'qu_clock', 'qu_i_glass', 'qu_i_fan', 'qu_i_tea', 'qu_i_cards', 'qu_i_window', 'qu_i_bonnet');
GAMES.quarter = onWin => {
  const DAY = 12.5, DAYS = 6, LONG = DAY * DAYS, DOOR = [96, 185], MID = [132, 213], BONNET = [198, 166];
  // what there is in the room to amuse her. at: where it is; stand: where she stands to it; from: the day on which it is first thought of
  const THINGS = {
    glass: { at: [37, 120], r: 20, stand: [50, 211], dir: 'W', snd: ['curtsey', .5], say: 'La! I look very well in this glass.' },
    fan: { at: [84, 137], r: 19, stand: [86, 209], dir: 'N', snd: ['rustle', .6, 1.3], say: 'When I am married I shall have a dozen fans.' },
    window: { at: [191, 92], r: 0, stand: [188, 217], dir: 'N', snd: ['sash', .3, 1.4] },
    tea: { at: [171, 160], r: 18, stand: [151, 214], dir: 'E', from: 1, snd: ['clink', .6, 1.2], say: 'Somebody has brought tea. How civil!' },
    cards: { at: [127, 227], r: 20, stand: [131, 214], dir: 'S', from: 2, snd: ['cards', .6], say: 'Who has dealt for two? I shall play both hands.' },
  };
  const WINDOW = { x: 164, y: 34, w: 52, h: 106 }, GLASS = { x: 173, y: 41, w: 30, h: 105 };
  const BORED = ['I shall go down and hurry him.', 'What a time he is settling it!', 'I am sure it is above a quarter of an hour.'];
  const L = { x: MID[0], y: MID[1], dir: 'S', walk: 0, to: null, then: null, sp: 60 };
  let k = 'idle', t = 0, want = null, left = 0, limit = 1, wait = 1.6, doors = 0, bored = 0, done = 0, last = null, said = {}, queue = ['glass', 'fan', 'window'], sun = 0, wrong = 0, worn = 0, gone = 0, used = null, away = 0;
  const C = Chat(), day = G => Math.min(DAYS - 1, Math.floor(G.t / DAY));
  // the room is painted from above and near: she is smaller the farther off she stands (by the doorway she comes to the latch of it, and no higher)
  const tall = () => 81 + (L.y - 190) * .5;
  const go_ = q => { k = q; t = 0; };
  const walkTo = (p, sp, then) => { L.to = p; L.sp = sp; L.then = then; };
  const hitLydia = () => inp.x > L.x - 24 && inp.x < L.x + 24 && inp.y > L.y - tall() * .95 && inp.y < L.y + 10;
  const hitThing = id => { const q = THINGS[id]; return id === 'window' ? inRect(inp.x, inp.y, WINDOW) && inp.y < 142 : Math.hypot(inp.x - q.at[0], inp.y - q.at[1]) < q.r; };
  const here = (G, id) => (THINGS[id].from || 0) <= day(G);
  function think(G) { // what she would like next: the new thing, if there is one; or else anything but what she has just had
    let id = queue.shift();
    if (!id) for (const n of ['tea', 'cards']) if (here(G, n) && !said[n] && last !== n) id = n;
    if (!id) id = pick(Object.keys(THINGS).filter(n => here(G, n) && n !== last));
    want = id; limit = left = lerp(6.4, 3.4, clamp(G.t / LONG, 0, 1)) * G.kind + (done < 2 ? 3 : 0); go_('want'); wrong = 0; AU.sfx('ui_tap', .35, 1.5);
  }
  function amuse(G, id) { // she goes to it
    const q = THINGS[id]; last = id; done++; want = null; used = id; cheer('', q.at[0], q.at[1], Math.min(5, done - 1)); G.learned(); go_('go');
    walkTo(q.stand, 64, () => { L.dir = q.dir; go_('use'); AU.sfx(...q.snd); const line = id === 'window' ? (day(G) >= 2 && !said.window ? 'I do think the sun sets very often here.' : '') : !said[id] && q.say; if (line) { said[id] = 1; C.say('LYDIA', line, { now: 1 }); } });
  }
  function toDoor(G) { // nobody has amused her
    want = null; bored++; C.say('LYDIA', BORED[(bored - 1) % BORED.length], { now: 1 }); AU.sfx('stamp', .5); go_('huff');
  }
  const cfg = {
    id: 'quarter', title: 'Above a Quarter of an Hour', music: 'cards', amb: 'none', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Lydia sits in the yellow house, sure that Mr. Wickham is only gone down to settle a bill. Nobody who goes down there comes up. Keep her amused, till somebody comes to fetch her.', rows: [
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#3b3a30'); thought(x - 5, y - 4, 'fan', 1 - (q % 3) / 3, 14); const im = IMG.qu_i_fan; if (im) img(im, x - 5 - im.width * .4, y - 4 - im.height * .4, { s: .8 }); tapping(x + 13, y + 6, q); }, 'She thinks of a thing. TOUCH it in the room.'],
      [(x, y, q) => { rect(x - 25, y - 22, 50, 44, '#3b3a30'); rect(x + 8, y - 20, 13, 40, '#14100c'); rect(x + 6, y - 20, 2, 40, '#8a7a5c'); const u = (q % 2.4) / 2.4; Guests.draw('lydia', x - 14 + Math.min(u, .7) * 22, y + 21, { tall: 44, dir: 'E', walk: q * 1.6 }); if (u > .45) tapping(x - 12 + Math.min(u, .7) * 22, y + 2, q); }, 'If she goes to the DOOR, TOUCH LYDIA.'],
    ] },
    hint: 'TOUCH the thing she is thinking of. If she walks to the door, TOUCH LYDIA.',
    winText: 'Lydia was taken to her aunt\u2019s in Gracechurch Street. She complained of the wait all the way there.',
    score: { hi: false, marks: [2, 0], how: 'amuse her every time, before she sets off for the door.', get: () => ({ v: bored, text: bored ? `She set off for the door ${['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times', 'ten times'][bored] || bored + ' times'}` : 'She never once set off for the door' }) },
    near: G => { const m = Math.max(1, Math.floor(clamp(G.t / LONG, 0, 1) * 15)); return `The clock had got through ${m} minute${m === 1 ? '' : 's'}.`; },
    init(G) { G.dbg = () => ({ k, t, want, left, limit, doors, bored, done, day: day(G), time: G.t, x: L.x, y: L.y, tall: tall(), at: want ? THINGS[want].at : null, bonnet: BONNET, worn }); },
    start() { C.say('LYDIA', 'Lord, how slow he is!'); },
    update(G, dt) {
      t += dt; C.update(dt);
      // her feet
      if (L.to) { const dx = L.to[0] - L.x, dy = L.to[1] - L.y, d = Math.hypot(dx, dy), s = L.sp * dt; if (d <= s) { L.x = L.to[0]; L.y = L.to[1]; L.to = null; const f = L.then; L.then = null; if (f) f(); } else { L.x += dx / d * s; L.y += dy / d * s; L.dir = Guests.quarter(dx, dy); L.walk += dt * L.sp / 26; } }
      const tap = tapped(), d = day(G);
      if (d !== sun) { sun = d; AU.sfx('clock', .3); }
      if (k === 'papa') { if (tap && Math.hypot(inp.x - BONNET[0], inp.y - BONNET[1]) < 26) { go_('fetch'); cheer('', BONNET[0], BONNET[1], 5); walkTo([188, 217], 64, () => { worn = 1; L.dir = 'S'; AU.sfx('rustle', .6); C.say('LYDIA', 'Papa! What a fuss. I have not been here a quarter of an hour.', { now: 1 }); go_('fuss'); }); } return; }
      if (k === 'fetch') return;
      if (k === 'fuss') { if (t > 1.2 && !L.to && !away) { away = 1; walkTo(DOOR, 40, () => { L.dir = 'N'; }); } if (t > 1.5 && !C.busy() && !L.to) G.win(); return; }
      if (G.t >= LONG && (k === 'idle' || k === 'want' || k === 'use' || k === 'home')) { want = null; L.to = null; go_('papa'); C.say('MRB', 'Lydia. Put on your bonnet.', { now: 1 }); AU.sfx('knock3', .7); L.dir = 'N'; return; }
      if (k === 'idle') { if (t > wait) think(G); }
      else if (k === 'want') {
        left -= dt;
        if (tap) { const id = Object.keys(THINGS).filter(n => here(G, n)).sort((a, b) => (a === 'window') - (b === 'window')).find(hitThing);
          if (id === want) amuse(G, id); else if (id) { wrong++; left -= .7; oops('Not that.', THINGS[id].at[0], Math.max(40, THINGS[id].at[1] - 6)); } }
        if (k === 'want' && left <= 0) toDoor(G);
      }
      else if (k === 'use') { if (t > 1.6) { used = null; go_('home'); walkTo(MID, 64, () => { L.dir = 'S'; go_('idle'); wait = rnd(.3, .7); }); } } // and back to the middle of the room, where nothing is behind her
      else if (k === 'huff') { if (tap && hitLydia()) return back(G); if (t > .7) { const far = Math.hypot(DOOR[0] - L.x, DOOR[1] - L.y); go_('bored'); walkTo(DOOR, far / (Math.max(2.3, far / 30) * G.kind), () => { L.dir = 'N'; doors++; go_('door'); AU.sfx('creakstep', .7); shake(.8, .2); }); } }
      else if (k === 'bored') { if (tap && hitLydia()) back(G); }
      else if (k === 'door') { if (tap && hitLydia()) back(G); else if (t > 2.5 * G.kind) { go_('down'); AU.sfx('stairs', .8); } }
      else if (k === 'down') { gone = clamp(t / .9, 0, 1); L.y = DOOR[1] - gone * 6; L.walk += dt * 1.6; if (t > 1.3) { AU.sfx('doorshut', .7); G.fail('Lydia went down to hurry him.'); } }
      else if (k === 'back') { /* walking back */ }
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st * .0 : 0), p = k === 'papa' || k === 'fetch' || k === 'fuss' || T >= LONG ? .2 : (T % DAY) / DAY, d = day(G);
      const night = clamp((p - .66) / .1, 0, 1) * (1 - clamp((p - .93) / .07, 0, 1)), dusk = clamp((p - .5) / .14, 0, 1) * (1 - clamp((p - .7) / .08, 0, 1)), dawn = p > .93 ? (p - .93) / .07 : 0;
      img('qu_room', 0, 0);
      // the window: the sun goes over it, and it is evening, and it is night
      ctx.save(); ctx.beginPath(); ctx.rect(GLASS.x, GLASS.y, GLASS.w, GLASS.h); ctx.clip();
      const u = clamp(p / .66, 0, 1), sx = GLASS.x - 6 + u * (GLASS.w + 12), sy = GLASS.y + 78 - Math.sin(u * Math.PI) * 62;
      if (night < 1) { softly(sx, sy, 20, 20, dusk > .3 ? '255,170,80' : '255,250,220', .9 * (1 - night)); softly(sx, sy, 6, 6, '255,255,240', 1 - night); }
      if (dusk > 0) rect(GLASS.x, GLASS.y, GLASS.w, GLASS.h, '#e07828', .42 * dusk);
      if (night > 0) { rect(GLASS.x, GLASS.y, GLASS.w, GLASS.h, '#0a1226', .9 * night); for (let i = 0; i < 7; i++) rect(GLASS.x + 4 + (i * 17) % 36, GLASS.y + 8 + (i * 29) % 70, 1, 1, '#dfe6f4', night * (.5 + .5 * Math.sin(TIME * 2 + i))); }
      if (dawn > 0) rect(GLASS.x, GLASS.y, GLASS.w, GLASS.h, '#f0b890', .35 * dawn * (1 - dawn) * 4);
      if (night > 0) { for (const y of [66, 120]) rect(GLASS.x, y, GLASS.w, 1.2, '#3b4150', night); rect(GLASS.x, 92.5, GLASS.w, 2.4, '#3b4150', night); rect(187.5, GLASS.y, 1.3, GLASS.h, '#3b4150', night); } // the bars of it, by the light of the room
      ctx.restore();
      if (night < 1 && p < .66) softly(150 - u * 70, 300, 60, 26, '255,240,200', .13 * Math.sin(u * Math.PI) * (1 - night)); // where it falls on the carpet
      // the things, as they were left, and as they were not
      img('qu_glass', 30, 112); img('qu_fan', 74, 128); if (!worn) img('qu_bonnet', BONNET[0] - 12, BONNET[1] - 8);
      if (d >= 1) { img('qu_tea', 160, 151); }
      if (d >= 3) img('qu_cup', 136, 221);
      // Lydia, and the table she may be behind
      const a = 1 - gone, TALL = tall(), sc = TALL / 124;
      Guests.draw('lydia', L.x, L.y, { tall: TALL, dir: L.dir, walk: L.to || k === 'down' ? L.walk : undefined, a });
      if (worn) img('qu_bonnet', L.x - 11 * sc, L.y - TALL * .8 - 9 * sc, { a, s: sc });
      if (k === 'use' && used) { const q = THINGS[used]; for (let i = 0; i < 3; i++) { const z = (TIME * 1.6 + i / 3) % 1; rect(q.at[0] + Math.sin(i * 2.1 + TIME * 3) * 9, q.at[1] - 6 - z * 14, 1.5, 1.5, '#fff0c0', 1 - z); } }
      img('qu_fg', 0, 0);
      if (d >= 2) { img('qu_hand', 132, 222); img('qu_hand', 104, 226, { flip: true }); if (d >= 4) img('qu_hand', 119, 233); } else img('qu_cards', 124, 222);
      // the light of the room
      if (dusk > 0) rect(0, 0, W, H, '#c86a20', .13 * dusk);
      if (night > 0) { rect(0, 0, W, H, '#070c1c', .5 * night); softly(48, 100, 44, 40, '255,190,100', .5 * night); softly(48, 99, 3, 5, '255,236,170', night); }
      if (G.state !== 'play') return;
      // the last of it: nothing is to be touched but the bonnet
      if (k === 'papa') { rect(0, 0, W, H, '#060403', .45 * clamp(t * 2, 0, 1)); softly(BONNET[0], BONNET[1], 30, 26, '255,226,160', .5 + .2 * Math.sin(TIME * 5)); img('qu_bonnet', BONNET[0] - 12, BONNET[1] - 8); if (t > 1.2) tapping(BONNET[0] + 2, BONNET[1] + 4, TIME); }
      // what she is thinking of
      if (k === 'want' && want) { const bx = clamp(L.x + 4, 24, W - 24), by = Math.max(46, L.y - TALL * .84 - 24); thought(bx, by, want, left / limit, 17); img('qu_i_' + want, bx - IMG['qu_i_' + want].width / 2, by - IMG['qu_i_' + want].height / 2);
        const q = THINGS[want], help = G.teach || done < 2 || left / limit < .5 || wrong || (q.from && !said[want]); if (help) { const z = (TIME * 1.2) % 1; ctx.save(); ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 1.2; ctx.globalAlpha = 1 - z; ctx.beginPath(); ctx.arc(q.at[0], q.at[1], 9 + z * 12, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        if (G.teach && t > .8) tapping(q.at[0] + 3, q.at[1] + 4, TIME); }
      if (k === 'huff' || k === 'bored' || k === 'door') { const z = (TIME * 1.6) % 1; ctx.save(); ctx.strokeStyle = '#ffb09a'; ctx.lineWidth = 1.4; ctx.globalAlpha = 1 - z; ctx.beginPath(); ctx.ellipse(L.x, L.y - TALL * .42, 17 + z * 9, 38 + z * 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); if (!bored || bored < 2 || k === 'door') tapping(L.x + 4, L.y - TALL * .45, TIME); }
      // the clock on the chimney-piece, and what it makes of the time
      const m = clamp(G.t / LONG, 0, 1) * 15; rect(4, 2, 50, 48, '#0b0806', .72); img('qu_clock', 6, 4);
      { ctx.save(); ctx.translate(30, 29); ctx.lineCap = 'round'; ctx.strokeStyle = '#1c130c'; ctx.lineWidth = 1.4; const am = (m / 60) * Math.PI * 2, ah = (11 + m / 60) / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ah) * 4.2, -Math.cos(ah) * 4.2); ctx.stroke(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(am) * 6.6, -Math.cos(am) * 6.6); ctx.stroke(); ctx.restore(); }
      const mm = Math.floor(m); count(mm >= 15 ? 'A quarter of an hour' : mm === 1 ? '1 minute' : mm + ' minutes', 62);
      if (C.now) C.draw(8, 298, W - 16);
      const say = s => alarm(s, 346, { fill: '#33291a', color: '#ffe6b0' });
      if (k === 'want') say(want === 'window' ? 'She would like the WINDOW.' : 'TOUCH what she thinks of.');
      else if (k === 'huff' || k === 'bored') alarm('TOUCH LYDIA!', 346);
      else if (k === 'door') alarm('TOUCH LYDIA! She is going down!', 346);
      else if (k === 'papa') say('TOUCH her BONNET.');
      else if (k === 'go' || k === 'use' || k === 'home') say('Good. She is amused.');
    },
  };
  function back(G) { L.to = null; C.say('LYDIA', 'Oh, very well.', { now: 1 }); cheer('', L.x, L.y - 50, 2); G.back = 1; go_('back'); walkTo(MID, 56, () => { L.dir = 'S'; go_('idle'); wait = .8; }); }
  // a thought over her head: the thing in it, and round it how long she will think of it
  function thought(x, y, id, v, r) {
    ctx.save(); ctx.fillStyle = 'rgba(20,14,10,.5)'; ctx.beginPath(); ctx.arc(x + .8, y + 1, r + 1.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#efe6d0'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy, q] of [[-r * .55, r + 2.5, 2.6], [-r * .8, r + 7, 1.6]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, q, 0, Math.PI * 2); ctx.fill(); }
    ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(60,44,30,.35)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = v < .35 ? '#c0402c' : '#b88a3c'; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(v, 0, 1)); ctx.stroke(); ctx.restore();
  }
  return MiniGame(cfg, onWin);
};

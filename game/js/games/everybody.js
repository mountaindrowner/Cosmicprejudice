// Bonus: Where Is Everybody? The Meryton assembly from the gallery, much bigger than the screen.
// Drag to look about; tap the people on the list. Twenty-nine came in. There are thirty.
'use strict';
GAMES.everybody = onWin => {
  const WW = 448, WH = 600, BAR = 50;           // world size; list bar at the bottom
  const VH = H - BAR;                            // visible height of the room
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const LADIES = [0, 1, 2, 3, 4, 5, 6, 7], GENTS = [0, 1, 2, 3, 4, 5, 6, 7];
  const JANE_V = 'crowd_l_jane';
  // the gossip of the room, for anybody tapped who is not on the list
  const GOSSIP = ['\u201cFive thousand a year!\u201d', '\u201cIs the floor quite safe?\u201d', '\u201cI never dance before supper.\u201d',
    '\u201cTolerable, he said. Tolerable!\u201d', '\u201cMrs. Long had very good cards.\u201d', '\u201cWho is that by the wall?\u201d',
    '\u201cThe punch is quite warm.\u201d', '\u201cTwice! He danced with her twice!\u201d', '\u201cI am sure I counted them in.\u201d', '\u201cMind the carpet.\u201d'];
  // the guests
  const people = [];
  function place(spr, x, y, s, o = {}) { const p = { spr, x, y, s, ...o }; people.push(p); return p; }
  // the crowd, in two dancing lines and loose groups (positions are on the floor of assembly_wide)
  for (let i = 0; i < 7; i++) if (i !== 2) { place('crowd_l' + LADIES[i % 8], 174 + i * 26, 322, .6); place('crowd_g' + GENTS[(i + 3) % 8], 174 + i * 26, 358, .6, { flip: true }); }
  const spots = [[130, 404], [156, 414], [140, 442], [330, 282], [354, 294], [338, 300], [210, 452], [238, 470], [300, 444], [272, 496],
    [150, 300], [380, 520]];
  spots.forEach(([x, y], i) => place((i % 2 ? 'crowd_g' + GENTS[(i * 5) % 8] : 'crowd_l' + LADIES[(i * 3) % 8]), x + (R() - .5) * 10, y + (R() - .5) * 8, .6, { flip: R() < .5 }));
  // the list
  const FIND = [
    { id: 'jane', name: 'Jane', p: place(JANE_V, 226, 322, .6) },
    { id: 'bingley', name: 'Mr. Bingley', p: place('s_bingley', 226, 360, .4, { flip: true }) },
    { id: 'darcy', name: 'Mr. Darcy, by himself', p: place('s_darcy', 392, 266, .4) },
    { id: 'sirw', name: 'Sir William', p: place('s_sirw', 304, 528, .4) },
    { id: 'long', name: 'Mrs. Long', p: place('s_mrslong', 40, 492, .42) },
    { id: 'stool', name: "Sir William's footstool", p: place('s_footstool', 300, 198, .5, { item: true }) },
    { id: 'earring', name: "Mrs. Long's earring", p: { x: 116, y: 566, earring: true, w: 6, h: 6 } },
    { id: 'extra', name: 'The one who did not come in', p: place('crowd_g' + GENTS[6], 262, 228, .6, { extra: true }), last: true },
  ];
  // proportion: the room's own chairs are about 22px tall under the gallery and 45px at the front,
  // so a standing guest is drawn about 1.7 chairs tall for wherever they stand on the floor.
  // VIS is the visible height of each sprite, so the crowd and the named guests come out matched.
  const VIS = { s_bingley: 77, s_darcy: 84, s_sirw: 72, s_mrslong: 70, crowd_l_jane: 51 };
  const tall = y => 34 + 36 * clamp((y - 230) / 330, 0, 1);
  for (const p of people) if (!p.item) p.s = tall(p.y) / (VIS[p.spr] || (p.spr.startsWith('crowd_g') ? 58 : 52));
  // sizes for hit-testing
  for (const p of people) { const im = IMG[p.spr]; p.w = im ? im.width * p.s : 20; p.h = im ? im.height * p.s : 30; }
  let camX = WW / 2 - W / 2, camY = 200, found = {}, lastX = 0, lastY = 0, moved = 0, hintT = 0, hint = null, ringT = 0, ring = null, idle = 0;
  const count = () => FIND.filter(f => found[f.id]).length;
  const unlocked = () => FIND.filter(f => !f.last).every(f => found[f.id]);
  function hitPerson(wx, wy) {
    let best = null;
    for (const p of people) {
      const x0 = p.x - p.w / 2, y0 = p.y - p.h;
      if (wx >= x0 - 3 && wx <= x0 + p.w + 3 && wy >= y0 - 3 && wy <= p.y + 3 && (!best || p.y > best.y)) best = p;
    }
    return best;
  }
  function drawEarring(x, y, t) {
    const g = .6 + .4 * Math.sin(t * 5);
    rect(x - 1, y - 2, 2, 2, '#d8b060'); rect(x - .5, y, 1, 3, '#e8c878'); rect(x - 1.5, y + 2.5, 3, 2.5, `rgba(240,210,140,${g})`);
  }
  function drawPerson(p, t) {
    if (p.earring) return drawEarring(p.x, p.y, t);
    const im = IMG[p.spr]; if (!im) return;
    const bob = p.item ? 0 : Math.sin(t * 2 + p.x * .1) * .4;
    if (p.extra) {
      // just like everybody else, only not quite: darker, and no face to speak of
      ctx.save(); ctx.filter = 'brightness(.45) saturate(.3)';
      img(im, p.x - p.w / 2, p.y - p.h + bob, { s: p.s, flip: p.flip }); ctx.restore();
      ctx.save(); ctx.fillStyle = '#b8ab98'; ctx.beginPath(); ctx.ellipse(p.x, p.y - p.h + 9 + bob, 3.2, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      return;
    }
    img(im, p.x - p.w / 2, p.y - p.h + bob, { s: p.s, flip: p.flip });
  }
  function icon(f, x, y, sz, t) {
    rect(x, y, sz, sz, '#1c150f'); ctx.save(); ctx.strokeStyle = found[f.id] ? GOLD : 'rgba(201,164,106,.4)'; ctx.lineWidth = .75; ctx.strokeRect(x + .5, y + .5, sz - 1, sz - 1); ctx.restore();
    if (f.last && !unlocked()) { txt('?', x + sz / 2, y + sz / 2 + 4, { align: 'center', size: 11, color: DIM }); return; }
    if (f.p.earring) { ctx.save(); ctx.translate(x + sz / 2, y + sz / 2 - 2); ctx.scale(2, 2); drawEarring(0, 0, t); ctx.restore(); }
    else {
      const im = IMG[f.p.spr]; if (im) {
        const k = Math.min((sz - 4) / im.width, (sz - 4) / im.height);
        ctx.save(); if (f.p.extra) ctx.filter = 'brightness(.45) saturate(.3)';
        ctx.drawImage(im, x + (sz - im.width * k) / 2, y + (sz - im.height * k) / 2, im.width * k, im.height * k); ctx.restore();
      }
    }
    if (found[f.id]) { rect(x, y, sz, sz, '#000', .45); txt('\u2713', x + sz / 2, y + sz / 2 + 4, { align: 'center', size: 11, color: GOLD }); }
  }
  const HINT_BTN = { x: W - 42, y: 4, w: 36, h: 14 };

  const cfg = {
    id: 'everybody', title: 'Where Is Everybody?', music: 'assembly', amb: 'murmur',
    tips: ['The Meryton assembly, seen from the gallery. DRAG to look about the room.',
      'TAP the people on the list at the bottom. Twenty-nine came in. You may count them, if you like.'],
    winText: 'Everybody was accounted for, including one more than came in. Mrs. Long had her earring back, and was quite satisfied.',
    composureBar: false, winHold: 4,
    init(G) { G.cam = (x, y) => { camX = x; camY = y; }; G.dbg = () => ({ found, camX, camY, FIND: FIND.map(f => ({ id: f.id, x: f.p.x, y: f.p.y, h: f.p.h || 6, last: !!f.last })), unlocked: unlocked() }); },
    update(G, dt) {
      idle += dt; ringT = Math.max(0, ringT - dt); hintT = Math.max(0, hintT - dt);
      if (inp.tap) { lastX = inp.x; lastY = inp.y; moved = 0; }
      if (inp.down && inp.y < VH) {
        const dx = inp.x - lastX, dy = inp.y - lastY; moved += Math.abs(dx) + Math.abs(dy);
        camX = clamp(camX - dx, 0, WW - W); camY = clamp(camY - dy, 0, WH - VH); lastX = inp.x; lastY = inp.y;
      }
      if (hint && hintT > 1.2) { camX = lerp(camX, clamp(hint.x - W / 2, 0, WW - W), dt * 4); camY = lerp(camY, clamp(hint.y - VH / 2, 0, WH - VH), dt * 4); }
      if (inp.rel && moved < 6 && inp.sy < VH && !inRect(inp.sx, inp.sy, HINT_BTN) && inp.grace <= 0) {
        const wx = inp.x + camX, wy = inp.y + camY;
        // the earring is small: be generous
        const ear = FIND.find(f => f.p.earring); const nearEar = Math.hypot(wx - ear.p.x, wy - ear.p.y) < 10;
        const p = nearEar ? ear.p : hitPerson(wx, wy);
        const f = p && FIND.find(f => f.p === p);
        if (f && !found[f.id] && (!f.last || unlocked())) {
          found[f.id] = true; idle = 0; ring = { x: p.x, y: p.earring ? p.y : p.y - p.h / 2 }; ringT = 1; AU.sfx('quill', .8);
          pop(f.name + '!', inp.x, inp.y - 14, GOLD);
          if (f.last) AU.sfx('knock1', .6);
          if (count() === FIND.length) G.win();
          else if (unlocked() && !found.extra && f.id !== 'extra') pop('Twenty-nine came in. Count again.', W / 2, 60, '#e0b090');
        } else if (f && f.last) { pop('\u201cHe is not on anybody\u2019s list.\u201d', inp.x, inp.y - 14, DIM); AU.sfx('whisper', .5); }
        else if (p && !p.item) { { const gi = Math.floor(R() * GOSSIP.length); pop(GOSSIP[gi], clamp(inp.x, 50, W - 50), inp.y - 14, INK); AU.say('g_gos_' + gi); } AU.sfx('ui_tap', .3); }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, VH); ctx.clip();
      ctx.translate(-Math.round(camX), -Math.round(camY));
      if (IMG.assembly_wide) ctx.drawImage(IMG.assembly_wide, 0, 0, WW, WH); else rect(0, 0, WW, WH, '#3a2a1a');
      people.slice().sort((a, b) => a.y - b.y).forEach(p => drawPerson(p, t));
      drawEarring(FIND[6].p.x, FIND[6].p.y, t);
      if (ringT > 0 && ring) { ctx.save(); ctx.strokeStyle = `rgba(240,210,140,${ringT})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ring.x, ring.y, 10 + (1 - ringT) * 14, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      if (hint && hintT > 0) { const a = .5 + .5 * Math.sin(t * 8); ctx.save(); ctx.strokeStyle = `rgba(240,210,140,${a})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(hint.x, hint.y, 26, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      // the list
      rect(0, VH, W, BAR, '#0d0a08', .95); rect(0, VH, W, .75, GOLD, .6);
      const sz = 22; FIND.forEach((f, i) => icon(f, 7 + i * 25.5, VH + 6, sz, t));
      const next = FIND.find(f => !found[f.id] && (!f.last || unlocked()));
      txt(next ? 'Find: ' + next.name : '', W / 2, VH + 42, { align: 'center', size: 8, italic: true, color: INK });
      if (G.state === 'play') {
        txt(count() + ' of ' + FIND.length + ' found', 6, 13, { size: 7, sc: true, color: DIM });
        if (idle > 12 && button(HINT_BTN, 'HINT', { size: 7, pulse: true })) {
          const f = FIND.find(f => !found[f.id] && !f.last) || FIND.find(f => !found[f.id]);
          if (f) { hint = { x: f.p.x, y: f.p.earring ? f.p.y : f.p.y - f.p.h / 2 }; hintT = 3; idle = 0; }
        }
      }
    }
  };
  return MiniGame(cfg, onWin);
};

// drawer.js: for whoever goes back to look. Everything in the drawer can be turned over, and what is on the back of it is read by a candle.
// Eight of the things have been stamped, each with a number and a letter; and there is a lock in the bottom of the drawer with eight letters to it.
'use strict';
DATA.sprites.push('k_lock');
const BACKS = {
  teacoffee: 'The pattern belongs to no set that was ever sold in Meryton. It has been drunk from upon the left side only. Everybody at Longbourn is right-handed.',
  yesmama: 'The label says that it is for the nerves. Beneath it is an older label, which says whose.',
  matchmaking: 'Five daughters, and five sticks. She has had it mended with a sixth, and has never since been able to say which it is.',
  tableau: 'Roses, upon brown. There were forty to the yard when the carpet was bought. Sir William has lately counted forty-one.',
  everybody: 'It was ground for a person with one weak eye, and a good many that were not. The ribbon goes twice about any ordinary neck.',
  parlour: 'Brass, and worn to the shape of a hand. One\u2019s own fits it very comfortably, if one can put both one\u2019s thumbs upon the same side.',
  lucas: 'The eight of spoons. There is no such suit. Three of the party had followed it before anybody thought of saying so.',
  meadow: 'A little of the mud was sent to a gentleman at Cambridge. He writes that it is not mud, and begs that it may be kept away from the rest of it.',
  sash: 'It was made to keep a window shut against somebody stronger than a housemaid. It has been bent outwards, a little at a time, over some years.',
  devotions: 'It has finished the sentence since it was put away. Mary says that she would have ended it otherwise, but that the sentiment is correct.',
  soup: 'Mr. Jones believes it to be from the neck. He had rather not say how far along.',
  needle: 'Twelve rows of twelve. Elizabeth hemmed with one of them for a week, and everything she made has leaned ever since towards the churchyard.',
  ceremonies: 'Kid, and of the best. It has been let out at the seam to take one finger more.',
  reel: 'It is sewn with a stitch to which nobody in Meryton will own. When the Reel is played in another house, it keeps the time.',
  carriage: 'There were twelve lines upon it when it was printed. The thirteenth has been ruled in by hand, very neatly, and engages her for the drive home.',
  sitting: 'It was eleven inches when she took it upstairs, and two when it was light. The cake she wrote out by it had seven lines.',
  corner: 'One corner has been turned down, as is proper when one has called in person. It was not done with the fingers.',
  lamp: 'Her ladyship has a pair to every candle, and a candle to every window. She does not object to being asked why. She objects to its being said aloud.',
  manners: 'Held to the light, there appears to be a great deal written upon it, very small. It is all the one word.',
  pane: 'The window was mended before dinner. The glazier found himself one piece short, and one evening over.',
  plan: 'It was tried in the lock of this drawer, for a joke. It turned very easily. Nobody could afterwards agree which way.',
  sea: 'It has no clapper. This was not remarked upon till it had been rung.',
  fishing: 'By a London maker, and in the fashion of no particular year. The size is written inside it, in fathoms.',
  pails: 'One drop to the pail, says the label. Mrs. Gardiner had always supposed that it was for the complexion.',
  below: 'It was one of six. Mrs. Bennet heard the other five being washed and put away, last Thursday, underneath the cellar.',
  quarter: 'The front parlour is painted upon every stick, very small. There is a person at the window. There was not, when Lydia bought it.',
  shoot: 'Mr. Bingley wears the fellow to it in his hat. On a still day, in different rooms, they have both been seen to move.',
  shadow: 'Mr. Jones was so good as to weigh it. It is a pound and a half. Lady Catherine is known to have been very much displeased.',
  inattentive: 'When they came to throw the old gate away, they found that it was holding something shut. It has been put back.',
  room: 'The left hand, in grey. The right is still at Pemberley, and is generally to be found upon the bell.',
  list: 'The ink is old. Every thing is put down as Elizabeth would have put it, had anybody asked her. The hand is remarkably like her own.',
};
const WORD = 'LOOKBACK', NUMERAL = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii'];
const STAMPED = { teacoffee: [0, 168, 262], meadow: [1, 46, 272], needle: [2, 170, 96], corner: [3, 44, 92], pane: [4, 172, 270], sea: [5, 46, 100], quarter: [6, 108, 284], room: [7, 170, 98] };
const Deep = {
  get backs() { try { return JSON.parse(STORE.getItem('tnso_backs') || '{}') || {}; } catch (e) { return {}; } }, read(k) { const b = Deep.backs; if (!b[k]) { b[k] = 1; STORE.setItem('tnso_backs', JSON.stringify(b)); } },
  get marks() { return (STORE.getItem('tnso_marks') || '').split('').map(Number).filter(n => n >= 0 && n < 8); }, find(i) { const m = Deep.marks; if (!m.includes(i)) STORE.setItem('tnso_marks', [...m, i].join('')); },
  get open() { return STORE.getItem('tnso_deep') === '1'; },
};
const backOf = k => k === 'ceremonies' && STORE.getItem('tnso_late') === '1' ? BACKS[k] + ' He came back for it at a quarter to four, and was told that he had never come in.' : k === 'list' && Deep.open ? 'There is one line more upon it now. The ink is wet; and it is you.' : BACKS[k];

// ---------- the back of a thing, by one candle ----------
function backPanel(k, done) {
  const text = backOf(k), st = STAMPED[k], old = !!Deep.backs[k], TS = { size: 15, italic: true }, F = { x: 22, y: 52, w: W - 44, h: 250 };
  let t = 0, lx = 56, ly = 262, moved = 0, read = old, lit = old ? 1 : 0, sparkle = 0, held = false; const seen = document.createElement('canvas'); seen.width = 108; seen.height = 192; const sg = seen.getContext('2d'), dark = document.createElement('canvas'); dark.width = W; dark.height = H; const dg = dark.getContext('2d');
  const glow = (g, x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.55, `rgba(255,255,255,${a * .8})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  if (old) { sg.fillStyle = '#fff'; sg.fillRect(0, 0, 108, 192); }
  const pts = []; let lines = null; const Y0 = 176, found = () => st && Deep.marks.includes(st[0]);
  AU.sfx('rustle', .6, .9);
  const P = { update(dt) {
    t += dt; sparkle = Math.max(0, sparkle - dt); if (inp.down && inp.y < 318) { const nx = clamp(inp.x, 16, W - 16), ny = clamp(inp.y - 20, 40, 318); if (!held) AU.sfx('candle', .35, 1.2); held = true; moved += Math.hypot(nx - lx, ny - ly); const v = Math.min(1, dt * 14); lx = lerp(lx, nx, v); ly = lerp(ly, ny, v); } else held = false;
    glow(sg, lx / 2, ly / 2, 23, Math.min(.5, dt * 7)); if (lines && !read) { for (const p of pts) if (!p.on && Math.hypot(p.x - lx, p.y - ly) < 30) p.on = 1; lit = pts.filter(p => p.on).length / pts.length; if (lit > .92) { read = true; Deep.read(k); AU.sfx('good', .4, .75); } }
    if (read) { glow(sg, 54, 96, 130, Math.min(.2, dt * .5)); }
    if (st && !found() && Math.hypot(st[1] - lx, st[2] - ly) < 19) { Deep.find(st[0]); sparkle = 2.6; AU.sfx('clink', .8, .7); AU.sfx('counter', .5, .8); burst(st[1], st[2], 16, '#ffe6a8'); }
  }, draw() {
    rect(0, 0, W, H, '#050302'); box(10, 26, W - 20, 332, { fill: '#0d0a08' }); if (!lines) { lines = even(text, F.w - 26, TS); lines.forEach((l, i) => { const w = measure(l, TS); for (let x = -w / 2 + 10; x <= w / 2; x += 26) pts.push({ x: W / 2 + x, y: Y0 + i * 19 - 5 }); }); }
    ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip(); if (IMG.k_drawer) ctx.drawImage(IMG.k_drawer, 24, 36, 168, 250, F.x, F.y, F.w, F.h); rect(F.x, F.y, F.w, F.h, '#6a5434', .35);
    { const im = IMG['k_' + k]; if (im) { const s = .92, w = im.width * s, h = im.height * s; ctx.save(); ctx.translate(W / 2, 106); ctx.scale(-1, 1); ctx.globalAlpha = .35; ctx.drawImage(keepMark(k), -w / 2 - 3, -h / 2 + 4, w, h); ctx.globalAlpha = 1; ctx.filter = 'brightness(.74) saturate(.8)'; ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); } } // its other side
    lines.forEach((l, i) => txt(l, W / 2, Y0 + i * 19, { align: 'center', ...TS, color: '#1a0e06', shadow: false }));
    if (st) stampMark(st[1], st[2], st[0], found() ? 1 : clamp(1 - Math.hypot(st[1] - lx, st[2] - ly) / 44, 0, 1));
    ctx.restore();
    // the dark, but for the candle and for what has been read
    dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, W, H); dg.fillStyle = 'rgba(8,5,4,.965)'; dg.fillRect(F.x, F.y, F.w, F.h); dg.globalCompositeOperation = 'destination-out'; dg.globalAlpha = .8; dg.drawImage(seen, 0, 0, W, H); dg.globalAlpha = 1; const fl = 1 + .05 * Math.sin(t * 11) * Math.sin(t * 6.3); glow(dg, lx, ly, 46 * fl, 1); ctx.drawImage(dark, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 62 * fl); g.addColorStop(0, 'rgba(255,176,80,.34)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(lx - 66, ly - 66, 132, 132); ctx.restore();
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.strokeRect(F.x + .5, F.y + .5, F.w - 1, F.h - 1); ctx.restore(); drawCandle(lx, ly + 6, true, t);
    if (sparkle > 0 && st) { ctx.save(); ctx.globalAlpha = Math.min(1, sparkle); ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 1.6; const q = 13 + (2.6 - sparkle) * 22; ctx.beginPath(); ctx.arc(st[1], st[2], q, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    txt(KEEPS[k][0], W / 2, 44, { align: 'center', size: Math.min(15, 15 * 170 / measure(KEEPS[k][0], { size: 15, italic: true })), italic: true, color: GOLD });
    const say = sparkle > 0 ? 'It has been stamped.' : moved < 20 && !old ? 'MOVE the candle, to read the back of it' : read && st && !found() ? 'Something else has caught the light.' : ''; if (say) tag(say, W / 2, 314, { size: 12.5, color: '#ffe0a0' });
    if (moved < 20 && !old) coach('rub', 60, 200, 156, 200); drawPops(1 / 60);
    if (button({ x: W / 2 - 60, y: 323, w: 120, h: 28 }, 'TURN IT BACK', { size: 12.5, pulse: read && (!st || !!found()) }) || inp.hit.Escape) { AU.sfx('rustle', .6); done(); }
  } };
  P.dbg = () => ({ back: k, lit, read, st, found: !!found() }); return P;
}
function stampMark(x, y, i, a, s = 1) { // struck into it with a punch: a number, and a letter
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; const g = ctx.createLinearGradient(0, -13, 0, 13); g.addColorStop(0, '#f6dc92'); g.addColorStop(.5, '#c1903a'); g.addColorStop(1, '#7a5118');
  ctx.beginPath(); for (let q = 0; q <= 32; q++) { const r = 14 + (q % 2 ? .9 : -.5), b = q / 32 * Math.PI * 2; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); } ctx.fillStyle = '#1c0f05'; ctx.fill(); ctx.beginPath(); for (let q = 0; q <= 32; q++) { const r = 12.8 + (q % 2 ? .9 : -.5), b = q / 32 * Math.PI * 2; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); } ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(70,40,8,.8)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(0, 0, 10.6, 0, Math.PI * 2); ctx.stroke();
  txt(WORD[i], 0, 3.6, { align: 'center', size: 15, color: '#2a1606', shadow: false }); txt(NUMERAL[i], 0, 10, { align: 'center', size: 6.5, italic: true, color: '#3a2208', shadow: false }); ctx.restore();
}
{ // the front of it: touch it, and it is turned over
  const front = keepPanel; keepPanel = function (k, why, on) {
    const P = front(k, why, on); if (why || !Keep.n(k)) return P; const draw = P.draw, F = { x: W / 2 - 60, y: 56, w: 120, h: 116 }; let turn = 0, back = null; const dbg = P.dbg;
    P.draw = () => {
      if (back) return back.draw(); draw(); const st = STAMPED[k];
      if (!turn) { tag('TURN IT OVER', W / 2, F.y + F.h - 5, { size: 11.5, color: Deep.backs[k] ? '#d8c8a8' : '#ffd98a', a: Deep.backs[k] ? .9 : .75 + .25 * Math.sin(TIME * 5) }); if (st && Deep.marks.includes(st[0])) stampMark(F.x + F.w - 14, F.y + 15, st[0], 1, .8); if (tapIn(F)) { turn = .001; AU.sfx('cardturn', .7, .8); } }
    };
    const up = P.update; P.update = dt => { if (back) return back.update(dt); up(dt); if (turn && (turn += dt * 5) > 1) { back = backPanel(k, () => { back = null; turn = 0; }); } }; P.dbg = () => back ? back.dbg() : dbg(); return P;
  };
}

// ---------- the lock ----------
const DRUMS = ['ALMSTH', 'EOUAIR', 'IOEANU', 'KNTDSM', 'TBWGFH', 'EAOURI', 'RCLMNT', 'EKTSYD']; // a few letters upon each
function lockPanel(done) {
  let t = 0, at = DRUMS.map((d, i) => { let s = (i * 5 + 1) % 6; if (d[s] === WORD[i]) s = (s + 1) % 6; return s; }), roll = Array(8).fill(0), open = 0, shut = false; const cx = i => W / 2 + (i - 3.5) * 17.6, CY = 132;
  try { const a = JSON.parse(STORE.getItem('tnso_drums')); if (Array.isArray(a) && a.length === 8 && a.every(n => n >= 0 && n < 6)) at = a.map(n => n | 0); } catch (e) { }
  const right = () => at.every((n, i) => DRUMS[i][n] === WORD[i]);
  const P = { update(dt) { t += dt; roll = roll.map(r => Math.max(0, r - dt * 6)); if (open) { const was = open; open += dt; if (was < 1.3 && open >= 1.3) { AU.sfx('drawer', 1, .6); AU.sfx('rumble', .5, 1.4); } if (open > 2.7 && !shut) { shut = true; over(underneath(done)); } } }, draw() {
    if (IMG.k_drawer) ctx.drawImage(IMG.k_drawer, 0, 0, W, H); rect(0, 0, W, H, '#0a0604', .62); const u = open > 1.3 ? easeOut(clamp((open - 1.3) / 1.2, 0, 1)) : 0, m = Deep.marks;
    ctx.save(); ctx.translate(open && open < 1.3 ? Math.sin(t * 60) * .9 : 0, u * 40); if (IMG.k_lock) { ctx.save(); ctx.globalAlpha = .5; ctx.filter = 'brightness(0)'; ctx.drawImage(IMG.k_lock, 17, CY - 44); ctx.restore(); ctx.drawImage(IMG.k_lock, 14, CY - 48); }
    for (let i = 0; i < 8; i++) { // ivory, and turning
      const x = cx(i), w = 11.4, h = 18.6, r = easeOut(1 - roll[i]); ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, CY - h / 2, w, h); ctx.clip(); const g = ctx.createLinearGradient(0, CY - h / 2, 0, CY + h / 2); g.addColorStop(0, '#5a4a34'); g.addColorStop(.3, '#e2d4b2'); g.addColorStop(.55, '#fbf2da'); g.addColorStop(1, '#6a583e'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, CY - h / 2, w, h);
      const L = (n, y) => txt(DRUMS[i][(n + 6) % 6], x, y, { align: 'center', size: 15, color: '#24140a', shadow: false }); L(at[i], CY + 5 + (1 - r) * 19); if (r < 1) L(at[i] - 1, CY + 5 - r * 19); ctx.restore();
      if (open) continue; const hit = { x: x - 8.8, y: CY - 30, w: 17.6, h: 60 }; if (tapIn(hit)) { at[i] = (at[i] + 1) % 6; roll[i] = 1; AU.sfx('counter', .6, 1.1 + i * .04); STORE.setItem('tnso_drums', JSON.stringify(at)); if (right()) { open = .001; AU.sfx('crack', .7, .7); AU.sfx('clink', .9, .5); } }
    }
    ctx.restore();
    txt('There is a lock in the bottom', W / 2, 52, { align: 'center', size: 15, italic: true, color: GOLD }); txt('of the drawer.', W / 2, 69, { align: 'center', size: 15, italic: true, color: GOLD });
    if (!open) { rich('TAP a letter, to turn it.', W / 2, 198, { align: 'center', size: 13 });
      paper(14, 212, W - 28, 100); txt(m.length ? 'What has been stamped upon the things' : 'Some of the things have been stamped.', W / 2, 229, { align: 'center', size: 12, italic: true, color: '#3a2412', shadow: false }); if (m.length < 8) txt(m.length ? 'There are others. Turn them over.' : 'Turn them over, and hold a light to them.', W / 2, 304, { align: 'center', size: 11.5, italic: true, color: '#6a3a1a', shadow: false });
      for (let i = 0; i < 8; i++) { const x = 45 + (i % 4) * 42, y = 247 + Math.floor(i / 4) * 31; if (m.includes(i)) stampMark(x, y, i, 1, .98); else { ctx.save(); ctx.strokeStyle = 'rgba(90,60,30,.5)'; ctx.setLineDash([2, 2]); ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(x, y, 12.5, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); txt(NUMERAL[i], x, y + 3.5, { align: 'center', size: 10.5, italic: true, color: 'rgba(70,44,20,.75)', shadow: false }); } }
      if (button({ x: W / 2 - 46, y: 326, w: 92, h: 28 }, 'BACK', { size: 13 }) || inp.hit.Escape) { AU.sfx('rustle', .5); done(); } }
  } };
  P.dbg = () => ({ lock: true, at: at.map((n, i) => DRUMS[i][n]).join(''), xs: at.map((_, i) => cx(i)), y: CY, open }); return P;
}

// ---------- what is under it ----------
const UNDER = ['To whoever has been looking.', 'I have put everything down as it came, and the list was to have thirty things upon it.', 'It has one more. You have been a great while in here with the others, and very quiet.', 'It is a good deal to ask of anybody, to be looked at so long, and never once to'];
function underneath(done) {
  let t = 0, k = 'letter', e = 0, spoke = false; const was = STORE.getItem('tnso_deep') === '1'; AU.music('none', 1); AU.ambience('none');
  const back = () => { AU.music('longbourn', 2); done(); };
  const P = { update(dt) { t += dt; if (k === 'letter') return; const o = e; e += dt; const at = (s, f) => { if (o < s && e >= s) f(); };
    at(1.2, () => AU.sfx('drawer', .9, .7)); at(4.6, () => { spoke = true; const v = sayLine('There is nothing in it.'); if (!v) AU.sfx('hush', .3); }); at(7.4, () => AU.sfx('drawer', 1, .55)); at(8.5, () => { AU.sfx('doorshut', .5, 1.2); STORE.setItem('tnso_deep', '1'); });
  }, draw() {
    rect(0, 0, W, H, '#040302'); const SI = { size: 14.5, italic: true };
    if (k === 'letter') {
      const a = clamp(t * 1.4, 0, 1); paper(14, 34, W - 28, 300, a); let y = 62; UNDER.forEach((s, i) => { const b = clamp((t - .5 - i * 1.5) * 1.2, 0, 1); even(s, 156, SI).forEach(l => { txt(l, W / 2, y, { align: 'center', ...SI, color: '#24140a', shadow: false, a: b }); y += 18; }); y += 9; });
      if (t > 6.6) { const R = { x: W / 2 - 60, y: 291, w: 120, h: 32 }; if (button(R, 'LOOK BACK', { size: 15, pulse: true })) { k = 'dark'; e = 0; AU.sfx('hush', .4, .8); } } return;
    }
    // from inside: a line of light, and somebody looking in
    const op = e < 1.2 ? 0 : e < 7.4 ? easeOut(clamp((e - 1.2) / 2.4, 0, 1)) : 1 - ease(clamp((e - 7.4) / .95, 0, 1)), h = op * 176, y0 = 58;
    if (h > .5) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, y0, W, h); ctx.clip(); const g = ctx.createLinearGradient(0, y0, 0, y0 + 180); g.addColorStop(0, '#caa46a'); g.addColorStop(1, '#5a3c24'); ctx.fillStyle = g; ctx.fillRect(0, y0, W, 200); const im = IMG['port/ELIZ_' + (e > 4.6 && e < 6.6 ? mouthOf(e) : 'rest')] || IMG['port/ELIZ_rest'], z = 2.75, dy = Math.sin(e * .9) * 1.5; if (im) { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, W / 2 - 50 * z, y0 - 12 * z + dy + (1 - op) * 26, 128 * z, 128 * z); }
      const s = ctx.createLinearGradient(0, y0 + h - 50, 0, y0 + h); s.addColorStop(0, 'rgba(10,6,4,0)'); s.addColorStop(1, 'rgba(10,6,4,.75)'); ctx.fillStyle = s; ctx.fillRect(0, y0 + h - 50, W, 50); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const l = ctx.createLinearGradient(0, y0 + h, 0, y0 + h + 150); l.addColorStop(0, `rgba(190,140,80,${.22 * op})`); l.addColorStop(1, 'rgba(190,140,80,0)'); ctx.fillStyle = l; ctx.fillRect(0, y0 + h, W, 150); ctx.restore();
    }
    rect(0, 0, W, y0, '#1c0f0a'); rect(0, y0 - 5, W, 4, '#4a2a1c'); rect(0, y0 - 1, W, 1, op > .02 ? '#e8b878' : '#0a0503'); rect(0, y0 + h, W, 7, '#3a2018'); rect(0, y0 + h, W, 1.4, op > .02 ? '#c08a54' : '#1a0d08');
    if (spoke && e < 7.6) box(10, 270, W - 20, 62), txt('Elizabeth', 20, 287, { size: 11.5, sc: true, color: GOLD }), txt('There is nothing in it.', 20, 306, { size: 15.5, color: INK });
    if (e > 9.6) { const a = clamp((e - 9.6) * .9, 0, 1); txt('31', W / 2, 168, { align: 'center', size: 20, color: GOLD, a }); even('The person who has been looking.', 170, { size: 17, italic: true }).forEach((s, i) => txt(s, W / 2, 194 + i * 21, { align: 'center', size: 17, italic: true, color: INK, a })); }
    if (e > 11.4 && button({ x: W / 2 - 74, y: 300, w: 148, h: 32 }, 'KEEP QUITE STILL', { size: 13, pulse: true })) back();
  } };
  const mouthOf = s => { const v = AU.voice; return v ? visemeAt(v.id, v.time()) === 'smile' ? 'smile' : visemeAt(v.id, v.time()) : ['open', 'teeth', 'rest', 'round'][Math.floor(s * 8) % 4]; };
  P.dbg = () => ({ under: k, e, t }); void was; return P;
}
{ // the drawer, with the lock in it
  const draw = drawDrawer; drawDrawer = function (shut) {
    const L = { x: 90, y: 313, w: 106, h: 48 }, tap = inp.tap, on = tap && inRect(inp.x, inp.y, L); if (on) inp.tap = false; draw(shut); if (!IMG.k_lock) return; const s = .5, w = 188 * s, h = 96 * s, x = L.x + L.w / 2 - w / 2, y = L.y + L.h / 2 - h / 2;
    ctx.save(); ctx.globalAlpha = .4; ctx.filter = 'brightness(0)'; ctx.drawImage(IMG.k_lock, x + 1.5, y + 2.5, w, h); ctx.restore(); ctx.drawImage(IMG.k_lock, x, y, w, h); const m = Deep.marks; for (let i = 0; i < 8; i++) { const cx = x + w / 2 + (i - 3.5) * 17.6 * s; if (Deep.open || m.includes(i)) { rect(cx - 3, y + h / 2 - 4.8, 6, 9.6, '#efe2c2'); txt(WORD[i], cx, y + h / 2 + 3, { align: 'center', size: 8.4, color: '#24140a', shadow: false }); } }
    if (on) { AU.unlock(); AU.sfx('clink', .5, .8); over(Deep.open ? underneath(() => over(null)) : lockPanel(() => over(null))); }
  };
}

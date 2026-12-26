// Chapter XII: The Pane. She says no, at length. A crack comes into the glass at the first word, and has to be led about until the last.
'use strict';
{ let kept = +(new URLSearchParams(location.search).get('from') || 0), broken = 0; // the speech they had got to, when a window was lost: nobody has to be refused from the beginning
GAMES.pane = done => {
  const onWin = () => { kept = broken = 0; done(); };
  const Z = 3.2, SX = 46.4, SY = 36, GX = 18, GY = 65, GW = 180, GH = 197, A = [GX + 5, GY + 5, GX + GW - 5, GY + GH - 5];
  const TALK = [
    ['ELIZ', 'I might as well enquire why, with so evident a design of offending and insulting me, you chose to tell me that you liked me against your will, against your reason, and even against your character?', ['offending', 'insulting']],
    ['N', 'He started.'],
    ['ELIZ', 'But I have other provocations. Can you deny that you have been the means of separating two people who were formed for each other? That you have ruined, perhaps for ever, the happiness of a most beloved sister?', ['separating', 'ruined']],
    ['DARCY', 'I have no wish of denying that I did everything in my power to separate my friend from your sister. To him at least I have been kinder than towards myself.', ['everything']],
    ['N', 'The crack ran the length of the pane.', ['length']],
    ['ELIZ', 'And Mr. Wickham? To whom do you do a kindness in reducing him to poverty?', ['Wickham', 'poverty']],
    ['DARCY', 'You take an eager interest in that gentleman\u2019s concerns.', ['eager']],
    ['ELIZ', 'Who that knows what his misfortunes have been can help feeling an interest in him?', ['misfortunes']],
    ['DARCY', 'His misfortunes!', ['misfortunes!']],
    ['N', 'She had never seen such a look of contempt. It did her the service of putting an end to every consideration of what he might be suffering.', ['contempt']],
    ['ELIZ', 'Had you behaved in a more gentlemanlike manner, I might have felt some concern in refusing you. I had not known you a month before I felt that you were the last man in the world whom I could ever be prevailed on to marry.', ['gentlemanlike', 'refusing', 'last man']],
    ['N', 'He turned to the window. For an instant she thought he meant to put his hands against it, as he had done at Netherfield. Instead he stepped aside.'],
    ['DARCY', 'Will you come away from the glass?'],
  ];
  const ID = i => 'c12q_' + String(i + 1).padStart(2, '0'), LAST = 11;
  let i = 0, st = 0, dur = 3, said = [], pts = [], ang = 0, hx = 0, hy = 0, len = 90, rush = 0, calm = 0, chips = [], glint = null, gt = 2, lost = 0, k = 'run', t = 0, word = null, shards = [], slide = 0, held_ = 0, taught = 0, gone = [], near = 9, aside = 0, warn = 0, eaten = 0, buzz = 0, look = 0, saveAt = 0, cut = null;
  const PANES = 4;
  function speak(n) { i = n; st = 0; said = []; saveAt = Math.min(n, LAST - 1); const v = DATA.vo[ID(n)] ? AU.say(ID(n)) : null; dur = v ? v.dur + .4 : TALK[n][1].length / 16.5 + .7; }
  function spoken() { // how many letters of it have been said: by the recording, if there is one
    const s = TALK[i][1], v = DATA.vo[ID(i)], ws = s.split(' '); if (!v || !v.w || v.w.length !== ws.length) return s.length * clamp(st / (dur - .4), 0, 1);
    let c = 0; for (let q = 0; q < ws.length; q++) { if (v.w[q][1] > st) break; c += ws[q].length + 1; } return Math.min(c, s.length); }
  function fresh() { hx = GX + GW * .5; hy = GY + GH - 9; ang = -Math.PI / 2; pts = [[hx, hy + 5, 0], [hx, hy, 1]]; chips = []; glint = null; gt = 1.6; rush = 0; calm = 1.6; k = 'run'; t = 0; }
  const speed = () => (19 + i * .75) * (rush > 0 ? 1.75 : 1) * (calm > 0 ? .62 : 1);
  const cfg = {
    id: 'pane', title: 'The Pane', music: 'dread', amb: 'wind', pauseAt: [W - 16, 4], composureBar: false,
    how: { goal: 'Elizabeth is refusing Mr. Darcy, and the window is cracking. Make it last till she has finished.', rows: [
      [(x, y, q) => { glassIcon(x, y); const p = []; for (let j = 0; j < 22; j++) p.push([x - 18 + j * 1.5, y + 14 - Math.sin(j * .14 + .2) * 22 + (j % 2 ? .8 : -.8)]); const m = Math.floor(6 + (q * 9) % 17); line(p.slice(0, m), 1.2, 1); const h = p[Math.min(m, 21)]; glove(h[0] + 3, h[1] + 3); }, 'The crack goes towards your finger. DRAG to lead it.'],
      [(x, y) => { glassIcon(x, y); line([[x - 16, y - 6], [x - 6, y - 8], [x + 4, y - 4], [x + 14, y - 7], [x + 24, y - 6]], 1.2, 1); star(x - 4, y + 9, 7); rect(x + 22, y - 22, 3, 44, '#b0402c'); }, 'It must not touch the FRAME, a STAR, or ITSELF.'],
      [(x, y, q) => { glassIcon(x, y); candlelight(x, y, q, 1); }, 'CANDLELIGHT makes it shorter, and calmer.'],
    ] },
    hint: 'Long, slow curves. Turn before you come to the frame.',
    winText: 'The glazier was sent for. He asked which of them had been standing nearest, and Lady Catherine sent the bill to the other.',
    score: { hi: false, marks: [1, 0], how: 'finish what she has to say in one pane.', get: () => { const v = lost + broken; return { v, text: v ? `Everything said, and ${['', 'one pane', 'two panes', 'three panes', 'four panes', 'five panes', 'six panes'][v] || v + ' panes'} lost` : 'Everything said, and not a pane lost' }; } },
    near: () => `She will go on from \u201c${TALK[saveAt][1].split(' ').slice(0, 3).join(' ').replace(/[.,?!]$/, '')}\u2026\u201d`,
    init(G) { AU.preload(TALK.map((_, n) => AU.voUrl(ID(n)))); lost = 0; i = saveAt = kept; kept = 0; if (!saveAt) broken = 0; len = Math.min(150, 84 + saveAt * 9); fresh(); G.dbg = () => ({ i, k, t, hx, hy, ang, len, chips: chips.map(c => [c.x, c.y]), glint: glint && [glint.x, glint.y], pts, lost, A, eaten }); },
    start() { speak(saveAt); },
    update(G, dt) {
      const held = inp.down && inp.grace <= 0; look += dt;
      if (word && (word.t += dt) > 1.1) word = null; for (const s of shards) { s.t += dt; if (s.t > s.d) { s.v += 420 * dt; s.y += s.v * dt; s.x += s.u * dt; s.r += s.w * dt; } } shards = shards.filter(s => s.y < H + 60);
      if (k !== 'fall' && k !== 'slide' && k !== 'done' && G.state === 'play') { // the speech is the clock
        st += dt; const T = TALK[i], at = spoken();
        for (const w of T[2] || []) { const p = T[1].indexOf(w); if (at > p + w.length * .5 && !said.includes(w)) { said.push(w); strike(w); } }
        if (st > dur) { if (i === LAST - 1) { k = 'still'; t = 0; } if (i < TALK.length - 1) { len += 18; speak(i + 1); } else if (k !== 'away') { k = 'away'; t = 0; } }
        if (i >= LAST) aside = Math.min(1, aside + dt * .4);
      }
      if (k === 'run') run(G, dt, held); else warn = Math.max(0, warn - dt * 4); t += dt;
      if (k === 'fall') { if (t > 1.5) { if (lost >= PANES) { kept = saveAt; broken += lost; return G.fail('There was no more window. He begged her pardon, and she was obliged to stop.'); } k = 'slide'; t = 0; } }
      else if (k === 'slide') { slide = ease(clamp(t / .7, 0, 1)); if (t > .7) { slide = 0; gone.push(1); fresh(); AU.release(cut); cut = null; } }
      else if (k === 'away') { if (inp.tap) held_ = 1; if (held_ && inp.down && Math.hypot(inp.x - inp.sx, inp.y - inp.sy) > 26 || t > 9 || inp.hit.ArrowDown) { k = 'done'; t = 0; shatter(); AU.sfx('crack', 1); AU.sfx('crack', .9, .7); G.after(.25, () => AU.sfx('crack', 1, 1.3)); G.after(.6, () => AU.sfx('clink', .9, 1.4)); shake(3, .8); } }
      else if (k === 'done' && t > 2.4) return G.win();
    },
    draw(G) {
      const T = G.t + (G.state === 'intro' ? G.st : 0); if (G.state === 'intro' && pts.length < 40) { }
      view(-slide * W, T, k !== 'fall' && k !== 'slide' && k !== 'done'); if (slide > 0) view(W - slide * W, T, true, 1);
      for (const s of shards) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.r); ctx.beginPath(); s.p.forEach(([a, b], n) => n ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fillStyle = s.c; ctx.fill(); ctx.strokeStyle = 'rgba(220,236,244,.85)'; ctx.lineWidth = .8; ctx.stroke(); ctx.restore(); }
      if (G.state !== 'play') return;
      count(`Panes left: ${PANES - lost}`, 8); { const w = 92; meter(W - 40 - w, 13, w, Math.min(1, (i + st / dur) / LAST), 'She has said', { back: true, size: 9 }); }
      const who = TALK[i][0], L = wrap(TALK[i][1], who === 'N' ? 184 : 152, { size: 11.5, italic: true }), h = Math.max(34, L.length * 13.5 + 13), y = Math.min(GY + GH + 14, H - h - 6), a = clamp(st * 6, 0, 1);
      if (k !== 'done') { box(6, y, W - 12, h, { a }); if (who !== 'N') headIcon(who, 11, y + (h - 28) / 2, 28, AU.voice && AU.voice.id === ID(i) ? mouth(who, ID(i), AU.voice.time()) : 'rest'); const at = spoken(); let c = 0; // each word is lit as it is said
        L.forEach((l, n) => { const cen = who === 'N', x0 = cen ? W / 2 - measure(l, { size: 11.5, italic: true }) / 2 : 46; let x = x0; for (const w of l.split(' ')) { const hot = (TALK[i][2] || []).some(q => q.split(' ').some(z => w.replace(/[.,?]/g, '') === z)); txt(w, x, y + 16 + n * 13.5, { size: 11.5, italic: true, a: a * (at >= c ? 1 : .66), color: hot && at >= c ? '#ff9a78' : INK }); x += measure(w + ' ', { size: 11.5, italic: true }); c += w.length + 1; } }); }
      if (word) { const u = word.t, s = 27 + 5 * easeOut(clamp(u * 5, 0, 1)), z = Math.min(s, s * 160 / measure(word.w, { size: s, italic: true })); txt(word.w, W / 2, GY + GH / 2 + 8, { align: 'center', size: z, italic: true, color: '#ff8a68', a: .62 * clamp((1.1 - u) * 2, 0, 1) }); }
      if (k === 'away') { alarm('SWIPE, and come away from the glass.', 32, { fill: '#33291a', color: '#ffe6b0' }); coach('drag', 108, 190, 108, 250); }
      else if (k === 'run') { if (warn > .1) alarm(warn > .9 ? 'TURN! The frame!' : 'TURN!', 32); else if (G.teach && !taught) { alarm('DRAG. The crack follows your finger.', 32, { fill: '#33291a', color: '#ffe6b0' }); if (!inp.down) coach('drag', hx + 6, hy - 26, hx + 46, hy - 66); } else if (glint && eaten < 1) alarm('Lead it through the candlelight.', 32, { fill: '#33291a', color: '#ffe6b0' }); }
      else if (k === 'fall') alarm(lost >= PANES ? 'That was the last of them.' : 'That pane is gone. There is another.', 32);
    },
  };
  const ghosts = {}; // a face in the glass has no edge to it
  function ghost(ch) { if (ghosts[ch]) return ghosts[ch]; const im = IMG['port/' + ch]; if (!im) return null; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-in'; const q = g.createRadialGradient(im.width * .5, im.height * .42, im.width * .22, im.width * .5, im.height * .42, im.width * .56); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, im.width, im.height); return ghosts[ch] = c; }
  function strike(w) { word = { w: w.replace('!', ''), t: 0 }; rush = Math.max(rush, 1.0); AU.sfx('drycrack', .55, rnd(.9, 1.2)); shake(1.2, .2); flash('#fff', .12, .12); if (k !== 'run' || chips.length > 6) return;
    for (let n = 0; n < 60; n++) { const x = rnd(A[0] + 16, A[2] - 16), y = rnd(A[1] + 16, A[3] - 16); if (Math.hypot(x - hx, y - hy) < 48 || chips.some(c => Math.hypot(c.x - x, c.y - y) < 32) || glint && Math.hypot(glint.x - x, glint.y - y) < 24) continue; chips.push({ x, y, t: 0, r: rnd(6, 9), a: rnd(0, 6) }); return; } }
  const free = (x, y, m) => x > A[0] + m && x < A[2] - m && y > A[1] + m && y < A[3] - m && !chips.some(c => Math.hypot(c.x - x, c.y - y) < c.r * .7 + m * .6);
  function body(x, y, r) { let d = 0; for (let n = pts.length - 2; n > 0; n--) { d += Math.hypot(pts[n + 1][0] - pts[n][0], pts[n + 1][1] - pts[n][1]); if (d > len) break; if (d > 26 && Math.hypot(pts[n][0] - x, pts[n][1] - y) < r) return true; } return false; }
  function run(G, dt, held) {
    rush = Math.max(0, rush - dt); calm = Math.max(0, calm - dt); buzz -= dt; for (const c of chips) c.t += dt;
    let want = ang; const dx = inp.x - hx, dy = inp.y - hy; if (held && Math.hypot(dx, dy) > 13) { want = Math.atan2(dy, dx); if (G.t > 1.2) taught = 1; } if (inp.keys) { const kx = (inp.keys.ArrowRight ? 1 : 0) - (inp.keys.ArrowLeft ? 1 : 0), ky = (inp.keys.ArrowDown ? 1 : 0) - (inp.keys.ArrowUp ? 1 : 0); if (kx || ky) { want = Math.atan2(ky, kx); taught = 1; } }
    // glass has some sense: of the ways nearly the way it is led, it takes one which does not run straight into itself
    const clear = a => [8, 15].every(d => !body(hx + Math.cos(a) * d, hy + Math.sin(a) * d, 3.6)); if (!clear(want)) for (const o of [.35, -.35, .7, -.7, 1.1, -1.1, 1.6, -1.6]) if (clear(want + o)) { want += o; break; }
    if (G.teach && !taught && G.t < 9 && !free(hx + Math.cos(ang) * 26, hy + Math.sin(ang) * 26, 4)) want = ang + 1.2; // before he has touched it at all, it looks after itself
    const da = Math.atan2(Math.sin(want - ang), Math.cos(want - ang)), tr = 4.3 * dt * (rush > 0 ? 1.25 : 1); ang += clamp(da, -tr, tr);
    const ahead = !free(hx + Math.cos(ang) * 17, hy + Math.sin(ang) * 17, 1); warn = clamp(warn + (ahead ? dt * 5 : -dt * 4), 0, 1); const v = speed() * (ahead ? .55 : 1) * (G.kind > 1 ? .88 : 1); if (ahead && buzz <= 0) { buzz = .28; AU.sfx('crack', .22, 1.7); }
    hx += Math.cos(ang) * v * dt; hy += Math.sin(ang) * v * dt; const p = pts[pts.length - 1]; if (Math.hypot(hx - p[0], hy - p[1]) > 4.2) { const j = rnd(-1.3, 1.3); pts.push([hx - Math.sin(ang) * j, hy + Math.cos(ang) * j, pts.length]); if (Math.random() < .3) AU.sfx('crack', .10, rnd(1.3, 2)); if (pts.length > 400) pts.splice(0, 100); }
    if (!glint && (gt -= dt) <= 0) for (let n = 0; n < 40; n++) { const x = rnd(A[0] + 20, A[2] - 20), y = rnd(A[1] + 20, A[3] - 20); if (free(x, y, 16) && Math.hypot(x - hx, y - hy) > 40 && !body(x, y, 12)) { glint = { x, y, t: 0 }; break; } }
    if (glint) { glint.t += dt; if (Math.hypot(glint.x - hx, glint.y - hy) < 13) { eaten++; cheer(pick(['Calmer.', 'Better.', 'Quite calm.']), glint.x, glint.y - 14, eaten); burst(glint.x, glint.y, 12, '#ffd88a'); AU.sfx('good', .6, 1 + (eaten % 6) * .08); len = Math.max(60, len - 46); calm = 2; rush = 0; if (chips.length > 2) chips.shift(); glint = null; gt = 2.4; G.learned(); } }
    const why = hx < A[0] || hx > A[2] || hy < A[1] || hy > A[3] ? 'It has reached the frame.' : chips.some(c => Math.hypot(c.x - hx, c.y - hy) < c.r * .62) ? 'It has met a star.' : body(hx, hy, 1.7) ? 'It has met itself.' : null;
    if (why) { cut = AU.hold(); lost++; k = 'fall'; t = 0; word = null; AU.sfx('crack', 1, .8); AU.sfx('clink', .9, 1.3); shake(3, .6); oops(why, W / 2, GY + 34); shatter(); pts = []; chips = []; glint = null; warn = 0; }
  }
  function shatter() { const nx = 6, ny = 6, P = []; for (let b = 0; b <= ny; b++) for (let a = 0; a <= nx; a++) P.push([GX + GW * a / nx + (a && a < nx ? rnd(-10, 10) : 0), GY + GH * b / ny + (b && b < ny ? rnd(-10, 10) : 0)]); const Q = (a, b) => P[b * (nx + 1) + a];
    for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) for (const T of [[Q(a, b), Q(a + 1, b), Q(a, b + 1)], [Q(a + 1, b), Q(a + 1, b + 1), Q(a, b + 1)]]) { const cx = (T[0][0] + T[1][0] + T[2][0]) / 3, cy = (T[0][1] + T[1][1] + T[2][1]) / 3; shards.push({ x: cx, y: cy, p: T.map(q => [q[0] - cx, q[1] - cy]), v: 0, u: rnd(-16, 16), r: 0, w: rnd(-3, 3), t: 0, d: Math.hypot(cx - hx, cy - hy) / 420 + rnd(0, .12), c: pick(['rgba(70,96,124,.55)', 'rgba(110,140,164,.5)', 'rgba(44,62,88,.6)', 'rgba(160,186,200,.45)']) }); } }
  function glassIcon(x, y) { rect(x - 25, y - 22, 50, 44, '#1c2438'); rect(x - 25, y - 22, 50, 44, '#5a7890', .14); }
  function star(x, y, r, a0 = 0, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#f2f8fb'; ctx.lineCap = 'round'; for (let n = 0; n < 7; n++) { const b = a0 + n * .9 + Math.sin(n * 5.1) * .2, l = r * (.7 + .4 * Math.abs(Math.sin(n * 2.3))); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(b) * l * .6 + .6, y + Math.sin(b) * l * .6); ctx.lineTo(x + Math.cos(b + .1) * l, y + Math.sin(b + .1) * l); ctx.stroke(); } ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, r * .5, 0, Math.PI * 1.6); ctx.stroke(); ctx.restore(); rect(x - 1, y - 1, 2, 2, '#fff', a); }
  function candlelight(x, y, q, a) { const s = 1 + Math.sin(q * 9) * .05; softly(x, y, 19 * s, 21 * s, '255,190,90', .42 * a); softly(x, y, 8, 11, '255,236,170', .75 * a); const im = IMG.candle; ctx.save(); ctx.globalAlpha *= a; const w = 2.4 + Math.sin(q * 11) * .3; ctx.fillStyle = '#fff4c8'; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.quadraticCurveTo(x + w * 1.6, y + 1, x, y + 4); ctx.quadraticCurveTo(x - w * 1.6, y + 1, x, y - 8); ctx.fill(); ctx.restore(); }
  function line(p, w, a) { if (p.length < 2) return; for (const [ww, c, o] of [[w + 1.4, 'rgba(8,14,24,.55)', .8], [w, '#f4fafd', 0]]) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.lineJoin = 'bevel'; ctx.beginPath(); p.forEach(([x, y], n) => n ? ctx.lineTo(x + o, y + o) : ctx.moveTo(x + o, y + o)); ctx.stroke(); ctx.restore(); } }
  function view(ox, T, glass, other) { // one pane, the wood round it, and the night the other side
    ctx.save(); ctx.translate(ox, 0); rect(0, 0, W, H, '#0c0f18'); ctx.save(); ctx.beginPath(); ctx.rect(GX - 2, GY - 2, GW + 4, GH + 4); ctx.clip();
    const sky = IMG.sash_sky, sw = Math.sin(T * .3) * 2; if (sky) { ctx.save(); ctx.filter = 'brightness(.62)'; ctx.drawImage(sky, 0, 60, 216, 324, GX - 6, GY - 40, GW + 12, 262); ctx.restore(); } if (IMG.sash_elm) turned('sash_elm', GX + 132, GY + GH + 2, { s: .60, ay: .95, ax: .5, rot: Math.sin(T * .7) * .008, filter: 'brightness(.5)' });
    for (let n = 0; n < 30; n++) { const x = GX + ((n * 71 + T * (30 + n)) % (GW + 40)) - 20, y = GY + ((n * 47 + T * (3 + n % 5)) % GH); rect(x, y, 5, .7, '#aac0d8', .10); } // it is blowing
    if (glass) { rect(GX, GY, GW, GH, '#23304c', .30);
      for (const [ch, x, fl] of [['ELIZ', GX + 52, 0], ['DARCY', GX + 126 + aside * 70, 1]]) { const im = ghost(ch); if (im && !other) { const on = TALK[i][0] === ch, s = 104 / im.width; ctx.save(); ctx.globalAlpha = (on ? .34 : .17) * (1 - aside * (fl ? .6 : 0)); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'saturate(.5)'; ctx.translate(x, GY + 118 + Math.sin(T * 1.1 + fl) * .8); if (fl) ctx.scale(-1, 1); ctx.drawImage(im, -52, -52, 104, im.height * s); ctx.restore(); } }
      const g = ctx.createLinearGradient(GX, GY, GX + GW, GY + GH); g.addColorStop(0, 'rgba(200,224,240,.16)'); g.addColorStop(.3, 'rgba(200,224,240,0)'); g.addColorStop(.62, 'rgba(200,224,240,.07)'); g.addColorStop(.7, 'rgba(200,224,240,0)'); ctx.fillStyle = g; ctx.fillRect(GX, GY, GW, GH);
      if (!other) { if (glint) candlelight(glint.x, glint.y, T + glint.x, clamp(glint.t * 3, 0, 1)); for (const c of chips) star(c.x, c.y, c.r * easeOut(clamp(c.t * 6, 0, 1)), c.a); crackle(); } }
    ctx.restore();
    const im = IMG.pn_window; if (im) { const bx = (x, y, w, h) => ctx.drawImage(im, SX + x / Z, SY + y / Z, w / Z, h / Z, x, y, w, h); bx(0, 0, W, GY); bx(0, GY, GX, GH); bx(GX + GW, GY, W - GX - GW, GH); bx(0, GY + GH, W, H - GY - GH); }
    if (warn > 0 && glass && !other) { ctx.save(); ctx.strokeStyle = `rgba(255,110,80,${warn * (.6 + .4 * Math.sin(TIME * 16))})`; ctx.lineWidth = 2.5; ctx.strokeRect(GX + 1, GY + 1, GW - 2, GH - 2); ctx.restore(); }
    ctx.restore();
  }
  function crackle() { let d = 0, n = pts.length - 1; const keep = [[hx, hy, 0]]; for (; n > 0 && d < len; n--) { keep.push(pts[n]); d += Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]); } if (keep.length < 2) return;
    const cut = Math.max(2, keep.length - 7); line(keep.slice(0, cut), 1.5, 1); line(keep.slice(cut - 1), .8, .45); // the glass closes up behind it
    ctx.save(); ctx.strokeStyle = '#dcecf4'; ctx.lineWidth = .7; for (let q = 1; q < keep.length - 2; q++) { const [x, y, id] = keep[q]; if (id % 5) continue; const a = Math.sin(id * 12.9) * 3.1, l = 4 + Math.abs(Math.sin(id * 7.7)) * 6; ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); } ctx.restore(); softly(hx, hy, 9, 9, '220,240,255', .7); rect(hx - 1.2, hy - 1.2, 2.4, 2.4, '#fff'); }
  return MiniGame(cfg, onWin);
}; }

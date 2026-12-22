// Chapter 4: The Lower Meadows, by stepping stones. Tap the next wet tuft and she steps onto it.
// Step only where water shines. Do not stop for the ditch, nor for the gate.
'use strict';
GAMES.meadow = onWin => {
  const LANES = [60, 108, 156], GAP = 40, PY = 300, ROWS = 24;
  const DITCH = 8, GATE = 15, STILE = 21;
  const rows = [];
  let feather = null, queued = null, streak = 0, stood = 0, clock = 0, cur = 0, lane = 1, cam = 0, walk = null, slips = 0, card = null, stagger = 0, said = {};

  function gen() {
    let wet = [1];
    rows.push(['wet', 'wet', 'wet']);
    for (let r = 1; r <= ROWS; r++) {
      // a wet tuft must be reachable from some wet tuft in the row before
      const reach = new Set(); wet.forEach(l => [l - 1, l, l + 1].forEach(x => { if (x >= 0 && x < 3) reach.add(x); }));
      const opts = [...reach]; const must = pick(opts);
      const row = [0, 1, 2].map(l => (l === must || Math.random() < (r < 6 ? .35 : .22)) ? 'wet' : 'dry');
      // and no dead ends: every wet tuft behind has a wet tuft within one step ahead
      for (const l of wet) { const nb = [l - 1, l, l + 1].filter(x => x >= 0 && x < 3); if (!nb.some(x => row[x] === 'wet')) row[pick(nb)] = 'wet'; }
      if (r === STILE) { const s = rint(1, 2); /* never the left lane: the stone stands there */ for (let l = 0; l < 3; l++) row[l] = l === s ? 'stile' : 'hedge'; }
      if (r === STILE - 1 || r === STILE + 1) for (let l = 0; l < 3; l++) row[l] = 'wet';
      if (r === ROWS) for (let l = 0; l < 3; l++) row[l] = 'wet';
      rows.push(row);
      wet = [0, 1, 2].filter(l => row[l] === 'wet' || row[l] === 'stile');
    }
  }
  // the dry tufts further on have moss on them, and are harder to tell
  const moss = [];
  function mossy(f) {
    if (moss[f] || !IMG['dry' + f]) return moss[f];
    const im = IMG['dry' + f], c = moss[f] = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5c8450'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return c;
  }
  const sy = r => PY - (r - cam) * GAP;
  const SINK = 5.5;                                         // seconds a tuft will bear her, if she stops
  // the lane she means: the nearest one to the finger, anywhere up the path; or the arrow keys
  function wanted() {
    const k = inp.hit, from = walk ? walk.l : lane;
    const key = k.ArrowLeft ? -1 : k.ArrowRight ? 1 : k.ArrowUp ? 0 : null;
    if (key !== null) return clamp(from + key, 0, 2);
    if (!tapped() || inp.y > PY + 30) return null;
    return LANES.reduce((b, x, i) => Math.abs(x - inp.x) < Math.abs(LANES[b] - inp.x) ? i : b, 0);
  }
  function canStep(r, l) { return r === cur + 1 && Math.abs(l - lane) <= 1 && !walk && !card && stagger <= 0; }

  function slip(G, why) { // true when it was the last
    slips++; streak = 0; stood = 0; queued = null; stagger = .7; AU.sfx(why === 'dry' ? 'drycrack' : 'squelch', .9); AU.sfx('rumble', .6); shake(2, .45);
    if (slips >= 3) { G.fail(why === 'dry' ? cfg.composureFail : 'She stood a moment too long, and the meadow took it for an acceptance.'); return true; }
    pop(why === 'dry' ? ['The ground answered her.', 'Hollow underneath. Very like the drains.'][slips - 1] : 'It was sinking. She shook it off.', W / 2, PY - 60, '#e8c890'); return false;
  }
  function choiceCard(G, who, vo, text, a, b, onA) {
    AU.say(vo); queued = null;
    card = { who, text, a, b, t: 0, onA };
  }

  const cfg = {
    id: 'meadow', title: 'The Lower Meadows', music: 'meadow', amb: 'wind',
    tips: ['Walk to Netherfield. TAP the tuft ahead and she will step onto it.',
      'Step only where water shines. Dry ground looks very firm, and is not.',
      'Do not stand still, and if anybody speaks to you on the way, do not stop.'],
    winText: 'She reached Netherfield with weary ankles, dirty stockings, and a face glowing with the warmth of exercise.',
    composureFail: 'The dry ground opened and took her in, stockings and all.', composureBar: false,
    score: { hi: false, marks: [32, 20], how: 'keep walking, and keep out of the dry places.',
      get: () => ({ v: Math.round(clock + slips * 6), text: `${Math.round(clock)} seconds, ${slips ? slips + (slips > 1 ? ' slips' : ' slip') : 'and not one slip'}` }) },
    near: () => cur > ROWS / 2 ? `Netherfield was ${ROWS - cur} steps off.` : '',
    init(G) { gen(); G.dbg = () => ({ stood, slips, clock, rows, cur, lane, card: !!card, walk, stagger, cam, LANES, PY, GAP }); },
    update(G, dt) {
      cam = lerp(cam, cur + (walk ? walk.k : 0), 1 - Math.pow(.02, dt));
      stagger = Math.max(0, stagger - dt);
      if (walk) {
        walk.k = Math.min(1, walk.k + dt / lerp(.38, .24, clamp(streak / 10, 0, 1)));   // she gets into her stride
        if (walk.k >= 1) {
          const { r, l } = walk; walk = null;
          const kind = rows[r][l];
          if (kind === 'dry') { if (slip(G, 'dry')) return; }
          else {
            cur = r; lane = l; stood = 0; streak++; G.learned();
            AU.sfx('squelch', .5, .85 + Math.min(streak, 12) * .03 + rnd(.06));
            if (streak % 8 === 0) pop(['A very good pace.', 'Her petticoat was six inches deep in mud.', 'She did not mind it.'][(streak / 8 - 1) % 3], W / 2, PY - 70, GOLD);
            if (cur === STILE) AU.sfx('creakstep', .6);
            if (cur >= ROWS) { G.win(); return; }
          }
        }
      }
      // the voices
      if (!said.ditch && cur >= DITCH - 1) {
        said.ditch = 1;
        choiceCard(G, 'VOICE', 'g_ditch', 'From the ditch, very faint: \u201cWould you be so kind... as to help me out?\u201d', 'Help them out', 'Keep walking', () => G.fail('She put out her hand. It was taken, very civilly, and not given back.'));
      }
      if (!said.gate && cur >= GATE - 1) {
        said.gate = 1;
        choiceCard(G, 'VOICE', 'g_missbennet', 'At the gate, somebody says her name: \u201cMiss Bennet...\u201d', 'Stop and answer', 'I am exceedingly sorry, but I am in a hurry!', () => G.fail('She stopped at the gate, and was pressed to stay. She is staying still.'));
      }
      if (card) {
        card.t += dt;
        if (card.t > .6 && tapped()) {
          if (inRect(inp.x, inp.y, CARD_A)) { const f = card.onA; card = null; f(); return; }
          if (inRect(inp.x, inp.y, CARD_B)) { if (said.gate && !said.sorry && cur >= GATE - 1) { said.sorry = 1; AU.stopVoice(); AU.say('g_sorry'); } card = null; AU.sfx('ui_good', .4); }
        }
        return;
      }
      clock += dt;
      if (cur > 0 && !walk && stagger <= 0 && cur !== STILE) { stood += dt; if (stood > SINK && slip(G, 'sink')) return; }
      // a tap made while she is still stepping is kept for the next step
      const w = wanted(); if (w !== null) queued = w;
      if (queued !== null && !walk && stagger <= 0) {
        const l = queued, r = cur + 1; queued = null; if (r > ROWS) return;
        const x = LANES[l], y = sy(r);
        if (Math.abs(l - lane) > 1) pop('Too far to step.', x, y - 14, INK);
        else if (rows[r][l] === 'hedge') pop('The hedge is thick here.', x, y - 14, INK);
        else walk = { r, l, k: 0, fromL: lane };
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      // ground
      const im = IMG.meadow, off = ((cam * GAP) % (H * 2) + H * 2) % (H * 2);
      if (im) for (let n = -1; n < 2; n++) {
        const y = off + 2 * H * n;
        ctx.drawImage(im, 0, y, W, H);
        ctx.save(); ctx.translate(0, y); ctx.scale(1, -1); ctx.drawImage(im, 0, 0, W, H); ctx.restore();
      }
      rect(0, 0, W, H, '#14201a', .3);
      // the ditch and the gate beside the path
      img('ditch', -28, sy(DITCH) - 32, { s: 1 });
      img('gate', W - 74, sy(GATE) - 60, { s: .9 });
      // the tufts
      for (let r = Math.max(0, Math.floor(cam) - 2); r <= Math.min(ROWS, Math.ceil(cam) + 8); r++) {
        const y = sy(r);
        if (y < -40 || y > H + 40) continue;
        if (rows[r][0] === 'hedge' || rows[r][0] === 'stile' || rows[r].includes('stile')) {
          for (let x = -10; x < W + 10; x += 30) img('stile', x, y - 24, { s: .6, sx: 0, sy: 0, sw: 40, sh: 64, w: 40, h: 64 });
        }
        for (let l = 0; l < 3; l++) {
          const x = LANES[l], k = rows[r][l];
          const reach = canStep(r, l) && k !== 'hedge';
          if (k === 'wet') {
            ctx.save(); ctx.fillStyle = '#20301f'; ctx.beginPath(); ctx.ellipse(x, y, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#2f4a30'; ctx.beginPath(); ctx.ellipse(x - 1, y - 1, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(120,150,170,.55)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 1, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
            // the shine
            for (let g = 0; g < 3; g++) { const a = .5 + .5 * Math.sin(t * 3 + r * 1.7 + g * 2.1 + l); rect(x - 7 + g * 6, y - 1 + (g % 2), 1.5, 1, `rgba(230,240,255,${a})`); }
            ctx.restore();
          } else if (k === 'dry') {
            const f = (r * 3 + l) % 8, veil = clamp((r - 4) / 14, 0, .7);
            img('dry' + f, x - 19, y - 17, { s: .6 });
            if (veil > 0) img(mossy(f), x - 19, y - 17, { s: .6, a: veil });
          } else if (k === 'stile') {
            img('stile', x - 34, y - 34, { s: .7 });
          }
          if (reach && G.state === 'play' && !card) {
            ctx.save(); ctx.strokeStyle = `rgba(239,228,204,${.35 + .25 * Math.sin(t * 4)})`; ctx.lineWidth = .7;
            ctx.beginPath(); ctx.ellipse(x, y, 20, 10, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
        }
      }
      { // an old boundary stone set in the hedge. Nobody remarks on it.
          const by = sy(STILE) - 44, cx = 31;
          img('s_stone', -6, by, { s: .95 });
          rect(cx - 12, by + 16, 24, 30, 'rgba(170,166,150,.28)');
          const cut = (s, yy, o) => { txt(s, cx, yy + .7, { align: 'center', sc: true, shadow: false, ...o, color: 'rgba(230,226,208,.45)' }); txt(s, cx, yy, { align: 'center', sc: true, shadow: false, ...o }); };
          cut('NETHER', by + 25, { size: 6.4, color: 'rgba(26,24,20,.85)' });
          cut('FELD', by + 33.5, { size: 7, color: 'rgba(26,24,20,.8)' });
          rect(cx - 8, by + 37, 16, .5, 'rgba(26,24,20,.45)');
          cut('PARK', by + 44, { size: 5.5, color: 'rgba(12,10,8,.95)' });
      }
      // Netherfield ahead
      if (!feather && IMG.netherfield_gate) {
        const im = IMG.netherfield_gate; feather = document.createElement('canvas'); feather.width = im.width; feather.height = im.height;
        const f = feather.getContext('2d'); f.drawImage(im, 0, 0); f.globalCompositeOperation = 'destination-out';
        const e = Math.min(28, im.height / 4);
        let gr = f.createLinearGradient(0, 0, 0, e); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = gr; f.fillRect(0, 0, im.width, e);
        gr = f.createLinearGradient(0, im.height - e, 0, im.height); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, '#000'); f.fillStyle = gr; f.fillRect(0, im.height - e, im.width, e);
      }
      if (feather) ctx.drawImage(feather, 0, sy(ROWS + 1) - 110);
      // Elizabeth; if she stops, the tuft goes slowly down with her
      const down = walk ? 0 : clamp((stood - 1.5) / (SINK - 1.5), 0, 1);
      let ex = LANES[lane], ey = sy(cur) + down * 7;
      if (down > 0) {
        ctx.save(); ctx.fillStyle = 'rgba(14,22,18,.8)'; ctx.beginPath(); ctx.ellipse(ex, sy(cur) + 1, 18, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(232,176,128,${.4 + .4 * Math.sin(t * 8)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(ex, sy(cur) + 1, 18, 9, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - down)); ctx.stroke(); ctx.restore();
      }
      if (walk) { const k = ease(walk.k); ex = lerp(LANES[walk.fromL], LANES[walk.l], k); ey = lerp(sy(walk.r - 1), sy(walk.r), k) - Math.sin(k * Math.PI) * 6; }
      if (stagger > 0) ex += Math.sin(stagger * 40) * 2;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(ex, ey + 2, 8, 3, 0, 0, Math.PI * 2); ctx.fill();
      const fr = walk ? Math.floor(walk.k * 7) % 7 : 0;
      img('walk0' + fr, ex - 24, ey - 40);
      drawMist(t);
      if (G.state === 'play') {
        rect(0, 0, W, 30, '#0b0907', .6);
        meter(8, 14, 90, cur / ROWS, 'To Netherfield', { color: '#8fa07a' });
        txt('Slips', W - 52, 12, { size: 6.5, sc: true, color: '#d0c2a4', halo: true });
        for (let i = 0; i < 3; i++) rect(W - 52 + i * 14, 16, 10, 4, i < slips ? '#c0503c' : 'rgba(239,228,204,.25)');
        if (down > .3) tag('It is sinking. Do not stand still.', W / 2, H - 22, { size: 10, color: '#f4c08c' });
        else if (cur < 2 && !walk) txt('Tap the shining tuft ahead', W / 2, H - 22, { align: 'center', size: 9, italic: true, color: INK, halo: true });
      }
      if (G.state === 'play' && G.teach && !walk && !card) { const l = [1, 0, 2].find(l => canStep(cur + 1, l) && rows[cur + 1][l] === 'wet'); if (l !== undefined) coach('tap', LANES[l], sy(cur + 1)); }
      if (card) {
        const a = clamp(card.t * 3, 0, 1);
        rect(0, 0, W, H, '#000', .45 * a);
        box(14, 120, W - 28, 150, { a });
        const ls = wrap(card.text, W - 52, { size: 9.5, italic: true });
        ls.forEach((l, i) => txt(l, W / 2, 146 + i * 13, { align: 'center', size: 9.5, italic: true, color: '#d8e0d0', a }));
        button(CARD_A, card.a, { size: 8, sc: false, a: a * .9, fill: 'rgba(30,20,14,.8)' });
        button(CARD_B, card.b, { size: 8, sc: false, a, pulse: true });
      }
    }
  };
  const CARD_A = { x: 24, y: 208, w: W - 48, h: 20 }, CARD_B = { x: 24, y: 236, w: W - 48, h: 24 };
  return MiniGame(cfg, onWin);
};

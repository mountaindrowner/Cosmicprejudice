// Chapter 5: The Breadcrumb Eraser. Rub the ink off the Devotions with a crust of bread
// and the print shows through. Mary copies it as you go. Leave the unaltered directions alone.
'use strict';
GAMES.devotions = onWin => {
  const ENTRIES = [
    { n: 'I', text: 'His place is laid first at every table, and cleared last.' },
    { n: 'II', text: 'When he is heard beneath the floor, the family shall [speak of other things].', ink: 'be silent and attend' },
    { n: 'III', text: '[He cannot abide laughter.]', ink: 'He is never to be laughed at.' },
    { n: 'IV', text: 'A lady distinguished by the ribbon may be called for. Marriage puts an end to the claim.' },
    { n: 'V', text: 'A debt may be discharged [by a friend] until the first new moon after the introduction of a substitute.', ink: 'An encouragement to interference.' },
    { n: 'VI', text: 'No stranger from below may sit down at table until a guest has introduced him [and the family has asked him to stay].', ink: 'or he has introduced himself' },
  ];
  const PX = 12, PY = 74, PW = W - 24, PH = 292, TX = PX + 22, TW = PW - 32, FS = 8.4, LH = 10.4;
  const LEN = 70, COLLINS = 34, Q = 2;
  let ink = null, ictx = null, laid = false, copied = 0, toCopy = ENTRIES.filter(e => e.ink).length, said = false, stepT = 0;
  let lx = -1, ly = -1, checkT = 0, penalty = 0;

  function layout() {
    let y = PY + 44;
    for (const e of ENTRIES) {
      const toks = []; let scr = false;
      for (let w of e.text.split(' ')) {
        let s0 = scr;
        if (w.startsWith('[')) { scr = true; s0 = true; w = w.slice(1); }
        let end = false; if (w.includes(']')) { w = w.replace(']', ''); end = true; }
        toks.push({ w, s: scr || s0 }); if (end) scr = false;
      }
      let x = TX, line = 0; e.words = [];
      for (const tk of toks) {
        const ww = measure(tk.w, { size: FS }), sp = measure(' ', { size: FS });
        if (x + ww > TX + TW && x > TX) { x = TX; line++; }
        e.words.push({ ...tk, x, y: y + line * LH, ww }); x += ww + sp;
      }
      e.y0 = y - LH + 1; e.y1 = y + line * LH + (e.ink ? LH + 3 : 3);
      if (e.ink) e.inkY = y + (line + 1) * LH + 1;
      e.smudge = 0; e.smudged = false; e.done = false;
      y = e.y1 + 9;
    }
    // the ink: scribbles over the printed words, and the new words written in
    ink = document.createElement('canvas'); ink.width = W * Q; ink.height = H * Q;
    ictx = ink.getContext('2d'); ictx.scale(Q, Q);
    for (const e of ENTRIES) {
      if (!e.ink) continue;
      e.rects = [];
      for (const wd of e.words) if (wd.s) {
        ictx.fillStyle = 'rgba(18,16,28,.92)';
        for (let k = 0; k < 5; k++) { ictx.save(); ictx.translate(wd.x - 1, wd.y - 7 + k * 1.5); ictx.rotate((Math.sin(wd.x * 3 + k) * .04)); ictx.fillRect(0, 0, wd.ww + 2, 1.5); ictx.restore(); }
        e.rects.push({ x: wd.x - 2, y: wd.y - 9, w: wd.ww + 4, h: 11 });
      }
      ictx.font = `italic ${FS + .6}px Fell`; ictx.fillStyle = '#16243c';
      ictx.fillText('^ ' + e.ink, TX + 6, e.inkY);
      e.rects.push({ x: TX + 4, y: e.inkY - 9, w: measure('^ ' + e.ink, { size: FS + .6, italic: true }) + 6, h: 12 });
      e.inkStart = inkCount(e);
    }
    laid = true;
  }
  function inkCount(e) {
    let n = 0;
    for (const r of e.rects) {
      const d = ictx.getImageData(Math.floor(r.x * Q), Math.floor(r.y * Q), Math.ceil(r.w * Q), Math.ceil(r.h * Q)).data;
      for (let i = 3; i < d.length; i += 16) if (d[i] > 60) n++;
    }
    return n;
  }
  function deskLight(t) {
    const f = .85 + Math.sin(t * 7) * .05 + Math.sin(t * 13.3) * .04;
    const g = ctx.createRadialGradient(40, 60, 10, 40, 60, 300);
    g.addColorStop(0, `rgba(255,190,110,${.18 * f})`); g.addColorStop(1, 'rgba(0,0,0,.35)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function rub(x0, y0, x1, y1) {
    ictx.save(); ictx.globalCompositeOperation = 'destination-out';
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
    for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); ictx.beginPath(); ictx.arc(x, y, 6.5, 0, Math.PI * 2); ictx.fill(); }
    ictx.restore();
  }

  const cfg = {
    id: 'devotions', title: 'Original Readings', music: 'night', amb: 'fire',
    tips: ['Someone has altered the Devotions in ink. Mary wishes to know what the book said before.',
      'RUB the ink with your crust of bread, and the print shows through. Leave the unaltered directions alone.'],
    winText: 'There. That is what it said before.', composureBar: false,
    score: { hi: false, marks: [45, 26], how: 'rub only the ink, and be quick; he is not a heavy sleeper.',
      get: G => ({ v: Math.round(G.t), text: `${Math.round(G.t)} seconds${ENTRIES.some(e => e.smudged) ? ', and a smudge' : ', and not a smudge'}` }) },
    near: () => copied ? `Mary had copied out ${copied} of ${toCopy}.` : '',
    init(G) { G.dbg = () => ({ ENTRIES, copied }); },
    update(G, dt) {
      if (!laid) layout();
      G.t += penalty; penalty = 0;
      if (inp.down && G.state === 'play') {
        const x = inp.x, y = inp.y;
        if (lx >= 0) {
          rub(lx, ly, x, y);
          const dist = Math.hypot(x - lx, y - ly);
          if (dist > .3 && Math.random() < dt * 5) AU.sfx('rustle', .25, rnd(1.4, 1.8));
          // rubbing an unaltered direction smudges the print
          for (const e of ENTRIES) if (!e.ink && y > e.y0 && y < e.y1 && x > TX - 4 && x < TX + TW) {
            e.smudge += dist;
            if (!e.smudged && e.smudge > 140) { e.smudged = true; penalty += 6; AU.sfx('ui_bad', .5); pop('Oh, Lizzy! The print!', W / 2, e.y0 - 4, '#ffb09a'); }
          }
        }
        lx = x; ly = y;
      } else { lx = ly = -1; }
      checkT -= dt;
      if (checkT <= 0) {
        checkT = .25;
        for (const e of ENTRIES) if (e.ink && !e.done) {
          if (inkCount(e) < e.inkStart * .3) {
            e.done = true; copied++; G.learned();
            for (const r of e.rects) burst(r.x + r.w / 2, r.y + 5, 7, '#8a5a20');
            for (const r of e.rects) ictx.clearRect(r.x, r.y, r.w, r.h);
            AU.sfx('quill', .9, .9 + copied * .07); pop('Mary copies it out.', W / 2, e.y0 - 4, '#ffe0a0');
            if (copied >= toCopy) { G.win(); AU.say('g_mary_thanks'); }
          }
        }
      }
      if (!said && G.t > COLLINS) { said = true; AU.say('g_collins_coming'); AU.sfx('stairs', .6); }
      if (said) { stepT -= dt; if (stepT <= 0) { AU.sfx('creakstep', .25 + (G.t - COLLINS) / (LEN - COLLINS) * .6, .9); stepT = Math.max(.8, 3 - (G.t - COLLINS) * .08); } }
      if (G.t >= LEN) G.fail('Mr. Collins came down for his Devotions, and found them very improving.');
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0);
      if (!laid) layout();
      if (IMG.desk_top) ctx.drawImage(Live.get('desk_top', t), 0, 0, W, H);
      deskLight(t);
      // the page, close up
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; paper(PX, PY, PW, PH); ctx.restore();
      paper(PX, PY, PW, PH);
      txt('DIRECTIONS', W / 2, PY + 16, { align: 'center', size: 11, sc: true, color: '#2a1a0c', shadow: false });
      txt('for the Reception of the Patron in Private Families', W / 2, PY + 27, { align: 'center', size: 7, italic: true, color: '#3a2a18', shadow: false });
      rect(W / 2 - 30, PY + 32, 60, .5, '#3a2a18');
      for (const e of ENTRIES) {
        txt(e.n + '.', TX - 4, e.words[0].y, { align: 'right', size: FS, sc: true, color: '#2a1a0c', shadow: false });
        for (const wd of e.words) txt(wd.w, wd.x, wd.y, { size: FS, color: wd.s && e.done ? '#5a2a08' : '#24160a', shadow: false });
        if (e.done) { for (const wd of e.words) if (wd.s) rect(wd.x, wd.y + 1.5, wd.ww + 2, .5, '#8a5a20'); txt('restored', TX + TW, e.inkY, { align: 'right', size: 6, sc: true, color: '#7a5020', shadow: false }); }
        if (e.smudge > 0) { ctx.save(); ctx.globalAlpha = Math.min(.55, e.smudge / 260); ctx.fillStyle = '#6a6058'; ctx.fillRect(TX - 2, e.y0 + 2, TW + 4, e.y1 - e.y0 - 4); ctx.restore(); }
      }
      if (ink) ctx.drawImage(ink, 0, 0, W * Q, H * Q, 0, 0, W, H);
      // the hand with the bread
      if (G.state === 'play' && inp.down) {
        // her arm comes in from off the page (s_bread_arm carries the sleeve on past the screen edge, so it never ends in mid-air)
        const k = .85; img('s_bread_arm', inp.x - 22, inp.y - 46 - 260 * k, { s: k });
      }
      if (G.state === 'play' && G.teach) { const e = ENTRIES.find(e => e.ink && !e.done), r = e && e.rects[0]; if (r) coach('rub', r.x + 4, r.y + 6, r.x + Math.max(30, r.w) - 4, r.y + 6); }
      if (G.state === 'play') {
        rect(0, 0, W, 34, '#0b0907', .7);
        const left = clamp(1 - G.t / LEN, 0, 1);
        meter(8, 14, 80, left, 'Before he comes down', { color: left < .3 ? '#c0503c' : GOLD });
        meter(W - 78, 14, 70, copied / toCopy, 'Copied', { color: GOLD });
        txt(said ? 'Mr. Collins is on the stairs, humming.' : 'Rub the ink away with the bread', W / 2, 52, { align: 'center', size: 9, italic: true, color: said ? '#e0b090' : INK });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

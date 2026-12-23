// cut.js: voiced cutscenes with lip-synced portraits and synced subtitles
'use strict';
const LOC = {
  longbourn_ext: 'Longbourn, Hertfordshire', longbourn_drawing: 'The drawing-room at Longbourn', longbourn_breakfast: 'Breakfast at Longbourn',
  assembly: 'The assembly rooms, Meryton', assembly_carpet: 'The assembly rooms, Meryton', lucas_room: 'Lucas Lodge',
  lucas_party: 'An evening at Lucas Lodge', north_parlour: 'The north parlour', netherfield_drawing: 'The drawing-room at Netherfield',
  netherfield_window: 'The stairs at Netherfield, night', moon_window: 'The long window on the stairs', longbourn_dining: 'Dinner at Longbourn',
  mary_desk: 'Mary’s room, late',
  i_letter: 'Breakfast at Longbourn', // a close-up that is not in the room we go to next
  meryton: 'Meryton, on market-day', phillips_party: 'Mrs. Phillips’s card-party, Meryton', nf_ball: 'The ball at Netherfield', library: 'Mr. Bennet’s library',
  char_room: 'Charlotte’s room, the night before', gracechurch: 'Gracechurch Street, London', grosvenor: 'Grosvenor Street, London', hunsford: 'The little back room, Hunsford', phaeton: 'The lane at Hunsford',
};
const NAMES = Object.assign({}, ...Object.entries(DATA.script.voices).map(([k, v]) => ({ [k]: v.name })), { JANE: 'Jane', LYDIA: 'Lydia', LONG: 'Mrs. Long', VOICE: '' });
let AUTO = STORE.getItem('tnso_auto') !== '0';

function cutAudioUrls(id) {
  const u = [];
  for (const p of DATA.script.cuts[id]) for (const l of p.lines) u.push(AU.voUrl(l[0]));
  return u;
}

// Subtitles: one size of type everywhere, never more than five lines at once. A long speech is
// dealt out in pages that turn with the voice, broken at the ends of sentences where that can be done.
const SUB = { N: { size: 13, italic: true }, say: { size: 13 } }, SUB_W = W - 25, SUB_LINES = 5, SUB_LH = 15.6;
function subPages(text, style) {
  const ws = text.split(' '), n = ws.length, best = [0], from = [0];
  const brk = i => { const e = ws[i - 1].replace(/[\u201d\u2019"')]+$/, ''); return i === n || /[.!?]$/.test(e) && !/^(Mr|Mrs|Dr|St)\.$/.test(e) ? 0 : /[;:\u2014]$/.test(e) ? 2 : /,$/.test(e) ? 5 : /^(which|who|that|and|but|or|as|when|where|with|for)$/.test(ws[i]) ? 14 : 40; };
  for (let j = 1; j <= n; j++) {
    best[j] = Infinity;
    for (let i = j - 1; i >= 0; i--) {
      const k = wrap(ws.slice(i, j).join(' '), SUB_W, style).length; if (k > SUB_LINES) break;
      const c = best[i] + 7 + (SUB_LINES - k) ** 2 * .5 + brk(j); if (c < best[j]) { best[j] = c; from[j] = i; }
    }
  }
  const pages = []; for (let j = n; j > 0; j = from[j]) pages.unshift({ from: from[j], to: j, lines: wrap(ws.slice(from[j], j).join(' '), SUB_W, style) });
  return pages;
}

function Cut(id, onDone) {
  const panels = DATA.script.cuts[id];
  let pi = -1, li = -1, pt = 0, lt = 0, line = null, voice = null, bg = null, prevBg = null, bgFade = 1, ready = false;
  let got = 0, pages = [], doneT = 0, locT = 0, locText = '', exiting = false;
  let sounds = [], pic = null, dark = 0, bare = false; // on this line: sounds waiting for their words; a close-up in place of the room; how far the daylight has failed; nobody's portrait
  let glimpse = null; // a short eldritch picture, shown on one word of a line: { img, word, dur, y, t }
  let shown = {}; // side -> who
  const S = { t: 0 };
  AU.preload(cutAudioUrls(id)).then(() => { ready = true; });
  setTimeout(() => { ready = true; }, 5000);

  let room = null; // where we are, whatever picture is held up in front of it
  function setBg(b) { if (b === bg) return; prevBg = bg; bg = b; bgFade = prevBg ? 0 : 1; const l = LOC[b] || LOC[room]; if (l && l !== locText) { locText = l; locT = 0; } }
  function startPanel(i) {
    pi = i; li = -1; pt = 0; const p = panels[pi]; shown = {};
    room = p.bg; // the first line puts it up, or the close-up it opens on
    if (p.mus) AU.music(p.mus); if (p.amb !== undefined) AU.ambience(p.amb || 'none');
    nextLine();
  }
  function nextLine() {
    const p = panels[pi];
    li++;
    if (li >= p.lines.length) { if (pi + 1 < panels.length) startPanel(pi + 1); else finish(); return; }
    line = p.lines[li]; lt = 0; got = 0; pages = subPages(line[2], line[1] === 'N' || line[1] === 'VOICE' ? SUB.N : SUB.say); doneT = 0;
    const ex = line[4] || {};
    pic = ex.pic || null; bare = !!ex.bare; if (ex.bg) room = ex.bg; setBg(pic || room);
    if (ex.mus) AU.music(ex.mus);
    sounds = Array.isArray(ex.fx) ? ex.fx.map(f => ({ ...f, t: f.at ? wordAt(line[0], f.at) : 0 })) : [];
    if (ex.fx && !Array.isArray(ex.fx)) { if (ex.fx === 'knock3') { AU.sfx('knock3', 1); setTimeout(() => shake(1, .3), 900); } else { AU.sfx(ex.fx, 1); if (ex.fx === 'crack') shake(2.5, .4); } }
    voice = AU.say(line[0]);
    glimpse = ex.glimpse ? Object.assign({ dur: 2.2, y: 0 }, ex.glimpse, { t: -1, at: wordAt(line[0], ex.glimpse.word) }) : null;
    const who = line[1];
    if (who !== 'N' && who !== 'VOICE') shown[sideOf(who)] = who;
  }
  // when a word is spoken (seconds into the line); without timings, a second in
  function wordAt(id, word) {
    const v = DATA.vo[id], key = (word || '').toLowerCase();
    if (v) for (const w of v.w) if (w[0].toLowerCase().replace(/[^a-z'-]/g, '').startsWith(key)) return w[1];
    return 1;
  }
  function sideOf(who) {
    const cast = panels[pi].cast || [];
    const i = cast.indexOf(who);
    if (i === 0) return 'L'; if (i > 0) return 'R';
    return who === 'ELIZ' ? 'L' : 'R';
  }
  function finish() {
    if (exiting) return; exiting = true; AU.stopVoice(); onDone && onDone();
  }
  function revealedWords(words) {
    if (got >= words.length || !voice) return words.length;
    const v = DATA.vo[line[0]]; if (!v) return Math.max(got, Math.ceil(words.length * clamp(lt / 3, 0, 1)));
    const t = voice.time(); let n = 0; for (const w of v.w) if (w[1] <= t + .05) n++;
    return Math.max(got, Math.min(words.length, Math.round(n * words.length / Math.max(1, v.w.length))));
  }
  const pageAt = n => pages.find(p => n <= p.to) || pages[pages.length - 1];

  // for the test harness: jump straight to the nth line of the scene, fully shown
  S.dbgJump = (n, page) => {
    for (let i = 0; i < panels.length; i++) {
      if (n < panels[i].lines.length) { startPanel(i); while (li < n) nextLine(); got = page === undefined ? 1e9 : (pages[page] || pages[pages.length - 1]).to; bgFade = 1; return; }
      n -= panels[i].lines.length;
    }
  };
  S.dbgGlimpse = () => { if (glimpse) glimpse.t = .6; };
  S.update = dt => {
    S.t += dt; pt += dt; lt += dt; locT += dt;
    if (bgFade < 1) bgFade = Math.min(1, bgFade + dt * 1.4);
    if (!ready) return;
    if (pi < 0) { startPanel(0); return; }
    if (exiting) return;
    // top buttons handled in draw (need layout), but taps here:
    if (glimpse) {
      if (glimpse.t < 0 && (voice ? voice.time() : lt) >= glimpse.at) { glimpse.t = 0; AU.sfx('sting', .55); shake(1.2, .25); }
      else if (glimpse.t >= 0) glimpse.t += dt;
    }
    for (const f of sounds) if (!f.done && (voice ? voice.time() : lt) >= f.t) { f.done = true; AU.sfx(f.s, f.v || .8, f.r); }
    dark = lerp(dark, (line[4] || {}).dark || 0, Math.min(1, dt * 1.6));
    const words = line[2].split(' ');
    const fully = revealedWords(words) >= words.length;
    const vdone = !voice || voice.done();
    if (fully && vdone) doneT += dt;
    if (tapped() && !inRect(inp.x, inp.y, BTNS)) {
      // a touch finishes the page, or turns it; at the end, the next line
      const n = revealedWords(words), pg = pageAt(n); if (n < pg.to) got = pg.to; else if (!fully) got = pageAt(n + 1).to;
      else { AU.stopVoice(); nextLine(); }
    } else if (AUTO && fully && vdone && doneT > .9) nextLine();
  };

  S.draw = () => {
    const t = S.t;
    if (prevBg && bgFade < 1) { drawScene(prevBg, t, { at: TIME }); ctx.save(); ctx.globalAlpha = ease(bgFade); drawScene(bg, t, { at: TIME }); ctx.restore(); }
    else if (bg) drawScene(bg, t, { lt, at: TIME });
    if (dark > .01) rect(0, 0, W, H, '#070b16', dark);
    drawPost();
    if (locText && locT < 4.5) {
      const a = clamp(Math.min(locT * 1.5, (4.5 - locT) * 1.2), 0, .95), st = { size: 11, italic: true, color: INK, halo: true, a }, ls = even(locText, BTNS.x - 14, st);
      const g = ctx.createLinearGradient(0, 0, 0, 44); g.addColorStop(0, `rgba(8,6,4,${.72 * a})`); g.addColorStop(.6, `rgba(8,6,4,${.5 * a})`); g.addColorStop(1, 'rgba(8,6,4,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 44); // a little shade, so it can be read over snow, sky and aprons
      ls.forEach((l, i) => txt(l, 8, 18 + i * 13, st));
    }
    if (!ready || pi < 0 || !line) { txt('...', W / 2, H - 40, { align: 'center', size: 10, a: .6 }); return; }
    const who = line[1], narr = who === 'N' || who === 'VOICE';
    const BY = 280;
    // portraits
    const vt = voice ? voice.time() : 0;
    for (const side of ['L', 'R']) {
      const ch = shown[side], active = ch === who && !narr; if (!ch || bare || pic && !active) continue; // over a close-up, only whoever is speaking
      const talking = active && voice && !voice.done();
      const vis = talking ? visemeAt(line[0], vt) : 'rest';
      const x = side === 'L' ? -6 : W - 90;
      portrait(ch, x, BY - 92, { s: .75, flip: side === 'L', vis, dim: !active, talking, a: active ? 1 : .85 });
    }
    // the glimpse: in hard, held, gone again; it pushes in a little while it is there
    if (glimpse && glimpse.t >= 0 && glimpse.t < glimpse.dur && IMG[glimpse.img]) {
      const g = glimpse, a = Math.min(1, g.t / .1, (g.dur - g.t) / .45), z = 1 + .07 * (g.t / g.dur);
      ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
      ctx.translate(W / 2, H / 2 + g.y); ctx.scale(z, z); ctx.drawImage(Live.get(g.img, TIME), -W / 2, -H / 2, W, H); ctx.restore();
      const vg = ctx.createRadialGradient(W / 2, BY / 2, 40, W / 2, BY / 2, 230); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)');
      ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.restore();
      if (g.t < .08) rect(0, 0, W, H, '#e8e0d0', .5 * (1 - g.t / .08));
    }
    // dialogue box
    box(4, BY, W - 8, H - BY - 6, { fill: 'rgba(12,9,7,.9)' });
    const words = line[2].split(' '), style = narr ? SUB.N : SUB.say, shownTo = revealedWords(words), pg = pageAt(shownTo);
    let n = shownTo - pg.from, y = BY + (narr ? 17 : 29);
    if (!narr) txt(NAMES[who] || who, 13, BY + 14, { size: 11, sc: true, color: GOLD });
    for (const l of pg.lines) {
      const lw = l.split(' ');
      txt(lw.slice(0, Math.max(0, n)).join(' '), 13, y, { color: narr ? '#eee4cc' : INK, ...style });
      n -= lw.length; y += SUB_LH; if (n <= 0) break;
    }
    const fully = shownTo >= words.length;
    if (fully && (!voice || voice.done())) txt('\u25B8', W - 15, H - 11, { size: 13, color: GOLD, a: .5 + .5 * Math.sin(TIME * 5) });
    // top buttons
    if (smallButton(BTN_SKIP, 'SKIP', 10.5)) finish();
    if (smallButton(BTN_AUTO, AUTO ? 'AUTO \u2713' : 'AUTO', 10.5)) { AUTO = !AUTO; STORE.setItem('tnso_auto', AUTO ? '1' : '0'); }
  };
  return S;
}
const BTNS = { x: W - 103, y: 0, w: 103, h: 32 }; // a thumb that just misses a button must not turn the page
const BTN_SKIP = { x: W - 45, y: 5, w: 40, h: 20 }, BTN_AUTO = { x: W - 99, y: 5, w: 50, h: 20 };

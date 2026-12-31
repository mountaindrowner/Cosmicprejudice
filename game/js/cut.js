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
const CHOOSE = typeof Says !== 'undefined'; // choices.js: the main game only
let AUTO = STORE.getItem('tnso_auto') !== '0';

function cutAudioUrls(id) {
  const u = [];
  for (const p of DATA.script.cuts[id]) for (const l of p.lines) { u.push(AU.voUrl(l[0])); if (CHOOSE) for (const s of Says.urls(l[0])) if (DATA.vo[s.split('/').pop().slice(0, -4)]) u.push(s); }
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

// at: { step, from: the line to begin at, onLine(id): told of every line as it starts }
function Cut(id, onDone, at = {}) {
  const panels = DATA.script.cuts[id];
  let pi = -1, li = -1, pt = 0, lt = 0, line = null, voice = null, bg = null, prevBg = null, bgFade = 1, ready = false;
  let got = 0, pages = [], doneT = 0, locT = 0, locText = '', exiting = false;
  let solo = null; // a sound which has the room to itself, and goes with its line
  const hushSolo = () => { if (solo) { try { solo.stop(); } catch (e) { } solo = null; } };
  let sounds = [], pic = null, dark = 0, bare = false; // on this line: sounds waiting for their words; a close-up in place of the room; how far the daylight has failed; nobody's portrait
  let glimpse = null; // a short eldritch picture, shown on one word of a line: { img, word, dur, y, t }
  let shown = {}; // side -> who
  let touch = null, asked = null, props = []; // the small thing to be touched on this line: { d, t: -1 while it waits, w: how long, miss }; the line it was last done for; what stays in the room
  const cam = { at: [W / 2, 140], z: 1, u: 0, d: null }; let still = null;
  let film = null; // a line which is told by moving pictures instead (film.js)
  const S = { t: 0 }; let ownId = null, ask3 = null, asked3 = null, said = null, quick = false; // what Elizabeth is to say: the panel while it is up; the line it has been settled for; nobody to be asked (tests)
  AU.preload(cutAudioUrls(id)).then(() => { ready = true; });
  setTimeout(() => { ready = true; }, 5000);

  // a line may be looked at from nearer (near: [x, y, how many times as near]): that place in the picture comes to the middle of the space above the words
  let near = null, prevNear = null; const view = n => n ? { at: [n[0], n[1]], z: n[2], u: 1 } : undefined;
  let room = null; // where we are, whatever picture is held up in front of it
  // a close picture may say that it is nowhere in particular ('' in LOC): then no place is named over it
  function setBg(b, n = null) { if (b === bg && String(n) === String(near)) return; prevBg = bg; prevNear = near; bg = b; near = n; bgFade = prevBg ? 0 : 1; const l = b in LOC ? LOC[b] : LOC[room]; if (l === '') locT = 9; else if (l && l !== locText) { locText = l; locT = 0; } }
  function startPanel(i) {
    pi = i; li = -1; pt = 0; const p = panels[pi]; shown = {}; props = [];
    room = p.bg; // the first line puts it up, or the close-up it opens on
    if (p.mus) AU.music(p.mus); AU.ambience(p.amb || 'none'); // a room without a sound of its own is quiet: the last game's rain does not follow us in
    nextLine();
  }
  function nextLine() {
    const p = panels[pi]; if (line && STILL[line[0]] && !still) { holdStill(); return; }
    li++; touch = null; hushSolo(); // what was played for one line is not played over the next
    if (li >= p.lines.length) { if (pi + 1 < panels.length) startPanel(pi + 1); else finish(); return; }
    if (CHOOSE && CHOICES[p.lines[li][0]] && said !== p.lines[li][0] && !quick) { const q = p.lines[li]; AU.stopVoice(); if (at.onLine) at.onLine(q[0]); const l = li ? Says.line(p.lines[li - 1]) : null; ask3 = choicePanel(q[0], l && l[1] !== 'N' ? [NAMES[l[1]] || l[1], l[2]] : null, q[2]); asked3 = q[0]; if (l && l[1] !== 'N') shown[sideOf(l[1])] = l[1]; shown[sideOf(q[1])] = q[1]; setBg(room); glimpse = null; sounds = []; li--; inp.grace = Math.max(inp.grace, .3); return; }
    if (typeof FILMS !== 'undefined' && FILMS[p.lines[li][0]] && !quick) { line = p.lines[li]; window.CUT_LINE = ownId = line[0]; if (at.onLine) at.onLine(line[0]); AU.stopVoice(); pic = null; bare = false; touch = null; glimpse = null; sounds = []; setBg(room); film = FILMS[line[0]](); return; }
    const L0 = p.lines[li]; line = CHOOSE && !quick ? Says.line(L0) : L0; window.CUT_LINE = ownId = L0[0]; if (at.onLine) at.onLine(L0[0]); lt = 0; got = 0; pages = subPages(line[2], line[1] === 'N' || line[1] === 'VOICE' ? SUB.N : SUB.say); doneT = 0;
    const ex = line[4] || {};
    pic = ex.pic || null; bare = !!ex.bare; if (ex.bg) room = ex.bg; setBg(pic || room, ex.near);
    if (ex.mus) AU.music(ex.mus);
    sounds = Array.isArray(ex.fx) ? ex.fx.map(f => ({ ...f, t: (f.at ? wordAt(line[0], f.at) : 0) + (f.wait || 0) })) : [];
    if (ex.fx && !Array.isArray(ex.fx)) { if (ex.fx === 'knock3') { AU.sfx('knock3', 1); setTimeout(() => shake(1, .3), 900); } else { AU.sfx(ex.fx, 1); if (ex.fx === 'crack') shake(2.5, .4); } }
    voice = AU.say(line[0]);
    const d = TOUCH[line[0]]; if (d && d.stays) props.push({ d, t: -1 }); if (cam.d && !(cam.d.hold || []).includes(line[0])) cam.d = null;
    glimpse = ex.glimpse ? Object.assign({ dur: 2.2, y: 0 }, ex.glimpse, { t: -1, at: wordAt(line[0], ex.glimpse.word) }) : null;
    const who = line[1];
    if (who !== 'N' && who !== 'VOICE') shown[sideOf(who)] = who;
  }
  // take the scene up at one line: the room, the tune and the people are as the lines before it left them
  function resumeAt(id) {
    let mus, amb;
    for (let i = 0; i < panels.length; i++) {
      const p = panels[i]; shown = {}; props = []; pi = i; room = p.bg; if (p.mus) mus = p.mus; amb = p.amb || 'none';
      for (let j = 0; j < p.lines.length; j++) {
        if (p.lines[j][0] === id) { if ((i || j) && (SCN[room] || {}).low) S.t = 20; /* the lawn has gone down already */ if (mus) AU.music(mus); AU.ambience(amb); pt = 0; li = j - 1; nextLine(); return true; }
        const [past, who, , , ex = {}] = p.lines[j]; if (TOUCH[past] && TOUCH[past].stays) props.push({ d: TOUCH[past], t: 99 }); if (ex.bg) room = ex.bg; if (ex.mus) mus = ex.mus; if (who !== 'N' && who !== 'VOICE') shown[sideOf(who)] = who;
      }
    }
    pi = -1; return false;
  }
  function openMenu() { hushSolo(); if (film) film.hush(); const h = AU.hold(); AU.sfx('page', .5); over(storyMenu({ step: at.step === undefined ? FLOW.findIndex(s => s.cut === id) : at.step, line: line && ownId, resume: () => AU.release(h) })); }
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
  // the scene waits for one touch
  function askTouch() {
    const d = TOUCH[line[0]]; AU.stopVoice(); asked = line[0]; got = 1e9; touch = { d, t: -1, w: 0, miss: 0, done: 0 }; inp.grace = Math.max(inp.grace, .25);
    if (d.face) shown[sideOf(d.face)] = d.face; if (d.pic) setBg(d.pic, d.near || (d.pic === bg ? near : null));
  }
  function touchSpot() {
    const d = touch.d; if (d.face) return { x: sideOf(d.face) === 'L' ? 42 : W - 42, y: 228, r: 52 };
    return { x: CAM.x + d.at[0] * CAM.z, y: CAM.y + d.at[1] * CAM.z, r: d.r * CAM.z };
  }
  function doTouch() { touch.t = 0; const p = props.find(p => p.d === touch.d); if (p) p.t = 0; if (touch.d.push) { cam.d = touch.d; cam.at = touch.d.at; cam.z = touch.d.push; } }
  function updateTouch(dt) {
    const T = touch, d = T.d;
    if (T.t < 0 && d.wait) { // the thing to do is nothing: it is done when nothing has been done for a little while
      T.w += dt; T.s = (T.s || 0) + dt; if (tapped() && !inRect(inp.x, inp.y, BTNS) || inp.hit.Space || inp.hit.Enter) { if (T.s > .6) AU.sfx('chairscrape', .3, 1.2); T.s = 0; } if (T.s > d.wait) doTouch(); return;
    }
    if (T.t < 0) {
      T.w += dt; if (inp.hit.Space || inp.hit.Enter) doTouch(); else if (tapped() && !inRect(inp.x, inp.y, BTNS)) { const q = touchSpot(); if (Math.hypot(inp.x - q.x, inp.y - q.y) < q.r || ++T.miss > 1) doTouch(); else AU.sfx('ui_tap', .3); } // a touch somewhere else twice over will do as well
      else if (AUTO && T.w > 14) doTouch(); // and if nobody touches it, the story does not wait for ever
      return;
    }
    T.t += dt; (d.fx || []).forEach(([s, at, v = .8, r = 1], i) => { if (T.done <= i && T.t >= at) { T.done = i + 1; AU.sfx(s, v, r); } });
    if (d.hush && T.t >= d.hush && !T.hushed) { T.hushed = true; AU.music('none', .05); AU.ambience('none'); }
    if (T.t >= d.dur || T.t > .5 && tapped() && !inRect(inp.x, inp.y, BTNS)) nextLine();
  }
  function holdStill() { AU.stopVoice(); AU.music('none', .5); AU.ambience('none'); still = { ...STILL[line[0]], t: 0 }; glimpse = null; }
  function finish() {
    if (!still && STILL[panels[panels.length - 1].lines.slice(-1)[0][0]] && line) { line = panels[panels.length - 1].lines.slice(-1)[0]; holdStill(); return; } // skipping leaves out the words, not the last picture
    if (exiting) return; exiting = true; hushSolo(); AU.stopVoice(); onDone && onDone();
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
      if (n < panels[i].lines.length) { startPanel(i); quick = true; ask3 = null; while (li < n) nextLine(); quick = false; got = page === undefined ? 1e9 : (pages[page] || pages[pages.length - 1]).to; bgFade = 1; return; }
      n -= panels[i].lines.length;
    }
  };
  // would a touch now go on to the next line? (js/nacht asks: whatever was to come at the end of this one comes instead)
  S.wouldLeave = () => { if (!line || !ready || exiting || film || still || ask3 || touch || TOUCH[line[0]] && asked !== line[0]) return false; const ws = line[2].split(' '), n = revealedWords(ws); return n >= ws.length && n >= pageAt(n).to; };
  S.dbgTouch = go => { if (go === undefined) return touch && { id: line[0], t: touch.t, spot: touchSpot() }; if (go) { if (!touch) askTouch(); doTouch(); } else askTouch(); };
  S.dbgFilm = () => film;
  S.dbgAsk = () => ask3 && ask3.dbg();
  S.dbgStill = () => still && still.t;
  S.dbgGlimpse = () => { if (glimpse) glimpse.t = .6; };
  S.update = dt => {
    S.t += dt; pt += dt; lt += dt; locT += dt;
    if (bgFade < 1) bgFade = Math.min(1, bgFade + dt * 1.4);
    if (!ready) return;
    if (pi < 0) { if (!at.from || !resumeAt(at.from)) startPanel(0); return; }
    if (exiting) return;
    if ((pi || li) && (SCN[room] || {}).low && S.t < 11.3) S.t += dt * 4; // tapped on before the lawn was down: it makes haste
    if (film) { film.update(dt); for (const q of props) if (q.t >= 0) q.t += dt; if (film.done) { film = null; bgFade = 1; const m = panels[pi].mus; AU.music(m || 'none', 3); nextLine(); } return; }
    if (still) { still.t += dt; if (still.t > still.dur || still.t > 2.5 && tapped()) finish(); return; }
    cam.u = lerp(cam.u, cam.d ? 1 : 0, 1 - Math.exp(-dt * (cam.d ? 3.4 : 2.2))); for (const p of props) if (p.t >= 0) p.t += dt;
    if (ask3) { ask3.update(dt); if (ask3.done) { said = asked3; ask3 = null; nextLine(); } return; }
    if (touch) { dark = lerp(dark, touch.t >= 0 && touch.d.dark || (line[4] || {}).dark || 0, Math.min(1, dt * 1.6)); updateTouch(dt); return; }
    // top buttons handled in draw (need layout), but taps here:
    if (glimpse) {
      if (glimpse.t < 0 && (voice ? voice.time() : lt) >= glimpse.at) { glimpse.t = 0; AU.sfx('sting', .55); shake(1.2, .25); }
      else if (glimpse.t >= 0) glimpse.t += dt;
    }
    for (const f of sounds) if (!f.done && (voice ? voice.time() : lt) >= f.t) { f.done = true; const s = AU.sfx(f.s, f.v || .8, f.r); if (f.own) solo = s; }
    dark = lerp(dark, (line[4] || {}).dark || 0, Math.min(1, dt * 1.6));
    const words = line[2].split(' ');
    const fully = revealedWords(words) >= words.length;
    const vdone = !voice || voice.done();
    if (fully && vdone) doneT += dt;
    const ask = TOUCH[line[0]] && asked !== line[0]; if (ask && fully && vdone && doneT > .25) { askTouch(); return; }
    if (tapped() && !inRect(inp.x, inp.y, BTNS)) {
      // a touch finishes the page, or turns it; at the end, the next line
      const n = revealedWords(words), pg = pageAt(n); if (n < pg.to) got = pg.to; else if (!fully) got = pageAt(n + 1).to;
      else if (ask) askTouch(); else { AU.stopVoice(); nextLine(); }
    } else if (AUTO && fully && vdone && doneT > .9 + ((line[4] || {}).linger || 0)) nextLine();
  };

  // what is touched, and what stays in the room, drawn on the picture
  function drawTouched() {
    const T = touch && !props.some(p => p.d === touch.d) ? [{ d: touch.d, t: touch.t }] : []; if (pic && !T.length) return;
    for (const p of (pic ? [] : props).concat(T)) if (p.d.draw) { ctx.save(); ctx.translate(CAM.x, CAM.y); ctx.scale(CAM.z, CAM.z); p.d.draw(p.t); ctx.restore(); }
  }
  function drawStill() {
    const s = still, a = clamp((s.t - .5) / 1.2, 0, 1), im = IMG[s.then && s.t > s.turn ? s.then : s.pic]; rect(0, 0, W, H, '#060403'); if (!im) return;
    const z = 1.03 + s.t * .004; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(im, (W - W * z) / 2, (H - H * z) * .4, W * z, H * z); ctx.restore(); drawPost();
  }
  S.draw = () => {
    if (still) { drawStill(); return; }
    if (film) { film.draw(); const a = film.buttons(); if (a > .02) { ctx.save(); ctx.globalAlpha = a; const go = smallButton(BTN_SKIP, 'SKIP', 10.5), menu = smallButton(BTN_MENU, 'MENU', 10.5); ctx.restore(); if (a > .5 && go) film.skip(); else if (a > .5 && menu || inp.hit.Escape) openMenu(); } else if (inp.hit.Escape) openMenu(); return; }
    const t = S.t, push = near && cam.u < .001 ? view(near) : cam;
    if (prevBg && bgFade < 1) { drawScene(prevBg, t, { at: TIME, push: view(prevNear) }); ctx.save(); ctx.globalAlpha = ease(bgFade); drawScene(bg, t, { at: TIME, push }); drawTouched(); ctx.restore(); }
    else if (bg) { drawScene(bg, t, { lt, at: TIME, push }); drawTouched(); }
    if (dark > .01) rect(0, 0, W, H, '#070b16', dark);
    drawPost();
    if (locText && locT < 4.5) {
      const a = clamp(Math.min(locT * 1.5, (4.5 - locT) * 1.2), 0, .95), st = { size: 11, italic: true, color: INK, halo: true, a }, ls = even(locText, BTNS.x - 14, st);
      const g = ctx.createLinearGradient(0, 0, 0, 44); g.addColorStop(0, `rgba(8,6,4,${.72 * a})`); g.addColorStop(.6, `rgba(8,6,4,${.5 * a})`); g.addColorStop(1, 'rgba(8,6,4,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 44); // a little shade, so it can be read over snow, sky and aprons
      ls.forEach((l, i) => txt(l, 8, 18 + i * 13, st));
    }
    if (ask3) { for (const side of ['L', 'R']) { const ch = shown[side]; if (ch) portrait(ch, side === 'L' ? -6 : W - 90, ask3.top - 92, { s: .75, flip: side === 'L', vis: 'rest', dim: ch !== 'ELIZ', a: ch === 'ELIZ' ? 1 : .9 }); } ask3.draw(); topButtons(); return; }
    if (!ready || pi < 0 || !line) { txt('...', W / 2, H - 40, { align: 'center', size: 10, a: .6 }); return; }
    const who = line[1], narr = who === 'N' || who === 'VOICE';
    const BY = 280;
    // portraits
    const vt = voice ? voice.time() : 0;
    for (const side of ['L', 'R']) {
      const ch = shown[side], face = touch && touch.d.face === ch, active = face || !touch && ch === who && !narr; if (!ch || touch && !face || bare || pic && !active) continue; // over a close-up, only whoever is speaking
      const talking = active && !face && voice && !voice.done();
      const vis = talking ? mouth(ch, line[0], vt) : face && touch.t >= 0 ? touch.d.vis : 'rest';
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
    box(4, BY, W - 8, H - BY - 6, { fill: 'rgba(12,9,7,.9)', a: touch && touch.t >= 0 && !touch.d.face ? clamp(1 - touch.t * 3, clamp((touch.t - touch.d.dur + .25) * 4, 0, 1), 1) : 1 }); // out of the way while the thing is seen
    if (touch) { drawAsk(BY); topButtons(); return; }
    const words = line[2].split(' '), style = narr ? SUB.N : SUB.say, shownTo = revealedWords(words), pg = pageAt(shownTo);
    const full = !narr && pg.lines.length === SUB_LINES; // five lines and a name: closed up a little, to stand clear of the edge
    let n = shownTo - pg.from, y = BY + (narr ? 17 : full ? 27.5 : 29);
    if (!narr) txt(NAMES[who] || who, 13, BY + (full ? 12.5 : 14), { size: 11, sc: true, color: GOLD });
    for (const l of pg.lines) {
      const lw = l.split(' ');
      txt(lw.slice(0, Math.max(0, n)).join(' '), 13, y, { color: narr ? '#eee4cc' : INK, ...style });
      n -= lw.length; y += full ? 15 : SUB_LH; if (n <= 0) break;
    }
    const fully = shownTo >= words.length;
    if (fully && (!voice || voice.done())) txt('\u25B8', W - 15, H - 11, { size: 13, color: GOLD, a: .5 + .5 * Math.sin(TIME * 5) });
    topButtons();
  };
  function topButtons() {
    if (smallButton(BTN_SKIP, 'SKIP', 10.5)) finish();
    else if (smallButton(BTN_MENU, 'MENU', 10.5) || inp.hit.Escape) openMenu();
  }
  // what is to be done, in words; and where, with the glove
  function drawAsk(BY) {
    const T = touch, a = T.t < 0 ? clamp(T.w * 4, 0, 1) : clamp(1 - T.t * 3, 0, 1), f = { size: 19, italic: true }, ls = even(T.d.say, W - 34, f);
    ls.forEach((l, i) => txt(l, W / 2, BY + 52 - (ls.length - 1) * 11 + i * 23, { align: 'center', ...f, color: GOLD, a }));
    if (T.t >= 0) return; if (T.d.wait) { txt('Touch nothing', W / 2, H - 17, { align: 'center', size: 11, italic: true, color: DIM, a: a * .9 }); rect(W / 2 - 40, BY + 70, 80, 1.5, '#3a2e20', a); rect(W / 2 - 40, BY + 70, 80 * clamp((T.s || 0) / T.d.wait, 0, 1), 1.5, GOLD, a); return; }
    txt('One touch will do', W / 2, H - 17, { align: 'center', size: 11, italic: true, color: DIM, a: a * .9 });
    const q = touchSpot(), k = T.w % 1.3 / 1.3, near = T.miss ? 1.5 : 1;
    for (const o of [0, .5]) { const r = (k + o) % 1; ctx.save(); ctx.globalAlpha = a * (1 - r) * .9; ctx.strokeStyle = '#ffe2a0'; ctx.lineWidth = 1.2 * near; ctx.beginPath(); ctx.arc(q.x, q.y, (6 + r * 20) * near, 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = a; const [gx, gy] = T.d.tip || [2, 2]; tapping(q.x + gx, q.y + gy, T.w); ctx.restore();
  }
  return S;
}
const BTNS = { x: W - 103, y: 0, w: 103, h: 32 }; // a thumb that just misses a button must not turn the page
const BTN_SKIP = { x: W - 45, y: 5, w: 40, h: 20 }, BTN_MENU = { x: W - 99, y: 5, w: 50, h: 20 };

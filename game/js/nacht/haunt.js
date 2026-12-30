// haunt.js: how the haunting is laid over the game: what is heard, what is seen, what is touched; and the one who decides when
'use strict';
const HA = (() => {
  const HA = { t: 0, acts: [], swap: {}, slow: {}, words: [], always: [], base: {}, hide: [], never: [], armed: [], line: null, before: null, cutId: '', scene: '', faces: {}, stare: false, glow: 0, dim: 0, dimTo: 0, hush: 0, glove: 0, gloved: -9, tapsLate: 0, dead: 0, bar: null, mode: '' };
  let seed = null; { const q = new URLSearchParams(location.search).get('seed'); if (q) seed = +q; }
  HA.rand = () => { if (seed === null) return Math.random(); seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
  HA.pick = a => a[Math.floor(HA.rand() * a.length)];
  HA.soft = () => KNOWN.soft;

  // ---------- what is heard: ours goes to its own bus, at the loudness the player has set, and to one ear if we like ----------
  const AC = AU.AC, bus = AC.createGain(), LEVEL = [0, .12, .28, .5, .75, 1]; bus.connect(AC.destination);
  const loops = []; { const make = AC.createBufferSource.bind(AC); AC.createBufferSource = () => { const s = make(); loops.push(s); if (loops.length > 24) loops.shift(); return s; }; } // the tune and the room, wherever they were started
  HA.drag = rate => { const t = AC.currentTime; for (const s of loops) if (s.loop && s.buffer) { try { s.playbackRate.cancelScheduledValues(t); s.playbackRate.setTargetAtTime(rate, t, .5); } catch (e) { } } }; // the tune sags
  let hall = null; // an empty house to be heard in
  function house() { if (hall) return hall; const n = Math.floor(AC.sampleRate * 2.2), b = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } hall = AC.createConvolver(); hall.buffer = b; const g = AC.createGain(); g.gain.value = .5; hall.connect(g); g.connect(bus); return hall; }
  // o: vol, rate, pan (-1 to 1, or [from, to]), low (nothing above so many Hz), wet (how far off in the house), at (seconds from now), from, to (seconds of the recording), fade
  function play(b, o = {}) {
    if (!b || AU.muted) return null; const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime + (o.at || 0) + .01, rate = o.rate || 1, from = o.from || 0, len = ((o.to || b.duration) - from) / rate, vol = o.vol === undefined ? 1 : o.vol, f = o.fade || .012;
    s.buffer = b; s.playbackRate.value = rate; let n = s;
    if (o.low) { const q = AC.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.low; n.connect(q); n = q; }
    if (o.pan !== undefined && AC.createStereoPanner) { const p = AC.createStereoPanner(), a = [].concat(o.pan); p.pan.setValueAtTime(a[0], t); if (a.length > 1) p.pan.linearRampToValueAtTime(a[1], t + len); n.connect(p); n = p; }
    n.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + f); g.gain.setValueAtTime(vol, Math.max(t + f, t + len - f)); g.gain.linearRampToValueAtTime(0, t + len);
    if (o.wet) { const w = AC.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(house()); } if (o.wet !== 1) g.connect(bus);
    s.start(t, from, o.to ? o.to - from + .05 : undefined); HA.heard = AC.currentTime; return { s, g, len, stop: (T = .1) => { const q = AC.currentTime; g.gain.cancelScheduledValues(q); g.gain.setValueAtTime(g.gain.value, q); g.gain.linearRampToValueAtTime(0, q + T); try { s.stop(q + T + .05); } catch (e) { } } };
  }
  const url = HA.url = n => n.startsWith('nb_') ? `assets/nacht/${n}.mp3` : AU.sfxUrl(n);
  HA.sfx = (n, o) => { const h = { stop: () => { h.off = true; if (h.p) h.p.stop(); } }; AU.load(url(n)).then(b => { if (!h.off) h.p = play(b, o); }); return h; };
  // a plain note, such as a telephone makes. o: f (how high), dur, vol, at, type, low; or noise
  HA.tone = o => { if (AU.muted) return; const t = AC.currentTime + (o.at || 0) + .01, g = AC.createGain(); let n; if (o.noise) { const b = AC.createBuffer(1, Math.ceil(AC.sampleRate * o.dur), AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n = AC.createBufferSource(); n.buffer = b; } else { n = AC.createOscillator(); n.type = o.type || 'sine'; n.frequency.value = o.f; } let q = n; if (o.low) { q = AC.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.low; n.connect(q); } q.connect(g); g.connect(bus); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .2, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + o.dur); n.start(t); n.stop(t + o.dur + .02); };
  // a person's own words, out of their place. from and to count words
  HA.voice = (id, o = {}) => AU.load(AU.voUrl(id)).then(b => { if (!b) return null; const w = (DATA.vo[id] || {}).w || [], a = o.first === undefined ? null : w[o.first < 0 ? w.length + o.first : o.first], z = o.last === undefined ? null : w[o.last < 0 ? w.length + o.last : o.last]; return play(b, { ...o, from: a ? Math.max(0, a[1] - .04) : 0, to: z ? Math.min(b.duration, z[2] + .06) : b.duration }); });
  // it has no voice of its own: it uses theirs. A sentence made of other people's words: [line, first word, last word (the same if left out)], or [line, {from, to}] in seconds, where the words have not been timed
  HA.stitch = (parts, o = {}) => Promise.all(parts.map(p => AU.load(AU.voUrl(p[0])))).then(bs => {
    let at = o.at || 0; bs.forEach((b, i) => {
      if (!b) return; const [id, f, l = f] = parts[i], w = DATA.vo[id].w, k = n => n < 0 ? w.length + n : n, sec = typeof f === 'object', from = sec ? f.from : Math.max(0, w[k(f)][1] - .03), to = sec ? f.to : Math.min(b.duration, w[k(l)][2] + .05), rate = o.rate || 1;
      const d = b.getChannelData(0), s0 = Math.floor(from * b.sampleRate), s1 = Math.floor(to * b.sampleRate); let e = 0; for (let j = s0; j < s1; j += 7) e += d[j] * d[j]; const loud = Math.sqrt(e / Math.max(1, (s1 - s0) / 7)); // everybody equally loud
      play(b, { ...o, at, from, to, fade: .018, vol: (o.vol || 1) * clamp(.1 / Math.max(.02, loud), .4, 2.6) }); at += (to - from) / rate + (o.gap === undefined ? .1 : o.gap);
    }); return at;
  });
  
  // ---------- what is happening just now. An act: { dur, update(dt, a), draw(a), after(a) }; a.t runs from 0 ----------
  HA.act = a => { a.t = 0; HA.acts.push(a); if (a.start) a.start(a); return a; };
  HA.wait = (sec, fn) => HA.act({ dur: sec, after: fn, quiet: true, keen: HA.lining || '' }); // what was to come later in a line comes at once if the player would go on: it is never lost to a quick finger (HA.hasten)
  HA.lining = ''; HA.hasten = () => { const a = HA.acts.find(a => a.keen && a.keen === HA.line && a.t < a.dur - .12); if (!a || HA.cut && HA.cut.dbgTouch && HA.cut.dbgTouch()) return false; a.t = a.dur - .1; return true; };
  HA.clear = () => { HA.clearing = true; for (const a of HA.acts.splice(0)) if (a.undo) a.undo(a); HA.clearing = false; HA.words = []; HA.swap = {}; HA.slow = {}; HA.armed = []; HA.hide = []; HA.dead = 0; HA.deadOn = HA.onDead = HA.trap = HA.struck = HA.escape = null; HA.faces = {}; HA.stare = false; HA.dimTo = 0; HA.hush = 0; HA.drag(1); };
  HA.busy = () => HA.acts.some(a => !a.quiet);
  // full stop: the room goes quite silent
  HA.silence = sec => { HA.hush = Math.max(HA.hush, sec); };

  // ---------- where we are ----------
  HA.where = () => {
    if (OVER) return 'panel'; const m = HA.mode; if (m !== 'game') return m; const G = window.__G; if (!G) return ''; if (G.paused) return 'pause'; return { intro: 'howto', play: 'play', win: 'result', lose: 'lose' }[G.state] || '';
  };
  HA.chapter = () => { const i = SAVE.step; return i < 0 ? 0 : chapterOf(i) + 1; };
  // the line's own words are over, and nothing is being asked for or shown
  HA.idle = () => { if (HA.mode !== 'cut' || !HA.line) return true; const s = HA.cut; return !(s.dbgTouch() || s.dbgStill() || s.dbgShown && s.dbgShown()); };

  // ---------- laid over the game's own drawing ----------
  const t0 = txt; txt = (s, x, y, o) => { for (const w of HA.words.concat(HA.always)) if (typeof s === 'string' && (w.from instanceof RegExp ? w.from.test(s) : w.whole ? s === w.from : s.includes(w.from)) && (!w.when || w.when())) { s = s.replace(w.from, w.to); if (w.o) { y += w.dy || 0; o = { ...o, ...w.o }; } w.met = w.met || HA.t; break; } return t0(s, x, y, o); };
  const ds0 = drawScene; drawScene = (n, t, o) => { HA.scene = n; const q = HA.swap[n] || HA.base[n]; if (!q || !IMG[q]) { ds0(n, t, o); const s = HA.slow[n]; if (s && IMG[s.img] && s.k > 0) { ctx.save(); ctx.globalAlpha *= s.k; ctx.drawImage(IMG[s.img], CAM.x, CAM.y, W * CAM.z, H * CAM.z); ctx.restore(); } return; } ds0(q, t, o); if (n === 'title' || n === 'title_now') drawMist(t); };
  const po0 = portrait; portrait = (ch, x, y, o = {}) => { if (HA.mode === 'cut') HA.drawn[o.dim ? 'listener' : 'speaker'] = { ch, x, y, t: HA.t }; const f = HA.faces[ch] || HA.faces[o.dim ? 'listener' : 'speaker']; if (f) { const k = typeof f === 'function' ? f(ch, o) : f; if (k && k.vis) return po0(ch, x, y, { ...o, ...k }); if (k && IMG['port/' + ch + '_' + k]) return po0(ch, x, y, { ...o, vis: k, dim: false, a: 1 }); } return po0(ch, x, y, o); };
  HA.drawn = {}; HA.has = (who, k) => { const d = HA.drawn[who]; return !!(d && HA.t - d.t < .1 && IMG['port/' + d.ch + '_' + (k || 'stare')]); }; // is there anybody there, and have we another face for them
  const gl0 = glove; glove = (x, y, a, press) => { HA.gloved = HA.t; HA.gloveAt = [x, y]; if (HA.glove <= 0) return gl0(x, y, a, press); paw(x, y, a); };
  // the hand that shows what to do; but it is not a glove, and the finger is too long
  function paw(x, y, a = 1) { ctx.save(); ctx.globalAlpha *= a; const s = 1.5, ox = x - 3 * s, rows = ['..##.....', '.#ww#....', '.#ww#....', '.#ww#....', '..#w#....', '.#ww#....', '.#ww#....', ...GLOVE.slice(3)]; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { ctx.fillStyle = r[i] === '#' ? '#07080a' : j < 2 ? '#3a3a34' : j > 12 ? '#6d7268' : '#8f958a'; ctx.fillRect(ox + i * s, y - 1 + j * s, s + .1, s + .1); } }); ctx.restore(); }
  const gd0 = Guests.draw; Guests.draw = (id, x, y, o = {}) => gd0(id, x, y, HA.stare ? { ...o, dir: 'S', walk: undefined } : o); // everybody turns round, and looks

  // ---------- touch ----------
  const bu0 = button; button = (r, label, o) => {
    if (HA.hide.includes(label) || HA.never.includes(label)) return false;
    if (HA.dead > 0 && !OVER && HA.where() !== 'pause' && (!HA.deadOn || HA.deadOn.includes(label)) && tapIn(o && o.pad ? grow(r, o.pad) : r)) { HA.dead--; const f = HA.onDead; inp.tap = false; bu0(r, label, o); if (f) f(r, label); return false; }
    const hit = bu0(r, label, o); if (hit) HA.pressed = label; return hit;
  };

  // ---------- every scene and every game, as it begins ----------
  HA.leaving = []; // told, as a scene is left, which kind it was
  const sm0 = setMode; setMode = m => {
    for (const f of [...HA.leaving]) f(HA.mode); HA.clear(); const was = m.update, dw = m.draw, w = Object.create(m); // the mode itself, with us before it and after it
    w.update = dt => { const waits = OVER || HA.mode === 'game' && window.__G && window.__G.paused; /* GO ON and RESUME are always answered */ if (HA.acts.some(a => a.freeze) && !waits) { if (inp.tap) HA.struck = { x: inp.x, y: inp.y }; inp.tap = inp.rel = false; inp.pts = []; return; } /* a touch meant for what is upon the screen does not press what is under it */ if (inp.tap && HA.trap && !waits && HA.trap(inp.x, inp.y)) { inp.tap = false; for (const q of inp.pts) q.tap = false; } if (HA.guard && HA.guard(dt)) return; was(dt); if (HA.escape) { HA.escape = false; inp.hit.Escape = true; } }; w.draw = dt => { HA.drawing = true; dw(dt); HA.drawing = false; HA.due = null; if (HA.over && !(HA.mode === 'game' && window.__G && window.__G.paused)) HA.over(dt); /* nothing is to stand before the buttons of the pause */ };
    HA.guard = HA.nextGuard || null; HA.over = HA.nextOver || null; HA.nextGuard = HA.nextOver = null; HA.mode = HA.nextMode || ''; HA.nextMode = ''; HA.modeT = 0; const f = HA.next; HA.next = null; sm0(w); if (f) f();
  };
  const cut0 = Cut; Cut = (id, done, at = {}) => {
    HA.nextMode = 'cut'; HA.cutId = id; if (FIXED.begin) FIXED.begin(); HA.line = HA.before = null;
    const S = cut0(id, done, { ...at, onLine: l => { HA.passed(l); HA.before = HA.line; HA.line = l; HA.lineT = 0; if (at.onLine) at.onLine(l); HA.lining = l; try { if (FIXED.line[l]) FIXED.line[l](); } finally { HA.lining = ''; } for (const f of [...HA.armed]) f(l); } });
    HA.cut = S; HA.nextGuard = dt => { HA.lineT = (HA.lineT || 0) + dt; return FIXED.guard ? FIXED.guard(dt) : false; }; HA.nextOver = () => { if (FIXED.over) FIXED.over(); }; return S;
  };
  const mg0 = MiniGame; MiniGame = (cfg, win) => {
    HA.nextMode = 'game'; const f = FIXED.game[cfg.id], x = f ? f(cfg) || {} : {}; const M = mg0(cfg, win), G = window.__G; HA.G = G; if (x.ready) x.ready(G); HA.nextGuard = x.guard ? dt => x.guard(dt, G) : null; HA.nextOver = x.over ? dt => x.over(dt, G) : null; return M;
  };
  const ca0 = Card; Card = (c, d) => { HA.nextMode = 'card'; HA.card = c; return ca0(c, d); };
  const ti0 = Title; Title = o => { HA.nextMode = 'title'; HA.nextOver = HA.titleOver || null; HA.nextGuard = HA.titleGuard || null; return ti0(o); };
  const in0 = Invite; Invite = (a, b, c) => { HA.nextMode = 'invite'; return in0(a, b, c); };

  // ---------- in a scene, some of it stands behind: 1, behind the people who are talking; 2, before them, but behind the box where the words are. Nothing covers what is being said ----------
  const BOX = 280, stage = n => { if (HA.mode !== 'cut' || HA.staged >= n) return; HA.staged = Math.max(HA.staged, n); for (const a of HA.acts) if (a.behind && a.behind <= n && !a.shown && a.t < a.dur && a.draw) { a.shown = true; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, BOX); ctx.clip(); a.draw(a); ctx.restore(); } };
  HA.textOf = () => { const c = DATA.script.cuts[HA.cutId], l = c && c.flatMap(p => p.lines).find(l => l[0] === HA.line); return l ? l[2] : ''; };
  HA.staged = 0; const poS = portrait; portrait = (...a) => { stage(1); return poS(...a); }; const bxS = box; box = (x, y, w, h, o) => { if (y === BOX && x === 4) stage(2); return bxS(x, y, w, h, o); };
  // ---------- each frame: after everything has been drawn ----------
  let lastDown = false, saveT = 0;
  const fx0 = fxUpdate; fxUpdate = dt => {
    HA.t += dt; HA.modeT = (HA.modeT || 0) + dt; bus.gain.value = AU.muted ? 0 : LEVEL[AU.level('sfx')] * .95;
    if (HA.glove > 0) HA.glove -= dt;
    if (HA.hush > 0) { HA.hush -= dt; if (!HA.hushed) { HA.hushed = true; AU.musicVol(0, .02); AU.ambVol(0); } } else if (HA.hushed) { HA.hushed = false; AU.musicVol(1, .5); AU.ambVol(1); }
    if (inp.tap && !lastDown) { KNOWN.touches++; if (inp.x > W / 2) KNOWN.right++; HA.touch = { x: inp.x, y: inp.y, t: HA.t }; if (HA.tapsLate > 0) { HA.tapsLate--; HA.sfx('ui_tap', { at: .2, vol: .55, rate: .62, low: 1500, pan: -.7 }); } } lastDown = inp.down;
    if (!document.hidden) KNOWN.minutes += dt / 60; if ((saveT += dt) > 5) { saveT = 0; KNOWN.seen = Date.now(); KNOWN.save(); }
    HA.dim = lerp(HA.dim, HA.dimTo, Math.min(1, dt * 5));
    clipFrame(); if (HA.dim > .005) rect(0, 0, W, H, '#04050a', HA.dim);
    const still = OVER || HA.mode === 'game' && window.__G && window.__G.paused; // what is happening waits with the game, unless it belongs to the waiting
    for (const a of [...HA.acts]) { if (still && !a.any) continue; a.t += dt; if (a.update) a.update(dt, a); if (a.draw && a.t < a.dur && !(a.behind && HA.mode === 'cut')) { ctx.save(); a.draw(a); ctx.restore(); } if (a.t >= a.dur) { const i = HA.acts.indexOf(a); if (i >= 0) { HA.acts.splice(i, 1); if (a.undo) a.undo(a); if (a.after) a.after(a); } } }
    ctx.restore(); HA.struck = null; HA.staged = 0; for (const a of HA.acts) a.shown = false; HA.director(dt); fx0(dt);
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { KNOWN.seen = Date.now(); KNOWN.save(); HA.left = Date.now(); } else if (HA.left) { const s = (Date.now() - HA.left) / 1000; HA.left = 0; if (s > 15) { KNOWN.away++; HA.back = s; } } });

  HA.level = () => bus.gain.value; // for the tests
  // ---------- the one who decides ----------
  // A pack of cards. Every trick there is is upon ONE card, and when it has been played it does not go back: not until the story is begun again. So nothing is met with twice.
  // Each card has the chapters it may come in, and a place in the chapter's story that is different every time. In a chapter: one great fright at the most, one trick upon the telephone at the most,
  // and one or two small things. In the games, a small thing in about every third. What came when is counted in story and not in seconds, so that somebody who taps through it meets with as much as somebody who listens.
  // The pack itself, with the chapters, is at the end of dread.js (DECK)
  const D = HA.D = { last: null, log: [], shocks: {}, on: true, pending: null, plan: {}, prog: {}, bigT: -99, phoneT: -99, lastT: -99, n: 0, bigN: -99, phoneN: -99, lastN: -99, rest: 0, restN: 0, near: '', where: '' };
  HA.held = (sec = 45) => { D.rest = Math.max(D.rest, HA.t + sec * .3); D.restT = HA.t; D.restN = D.n; D.near = HA.line; HA.dimTo = 0; }; // a fixed moment is on this line: leave it room
  HA.passed = () => { D.n++; };
  // the room that is left between two of them: so many seconds; or, for somebody who taps through it, so many lines, and a few seconds
  const apart = (t, n, sec, lines, least) => HA.t - t >= sec || D.n - n >= lines && HA.t - t >= least, rested = () => HA.t >= D.rest || D.n - D.restN >= 4 && HA.t - (D.restT || 0) >= 5;
  // how far through the chapter's story we are: 0 to 1
  const SHARE = {}; HA.share = ch => { if (!SHARE[ch]) { const c = SHARE[ch] = { at: {}, n: 0 }; FLOW.forEach((s, i) => { if (s.cut && chapterOf(i) + 1 === ch) for (const p of DATA.script.cuts[s.cut]) for (const l of p.lines) c.at[l[0]] = c.n++; }); } return SHARE[ch]; };
  HA.progress = () => { const ch = Math.max(1, HA.chapter()), c = HA.share(ch), n = c.at[HA.line]; if (n !== undefined) D.prog[ch] = Math.max(D.prog[ch] || 0, n / Math.max(1, c.n)); return D.prog[ch] || 0; };
  HA.spent = m => KNOWN.used.includes(m.id);
  // what this chapter is to have. A card that may come in several chapters is more and more likely to come, and in the last of them it is certain; and one that could not come when it was due is due still
  const due = (deck, ch, most) => { const out = []; for (const m of LOOSE.filter(m => m.deck === deck && m.from <= ch && !HA.spent(m)).sort((a, b) => (a.to < ch) - (b.to < ch) || a.to - b.to)) if (out.length < most && (ch >= m.to || HA.rand() < 1 / (m.to - ch + 1))) out.push(m); return out; };
  HA.owed = ch => {
    if (!D.plan[ch]) {
      const R = HA.rand, P = D.plan[ch] = []; for (const m of due('shock', ch, 1)) P.push({ m, at: ch === 1 ? lerp(.45, .75, R()) : lerp(.25, .8, R()) }); for (const m of due('phone', ch, 1)) P.push({ m, at: lerp(.08, .75, R()) });
      const s = due('story', ch, 2), a = R() * .4; s.forEach((m, i) => P.push({ m, at: s.length > 1 ? [.04 + a * .8, .5 + a][i] : .1 + a * 2 })); P.sort((a, b) => a.at - b.at);
    } return D.plan[ch];
  };
  HA.can = m => { const c = HA.where(), ch = Math.max(1, HA.chapter()); return m.where.includes(c) && (HA.trial || ch >= (m.from || 1)) && !(m.level === 3 && HA.soft()) && (!m.when || m.when()); };
  HA.phoneless = () => apart(D.phoneT, D.phoneN, 75, 14, 24); // two tricks upon the telephone are never near together
  HA.fire = m => { if (HA.spent(m)) return; D.last = m; D.log.push({ id: m.id, t: HA.t, where: HA.where(), ch: HA.chapter() }); KNOWN.used.push(m.id); if (!KNOWN.ever.includes(m.id)) KNOWN.ever.push(m.id); D.lastT = HA.t; D.lastN = D.n; if (m.deck === 'phone' || m.kind === 'phone') { D.phoneT = HA.t; D.phoneN = D.n; } if (m.level === 3 || m.kind === 'phone') { D.bigT = HA.t; D.bigN = D.n; } KNOWN.save(); m.run(); };
  // from the hidden panel: one moment, wanted now
  HA.trial = null;
  // in a game, about one in three has something of its own; and so has the page before it, or after it, now and then
  const ODDS = { play: .42, howto: .3, result: .34, card: .22 }; let turn = null;
  const small = () => { const a = LOOSE.filter(m => (m.deck === 'game' || m.deck === 'button') && !HA.spent(m) && HA.can(m)); if (!a.length) return null; const b = a.filter(m => m.deck === 'button'); return HA.pick(b.length ? b : a); };
  HA.director = dt => {
    if (HA.trial) { const q = HA.trial, m = q.m; if (HA.can(m) && HA.idle() && !HA.busy() && FX.fade < .05) { q.t = (q.t || 0) + dt; if (q.t > 2.4) { HA.trial = null; m.run(); D.last = m; D.lastT = HA.t; } } return; }
    if (!D.on || !KNOWN.warned) return; const w = HA.where(); if (!w || FX.fade > .05) return;
    if (HA.back) { const m = LOOSE.find(m => m.id === 'back'); if (m && !HA.spent(m) && HA.can(m)) HA.fire(m); HA.back = 0; return; }
    if (HA.busy() || typeof stepped !== 'undefined' && stepped) return;
    if (HA.mode === 'cut') {
      turn = null; if (!rested() || D.near && D.near === HA.line || !apart(D.lastT, D.lastN, 11, 5, 6) || !HA.idle()) return; if ((D.look = (D.look || 0) - dt) > 0) return; D.look = .3;
      const at = HA.progress(), big = m => m.level === 3 || m.kind === 'phone', L = HA.owed(Math.max(1, HA.chapter())).filter(o => at >= o.at && !HA.spent(o.m) && HA.can(o.m) && (!big(o.m) || apart(D.bigT, D.bigN, 14, 6, 8)) && (o.m.kind !== 'phone' || HA.phoneless())), o = L.find(o => o.m.level === 3) || L.find(o => big(o.m)) || L[0]; /* if more than one is due, the greatest */ if (o) HA.fire(o.m); return;
    }
    // each page that is come to is asked once whether it is to have anything
    const G = window.__G; if (!ODDS[w]) return; if (!turn || turn.w !== w || turn.G !== (HA.mode === 'game' ? G : HA.card)) turn = { w, G: HA.mode === 'game' ? G : HA.card, t: 0, at: w === 'play' ? lerp(7, 26, HA.rand()) : w === 'howto' ? .5 : .8, yes: HA.rand() < ODDS[w] }; turn.t += dt;
    if (!turn.yes || HA.t < D.rest || HA.t - D.lastT < 11) return; const slip = w === 'play' && HA.slipped && HA.t - HA.slipped < .8 && turn.t > 4, L = slip && LOOSE.find(m => m.id === 'leans'); // somebody comes to see how it is going, if it is going badly
    if (turn.t < turn.at && !(L && !HA.spent(L) && HA.can(L))) return; const m = L && !HA.spent(L) && HA.can(L) ? L : small(); if (m) { turn.yes = false; HA.fire(m); } else if (turn.t > turn.at + 25) turn.yes = false;
  };
  return HA;
})();

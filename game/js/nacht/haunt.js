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
    HA.nextMode = 'game'; HA.empty = HA.rand() < .12; const f = FIXED.game[cfg.id], x = f ? f(cfg) || {} : {}; const M = mg0(cfg, win), G = window.__G; HA.G = G; if (x.ready) x.ready(G); HA.nextGuard = x.guard ? dt => x.guard(dt, G) : null; HA.nextOver = x.over ? dt => x.over(dt, G) : null; return M;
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
  // Two things at once. Every chapter OWES the player something: one real shock, now and then two; and, from the second, something wrong with their own telephone, as a rule. Each falls due at
  // some place in the chapter's story which is different every time, and comes as soon after as it can. Between them the smaller things come by lot, at no regular distance.
  // It is all counted in story and not in seconds, so that somebody who taps through it meets with as much as somebody who listens
  const D = HA.D = { wait: 0, last: null, log: [], shocks: {}, on: true, pending: null, plan: {}, prog: {}, bigT: -99, phoneT: -99, near: '' };
  HA.gap = () => { const r = HA.rand(), g = r < .2 ? lerp(6, 14, HA.rand()) : r < .55 ? lerp(17, 36, HA.rand()) : r < .85 ? lerp(38, 66, HA.rand()) : lerp(70, 115, HA.rand()); return g * (HA.often ? .3 : 1); }; // often: from the hidden panel, for trying it
  D.wait = lerp(12, 30, HA.rand());
  HA.held = (sec = 45) => { D.wait = Math.max(D.wait, sec * .3); D.near = HA.line; D.pending = null; HA.dimTo = 0; }; // a fixed moment is on this line: leave it room
  // a line has been left before it was finished: what was left of it counts all the same
  HA.passed = l => { const v = DATA.vo[HA.line]; if (v && HA.mode === 'cut') D.wait -= clamp(v.d - (HA.lineT || 0), 0, 6) * .75; };
  // how far through the chapter's story we are: 0 to 1
  const SHARE = {}; HA.share = ch => { if (!SHARE[ch]) { const c = SHARE[ch] = { at: {}, n: 0 }; FLOW.forEach((s, i) => { if (s.cut && chapterOf(i) + 1 === ch) for (const p of DATA.script.cuts[s.cut]) for (const l of p.lines) c.at[l[0]] = c.n++; }); } return SHARE[ch]; };
  HA.progress = () => { const ch = Math.max(1, HA.chapter()), c = HA.share(ch), n = c.at[HA.line]; if (n !== undefined) D.prog[ch] = Math.max(D.prog[ch] || 0, n / Math.max(1, c.n)); return D.prog[ch] || 0; };
  HA.owed = ch => { if (!D.plan[ch]) { const R = HA.rand, two = ch > 1 && R() < .5, P = D.plan[ch] = []; for (const at of ch === 1 ? [lerp(.45, .8, R())] : two ? [lerp(.06, .4, R()), lerp(.55, .9, R())] : [lerp(.12, .8, R())]) P.push({ at, what: 'shock' }); if (ch > 1 && (R() < .85 || D.skipped)) { D.skipped = false; P.push({ at: lerp(.05, .85, R()), what: 'phone' }); } else D.skipped = ch > 1; } return D.plan[ch]; };
  // used already, and not so long ago that it could come again as something new
  HA.spent = m => { const big = m.level === 3, ph = m.kind === 'phone', of = big || ph ? KNOWN.used.filter(id => { const q = LOOSE.find(q => q.id === id); return q && (ph ? q.kind === 'phone' : q.level === 3 && q.kind !== 'phone'); }) : KNOWN.used, i = of.lastIndexOf(m.id); return i >= 0 && of.length - i <= (ph ? 6 : big ? 5 : 36); };
  HA.can = m => { const c = HA.where(), ch = Math.max(1, HA.chapter()); return m.where.includes(c) && (HA.trial || ch >= (m.from || 1)) && !(m.level === 3 && HA.soft()) && (!m.when || m.when()); };
  HA.phoneless = () => HA.t - D.phoneT > 75; // two tricks upon the telephone are never near together
  const newest = a => { const n = a.filter(m => !KNOWN.ever.includes(m.id)), f = n.length ? n : a, seldom = Math.min(...f.map(m => KNOWN.used.filter(id => id === m.id).length)); return HA.pick(f.filter(m => KNOWN.used.filter(id => id === m.id).length === seldom)); }; // what has not been met with; or what has been least
  HA.choose = what => {
    const all = LOOSE.filter(m => !m.event && !HA.spent(m) && HA.can(m));
    if (what === 'shock') { const a = all.filter(m => m.level === 3 && m.kind !== 'phone'); return a.length ? newest(a) : null; }
    if (what === 'phone') { const a = all.filter(m => m.kind === 'phone'), best = a.filter(m => m.strong && !KNOWN.used.includes(m.id)); return best.length ? HA.pick(best) : a.length ? newest(a) : null; }
    const some = all.filter(m => m.kind !== 'phone' && m.level < 3 && (!D.last || D.last.kind !== m.kind)); if (!some.length) return null; const ch = Math.max(1, HA.chapter());
    const button = all.filter(m => m.kind === 'button' && (m.level < 3 || HA.t - D.bigT > 60) && (!D.last || D.last.kind !== m.kind)); if (button.length && ch > 1 && HA.rand() < .3) return newest(button); // there are few places for these, and they are the best of them; the worst of them belongs to the games, where no other shock is ever chosen
    const own = ch >= 8 ? some.filter(m => (m.from || 1) >= 8) : []; if (own.length && HA.rand() < .4) return HA.pick(own); // by now it knows you, and would sooner say so than knock
    const seen = some.filter(m => ['figure', 'face', 'hand', 'room', 'portrait', 'dark', 'door'].includes(m.kind)); if (seen.length && HA.rand() < .55) return newest(seen);
    return newest(some);
  };
  HA.fire = m => { D.last = m; D.log.push({ id: m.id, t: HA.t, where: HA.where(), ch: HA.chapter() }); KNOWN.used.push(m.id); if (!KNOWN.ever.includes(m.id)) KNOWN.ever.push(m.id); if (m.kind === 'phone') { KNOWN.phone = Math.max(1, HA.chapter()); D.phoneT = HA.t; } if (m.level === 3 || m.kind === 'phone') D.bigT = HA.t; KNOWN.save(); m.run(); D.wait = Math.max(HA.gap(), m.kind === 'phone' ? 16 : m.level === 3 ? 12 : 0); };
  // from the hidden panel: one moment, wanted now
  HA.trial = null; const dip = () => { HA.dimTo = .2; HA.wait(.7, () => { HA.dimTo = 0; }); HA.sfx('nb_snuff', { vol: .12, low: 1400 }); };
  HA.director = dt => {
    if (HA.trial) { const q = HA.trial, m = q.m; if (HA.can(m) && HA.idle() && !HA.busy() && FX.fade < .05) { q.t = (q.t || 0) + dt; if (q.t > 2.2 && !q.dip) { q.dip = 1; HA.dimTo = .2; HA.wait(.7, () => { HA.dimTo = 0; }); } if (q.t > 4) { HA.trial = null; HA.dimTo = 0; m.run(); D.last = m; } } return; }
    if (!D.on || !KNOWN.warned) return; const w = HA.where(); if (!w || FX.fade > .05) return;
    if (HA.back) { const m = LOOSE.find(m => m.id === 'back'); HA.back = 0; if (m && !HA.spent(m) && HA.can(m) && HA.rand() < .75) HA.fire(m); return; }
    if (HA.busy() || typeof stepped !== 'undefined' && stepped) return; if (D.pending) { const p = D.pending; p.t -= dt; if (p.t <= 0) { D.pending = null; HA.dimTo = 0; if (HA.can(p.m) && HA.idle()) HA.fire(p.m); else D.wait = Math.min(D.wait, 3); } return; }
    D.wait -= dt; D.look = (D.look || 0) - dt; const far_ = HA.t - D.bigT, held = HA.mode === 'cut' && D.near && D.near === HA.line;
    if (HA.mode === 'cut' && D.look <= 0 && far_ > 14 && !held && HA.idle()) { D.look = .4; const ch = Math.max(1, HA.chapter()), at = HA.progress(), o = HA.owed(ch).find(o => !o.done && at >= o.at && (o.what !== 'shock' || !HA.soft()) && (o.what !== 'phone' || HA.phoneless())), m = o && HA.choose(o.what); if (m) { o.done = true; if (o.what === 'shock' && HA.rand() < .3) { dip(); D.pending = { m, t: lerp(.8, 1.6, HA.rand()) }; } else HA.fire(m); return; } }
    if (D.wait > 0 || held || w === 'play' && HA.empty || !HA.idle()) return;
    const m = HA.choose(); if (!m) { D.wait = 4; return; }
    // in the first chapters the light falls a little just before. Nobody is told; but they learn it. It is not to be relied on afterwards:
    // from the fourth it falls, now and then, and nothing comes; and from the third a thing may come and the light never have moved
    const ch = HA.chapter(); if (ch >= 4 && HA.rand() < .12) { dip(); D.dips = (D.dips || 0) + 1; D.wait = lerp(6, 16, HA.rand()); return; }
    if (ch >= 3 && HA.rand() < .5) { D.pending = { m, t: lerp(.2, .8, HA.rand()) }; return; }
    dip(); D.pending = { m, t: lerp(1, 2.2, HA.rand()) };
  };
  return HA;
})();

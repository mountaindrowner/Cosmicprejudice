// Bonus: The Master of Ceremonies. You keep the door of the Meryton assembly. Somebody knocks; the shutter is drawn back; a face looks in,
// and a card is put through. Let them in, or turn them away. Whoever is on the list may come in, unless one of the reasons applies.
// The guests, and who is not what they seem, are different every evening.
'use strict';
GAMES.ceremonies = onWin => {
  const LIST = ['Sir William Lucas', 'Miss Lucas', 'Mrs. Long', 'Mr. Bingley', 'Mr. Darcy', 'Miss Bingley', 'Mrs. Hurst',
    'Miss Kitty Bennet', 'Miss Lydia Bennet', 'Mr. Denny', 'Mr. Goulding', 'Mr. Phillips'];
  // the reasons for turning somebody away, given out one at a time; the short name; what it looks like when it is explained
  const RULES1 = [
    { text: 'a name not listed', news: 'Turn away anybody whose name is NOT ON THE LIST.' },
    { text: 'a wet card', news: 'Turn away anybody whose card is WET at the corner.' },
    { text: 'a face already inside', news: 'Turn away anybody who is ALREADY INSIDE. Look well: they are going in to supper.', faces: true },
    { text: 'a name backwards', news: 'Turn away anybody whose name is written BACKWARDS.' }];
  // and at the late door, when everybody would like to go home
  const RULES2 = [
    { text: 'never came in', news: 'It is a quarter to four, and they would like to go HOME. Nobody may go OUT who did not come IN.', faces: true },
    { text: 'a face that turns', news: 'KEEP IN anybody whose face will not stay as it was. Give it a moment.' },
    { text: 'already gone home', news: 'KEEP IN anybody who has ALREADY GONE HOME.' }];
  let RULES = RULES1, night = false, came = [], frozen = null, masked = false, looks = 2, peek = 0;
  // listed guests: [face, what they say, voice, the name the wrong way round, that voice, who walks up]
  const GUESTS = {
    'Sir William Lucas': ['SIRW', 'A very good evening to you! A very good evening!', 'g_door_sirw', null, null, 'sirw'],
    'Miss Lucas': ['CHAR', 'Good evening. Has my father come in?', 'g_door_char', null, null, 'char'],
    'Mrs. Long': ['LONG', 'Good evening. Is it very crowded?', 'g_door_long', 'Mrs. Gnol', 'g_door_gnol', 'lady3c'],
    'Mr. Bingley': ['BINGLEY', 'Good evening! What a capital room!', 'g_door_bingley', 'Mr. Yelgnib', 'g_door_yelgnib', 'bingley'],
    'Mr. Darcy': ['DARCY', '...', null, 'Mr. Ycrad', null, 'darcy'],
    'Miss Bingley': ['MISSB', 'I suppose this is the assembly.', 'g_door_missb', null, null, 'missb'],
    'Mrs. Hurst': ['LOUISA', 'Good evening.', 'g_door_louisa', 'Mrs. Tsruh', 'g_door_tsruh', 'hurst'],
    'Miss Kitty Bennet': ['KITTY', 'Lydia has my ribbon!', 'g_door_kitty', null, null, 'kitty'],
    'Miss Lydia Bennet': ['LYDIA', 'La! Are the officers come?', 'g_door_lydia', null, null, 'lydia'],
    'Mr. Denny': ['mcp_officer', 'Good evening.', 'g_door_denny', null, null, 'officer'],
    'Mr. Goulding': ['mcp_squire', 'Evening. Is there cards?', 'g_door_goulding', 'Mr. Gnidluog', 'g_door_gnidluog', 'goulding'],
    'Mr. Phillips': ['mcp_attorney', 'Good evening, good evening.', 'g_door_philips', 'Mr. Spillihp', 'g_door_spilihp', 'gent2'],
  };
  // guests who are on nobody's list: [name, face, words, voice, line if admitted, line if refused, who walks up, no face]
  const UNLISTED = [
    ['Mr. Jones', 'mcp_curate', 'I am the apothecary. I am sure I am expected.', 'g_door_jones', 'He spent the evening recommending a draught.', 'He went home to his gallipots.', 'jones'],
    ['Mr. Smith', 'mcp_smith', 'Do you not know me?', 'g_door_smith', 'He was very complimentary about the floor.', 'He went without a word. He had nothing to say one with.', 'nobody', true],
    ['Mr. Collins', 'COLLINS', 'I have the honour to be a clergyman of the Church of England.', 'g_door_collins', 'He introduced himself to Mr. Darcy.', 'He thanked you for it at some length.', 'collins'],
  ];
  // one more, whom nobody has ever met; and what he says is in no language that is spoken in Hertfordshire
  const OTH = ['Mr. Oth', 'mcp_curate', 'Vael ommer nath, Meryton. Quorr ith veth?', 'g_door_collins', 'He ate nothing, and thanked the floor.', 'He bowed, further than one can.', 'gent3b', false, '(He asks whether there is to be supper.)'];
  const SHORT = { 'Sir William Lucas': 'Sir William', 'Miss Kitty Bennet': 'Kitty', 'Miss Lydia Bennet': 'Lydia' }, short = n => SHORT[n] || n;
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  let START = [0, 3, 6, 10];                                 // the guest at which each reason comes into force
  const ruleAt = i => START.filter(s => i >= s).length;        // how many are in force
  // one evening: every reason is met with soon after it is given out, and never the same people twice running
  function evening() {
    const names = shuffle(Object.keys(GUESTS)), un = shuffle(UNLISTED), seen = []; un.splice(un.length - rint(0, 1), 0, OTH);
    const back = pick(Object.keys(GUESTS).filter(n => GUESTS[n][3]));
    const of = (n, o) => { const g = GUESTS[n]; return { name: n, face: g[0], words: g[1], vo: g[2], walk: g[5], ...o }; };
    const next = () => names.splice(names.findIndex(n => n !== back), 1)[0];
    const real = () => { const n = next(); seen.push(n); return of(n); };
    const stranger = () => { const u = un.pop(); return { name: u[0], face: u[1], words: u[2], vo: u[3], kind: 'unlisted', bad: u[4], no: u[5], walk: u[6], faceless: u[7], gloss: u[8], oth: !!u[8] }; };
    const damp = () => of(next(), { kind: 'damp', bad: pick(['It left wet footprints all the way to the card-room.', 'It stood by the fire all evening, and did not dry.']), no: 'It went back down the steps, dripping.' });
    const twice = () => { const n = seen.splice(rint(0, seen.length - 2), 1)[0]; return of(n, { kind: 'twice', mirror: true, bad: `There was now one ${n} too many. Neither would give way to the other.`, no: `${n} called out from inside to ask who it was.` }); };
    const reversed = () => { const g = GUESTS[back]; return of(back, { name: g[3], vo: g[4], kind: 'reversed', mirror: true, bad: back === 'Mr. Bingley' ? 'Mr. Bingley danced with him twice.' : 'They danced every dance beautifully, from the end to the beginning.', no: 'They went back the way they came, which was the wrong way.' }); };
    return [real(), ...shuffle([real, stranger]).map(f => f()), ...shuffle([real, damp, real]).map(f => f()),
      real(), ...shuffle([twice, real, stranger]).map(f => f()), ...shuffle([reversed, real, pick([damp, twice]), real]).map(f => f())];
  }
  // and one at the late door: they go out by the way they came, those of them who did
  function late() {
    const small = shuffle(['It has been a delightful evening.', 'I could not find my carriage.', 'I have danced every dance.', 'Is it late? It feels late.', 'I had the lobster.', 'Good night! Good night!']);
    const of = (n, o) => { const g = GUESTS[n]; return { name: n, face: g[0], words: small.pop() || 'Good night.', vo: null, walk: g[5], ...o }; };
    const all = shuffle(came.map(g => g.name)), not = shuffle(Object.keys(GUESTS).filter(n => !came.some(g => g.name === n) && !inside.some(g => g.name === n))); /* nobody whom the player did let in is to be told that they never came */
    const A = all[0], B = all[1], C = all[2], D = all[3], E = all[4] || all[2], F = all[5] || all[3];
    const never = n => of(n, { kind: 'never', words: 'I have been here all the evening.', bad: `${n} had never come in. Something went down the steps very quietly.`, no: 'It has gone back to look for another face.' });
    const turn = (n, wait) => of(n, { kind: 'turned', turn: wait, words: pick(['Do I look quite well?', 'There is something in my eye.', 'You are staring, I think.']), bad: 'It went round the corner. All of it did.', no: 'It went on turning, for some time, in the dark.' });
    return [of(A), never(not[0] || C), of(B, { gloss: '(She has been at the punch.)'.replace('She', /^(Sir|Mr\.)/.test(B) ? 'He' : 'She'), words: 'Oth ne veth. Ath ne quorr, ommer?', vo: GUESTS[B][2], tongue: true }), turn(C, .3), of(D),
      { ...of(A), kind: 'gone', words: 'I seem to have forgotten my shawl.', bad: `${A} has now gone home twice. There is only the one bed.`, no: `At Longbourn they saw ${A} go by at three.` }, ...shuffle([of(E === C ? D : E), turn(F === D ? B : F, 1.7)]),
      { name: 'The Master of Ceremonies', face: 'mcp_smith', faceless: true, walk: 'nobody', words: 'I believe that is everybody. May I go?', kind: 'self', vo: null }];
  }
  let LINE = evening();
  let idx = 0, inside = [], mistakes = 0, streak = 0, phase = 'news', T = 0, verdict = null, holdFor = 1, voicedGuest = -1, going = null;
  // somebody who was turned away the first time is not coming in twice
  const okay = g => !g.kind || ((g.kind === 'twice' || g.kind === 'gone') && !inside.some(p => p.name === g.name));
  const guest = (i = idx) => { const g = LINE[Math.min(i, LINE.length - 1)]; return { ...g, ok: okay(g) }; };
  const WHY = { unlisted: 'The name was not on the list.', damp: 'The card was wet at the corner.', twice: 'That face was already inside.', reversed: 'The name was written backwards.', never: 'That face never came in.', turned: 'The face would not stay as it was.', gone: 'That face had already gone home.' };
  const BTN_YES = { x: 5, y: 346, w: 100, h: 34 }, BTN_NO = { x: W - 105, y: 346, w: 100, h: 34 };
  // the front door, close to, with the hole in it (HOLE, where it is upon the screen); and, a step to the right, the hall and the ballroom
  let LIVES = FAILS.ceremonies ? 5 : 4; // one more mistake forgiven, after a loss
  // a face going round, about one eye, as cream does in coffee. k: how far, in quarters of a turn
  const SPUN = new Map(); function spun(g, k) {
    const src = IMG['port/' + g.face + '_rest'] || IMG['port/' + g.face] || IMG[g.face]; if (!src) return null; const q = Math.round(k * 5), key = g.face + q; if (SPUN.has(key)) return SPUN.get(key);
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, 128, 128); if (!q) { SPUN.set(key, c); return c; }
    const a = x.getImageData(0, 0, 128, 128), b = x.createImageData(128, 128), A = new Uint32Array(a.data.buffer), B = new Uint32Array(b.data.buffer), cx = 56, cy = 46, R = 46; B.set(A);
    for (let y = 0; y < 128; y++) for (let X = 0; X < 128; X++) { const dx = X - cx, dy = y - cy, r = Math.hypot(dx, dy * .92); if (r >= R) continue; const w = q / 5 * Math.PI / 2 * Math.pow(1 - r / R, 1.6) * 2.6, C = Math.cos(w), S = Math.sin(w), u = Math.round(cx + dx * C - dy * S), v = Math.round(cy + dx * S + dy * C); B[y * 128 + X] = A[clamp(v, 0, 127) * 128 + clamp(u, 0, 127)]; }
    x.putImageData(b, 0, 0); if (SPUN.size > 60) SPUN.clear(); SPUN.set(key, c); return c;
  }
  const turning = g => g.turn === undefined ? 0 : phase === 'wait' ? 4 * ease(clamp((T - g.turn) / 7, 0, 1)) + (T > g.turn ? .12 * Math.sin(TIME * 2) : 0) : phase === 'stamp' ? 4 : 0;
  const UP = 24, DY = -5, HOLE = { x: 61, y: 62, w: 95, h: 62 }, DOOR = { x: 79, y: 214 }, FLOOR = 221;
  let shut = 1, open = false, cam = 0, knocks = 0, jolt = 0, card = 0;       // shut: how much of the hole is covered. cam: 0 at the door, 1 in the hall
  function face(g, x, y, sz, a = 1, talk = null) {
    ctx.save(); ctx.globalAlpha *= a; if (g.mirror) { ctx.translate(x + sz, y); ctx.scale(-1, 1); x = 0; y = 0; }
    if (sz > 100 && g.turn !== undefined) { const c = spun(g, turning(g)); if (c) { ctx.drawImage(c, x, y, sz, sz); ctx.restore(); return; } }
    if (g.oth && IMG[g.face]) { ctx.save(); ctx.filter = 'hue-rotate(52deg) saturate(.5) brightness(.8)'; const k = sz / 128, im = IMG[g.face]; for (let i = 0; i < 128; i += 2) { const t = i / 128, v = t < .62 ? t * .78 : .4836 + (t - .62) * 1.36, sy = clamp(v, 0, .99) * 128; ctx.drawImage(im, 0, Math.floor(sy), 128, 1.5, x + sz * .07, y - sz * .04 + i * k, sz * .86, 2 * k + .3); } ctx.restore(); ctx.restore(); return; } // a good deal of him is face
    const pim = IMG['port/' + g.face + '_' + (talk || 'rest')] || IMG['port/' + g.face];
    if (pim) ctx.drawImage(pim, x, y, sz, sz);
    else if (g.faceless) IMG.mcp_smith && ctx.drawImage(IMG.mcp_smith, Math.floor(TIME * 8) % 6 * 128, 0, 128, 128, x, y, sz, sz);
    else if (IMG[g.face]) ctx.drawImage(IMG[g.face], x, y, sz, sz);
    ctx.restore();
  }
  function judge(G, admit) {
    const g = guest(), self = g.kind === 'self', right = self || admit === g.ok, did = night ? admit ? 'let out' : 'kept in' : admit ? 'let in' : 'turned away'; if (admit) { inside.push(g); if (night) home.add(g.name); }
    G.learned(); AU.stopVoice(); AU.sfx('stamp', .8);
    if (right) {
      cheer('', admit ? BTN_YES.x + 47 : BTN_NO.x + 47, 350, streak++); 
      verdict = { admit, right, head: 'Quite right.', what: self ? admit ? 'You let yourself out.' : 'You thought it best to stay.' : `${g.name} was ${did}.`, why: admit || self ? '' : WHY[g.kind], tail: self ? admit ? 'The shutter was drawn after you, from the inside.' : 'Somebody must keep the door.' : admit ? g.tongue ? 'It was only the punch.' : '' : g.no };
      if (night) { if (self) verdict.head = 'A quarter to four.'; } else if (streak === 5) verdict.tail = 'Sir William says you were born to it.'; if (streak === 10) verdict.tail = 'St. James\u2019s itself is not better kept.';
    } else {
      mistakes++; streak = 0; AU.sfx('wrong', .9); if (admit) AU.sfx('knock1', .6); shake(1.4, .25);
      verdict = { admit, right, head: 'A mistake.', what: `${g.name} was ${did}.`, why: admit ? WHY[g.kind] : night ? 'They had come in, and nothing was wrong with the face.' : 'The name was on the list, and nothing was wrong with the card.', tail: admit ? g.bad : night ? 'They sat down again, and were not heard to complain.' : 'All Meryton has heard about it since.' };
    }
    going = { g, admit, t: 0 }; phase = 'stamp'; T = 0; open = false; AU.sfx('hatch', .8, admit ? 1 : .9); if (admit) G.after(.25, () => AU.sfx('doorshut', .3, 1.3)); else for (let i = 0; i < 3; i++) G.after(.5 + i * .4, () => AU.sfx('creakstep', .32 - i * .1, 1 - i * .06)); holdFor = right ? (admit ? 2.3 : 2.4) : 99;        // a mistake waits to be read
    if (mistakes >= LIVES) G.after(3.2, () => night ? over2(G, false) : G.fail('By supper there were more guests than chairs. Sir William said it was a capital ball.'));
  }
  // it will not settle at first, and then it does, and is no better
  const tongue = (s, u) => u > 1.3 ? s : s.replace(/[a-z]/g, (c, i) => Math.random() < u / 1.3 ? c : 'aeiouthrnlyvmq'[Math.floor(Math.random() * 14)]);
  // ---------- the late door: only for those who ask for it ----------
  function begin2() {
    night = true; G0.learned(); frozen = { v: mistakes + G0.t / 10000, m: mistakes, n: LINE.length }; const seen = new Set(); came = inside.filter(g => !['twice', 'reversed'].includes(g.kind) && GUESTS[g.name] && !seen.has(g.name) && seen.add(g.name)); for (const n of shuffle(Object.keys(GUESTS))) if (came.length < 6 && !seen.has(n)) { seen.add(n); came.push({ name: n, face: GUESTS[n][0] }); } came = shuffle(came).slice(0, 6);
    RULES = RULES2; START = [0, 3, 5]; LINE = late(); home = new Set(); idx = 0; inside = []; mistakes = 0; streak = 0; phase = 'news'; T = 0; verdict = null; going = null; voicedGuest = -1; masked = true; looks = 2; peek = 0; LIVES = 3; shut = 1; open = false; cam = 0; AU.music('night', 2); AU.ambience('wind');
  }
  function over2(G, good) { kept = good; if (good) STORE.setItem('tnso_late', '1'); G.win(good ? 'Everybody who came in had gone out. Nobody else had. It was still a quarter to four.' : 'By four o\u2019clock it was no longer certain who had gone home. Nobody has liked to ask.'); }
  let kept = false, G0 = null, home = new Set(); /* who has gone */ const roll = () => night ? came : inside;
  function grid(list, y, a) { // everybody, large enough to be remembered
    const n = list.length, cols = n > 6 ? 4 : 3, cw = 180 / cols, sz = cols > 3 ? 36 : 42; list.forEach((p, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), x = W / 2 - inRow * cw / 2 + (i % cols) * cw + cw / 2, yy = y + r * (sz + 15); ctx.save(); ctx.globalAlpha = a; rect(x - sz / 2 - 1, yy - 1, sz + 2, sz + 2, '#3a2412'); rect(x - sz / 2, yy, sz, sz, '#4a3a2c'); ctx.beginPath(); ctx.rect(x - sz / 2, yy, sz, sz); ctx.clip(); face(p, x - sz * .75, yy - 4, sz * 1.5); if (night && home.has(p.name)) { rect(x - sz / 2, yy, sz, sz, '#1a120c', .62); } ctx.restore(); if (night && home.has(p.name)) txt('gone home', x, yy + sz / 2 + 3, { align: 'center', size: 9.5, italic: true, color: '#f0dcb0', a }); const s = short(p.name); txt(s, x, yy + sz + 10, { align: 'center', size: Math.min(11, 11 * (cw - 3) / measure(s, { size: 11, italic: true })), italic: true, color: '#24160a', shadow: false, a }); });
    return Math.ceil(n / cols) * (sz + 15);
  }
  function walker(g, x, y, dir, moving, t, tall = 78, a = 1) {
    Guests.draw(g.walk, x, y, { tall, dir: g.faceless && !moving ? 'S' : dir, walk: g.faceless && !moving ? Math.floor(t * 8) / 6 + .01 : moving ? t * 1.7 : undefined, a });
    if (g.kind === 'damp') { for (let i = 0; i < 4; i++) { const k = (t * .9 + i * .27) % 1; rect(x - 9 + i * 6, y - 34 + k * 34, 1, 2.5, '#a8c4cc', .8 * (1 - k) * a); } ctx.save(); ctx.globalAlpha = .45 * a; ctx.fillStyle = '#9ab4bc'; ctx.beginPath(); ctx.ellipse(x, y + 1, 15, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }

  const cfg = {
    id: 'ceremonies', title: 'The Master of Ceremonies', music: 'assembly', amb: 'murmur',
    how: { goal: 'The next assembly at Meryton. You keep the door, and must be particular: in this part of the country, not everybody who comes up to a ball comes up from the street. When they knock, look out.', rows: [
      [(x, y, t) => { const ok = t % 3 < 1.5; paper(x - 23, y - 18, 46, 20); txt(ok ? 'Mr. Darcy' : 'Mr. Jones', x, y - 4, { align: 'center', size: 10.5, italic: true, color: '#24160a', shadow: false }); txt(ok ? '\u2713' : '\u2717', x, y + 19, { align: 'center', size: 20, color: ok ? '#a8dc90' : '#ff9a80' }); }, 'They put a card through the door. Is the name on your LIST?'],
      [(x, y, t) => { const ok = t % 3 < 1.5; [['IN', '#8ac07a', -23], ['OUT', '#e08068', 0]].forEach(([s, c, dx], i) => { rect(x + dx, y - 12, 23, 16, '#100c09'); ctx.save(); ctx.strokeStyle = c; ctx.strokeRect(x + dx + .5, y - 11.5, 22, 15); ctx.restore(); txt(s, x + dx + 11, y, { align: 'center', size: 9.5, color: c }); }); tapping(x + (ok ? -10 : 14), y + 3, t); }, 'If YES, let them in. If NO, turn them away.'],
      [(x, y) => { for (let i = 0; i < 4; i++) { const u = x - 23 + i * 12; rect(u, y - 5, 10, 10, '#1c150f'); ctx.save(); ctx.strokeStyle = '#ff7a5c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(u + 2, y - 3); ctx.lineTo(u + 8, y + 3); ctx.moveTo(u + 8, y - 3); ctx.lineTo(u + 2, y + 3); ctx.stroke(); ctx.restore(); } }, 'New RULES are added as you go. ' + (LIVES > 4 ? 'Five' : 'Four') + ' mistakes, and you lose.'],
    ] },
    hint: 'There is no hurry. Read the NAME, look at the CARD, and check who is INSIDE.',
    winText: 'Everybody who ought to be at the assembly was at the assembly. Very nearly.',
    playOn: 'One more: THE LATE DOOR', composureBar: false, pauseAt: [W - 16, 3],
    score: { hi: false, marks: [1.5, .5], how: 'an evening without one mistake.',
      get: G => night ? { v: frozen.v, text: `The late door: ${kept ? 'kept' : 'not kept'}, ${mistakes ? mistakes + (mistakes > 1 ? ' mistakes' : ' mistake') : 'no mistakes'}` } : ({ v: mistakes + G.t / 10000, text: `${LINE.length} guests, ${mistakes ? mistakes + (mistakes > 1 ? ' mistakes' : ' mistake') : 'no mistakes'}, ${Math.round(G.t)} seconds` }) },
    near: () => `You had seen ${idx + 1} of ${LINE.length} guests.`,
    init(G) { G0 = G; G.dbg = at => (at === 99 ? (G.extra = true, begin2()) : at !== undefined && (idx = at), { night, masked, came, looks, line: LINE, name: guest().name, idx, phase, ok: guest().ok, mistakes, n: LINE.length, right: verdict && verdict.right }); },
    update(G, dt) {
      if (G.extra && !night) begin2(); peek = Math.max(0, peek - dt);
      T += dt; if (going) going.t += dt;
      if (phase === 'news') { if (T > (RULES[ruleAt(idx) - 1].faces ? 1.4 : .5) && tapped()) { if (RULES[ruleAt(idx) - 1].faces) masked = true; phase = 'enter'; T = 0; knocks = 0; card = 0; AU.sfx('ui_tap', .5); } return; }
      jolt = Math.max(0, jolt - dt * 5); shut = lerp(shut, open ? 0 : 1, Math.min(1, dt * (open ? 11 : 20))); if (open ? shut < .01 : shut > .99) shut = open ? 0 : 1;
      { const to = phase === 'stamp' && verdict && verdict.admit && !night && T > .22 ? 1 : 0; cam += clamp(to - cam, -dt * 2.6, dt * 2.6); }
      if (phase === 'enter') {           // three knocks, and then the shutter; a finger on it is quicker
        if (knocks < 3 && T > .12 + knocks * .24) { knocks++; jolt = 1; AU.sfx('knock1', .75, guest().faceless ? .62 : 1); shake(.6, .1); }
        if (T > .3 && (tapped() && inp.y > 34 && inp.y < 200 || T > (idx ? 1.15 : 6))) { phase = 'look'; T = 0; open = true; AU.sfx('hatch', .8, 1.05); }
      }
      if (phase === 'look') { if (voicedGuest !== idx && T > .3) { voicedGuest = idx; const v = guest().vo; if (v) { const q = guest(); if (q.oth || q.tongue) AU.say(v, { back: true, rate: q.oth ? .8 : .9 }); else AU.say(v); } AU.sfx('page', .45, 1.3); } card = clamp((T - .3) / .35, 0, 1); if (T > .65) { phase = 'wait'; T = 0; card = 1; } }
      if (phase !== 'stamp' || mistakes >= LIVES) return;
      if (T > .5 && tapped()) T = Math.max(T, holdFor = Math.min(holdFor, T));
      if (T > holdFor + .15) {
        idx++; if (idx >= LINE.length) { idx = LINE.length - 1; phase = 'done'; if (night) over2(G, true); else G.win(); return; }
        verdict = null; T = 0; if (START.includes(idx)) { phase = 'news'; AU.sfx('page', .8); } else { phase = 'enter'; knocks = 0; card = 0; }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), g = guest(), n = ruleAt(idx), here = phase === 'wait', pan = Math.round(ease(cam) * W);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 206); ctx.clip();
      if (pan > 0) {         // the hall. Whoever has been let in comes from the front door on the left, and goes in to the dancing
        ctx.save(); ctx.translate(W - pan, -UP); if (IMG.mc_desk) ctx.drawImage(Live.get('mc_desk', t), 0, 0, W, H); else rect(0, 0, W, H, '#2a2018');
        if (going && going.admit) { const u = going.t - .35, a = clamp(u / 1.05, 0, 1), b = clamp((u - 1.05) / .7, 0, 1); if (b < 1) walker(going.g, lerp(-14, DOOR.x, a), lerp(FLOOR, DOOR.y, a) - b * 12, b > 0 ? 'N' : 'E', true, t, 78 - b * 16, 1 - b * b * b); }
        ctx.restore();
      }
      if (pan < W) {         // the door, from the inside
        ctx.save(); ctx.translate(-pan + (jolt > 0 ? Math.sin(t * 70) * jolt * .8 : 0), 0); const Hx = HOLE.x, Hy = HOLE.y, out = phase === 'stamp' ? going.g : g;
        ctx.save(); ctx.beginPath(); ctx.rect(Hx - 1, Hy - 1, HOLE.w + 2, HOLE.h + 2); ctx.clip();
        const n8 = ctx.createLinearGradient(0, Hy, 0, Hy + HOLE.h); n8.addColorStop(0, '#0b1122'); n8.addColorStop(1, '#1d2436'); ctx.fillStyle = n8; ctx.fillRect(Hx - 1, Hy - 1, HOLE.w + 2, HOLE.h + 2);
        if (night) { // the hall; and everybody in it, when one has looked for long enough, is looking this way
          ctx.save(); ctx.filter = 'brightness(.42) saturate(.7)'; if (IMG.mc_desk) ctx.drawImage(IMG.mc_desk, 40, 90, 143, 93, Hx, Hy, HOLE.w, HOLE.h); ctx.restore(); const o = ['lady1b', 'gent2b', 'lady3', 'gent1', 'lady4', 'gent3', 'lady1d']; o.forEach((id, i) => Guests.draw(id, Hx + 7 + i * 13.5, Hy + 58 + (i % 2) * 5, { tall: 50, dir: idx > i ? 'S' : i % 2 ? 'NE' : 'NW', shadow: false, filter: 'brightness(.3) saturate(.5)' }));
        }
        for (const [x, y, r] of night ? [] : [[13, 20, 13], [84, 14, 9]]) { const l = ctx.createRadialGradient(Hx + x, Hy + y, 0, Hx + x, Hy + y, r); l.addColorStop(0, `rgba(255,190,100,${.5 + .06 * Math.sin(t * 7 + x)})`); l.addColorStop(.25, 'rgba(255,170,80,.22)'); l.addColorStop(1, 'rgba(255,160,70,0)'); ctx.fillStyle = l; ctx.fillRect(Hx, Hy, HOLE.w, HOLE.h); } // the lamps of the carriages
        if (shut < 1 && phase !== 'news' && phase !== 'done') {
          const talk = out.oth || out.tongue ? (AU.voice && AU.voice.id === out.vo ? ['open', 'round', 'rest', 'teeth'][Math.floor(t * 9) % 4] : null) : speaking(out.face), k = phase === 'stamp' ? 1 : ease(clamp((T + (phase === 'wait' ? 1 : 0)) / .45, 0, 1)), bob = AU.voice && AU.voice.id === out.vo ? Math.sin(t * 11) * .6 : Math.sin(t * 1.7) * .5;
          ctx.save(); ctx.filter = out.kind === 'damp' ? 'brightness(.86) saturate(.62) hue-rotate(12deg)' : 'brightness(.95)'; face(out, Hx + HOLE.w / 2 - 64 + (out.mirror ? -4 : 4), Hy - 17 + (1 - k) * 26 + bob, 128, 1, talk); ctx.restore();
          if (out.kind === 'damp') for (let i = 0; i < 6; i++) { const q = (t * .8 + i * .31) % 1; rect(Hx + 24 + i * 9, Hy + q * HOLE.h, 1.2, 4, '#b4d0d8', .75 * (1 - q)); }
          const sh = ctx.createLinearGradient(0, Hy, 0, Hy + 14); sh.addColorStop(0, 'rgba(4,3,8,.7)'); sh.addColorStop(1, 'rgba(4,3,8,0)'); ctx.fillStyle = sh; ctx.fillRect(Hx, Hy, HOLE.w, 14);
        }
        if (shut > 0) img('mc_shut', Hx - 6 + (1 - shut) * (HOLE.w + 12), Hy - 1, { w: 108, h: HOLE.h + 3 });
        ctx.restore(); img('mc_door', 0, DY);
        if (out.kind === 'damp' && phase !== 'enter' && phase !== 'news') for (let i = 0; i < 4; i++) { const q = (t * .7 + i * .27) % 1; rect(72 + i * 21, Hy + HOLE.h + 9 + q * q * 60, 1.4, 4, '#a8c4cc', (1 - q) * .8); }
        ctx.restore();
      }
      ctx.restore();
      // the top of the page: how many, how many mistakes, and who is inside
      rect(0, 0, W, 34, '#0b0907', .86);
      txt('Guest ' + Math.min(idx + 1, LINE.length) + ' of ' + LINE.length, 6, 13, { size: 10.5, sc: true, color: '#f0e2c4' });
      txt('Mistakes', 98, 13, { size: 10.5, sc: true, color: mistakes ? '#ffb09a' : '#d0c2a4' });
      for (let i = 0; i < LIVES; i++) { const x = 147 + i * (LIVES > 4 ? 10 : 11.5); rect(x, 4, 9, 9, '#1c150f'); ctx.save(); ctx.strokeStyle = 'rgba(201,164,106,.5)'; ctx.lineWidth = .75; ctx.strokeRect(x + .5, 4.5, 8, 8); if (i < mistakes) { ctx.strokeStyle = '#ff7a5c'; ctx.lineWidth = 1.75; ctx.beginPath(); ctx.moveTo(x + 2, 6); ctx.lineTo(x + 7, 11); ctx.moveTo(x + 7, 6); ctx.lineTo(x + 2, 11); ctx.stroke(); } ctx.restore(); }
      txt(night ? 'Came in' : 'Inside', 6, 29, { size: 10.5, sc: true, color: '#c8b896' }); const X0 = night ? 48 : 38, list = roll().slice(-12), hid = masked && !(peek > 0) && phase !== 'news';
      if (hid) { // gone in to supper: only how many
        list.forEach((p, i) => { if (i > (night ? 7 : 7)) return; const x = X0 + i * 11; rect(x, 19, 9.5, 13, '#3a2412'); rect(x + .8, 19.8, 8, 11.4, '#6a4426'); rect(x + 4.4, 19.8, .8, 11.4, '#3a2412'); }); if (looks > 0 && G.state === 'play' && phase === 'wait') { const r = { x: 127, y: 16.5, w: 62, h: 17 }; if (button(r, `LOOK (${looks})`, { size: 9.5, pad: 6 })) { looks--; peek = 3.4; AU.sfx('rustle', .6); inp.tap = false; } } else if (!looks) txt('gone in to supper', W - 6, 29, { align: 'right', size: 10, italic: true, color: '#a89a80' });
      } else list.forEach((p, i) => { const x = X0 + i * 14.7; rect(x, 18, 14, 14.5, '#2a1d14'); ctx.save(); ctx.beginPath(); ctx.rect(x, 18, 14, 14.5); ctx.clip(); face(p, x - 3.5, 17, 21); ctx.restore(); });
      if (peek > 0 && !(phase === 'news')) { const a = clamp(Math.min(peek * 3, (3.4 - peek) * 6), 0, 1), h = Math.ceil(list.length / (list.length > 6 ? 4 : 3)) * (list.length > 6 ? 51 : 57) + 30; ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#000'; ctx.shadowBlur = 12; paper(10, 38, W - 20, h); ctx.restore(); txt(night ? 'These came in' : 'These are inside', W / 2, 54, { align: 'center', size: 13, sc: true, color: '#8a2a1a', shadow: false, a }); grid(list, 62, a); }
      // the card, put through over the ledge
      if (G.state !== 'intro' && !(peek > .2) && (phase === 'look' && card > 0 || phase === 'wait' || phase === 'stamp' && T < .25)) {
        const a = phase === 'stamp' ? 1 - T / .25 : 1, k = easeOut(card);
        ctx.save(); ctx.beginPath(); ctx.rect(0, HOLE.y + HOLE.h - 6, W, 90); ctx.clip(); ctx.globalAlpha = a;
        ctx.translate(108, lerp(HOLE.y + HOLE.h - 30, 162, k)); ctx.rotate(-.025 * k); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; paper(-66, -23, 132, 46); ctx.shadowColor = 'transparent';
        const sz = Math.min(17, 17 * 120 / measure(g.name, { size: 17, italic: true })); txt(g.name, 0, 4, { align: 'center', size: sz, italic: true, color: '#24160a', shadow: false });
        rect(-40, 11, 80, .6, '#8a6a40', .6);
        if (g.kind === 'damp') {     // the wet has got into the paper, in stains one inside another, and is still coming out
          for (const [r, al] of [[34, .28], [28, .3], [18, .36]]) { ctx.save(); ctx.beginPath(); ctx.rect(20, -23, 46, 46); ctx.clip(); ctx.globalAlpha = a * al; ctx.fillStyle = '#3c4a44'; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const q = Math.PI + i / 14 * Math.PI / 2, rr = r * (1 + .06 * Math.sin(i * 1.1 + r) + .03 * Math.sin(i * 2.7)); ctx.lineTo(66 + Math.cos(q) * rr * 1.15, 23 + Math.sin(q) * rr); } ctx.lineTo(66, 23); ctx.fill(); ctx.restore(); }
          for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1; rect(46 + i * 7, 23 + q * q * 20, 1.5, 3, '#a8c4cc', (1 - q) * .9); }
        }
        ctx.restore();
        if (phase !== 'stamp') { const q = even('\u201c' + g.words + '\u201d', 196, { size: 11.5, italic: true }); q.forEach((l, i) => tag(g.gloss ? tongue(l, phase === 'look' ? T : T + .7) : l, W / 2, (q.length > 1 || g.gloss ? 44 : 50) + i * 14.6, { color: g.gloss ? '#bfe8cc' : '#ffe8c0', a: k, size: 11.5 })); if (g.gloss && phase === 'wait' && T > 1.4) tag(g.gloss, W / 2, 44 + q.length * 14.6, { color: '#d8c8a8', a: clamp(T - 1.4, 0, 1), size: 11 }); }
      }
      if (G.state === 'play' && phase === 'enter' && T > .5) { tag('Somebody is knocking.', W / 2, 50, { size: 13, color: '#ffe8c0' }); if (!idx && T > .9) { coach('tap', HOLE.x + 48, HOLE.y + 34); tag('TAP the shutter', W / 2, 160, { size: 13, color: '#ffd27a' }); } }
      // the list, and the reasons
      rect(0, 342, W, 42, '#120c08'); const by = 204, LS = { size: 11, italic: true }; box(4, by, W - 8, 138, { fill: 'rgba(20,15,10,.95)' });
      txt(night ? 'Let out whoever came in' : 'Let in', 11, by + 13, { size: 11.5, sc: true, color: '#b8e0a0' });
      if (night) even('The list has been taken in to supper. You will have to remember their faces.', 176, { size: 12.5, italic: true }).forEach((l, i) => txt(l, W / 2, by + 40 + i * 17, { align: 'center', size: 12.5, italic: true, color: '#d8c8a8' }));
      const teach = G.teach && phase === 'wait' && idx < 2;
      if (!night) LIST.forEach((nm, i) => { const x = [11, 112][i % 2], y = by + 27 + Math.floor(i / 2) * 12.4; if (teach && nm === g.name) rect(x - 3, y - 9.5, measure(nm, LS) + 6, 12.6, GOLD, .35 + .2 * Math.sin(t * 6)); txt(nm, x, y, { ...LS, color: '#fff0d4' }); });
      rect(11, by + 95, W - 22, .75, GOLD, .5); txt(night ? 'But keep in' : 'But turn away if it is', 11, by + 107, { size: 11.5, sc: true, color: '#ffa890' });
      for (let i = 0; i < n; i++) txt('\u2022 ' + RULES[i].text, [11, 112][i % 2], by + 120 + (i >> 1) * 12.4, { ...LS, color: INK });
      if (teach) { const on = LIST.includes(g.name); tag(on ? 'On the list. Let them in.' : 'Not on the list. Turn them away.', W / 2, by - 4, { size: 12.5, color: '#ffe0a0' }); }
      if (G.state === 'play' && here) {
        if (button(BTN_YES, night ? 'LET OUT' : 'LET IN', { size: 14, border: '#8ac07a', color: '#dcf0cc' }) && phase === 'wait') judge(G, true);
        else if (button(BTN_NO, night ? 'KEEP IN' : 'TURN AWAY', { size: 13, border: '#e08068', color: '#ffd8cc' }) && phase === 'wait') judge(G, false);
      }
      if (G.teach && phase === 'wait' && G.state === 'play' && T > .8) { const r = guest().ok ? BTN_YES : BTN_NO; coach('tap', r.x + r.w / 2, r.y + 12); }
      // the answer, where nobody could miss it
      if (phase === 'stamp' && verdict && T <= holdFor) {
        const v = verdict, a = clamp(T * 8, 0, 1), s = 1 + .5 * Math.pow(1 - a, 2), col = v.right ? '#a8dc90' : '#ff9a80';
        const l1 = wrap(v.what, 176, { size: 13, italic: true }), l2 = v.why ? even(v.why, 182, { size: 12, italic: true }) : [], l3 = v.tail ? even(v.tail, 182, { size: 11, italic: true }) : [], h = 34 + l1.length * 15 + l2.length * 14 + l3.length * 13 + (l3.length ? 4 : 0) + (v.right ? 0 : 18); let y = 212;
        ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#000'; ctx.shadowBlur = 14; rect(8, y, W - 16, h, v.right ? '#10180d' : '#210d09'); ctx.shadowBlur = 0; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(9.5, y + 1.5, W - 19, h - 3); ctx.restore();
        ctx.save(); ctx.translate(W / 2, y + 19); ctx.scale(s, s); txt((v.right ? '\u2713 ' : '\u2717 ') + v.head, 0, 0, { align: 'center', size: 15, sc: true, color: col, a }); ctx.restore(); y += 34;
        l1.forEach(l => { txt(l, W / 2, y, { align: 'center', size: 13, italic: true, color: '#fff4dc', a }); y += 15; }); l2.forEach(l => { txt(l, W / 2, y - 1, { align: 'center', size: 12, italic: true, color: col, a }); y += 14; }); if (l3.length) y += 3; l3.forEach(l => { txt(l, W / 2, y - 1, { align: 'center', size: 11, italic: true, color: '#e8dcc0', a }); y += 13; });
        if (!v.right && T > .5 && mistakes < LIVES) txt('Tap to go on', W / 2, y + 7, { align: 'center', size: 12, sc: true, color: '#d0c2a4', a: .6 + .4 * Math.sin(t * 5) });
      }
      // a new reason
      if (G.state === 'play' && phase === 'news') {
        const r = RULES[n - 1], ls = even(r.news, 172, { size: 14, italic: true }), a = clamp(T * 5, 0, 1), who = r.faces ? roll() : [], gh = who.length ? Math.ceil(who.length / (who.length > 6 ? 4 : 3)) * (who.length > 6 ? 51 : 57) + 4 : 0, h = 68 + ls.length * 17 + gh, y = (gh ? Math.max(30, 176 - h / 2) : 92) - (1 - easeOut(a)) * 14; rect(0, 0, W, H, '#060403', .55 * a);
        ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#000'; ctx.shadowBlur = 12; paper(14, y, W - 28, h); ctx.restore();
        txt(night && !idx ? 'The late door' : idx ? 'A new rule' : 'The first rule', W / 2, y + 19, { align: 'center', size: 13, sc: true, color: '#8a2a1a', shadow: false, a }); ls.forEach((l, i) => txt(l, W / 2, y + 40 + i * 17, { align: 'center', size: 14, italic: true, color: '#24160a', shadow: false, a }));
        if (who.length) grid(who, y + 32 + ls.length * 17, a);
        if (T > (r.faces ? 1.4 : .5)) txt(r.faces ? 'Tap when you know them' : 'Tap to go on', W / 2, y + h - 11, { align: 'center', size: 12, sc: true, color: '#6a4a2a', shadow: false, a: .6 + .4 * Math.sin(t * 5) });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

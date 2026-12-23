// Bonus: The Master of Ceremonies. You keep the door of the Meryton assembly. Each guest walks up and hands in a card:
// let them in, or turn them away. Whoever is on the list may come in, unless one of the reasons applies.
// The guests, and who is not what they seem, are different every evening.
'use strict';
GAMES.ceremonies = onWin => {
  const LIST = ['Sir William Lucas', 'Miss Lucas', 'Mrs. Long', 'Mr. Bingley', 'Mr. Darcy', 'Miss Bingley', 'Mrs. Hurst',
    'Miss Kitty Bennet', 'Miss Lydia Bennet', 'Mr. Denny', 'Mr. Goulding', 'Mr. Philips'];
  // the reasons for turning somebody away, given out one at a time; the short name; what it looks like when it is explained
  const RULES = [
    { text: 'their name is not on the list', news: 'Turn away anybody whose name is NOT ON THE LIST.' },
    { text: 'their card has a wet corner', news: 'Now also turn away anybody whose card is WET at the corner.' },
    { text: 'they have already come in once', news: 'Now also turn away anybody who is ALREADY INSIDE. Those faces are along the top.' },
    { text: 'their name is written backwards', news: 'Now also turn away anybody whose name is written BACKWARDS.' }];
  // listed guests: [face, what they say, voice, the name the wrong way round, that voice, who walks up]
  const GUESTS = {
    'Sir William Lucas': ['SIRW', 'A very good evening to you! A very good evening!', 'g_door_sirw', null, null, 'sirw'],
    'Miss Lucas': ['CHAR', 'Good evening. Has my father come in?', 'g_door_char', null, null, 'lady4'],
    'Mrs. Long': ['LONG', 'Good evening. Is it very crowded?', 'g_door_long', 'Mrs. Gnol', 'g_door_gnol', 'lady3c'],
    'Mr. Bingley': ['BINGLEY', 'Good evening! What a capital room!', 'g_door_bingley', 'Mr. Yelgnib', 'g_door_yelgnib', 'bingley'],
    'Mr. Darcy': ['DARCY', '...', null, 'Mr. Ycrad', null, 'darcy'],
    'Miss Bingley': ['MISSB', 'I suppose this is the assembly.', 'g_door_missb', null, null, 'missb'],
    'Mrs. Hurst': ['LOUISA', 'Good evening.', 'g_door_louisa', 'Mrs. Tsruh', 'g_door_tsruh', 'lady1c'],
    'Miss Kitty Bennet': ['KITTY', 'Lydia has my ribbon!', 'g_door_kitty', null, null, 'partner'],
    'Miss Lydia Bennet': ['LYDIA', 'La! Are the officers come?', 'g_door_lydia', null, null, 'lydia'],
    'Mr. Denny': ['t_officer', 'Good evening.', 'g_door_denny', null, null, 'officer'],
    'Mr. Goulding': ['t_squire', 'Evening. Is there cards?', 'g_door_goulding', 'Mr. Gnidluog', 'g_door_gnidluog', 'gent1'],
    'Mr. Philips': ['t_attorney', 'Good evening, good evening.', 'g_door_philips', 'Mr. Spilihp', 'g_door_spilihp', 'gent2'],
  };
  // guests who are on nobody's list: [name, face, words, voice, line if admitted, line if refused, who walks up, no face]
  const UNLISTED = [
    ['Mr. Jones', 't_curate', 'I am the apothecary. I am sure I am expected.', 'g_door_jones', 'He spent the evening recommending a draught.', 'He went home to his gallipots.', 'gent3'],
    ['Mr. Smith', 'mc_smith', 'Do you not know me?', 'g_door_smith', 'He was very complimentary about the floor.', 'He went without a word. He had nothing to say one with.', 'nobody', true],
    ['Mr. Collins', 'COLLINS', 'I have the honour to be a clergyman of the Church of England.', 'g_door_collins', 'He introduced himself to Mr. Darcy.', 'He thanked you for it at some length.', 'collins'],
  ];
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const START = [0, 3, 6, 10];                                 // the guest at which each reason comes into force
  const ruleAt = i => START.filter(s => i >= s).length;        // how many are in force
  // one evening: every reason is met with soon after it is given out, and never the same people twice running
  function evening() {
    const names = shuffle(Object.keys(GUESTS)), un = shuffle(UNLISTED), seen = [];
    const back = pick(Object.keys(GUESTS).filter(n => GUESTS[n][3]));
    const of = (n, o) => { const g = GUESTS[n]; return { name: n, face: g[0], words: g[1], vo: g[2], walk: g[5], ...o }; };
    const next = () => names.splice(names.findIndex(n => n !== back), 1)[0];
    const real = () => { const n = next(); seen.push(n); return of(n); };
    const stranger = () => { const u = un.pop(); return { name: u[0], face: u[1], words: u[2], vo: u[3], kind: 'unlisted', bad: u[4], no: u[5], walk: u[6], faceless: u[7] }; };
    const damp = () => of(next(), { kind: 'damp', bad: pick(['It left wet footprints all the way to the card-room.', 'It stood by the fire all evening, and did not dry.']), no: 'It went back down the steps, dripping.' });
    const twice = () => { const n = pick(seen); return of(n, { kind: 'twice', mirror: true, bad: `There was now one ${n} too many. Neither would give way to the other.`, no: `${n} called out from inside to ask who it was.` }); };
    const reversed = () => { const g = GUESTS[back]; return of(back, { name: g[3], vo: g[4], kind: 'reversed', mirror: true, bad: back === 'Mr. Bingley' ? 'Mr. Bingley danced with him twice.' : 'They danced every dance beautifully, from the end to the beginning.', no: 'They went back the way they came, which was the wrong way.' }); };
    return [real(), ...shuffle([real, stranger]).map(f => f()), ...shuffle([real, damp, real]).map(f => f()),
      real(), ...shuffle([twice, real, stranger]).map(f => f()), ...shuffle([reversed, real, pick([damp, twice]), real]).map(f => f())];
  }
  const LINE = evening();
  let idx = 0, inside = [], mistakes = 0, streak = 0, phase = 'news', T = 0, verdict = null, holdFor = 1, voicedGuest = -1, going = null;
  // somebody who was turned away the first time is not coming in twice
  const okay = g => !g.kind || (g.kind === 'twice' && !inside.some(p => p.name === g.name));
  const guest = (i = idx) => { const g = LINE[Math.min(i, LINE.length - 1)]; return { ...g, ok: okay(g) }; };
  const WHY = { unlisted: 'The name was not on the list.', damp: 'The card was wet at the corner.', twice: 'That face was already inside.', reversed: 'The name was written backwards.' };
  const BTN_YES = { x: 10, y: 348, w: 95, h: 28 }, BTN_NO = { x: W - 105, y: 348, w: 95, h: 28 };
  // the hall: guests come up from the steps on the right and stand on the carpet; the ballroom door is on the left
  const STAND = { x: 146, y: 222 }, QUEUE = [{ x: 183, y: 214 }, { x: 207, y: 210 }], DOOR = { x: 79, y: 214 };
  function face(g, x, y, sz, a = 1, talk = null) {
    ctx.save(); ctx.globalAlpha *= a; if (g.mirror) { ctx.translate(x + sz, y); ctx.scale(-1, 1); x = 0; y = 0; }
    const pim = IMG['port/' + g.face + '_' + (talk || 'rest')] || IMG['port/' + g.face];
    if (pim) ctx.drawImage(pim, x, y, sz, sz);
    else if (g.faceless) ctx.drawImage(IMG.mc_smith, Math.floor(TIME * 8) % 6 * 64, 0, 64, 64, x, y, sz, sz);
    else if (IMG[g.face]) ctx.drawImage(IMG[g.face], x, y, sz, sz);
    ctx.restore();
  }
  function judge(G, admit) {
    const g = guest(), right = admit === g.ok; if (admit) inside.push(g);
    G.learned(); AU.stopVoice(); AU.sfx('stamp', .8);
    if (right) {
      cheer('', admit ? BTN_YES.x + 47 : BTN_NO.x + 47, 350, streak++); if (!admit) AU.sfx('doorshut', .35);
      verdict = { admit, right, head: admit ? 'Quite right.' : 'Quite right.', what: `${g.name} was ${admit ? 'let in' : 'turned away'}.`, why: admit ? '' : WHY[g.kind], tail: admit ? '' : g.no };
      if (streak === 5) verdict.tail = 'Sir William says you were born to it.'; if (streak === 10) verdict.tail = 'St. James\u2019s itself is not better kept.';
    } else {
      mistakes++; streak = 0; AU.sfx('wrong', .9); if (admit) AU.sfx('knock1', .6); shake(1.4, .25);
      verdict = { admit, right, head: 'A mistake.', what: `${g.name} was ${admit ? 'let in' : 'turned away'}.`, why: admit ? WHY[g.kind] : 'The name was on the list, and nothing was wrong with the card.', tail: admit ? g.bad : 'All Meryton has heard about it since.' };
    }
    going = { g, admit, t: 0 }; phase = 'stamp'; T = 0; holdFor = right ? (admit ? 1.15 : 2.4) : 99;        // a mistake waits to be read
    if (mistakes >= 3) G.after(3.2, () => G.fail('By supper there were more guests than chairs. Sir William said it was a capital ball.'));
  }
  function walker(g, x, y, dir, moving, t, tall = 78, a = 1) {
    const flip = { E: 'W', W: 'E', SE: 'SW', SW: 'SE' };
    Guests.draw(g.walk, x, y, { tall, dir: g.faceless && !moving ? 'S' : dir, walk: g.faceless && !moving ? Math.floor(t * 8) / 6 + .01 : moving ? t * 1.7 : undefined, a });
    if (g.kind === 'damp') { for (let i = 0; i < 4; i++) { const k = (t * .9 + i * .27) % 1; rect(x - 9 + i * 6, y - 34 + k * 34, 1, 2.5, '#a8c4cc', .8 * (1 - k) * a); } ctx.save(); ctx.globalAlpha = .45 * a; ctx.fillStyle = '#9ab4bc'; ctx.beginPath(); ctx.ellipse(x, y + 1, 15, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  }

  const cfg = {
    id: 'ceremonies', title: 'The Master of Ceremonies', music: 'assembly', amb: 'murmur',
    tips: ['You are at the door of the ball. You decide who comes in.', 'Each guest hands you a card with a name on it. If the name is on your list, LET THEM IN. If it is not, TURN THEM AWAY.',
      'As the night goes on there will be more reasons to turn people away. Three mistakes, and the ball is spoiled.'],
    winText: 'Everybody who ought to be at the assembly was at the assembly. Very nearly.',
    composureBar: false, pauseAt: [W - 16, 3],
    score: { hi: false, marks: [1.5, .5], how: 'an evening without one mistake.',
      get: G => ({ v: mistakes + G.t / 10000, text: `${LINE.length} guests, ${mistakes ? mistakes + (mistakes > 1 ? ' mistakes' : ' mistake') : 'no mistakes'}, ${Math.round(G.t)} seconds` }) },
    near: () => `She had seen ${idx + 1} of ${LINE.length} guests.`,
    init(G) { G.dbg = at => (at !== undefined && (idx = at), { line: LINE, name: guest().name, idx, phase, ok: guest().ok, mistakes, n: LINE.length, right: verdict && verdict.right }); },
    update(G, dt) {
      T += dt; if (going) going.t += dt;
      if (phase === 'news') { if (T > .5 && tapped()) { phase = 'enter'; T = 0; AU.sfx('ui_tap', .5); } return; }
      if (phase === 'enter' && voicedGuest !== idx && T > .35) { voicedGuest = idx; const v = guest().vo; if (v) AU.say(v); }
      if (phase === 'enter' && T > .6) { phase = 'wait'; T = 0; }
      if (phase !== 'stamp' || mistakes >= 3) return;
      if (T > .5 && tapped()) T = Math.max(T, holdFor = Math.min(holdFor, T));
      if (T > holdFor + .15) {
        idx++; if (idx >= LINE.length) { idx = LINE.length - 1; phase = 'done'; G.win(); return; }
        verdict = null; T = 0; if (START.includes(idx)) { phase = 'news'; AU.sfx('page', .8); } else { phase = 'enter'; AU.sfx('creakstep', .3); }
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), g = guest(), n = ruleAt(idx), here = phase === 'enter' || phase === 'wait';
      if (IMG.mc_desk) ctx.drawImage(Live.get('mc_desk', t), 0, 0, W, H); else rect(0, 0, W, H, '#2a2018');
      // the hall: the next two waiting, the one in front of you, and the one who has just been answered on the way in or out
      const first = phase === 'stamp' || phase === 'done' ? idx + 1 : idx, k = phase === 'enter' ? ease(clamp(T / .55, 0, 1)) : 1, spots = [STAND, ...QUEUE, { x: 238, y: 206 }];
      for (let q = 2; q >= 0; q--) {
        const i = first + q; if (i >= LINE.length) continue; const to = phase === 'stamp' ? spots[q + 1] : spots[q], from = spots[Math.min(3, q + 1)], m = phase === 'enter' && k < 1, x = m ? lerp(from.x, to.x, k) : to.x, y = m ? lerp(from.y, to.y, k) : to.y;
        walker(LINE[i], x, y, m ? 'W' : q || phase === 'stamp' ? 'SW' : 'S', m, t + i, 78 - (STAND.y - y) * .5);
      }
      if (going && going.t < 1.5) {
        const u = going.t; if (going.admit) { const a = clamp(u / .85, 0, 1), b = clamp((u - .85) / .5, 0, 1); walker(going.g, lerp(STAND.x, DOOR.x, a), lerp(STAND.y, DOOR.y, a) - b * 10, b > 0 ? 'N' : 'W', true, t, 78 - b * 14, 1 - b * b); }
        else walker(going.g, lerp(STAND.x, 250, clamp(u / 1.1, 0, 1)), STAND.y + 4, 'E', true, t);
      }
      // the top of the page: how many, how many mistakes, and who is inside
      rect(0, 0, W, 31, '#0b0907', .86);
      txt('Guest ' + Math.min(idx + 1, LINE.length) + ' of ' + LINE.length, 6, 11, { size: 7.5, sc: true, color: '#d0c2a4' });
      txt('Mistakes', 104, 11, { size: 7.5, sc: true, color: mistakes ? '#ffb09a' : '#d0c2a4' });
      for (let i = 0; i < 3; i++) { const x = 146 + i * 12; rect(x, 4, 9, 9, '#1c150f'); ctx.save(); ctx.strokeStyle = 'rgba(201,164,106,.5)'; ctx.lineWidth = .75; ctx.strokeRect(x + .5, 4.5, 8, 8); if (i < mistakes) { ctx.strokeStyle = '#ff7a5c'; ctx.lineWidth = 1.75; ctx.beginPath(); ctx.moveTo(x + 2, 6); ctx.lineTo(x + 7, 11); ctx.moveTo(x + 7, 6); ctx.lineTo(x + 2, 11); ctx.stroke(); } ctx.restore(); }
      txt('Inside:', 6, 26, { size: 7, sc: true, color: DIM });
      inside.slice(-12).forEach((p, i) => { const x = 36 + i * 14.6; rect(x, 16.5, 13.5, 13.5, '#2a1d14'); ctx.save(); ctx.beginPath(); ctx.rect(x, 16.5, 13.5, 13.5); ctx.clip(); face(p, x - 3, 15.5, 19.5); ctx.restore(); });
      // the guest close to, and the card
      if (G.state !== 'intro' && phase !== 'news') {
        const a = phase === 'enter' ? clamp((T - .2) * 4, 0, 1) : phase === 'stamp' && T > holdFor ? 0 : 1; const talk = speaking(g.face);
        ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 6; rect(6, 36, 68, 68, '#241910'); ctx.shadowBlur = 0; ctx.beginPath(); ctx.rect(7, 37, 66, 66); ctx.clip(); face(g, 7, 37 + (AU.voice && AU.voice.id === g.vo ? Math.sin(t * 11) * .5 : 0), 66, 1, talk); ctx.restore();
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = 1; ctx.strokeRect(6.5, 36.5, 67, 67);
        ctx.translate(145, 60); ctx.rotate(-.025); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; paper(-66, -23, 132, 46); ctx.shadowColor = 'transparent';
        const sz = Math.min(14, 14 * 118 / measure(g.name, { size: 14, italic: true })); txt(g.name, 0, 3, { align: 'center', size: sz, italic: true, color: '#24160a', shadow: false });
        txt('begs to be admitted to the ball', 0, 15, { align: 'center', size: 6.5, italic: true, color: '#5a4630', shadow: false });
        if (g.kind === 'damp') {     // the wet has got into the paper, in stains one inside another, and is still coming out
          for (const [r, al] of [[34, .28], [28, .3], [18, .36]]) { ctx.save(); ctx.beginPath(); ctx.rect(20, -23, 46, 46); ctx.clip(); ctx.globalAlpha = a * al; ctx.fillStyle = '#3c4a44'; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const q = Math.PI + i / 14 * Math.PI / 2, rr = r * (1 + .06 * Math.sin(i * 1.1 + r) + .03 * Math.sin(i * 2.7)); ctx.lineTo(66 + Math.cos(q) * rr * 1.15, 23 + Math.sin(q) * rr); } ctx.lineTo(66, 23); ctx.fill(); ctx.restore(); }
          for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1; rect(46 + i * 7, 23 + q * q * 20, 1.5, 3, '#a8c4cc', (1 - q) * .9); }
        }
        ctx.restore();
        tag('\u201c' + g.words + '\u201d', 145, 98, { color: '#ffe8c0', a, size: Math.min(8.5, 8.5 * 126 / measure('\u201c' + g.words + '\u201d', { size: 8.5, italic: true })) });
      }
      // the list, and the reasons
      const by = 233; box(6, by, W - 12, 112, { fill: 'rgba(20,15,10,.94)' });
      txt('The list', 14, by + 11, { size: 8.5, sc: true, color: GOLD }); txt('Let in anybody named here', W - 14, by + 11, { align: 'right', size: 7.5, italic: true, color: '#b8d0a0' });
      const teach = G.teach && phase === 'wait' && idx < 2;
      LIST.forEach((nm, i) => { const x = [14, 82, 146][i % 3], y = by + 22 + Math.floor(i / 3) * 9.6; if (teach && nm === g.name) rect(x - 2, y - 7, measure(nm, { size: 7.4, italic: true }) + 4, 9.4, GOLD, .3 + .2 * Math.sin(t * 6)); txt(nm, x, y, { size: 7.4, italic: true, color: '#efe4cc' }); });
      rect(14, by + 56, W - 28, .5, GOLD, .5); txt('But turn them away if', 14, by + 66, { size: 8, sc: true, color: '#ffb09a' });
      for (let i = 0; i < 4; i++) { const y = by + 76 + i * 9; if (i < n) txt('\u2022 ' + RULES[i].text, 14, y, { size: 8.4, italic: true, color: INK }); }
      if (teach) { const on = LIST.includes(g.name); tag(on ? 'The name is on the list. Let them in.' : 'The name is not on the list. Turn them away.', W / 2, 227, { size: 9.5, color: '#ffe0a0' }); }
      if (G.state === 'play' && here) {
        if (button(BTN_YES, 'LET IN', { size: 11, border: '#8ac07a', color: '#dcf0cc' }) && phase === 'wait') judge(G, true);
        else if (button(BTN_NO, 'TURN AWAY', { size: 11, border: '#e08068', color: '#ffd8cc' }) && phase === 'wait') judge(G, false);
      }
      if (G.teach && phase === 'wait' && G.state === 'play' && T > .8) { const r = guest().ok ? BTN_YES : BTN_NO; coach('tap', r.x + r.w / 2, r.y + 12); }
      // the answer, where nobody could miss it
      if (phase === 'stamp' && verdict && T <= holdFor) {
        const v = verdict, a = clamp(T * 8, 0, 1), s = 1 + .5 * Math.pow(1 - a, 2), col = v.right ? '#a8dc90' : '#ff9a80';
        const l1 = wrap(v.what, 176, { size: 13, italic: true }), l2 = v.why ? wrap(v.why, 176, { size: 9.5, italic: true }) : [], l3 = v.tail ? wrap(v.tail, 176, { size: 9, italic: true }) : [], h = 34 + l1.length * 15 + l2.length * 12 + l3.length * 11 + (l3.length ? 4 : 0) + (v.right ? 0 : 15); let y = 112;
        ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#000'; ctx.shadowBlur = 14; rect(8, y, W - 16, h, v.right ? '#10180d' : '#210d09'); ctx.shadowBlur = 0; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.strokeRect(9.5, y + 1.5, W - 19, h - 3); ctx.restore();
        ctx.save(); ctx.translate(W / 2, y + 19); ctx.scale(s, s); txt((v.right ? '\u2713 ' : '\u2717 ') + v.head, 0, 0, { align: 'center', size: 15, sc: true, color: col, a }); ctx.restore(); y += 34;
        l1.forEach(l => { txt(l, W / 2, y, { align: 'center', size: 13, italic: true, color: '#fff4dc', a }); y += 15; }); l2.forEach(l => { txt(l, W / 2, y - 1, { align: 'center', size: 9.5, italic: true, color: col, a }); y += 12; }); if (l3.length) y += 3; l3.forEach(l => { txt(l, W / 2, y - 1, { align: 'center', size: 9, italic: true, color: '#e0d2b4', a }); y += 11; });
        if (!v.right && T > .5 && mistakes < 3) txt('Tap to go on', W / 2, y + 7, { align: 'center', size: 8, sc: true, color: '#d0c2a4', a: .6 + .4 * Math.sin(t * 5) });
      }
      // a new reason
      if (G.state === 'play' && phase === 'news') {
        const r = RULES[n - 1], ls = wrap(r.news, 168, { size: 12, italic: true }), a = clamp(T * 5, 0, 1), h = 62 + ls.length * 15, y = 116 - (1 - easeOut(a)) * 14; rect(0, 0, W, H, '#060403', .55 * a);
        ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#000'; ctx.shadowBlur = 12; paper(14, y, W - 28, h); ctx.restore();
        txt(idx ? 'A new reason' : 'Your orders', W / 2, y + 18, { align: 'center', size: 11, sc: true, color: '#8a2a1a', shadow: false, a }); ls.forEach((l, i) => txt(l, W / 2, y + 36 + i * 15, { align: 'center', size: 12, italic: true, color: '#24160a', shadow: false, a }));
        if (T > .5) txt('Tap to go on', W / 2, y + h - 10, { align: 'center', size: 8, sc: true, color: '#6a4a2a', shadow: false, a: .6 + .4 * Math.sin(t * 5) });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

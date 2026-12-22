// Bonus: The Master of Ceremonies. At the door of the Meryton assembly, check each guest's card
// against the Directions for the Door, and stamp ADMIT or NOT AT HOME.
// The guests, and who is not what they seem, are different every evening.
'use strict';
GAMES.ceremonies = onWin => {
  const LIST = ['Sir William Lucas', 'Miss Lucas', 'Mrs. Long', 'Mr. Bingley', 'Mr. Darcy', 'Miss Bingley', 'Mrs. Hurst',
    'Miss Kitty Bennet', 'Miss Lydia Bennet', 'Mr. Denny', 'Mr. Goulding', 'Mr. Philips'];
  const RULES = ['Admit only names on the Subscription List.', 'No card with a damp corner.', 'Nobody may come in twice.', 'The name must read the right way round.'];
  // listed guests: [face, what they say, voice, the name the wrong way round, that voice]
  const GUESTS = {
    'Sir William Lucas': ['SIRW', 'A very good evening to you! A very good evening!', 'g_door_sirw'],
    'Miss Lucas': ['CHAR', 'Good evening. Has my father come in?', 'g_door_char'],
    'Mrs. Long': ['LONG', 'Good evening. Is it very crowded?', 'g_door_long', 'Mrs. Gnol', 'g_door_gnol'],
    'Mr. Bingley': ['BINGLEY', 'Good evening! What a capital room!', 'g_door_bingley', 'Mr. Yelgnib', 'g_door_yelgnib'],
    'Mr. Darcy': ['DARCY', '...', null, 'Mr. Ycrad', null],
    'Miss Bingley': ['MISSB', 'I suppose this is the assembly.', 'g_door_missb'],
    'Mrs. Hurst': ['LOUISA', 'Good evening.', 'g_door_louisa', 'Mrs. Tsruh', 'g_door_tsruh'],
    'Miss Kitty Bennet': ['KITTY', 'Lydia has my ribbon!', 'g_door_kitty'],
    'Miss Lydia Bennet': ['LYDIA', 'La! Are the officers come?', 'g_door_lydia'],
    'Mr. Denny': ['t_officer', 'Good evening.', 'g_door_denny'],
    'Mr. Goulding': ['t_squire', 'Evening. Is there cards?', 'g_door_goulding', 'Mr. Gnidluog', 'g_door_gnidluog'],
    'Mr. Philips': ['t_attorney', 'Good evening, good evening.', 'g_door_philips', 'Mr. Spilihp', 'g_door_spilihp'],
  };
  // guests who are on nobody's list: [name, face, words, voice, line if admitted, line if refused]
  const UNLISTED = [
    ['Mr. Jones', 't_curate', 'I am the apothecary. I am sure I am expected.', 'g_door_jones', 'Mr. Jones was admitted, and spent the evening recommending a draught.', 'Mr. Jones went home to his gallipots.'],
    ['Mr. Smith', 't_squire', 'Do you not know me?', 'g_door_smith', 'Admitted. He was very complimentary about the floor.', 'He went away without a word. He had nothing to say them with.', true],
    ['Mr. Collins', 'COLLINS', 'I have the honour to be a clergyman of the Church of England.', 'g_door_collins', 'Mr. Collins was admitted, and introduced himself to Mr. Darcy.', 'Mr. Collins was turned away, and thanked you for it at some length.'],
  ];
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  const START = [0, 3, 6, 10];                                 // the guest at which each direction comes into force
  const ruleAt = i => START.filter(s => i >= s).length;        // how many are in force
  // one evening: every direction is broken soon after it is given out, and never by the same people twice running
  function evening() {
    const names = shuffle(Object.keys(GUESTS)), un = shuffle(UNLISTED), seen = [];
    const back = pick(Object.keys(GUESTS).filter(n => GUESTS[n][3]));
    const real = () => { const i = names.findIndex(n => n !== back), n = names.splice(i, 1)[0], g = GUESTS[n]; seen.push(n); return { name: n, face: g[0], words: g[1], vo: g[2] }; };
    const stranger = () => { const u = un.pop(); return { name: u[0], face: u[1], words: u[2], vo: u[3], kind: 'unlisted', bad: u[4], no: u[5], faceless: u[6] }; };
    const damp = () => { const n = names.splice(names.findIndex(n => n !== back), 1)[0], g = GUESTS[n]; return { name: n, face: g[0], words: g[1], vo: g[2], kind: 'damp', bad: pick(['Admitted. It left wet footprints all the way to the card-room.', 'Admitted. It stood by the fire all evening, and did not dry.']), no: 'It went back down the steps, dripping.' }; };
    const twice = () => { const n = pick(seen), g = GUESTS[n]; return { name: n, face: g[0], words: g[1], vo: g[2], kind: 'twice', mirror: true, bad: `There was now one ${n} too many. Neither would give way to the other.`, no: `${n} was already inside, and said so, from inside.` }; };
    const reversed = () => { const g = GUESTS[back]; return { name: g[3], face: g[0], words: g[1], vo: g[4], kind: 'reversed', mirror: true, bad: back === 'Mr. Bingley' ? 'Admitted. Mr. Bingley danced with him twice.' : 'Admitted, and danced every dance beautifully, from the end to the beginning.', no: 'They went back the way they came, which was the wrong way.' }; };
    return [real(), ...shuffle([real, stranger]).map(f => f()), ...shuffle([real, damp, real]).map(f => f()),
      real(), ...shuffle([twice, real, stranger]).map(f => f()), ...shuffle([reversed, real, pick([damp, twice]), real]).map(f => f())];
  }
  const LINE = evening();
  let idx = 0, inside = [], mistakes = 0, streak = 0, phase = 'enter', T = 0, verdict = null, msg = '', holdFor = 1;
  let voicedGuest = -1;
  // somebody who was turned away the first time is not coming in twice
  const okay = g => !g.kind || (g.kind === 'twice' && !inside.some(p => p.name === g.name));
  const guest = () => { const g = LINE[Math.min(idx, LINE.length - 1)]; return { ...g, ok: okay(g) }; };
  const BTN_YES = { x: 12, y: 344, w: 92, h: 26 }, BTN_NO = { x: W - 104, y: 344, w: 92, h: 26 };
  function face(g, x, y, sz, a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    if (g.mirror) { ctx.translate(x + sz, y); ctx.scale(-1, 1); x = 0; y = 0; }
    const pim = IMG['port/' + g.face + '_rest'] || IMG['port/' + g.face];
    if (pim) ctx.drawImage(pim, x, y, sz, sz); else if (IMG[g.face]) { ctx.imageSmoothingEnabled = false; ctx.drawImage(IMG[g.face], x, y, sz, sz); }
    if (g.faceless) { ctx.fillStyle = '#c8b8a0'; ctx.beginPath(); ctx.ellipse(x + sz * .5, y + sz * .47, sz * .17, sz * .21, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  function judge(G, admit) {
    const g = guest(), right = admit === g.ok;
    if (admit) inside.push(g);
    if (right) {
      msg = admit ? 'Admitted.' : g.no; streak++;
      AU.sfx(admit ? 'ui_good' : 'doorshut', .5, admit ? .9 + Math.min(streak, 10) * .03 : 1);
      if (streak === 5) pop('Sir William says you were born to it.', W / 2, 200, GOLD);
      if (streak === 10) pop('St. James\u2019s itself is not better kept.', W / 2, 200, GOLD);
    } else {
      mistakes++; streak = 0; AU.sfx('ui_bad', .6); if (admit) AU.sfx('knock1', .6);
      msg = admit ? g.bad || 'Admitted.' : `${g.name} was turned away, and has been telling everybody since.`;
    }
    G.learned(); verdict = { admit, right }; phase = 'stamp'; T = 0; AU.sfx('knock1', .45, 1.5); shake(1, .12);
    holdFor = right ? (admit ? .9 : 2) : 2.8; // long enough to read; a tap moves it on
    if (mistakes >= 3) G.after(1.8, () => G.fail('By supper there were more guests than chairs. Sir William said it was a capital ball.'));
  }

  const cfg = {
    id: 'ceremonies', title: 'The Master of Ceremonies', music: 'assembly', amb: 'murmur',
    tips: ['You keep the door of the Meryton assembly. Each guest shows a card. Check it against the DIRECTIONS and the LIST on the desk.',
      'Stamp ADMIT or NOT AT HOME. Take your time. A new direction is added as the evening goes on.'],
    winText: 'Everybody who ought to be at the assembly was at the assembly. Very nearly.',
    composureBar: false, pauseAt: [90, 4],
    score: { hi: false, marks: [1.5, .5], how: 'an evening without one mistake.',
      get: G => ({ v: mistakes + G.t / 10000, text: `${LINE.length} guests, ${mistakes ? mistakes + (mistakes > 1 ? ' mistakes' : ' mistake') : 'no mistakes'}, ${Math.round(G.t)} seconds` }) },
    near: () => `She had seen ${idx + 1} of ${LINE.length} guests.`,
    init(G) { G.dbg = at => (at !== undefined && (idx = at), { line: LINE, name: guest().name, idx, phase, ok: guest().ok, mistakes, n: LINE.length}); },
    update(G, dt) {
      T += dt;
      if (phase === 'enter' && voicedGuest !== idx && T > .15) { voicedGuest = idx; const v = guest().vo; if (v) AU.say(v); }
      if (phase === 'enter' && T > .45) { phase = 'wait'; T = 0; if (idx && START.includes(idx)) AU.sfx('page', .7); }
      if (phase !== 'stamp' || mistakes >= 3) return;
      if (T > .45 && T < holdFor && tapped()) T = holdFor;
      if (T > holdFor + .4) { // once they have left the doorway
        idx++;
        if (idx >= LINE.length) { phase = 'done'; G.win(); return; }
        phase = 'enter'; T = 0; verdict = null; AU.sfx('creakstep', .3);
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), g = guest();
      if (IMG.mc_desk) ctx.drawImage(Live.get('mc_desk', t), 0, 0, W, H); else rect(0, 0, W, H, '#2a2018');
      // who is inside already
      rect(0, 0, W, 34, '#0b0907', .8);
      txt('Guest ' + Math.min(idx + 1, LINE.length) + ' of ' + LINE.length, 6, 11, { size: 7, sc: true, color: DIM });
      for (let i = 0; i < 3; i++) rect(W - 40 + i * 12, 6, 9, 4, i < mistakes ? '#c0503c' : 'rgba(239,228,204,.25)');
      txt('Mistakes', W - 46, 11, { align: 'right', size: 6.5, sc: true, color: '#d0c2a4' });
      txt('Inside:', 6, 27, { size: 6.5, sc: true, color: DIM });
      inside.slice(-13).forEach((p, i) => { face(p, 36 + i * 13.5, 18, 12); });
      // the guest in the doorway
      const a = phase === 'enter' ? clamp(T / .45, 0, 1) : phase === 'stamp' && T > holdFor && mistakes < 3 ? clamp(1 - (T - holdFor) / .4, 0, 1) : 1;
      if (G.state !== 'intro') {
        rect(W / 2 - 41, 41, 82, 82, '#1a120c', a); face(g, W / 2 - 40, 42, 80, a);
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.strokeRect(W / 2 - 40.5, 41.5, 81, 81); ctx.restore();
        tag('\u201c' + g.words + '\u201d', W / 2, 136, { color: '#f0e0c0', a });
        // the calling card
        ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 170); ctx.rotate(-.03);
        ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; paper(-66, -24, 132, 50); ctx.restore();
        ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 170); ctx.rotate(-.03);
        txt(g.name, 0, 2, { align: 'center', size: 12, italic: true, color: '#24160a', shadow: false });
        txt('requests the honour of admission', 0, 15, { align: 'center', size: 6, italic: true, color: '#5a4630', shadow: false });
        if (g.kind === 'damp') {
          const dg = ctx.createRadialGradient(60, 20, 0, 60, 20, 26); dg.addColorStop(0, 'rgba(40,46,40,.75)'); dg.addColorStop(1, 'rgba(40,46,40,0)');
          ctx.fillStyle = dg; ctx.fillRect(34, -6, 31.5, 31.5); rect(56, 26, 1.5, 3 + Math.sin(t * 2) * 2, 'rgba(60,70,60,.7)');
        }
        if (verdict && phase === 'stamp') {
          const k = clamp(T * 7, 0, 1); ctx.rotate(-.18); ctx.globalAlpha *= k; ctx.scale(2 - k, 2 - k);
          ctx.strokeStyle = verdict.admit ? '#2e6a3a' : '#9a2a2a'; ctx.lineWidth = 1.5; ctx.strokeRect(-46, -10, 92, 18);
          txt(verdict.admit ? 'ADMITTED' : 'NOT AT HOME', 0, 3, { align: 'center', size: 10, sc: true, color: verdict.admit ? '#2e6a3a' : '#9a2a2a', shadow: false });
        }
        ctx.restore();
      }
      // the directions
      box(8, 202, W - 16, 136, { fill: 'rgba(20,15,10,.92)' });
      txt('Directions for the Door', 16, 215, { size: 8.5, sc: true, color: GOLD });
      for (let i = 0; i < ruleAt(idx); i++) {
        const fresh = i > 0 && idx === START[i] && phase !== 'stamp', y = 227 + i * 10.5;
        if (fresh) rect(12, y - 8, W - 24, 11, GOLD, .16 + .1 * Math.sin(t * 6));
        txt((i + 1) + '. ' + RULES[i], 16, y, { size: 8.2, italic: true, color: fresh ? '#ffe0a0' : INK });
      }
      rect(16, 263.5, W - 32, .5, GOLD, .5);
      txt('The Subscription List', W / 2, 273, { align: 'center', size: 7.5, sc: true, color: GOLD });
      LIST.forEach((n, i) => txt(n, i % 2 ? W / 2 + 8 : 18, 283 + (i >> 1) * 9.7, { size: 8.2, italic: true, color: '#e0d2b4' }));
      if (phase === 'stamp' && msg) {
        const ls = wrap(msg, 186, { size: 9, italic: true });
        rect(8, 296 - ls.length * 6, W - 16, ls.length * 12 + 8, '#0b0907', .95);
        ls.forEach((l, i) => txt(l, W / 2, 306 - ls.length * 6 + i * 12, { align: 'center', size: 9, italic: true, color: verdict && !verdict.right ? '#f0a888' : '#f0e0c0' }));
      }
      if (G.state === 'play' && phase === 'wait' ) {
        if (button(BTN_YES, 'ADMIT', { size: 10, border: '#7aa070' })) judge(G, true);
        else if (button(BTN_NO, 'NOT AT HOME', { size: 9, border: '#c07060' })) judge(G, false);
      }
      if (G.teach && phase === 'wait' && G.state === 'play' && T > 1.2) { const r = guest().ok ? BTN_YES : BTN_NO; coach('tap', r.x + r.w / 2, r.y + 12); }
    }
  };
  return MiniGame(cfg, onWin);
};

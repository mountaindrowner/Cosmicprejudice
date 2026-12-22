// Bonus: The Master of Ceremonies. At the door of the Meryton assembly, check each guest's card
// against the Directions for the Door, and stamp ADMIT or NOT AT HOME. No hurry. Mind the rules.
'use strict';
GAMES.ceremonies = onWin => {
  const LIST = ['Sir William Lucas', 'Miss Lucas', 'Mrs. Long', 'Mr. Bingley', 'Mr. Darcy', 'Miss Bingley', 'Mrs. Hurst',
    'Miss Kitty Bennet', 'Miss Lydia Bennet', 'Mr. Denny', 'Mr. Goulding', 'Mr. Philips'];
  const RULES = ['Admit only names on the Subscription List.', 'No card with a damp corner.', 'Nobody may come in twice.', 'The name must read the right way round.'];
  // [name on card, face, words, ok?, rule broken (0-3) or -1, line if wrongly admitted, extras]
  const G0 = [
    ['Sir William Lucas', 'SIRW', 'A very good evening to you! A very good evening!', true],
    ['Mrs. Long', 'LONG', 'Good evening. Is it very crowded?', true],
    ['Mr. Jones', 't_curate', 'I am the apothecary. I am sure I am expected.', false, 0, 'Mr. Jones was admitted, and spent the evening recommending a draught.'],
    ['Miss Lucas', 'CHAR', 'Good evening. Has my father come in?', true],
    ['Mr. Bingley', 'BINGLEY', 'Good evening! What a capital room!', true],
    ['Mr. Denny', 't_officer', 'Good evening.', false, 1, 'Admitted. It left wet footprints all the way to the card-room.', { damp: true }],
    ['Miss Bingley', 'MISSB', 'I suppose this is the assembly.', true],
    ['Mr. Smith', 't_squire', 'Do you not know me?', false, 0, 'Admitted. He was very complimentary about the floor.', { faceless: true }],
    ['Mr. Darcy', 'DARCY', '...', true],
    ['Mrs. Long', 'LONG', 'Good evening. Is it very crowded?', false, 2, 'There were now two Mrs. Longs. Neither would give way to the other.', { mirror: true }],
    ['Mrs. Hurst', 'LOUISA', 'Good evening.', true],
    ['Mr. Goulding', 't_squire', 'Evening. Is there cards?', true],
    ['Miss Kitty Bennet', 'KITTY', 'Lydia has my ribbon!', true],
    ['Mr. Yelgnib', 'BINGLEY', 'Good evening! What a capital room!', false, 3, 'Admitted. Mr. Bingley danced with him twice.', { mirror: true }],
    ['Miss Lydia Bennet', 'LYDIA', 'La! Are the officers come?', true],
    ['Mr. Collins', 'COLLINS', 'I have the honour to be a clergyman of the Church of England.', false, 0, 'Mr. Collins was admitted, and introduced himself to Mr. Darcy.'],
    ['Mr. Philips', 't_attorney', 'Good evening, good evening.', true],
  ];
  const RIGHT_NO = {
    'Mr. Jones': 'Mr. Jones went home to his gallipots.', 'Mr. Denny': 'It went back down the steps, dripping.',
    'Mr. Smith': 'He went away without a word. He had nothing to say them with.', 'Mrs. Long': 'Mrs. Long was already inside, and said so, from inside.',
    'Mr. Yelgnib': 'He went back the way he came, which was the wrong way.', 'Mr. Collins': 'Mr. Collins was turned away, and thanked you for it at some length.',
  };
  const ruleAt = i => i < 4 ? 1 : i < 8 ? 2 : i < 12 ? 3 : 4; // how many rules are in force
  let idx = 0, inside = [], mistakes = 0, phase = 'enter', T = 0, verdict = null, msg = '', showList = false, newRule = 1;
  // who says what at the door (index into G0); the second Mrs. Long says it exactly as the first did, and Mr. Yelgnib says it backwards
  const DOOR_VO = ['g_door_sirw', 'g_door_long', 'g_door_jones', 'g_door_char', 'g_door_bingley', 'g_door_denny', 'g_door_missb', 'g_door_smith', null,
    'g_door_long', 'g_door_louisa', 'g_door_goulding', 'g_door_kitty', 'g_door_yelgnib', 'g_door_lydia', 'g_door_collins', 'g_door_philips'];
  let voicedGuest = -1;
  const guest = () => { const g = G0[Math.min(idx, G0.length - 1)]; return { name: g[0], face: g[1], words: g[2], ok: g[3], rule: g[4], bad: g[5], ...(g[6] || {}) }; };
  const BTN_YES = { x: 12, y: 344, w: 92, h: 26 }, BTN_NO = { x: W - 104, y: 344, w: 92, h: 26 }, BTN_LIST = { x: W - 62, y: 214, w: 54, h: 14 };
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
    if (right) { msg = admit ? 'Admitted.' : (RIGHT_NO[g.name] || 'Not at home.'); AU.sfx(admit ? 'ui_good' : 'doorshut', .5); }
    else {
      mistakes++; AU.sfx('ui_bad', .6); if (admit) AU.sfx('knock1', .6);
      msg = admit ? g.bad : `${g.name} was turned away, and has been telling everybody since.`;
    }
    verdict = { admit, right }; phase = 'stamp'; T = 0;
    if (mistakes >= 3) setTimeout(() => G.fail('By supper there were more guests than chairs. Sir William said it was a capital ball.'), 1600);
  }

  const cfg = {
    id: 'ceremonies', title: 'The Master of Ceremonies', music: 'assembly', amb: 'murmur',
    tips: ['You keep the door of the Meryton assembly. Each guest shows a card. Check it against the DIRECTIONS on the desk.',
      'Stamp ADMIT or NOT AT HOME. There is no hurry. A new direction is added as the evening goes on.'],
    winText: 'Everybody who ought to be at the assembly was at the assembly. Very nearly.',
    composureBar: false, winHold: 3.6,
    init(G) { G.dbg = () => ({ idx, phase, ok: guest().ok, mistakes, n: G0.length, showList }); },
    update(G, dt) {
      T += dt;
      if (showList) { if (tapped()) showList = false; return; }
      if (phase === 'enter' && voicedGuest !== idx && T > .15) { voicedGuest = idx; const v = DOOR_VO[idx]; if (v) AU.say(v); }
      if (phase === 'enter' && T > .6) { phase = 'wait'; T = 0; if (ruleAt(idx) > newRule - 0 && idx > 0 && [4, 8, 12].includes(idx)) { newRule = ruleAt(idx); AU.sfx('page', .7); } }
      if (phase === 'stamp' && T > 2.4 && mistakes < 3) {
        idx++;
        if (idx >= G0.length) { phase = 'done'; G.win(); return; }
        phase = 'enter'; T = 0; verdict = null; AU.sfx('creakstep', .3);
      }
    },
    draw(G) {
      const t = G.t + (G.state === 'intro' ? G.st : 0), g = guest();
      if (IMG.mc_desk) ctx.drawImage(IMG.mc_desk, 0, 0, W, H); else rect(0, 0, W, H, '#2a2018');
      // who is inside already
      rect(0, 0, W, 34, '#0b0907', .8);
      txt('Guest ' + Math.min(idx + 1, G0.length) + ' of ' + G0.length, 6, 11, { size: 7, sc: true, color: DIM });
      for (let i = 0; i < 3; i++) rect(W - 40 + i * 12, 6, 9, 4, i < mistakes ? '#c0503c' : 'rgba(239,228,204,.25)');
      txt('Mistakes', W - 46, 11, { align: 'right', size: 6.5, sc: true, color: DIM });
      txt('Inside:', 6, 27, { size: 6.5, sc: true, color: DIM });
      inside.slice(-13).forEach((p, i) => { face(p, 36 + i * 13.5, 18, 12); });
      // the guest in the doorway
      const a = phase === 'enter' ? clamp(T / .6, 0, 1) : phase === 'stamp' && T > 1.8 ? clamp(1 - (T - 1.8) / .6, 0, 1) : 1;
      if (G.state !== 'intro') {
        rect(W / 2 - 41, 41, 82, 82, '#1a120c', a); face(g, W / 2 - 40, 42, 80, a);
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = GOLD; ctx.lineWidth = .75; ctx.strokeRect(W / 2 - 40.5, 41.5, 81, 81); ctx.restore();
        txt('\u201c' + g.words + '\u201d', W / 2, 136, { align: 'center', size: 8.5, italic: true, color: '#f0e0c0', a, halo: true });
        // the calling card
        ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 170); ctx.rotate(-.03);
        ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; paper(-66, -24, 132, 50); ctx.restore();
        ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 170); ctx.rotate(-.03);
        txt(g.name, 0, 2, { align: 'center', size: 12, italic: true, color: '#24160a', shadow: false });
        txt('requests the honour of admission', 0, 15, { align: 'center', size: 6, italic: true, color: '#5a4630', shadow: false });
        if (g.damp) {
          const dg = ctx.createRadialGradient(60, 20, 0, 60, 20, 26); dg.addColorStop(0, 'rgba(40,46,40,.75)'); dg.addColorStop(1, 'rgba(40,46,40,0)');
          ctx.fillStyle = dg; ctx.fillRect(34, -6, 32, 32); rect(56, 26, 1.5, 3 + Math.sin(t * 2) * 2, 'rgba(60,70,60,.7)');
        }
        if (verdict && phase === 'stamp') {
          const k = clamp(T * 5, 0, 1); ctx.rotate(-.18); ctx.globalAlpha *= k;
          ctx.strokeStyle = verdict.admit ? '#2e6a3a' : '#9a2a2a'; ctx.lineWidth = 1.5; ctx.strokeRect(-46, -10, 92, 18);
          txt(verdict.admit ? 'ADMITTED' : 'NOT AT HOME', 0, 3, { align: 'center', size: 10, sc: true, color: verdict.admit ? '#2e6a3a' : '#9a2a2a', shadow: false });
        }
        ctx.restore();
      }
      // the directions
      box(8, 206, W - 16, 128, { fill: 'rgba(20,15,10,.9)' });
      txt('Directions for the Door', 16, 220, { size: 8.5, sc: true, color: GOLD });
      if (button(BTN_LIST, 'THE LIST', { size: 6.5 })) showList = true;
      let y = 236;
      for (let i = 0; i < ruleAt(idx); i++) {
        const fresh = i === ruleAt(idx) - 1 && i > 0 && phase !== 'stamp' && idx % 4 === 0;
        const ls = wrap((i + 1) + '. ' + RULES[i], W - 40, { size: 8, italic: true });
        ls.forEach(l => { txt(l, 18, y, { size: 8, italic: true, color: fresh ? '#f8d890' : INK, a: fresh ? .7 + .3 * Math.sin(t * 6) : 1 }); y += 11; });
        y += 2;
      }
      if (phase === 'stamp' && msg) {
        const ls = wrap(msg, 186, { size: 9, italic: true });
        rect(8, 296 - ls.length * 6, W - 16, ls.length * 12 + 8, '#0b0907', .85);
        ls.forEach((l, i) => txt(l, W / 2, 306 - ls.length * 6 + i * 12, { align: 'center', size: 9, italic: true, color: verdict && !verdict.right ? '#f0a888' : '#f0e0c0' }));
      }
      if (G.state === 'play' && phase === 'wait' && !showList) {
        if (button(BTN_YES, 'ADMIT', { size: 10, border: '#7aa070' })) judge(G, true);
        else if (button(BTN_NO, 'NOT AT HOME', { size: 9, border: '#c07060' })) judge(G, false);
      }
      if (showList) {
        rect(0, 0, W, H, '#000', .6); paper(20, 50, W - 40, 250);
        txt('The Subscription List', W / 2, 72, { align: 'center', size: 10, sc: true, color: '#3a2410', shadow: false });
        LIST.forEach((n, i) => txt(n, W / 2, 94 + i * 16, { align: 'center', size: 9.5, italic: true, color: '#24160a', shadow: false }));
        txt('Tap to put it away', W / 2, 292, { align: 'center', size: 7, italic: true, color: '#6a5030', shadow: false });
      }
    }
  };
  return MiniGame(cfg, onWin);
};

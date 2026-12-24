// next_front.js: only for next.html, the page on which Chapters XI to XV are tried before they join the rest. The game itself does not load it.
'use strict';
{ // only what these five chapters use is loaded
  const want = ['title', 'k_drawer', 'cast_36', 'cast_44', 'cast_52', 'cast_62', 'cast_80', 'mn_table', 'mn_hand', 'mn_fan', 'mn_slip', 'mn_window', 'mn_arm', 'mn_lake', 'pn_window', 'pl_hand_l', 'pl_hand_r', 'se_street', 'se_wall', 'se_house',
    'fi_trout', 'fi_trout2', 'fi_hat', 'fi_odd', 'fi_house', 'fi_shore', 'fi_bank', 'fi_gard', 'run_reeds0', 'run_reeds1', 'run_eye', 'so_salt', 'so_fish1', 'g_place', 'chair_empty', 'eliz_seated', 'sash_sky', 'sash_elm', 'gr_bell', 'gr_cup', 'teapot', 'lu_spoon', 'lm_lamp', 'k_reel', 'k_meadow', 'k_ceremonies', 'k_yesmama', 'k_teacoffee', 'k_everybody', 'rl_shoe', 'kitchen_top', 'run_reedarm', 'i_letter',
    'rosings_room', 'rosings_table', 'i_lake', 'i_slip', 'i_music_r', 'hs_grove', 'hunsford_e', 'hunsford_b', 'i_pane', 'i_pane2', 'i_pane3', 'i_dletter', 'i_plan', 'i_back', 'longbourn_drawing', 'library', 'longbourn_breakfast', 'lb_hand', 'i_sea', 'i_yellow', 'i_fishes',
    'pemberley', 'pem_hall', 'pem_door', 'pem_breakfast', 'i_bread', 'i_gallery', 'pem_music', 'i_music', 'i_fly', 'pw_uncle', 'pw_aunt', 'pw_darcy', 'pw_hat', 'pw_shore', 'i_smile', 'i_smile2', 'k_manners', 'k_pane', 'k_plan', 'k_sea', 'k_fishing'];
  DATA.scenes = want; DATA.sprites = []; DATA.ports = ['ELIZ', 'DARCY', 'KITTY', 'LYDIA', 'LADYC', 'COLLINS', 'ANNE', 'CHAR', 'JANE', 'MRB', 'MRSG', 'REYN', 'GEORG', 'GARD'];
  DATA.script.game_lines = {}; GAME_LIST.length = 0; FLOW.splice(0, cardStep(10)); // the ten chapters before are not on this page
  GAME_LIST.push(['manners', 'XI', 'Manners at Rosings'], ['pane', 'XII', 'The Pane'], ['plan', 'XIII', 'The Third Sheet'], ['sea', 'XIV', 'The Sea Stood Up'], ['fishing', 'XV', 'Mr. Gardiner Goes Fishing']);
  GAME_IDS.length = 0; GAME_IDS.push(...GAME_LIST.map(g => g[0]));
}
Title = function (open) {
  let t = 0, sub = open || null; AU.music('title'); AU.ambience('wind', .5);
  const foot = back => { const mu = STORE.getItem('tnso_mute') === '1'; if (back && button({ x: 14, y: 349, w: 84, h: 28 }, 'BACK', { size: 12, color: '#d0c2a4' })) { sub = null; return; } if (smallButton({ x: back ? W - 98 : W / 2 - 42, y: 351, w: 84, h: 24 }, mu ? 'SOUND: OFF' : 'SOUND: ON', 10.5)) AU.setMuted(!mu); };
  return { update(dt) { t += dt; }, draw() {
    drawScene('title', t); rect(0, 0, W, H, '#0b0907', .62);
    txt('Things Not Spoken Of', W / 2, 36, { align: 'center', size: 20, italic: true, color: INK });
    if (sub === 'games') {
      txt('The games by themselves', W / 2, 56, { align: 'center', size: 13, italic: true, color: GOLD });
      GAME_LIST.forEach(([id, n, name], i) => { const y = 74 + i * 48, b = BEST.get(id); if (button({ x: 14, y, w: W - 28, h: 40 }, '', {})) { AU.unlock(); playFree(id); } txt(n, 34, y + 25, { align: 'center', size: 13, sc: true, color: GOLD }); txt(name, 52, y + 25, { size: Math.min(14, 14 * 112 / measure(name, { size: 14 })) }); candleRow(W - 42, y + 14, b ? b.n : 0, 3); });
      foot(true); drawPost(); return;
    }
    txt('Chapters XI to XV', W / 2, 54, { align: 'center', size: 13, sc: true, color: GOLD });
    const at = SAVE.read(), has = at.step > 0; let y = 66;
    if (has) { const c = chapterOf(at.step); if (button({ x: 14, y, w: W - 28, h: 34 }, 'CONTINUE CHAPTER ' + ROMAN[c], { size: 13, pulse: true })) { AU.unlock(); go(() => stepMode(at.step, at.line)); } y += 41; }
    for (let c = 10; c < 15; c++) { const r = { x: 14, y, w: W - 28, h: 33 }, name = CHAPTERS[c].title; if (button(r, '', { pulse: !has && c === 10 })) { AU.unlock(); startAsk(cardStep(c)); } txt(ROMAN[c], 34, y + 21.5, { align: 'center', size: 13, sc: true, color: GOLD }); txt(name, 52, y + 21.5, { size: Math.min(14, 14 * 144 / measure(name, { size: 14 })) }); y += 38; }
    if (button({ x: 14, y: y + 4, w: W - 28, h: 30 }, 'ONLY THE GAMES', { size: 12.5 })) sub = 'games'; y += 50;
    if (!has) even('Nobody has a voice yet. The lines are to be read.', 190, { size: 12, italic: true }).forEach((l, i) => txt(l, W / 2, y + i * 14, { align: 'center', size: 12, italic: true, color: '#d0c2a4' }));
    foot(false); drawPost();
  } };
};
End = function () {
  let t = 0; AU.music('night'); AU.ambience('none');
  return { update(dt) { t += dt; }, draw() {
    drawScene('pemberley', t * .5, { at: t }); rect(0, 0, W, H, '#0b0907', .6); const a = clamp(t * .5, 0, 1);
    txt('End of the', W / 2, 130, { align: 'center', size: 15, italic: true, color: INK, a }); txt('Fifteenth Chapter', W / 2, 158, { align: 'center', size: 25, italic: true, color: INK, a }); rect(W / 2 - 26, 172, 52, .6, GOLD, a * .7);
    txt('Volume the Second goes on.', W / 2, 196, { align: 'center', size: 13, italic: true, color: '#d8c8a8', a }); drawPost();
    if (t > 2.5 && button({ x: W / 2 - 70, y: 300, w: 140, h: 34 }, 'TO THE TITLE', { size: 14, pulse: true })) go(Title);
  } };
};

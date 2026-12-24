// next_front.js: only for next.html, the page on which the games of Chapters XI to XV are tried before their chapters are made. The game itself does not load it.
'use strict';
{ // only what these five games use is loaded
  const want = ['title', 'k_drawer', 'cast_36', 'cast_44', 'cast_52', 'cast_62', 'cast_80', 'mn_table', 'mn_hand', 'mn_fan', 'mn_slip', 'mn_window', 'mn_arm', 'mn_lake', 'pn_window', 'pl_hand_l', 'pl_hand_r', 'se_street', 'se_wall', 'se_house',
    'fi_trout', 'fi_trout2', 'fi_hat', 'fi_odd', 'fi_house', 'fi_shore', 'fi_bank', 'fi_gard', 'run_reeds0', 'run_reeds1', 'run_eye', 'so_salt', 'so_fish1', 'g_place', 'chair_empty', 'eliz_seated', 'sash_sky', 'sash_elm', 'gr_bell', 'gr_cup', 'teapot', 'lu_spoon', 'lm_lamp', 'k_reel', 'k_meadow', 'k_ceremonies', 'k_yesmama', 'k_teacoffee', 'k_everybody', 'rl_shoe', 'kitchen_top', 'run_reedarm', 'i_letter', 'phaeton'];
  DATA.scenes = want; DATA.sprites = []; DATA.ports = ['ELIZ', 'DARCY', 'KITTY', 'LYDIA', 'LADYC', 'COLLINS'];
  DATA.script.game_lines = {}; GAME_LIST.length = 0;
  GAME_LIST.push(['manners', 'XI', 'Manners at Rosings'], ['pane', 'XII', 'The Pane'], ['plan', 'XIII', 'The Third Sheet'], ['sea', 'XIV', 'The Sea Stood Up'], ['fishing', 'XV', 'Mr. Gardiner Goes Fishing']);
  GAME_IDS.length = 0; GAME_IDS.push(...GAME_LIST.map(g => g[0]));
}
Title = function () {
  let t = 0; AU.music('title'); AU.ambience('wind', .5);
  return { update(dt) { t += dt; }, draw() {
    drawScene('title', t); rect(0, 0, W, H, '#0b0907', .62); FREE = true;
    txt('Things Not Spoken Of', W / 2, 40, { align: 'center', size: 20, italic: true, color: INK });
    txt('Five new games to try', W / 2, 58, { align: 'center', size: 13, italic: true, color: GOLD });
    GAME_LIST.forEach(([id, n, name], i) => { const y = 74 + i * 46, b = BEST.get(id); if (button({ x: 14, y, w: W - 28, h: 38 }, '', {})) playFree(id); txt(n, 34, y + 24, { align: 'center', size: 13, sc: true, color: GOLD }); txt(name, 52, y + 24, { size: Math.min(14, 14 * 112 / measure(name, { size: 14 })) }); candleRow(W - 42, y + 13, b ? b.n : 0, 3); });
    even('Chapters XI to XV are still to come. Nobody has a voice yet.', 180, { size: 12, italic: true }).forEach((l, i) => txt(l, W / 2, 320 + i * 15, { align: 'center', size: 12, italic: true, color: '#d0c2a4' }));
    const mu = STORE.getItem('tnso_mute') === '1'; if (smallButton({ x: W / 2 - 40, y: 350, w: 80, h: 24 }, mu ? 'SOUND: OFF' : 'SOUND: ON', 10)) AU.setMuted(!mu);
  } };
};

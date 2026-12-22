// main.js: loading, the main loop
'use strict';
(async function boot() {
  let prog = 0, total = 1, started = false, loaded = false, loadedAt = 0;
  const loader = {
    update() { },
    draw() {
      rect(0, 0, W, H, '#0b0907');
      if (loaded) { ctx.save(); ctx.globalAlpha = clamp((TIME - loadedAt) * .4, 0, 1) * .3; drawScene('title', TIME * .5, { at: TIME }); ctx.restore(); }
      txt('Things Not Spoken Of', W / 2, H / 2 - 16, { align: 'center', size: 13, italic: true, color: INK, shadow: false });
      rect(W / 2 - 50, H / 2, 100, 1, 'rgba(201,164,106,.25)');
      rect(W / 2 - 50, H / 2, 100 * prog / total, 1, GOLD);
      if (loaded) txt('Tap to begin', W / 2, H / 2 + 24, { align: 'center', size: 9, sc: true, color: GOLD, a: .5 + .5 * Math.sin(TIME * 4), shadow: false });
      else txt('A candle is being lit...', W / 2, H / 2 + 20, { align: 'center', size: 7.5, italic: true, color: DIM, shadow: false });
      drawPost();
    }
  };
  MODE = loader;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; TIME += dt;
    try {
      MODE.update(dt);
      beginFrame(); clipFrame();
      MODE.draw(dt);
      ctx.restore();
    } catch (e) { console.error(e); }
    fxUpdate(dt); inputEndFrame(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // a game waits if the player looks away
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (MODE.pause) MODE.pause(); AU.AC.suspend(); } else if (AU.used) AU.unlock(); });

  try { await document.fonts.load('10px Fell'); await document.fonts.load('italic 10px Fell'); await document.fonts.load('10px FellSC'); } catch (e) { }
  const imgs = [];
  for (const n of DATA.scenes.concat(DATA.sprites)) imgs.push([n, `assets/img/${n}.png`]);
  for (const ch of DATA.ports) {
    imgs.push(['port/' + ch, `assets/port/${ch}.png`]);
    for (const v of VIS_ORDER) imgs.push([`port/${ch}_${v}`, `assets/port/${ch}_${v}.png`]);
  }
  const gameVo = Object.keys(DATA.script.game_lines || {}).filter(k => DATA.vo[k]).map(k => AU.voUrl(k));
  const sfx = DATA.sfx.map(AU.sfxUrl);
  total = imgs.length + sfx.length + gameVo.length + 1;
  await Promise.all([
    ...imgs.map(([k, u]) => (LIVE[k] ? loadPainting(u) : loadImage(u)).then(im => { if (im) IMG[k] = im; prog++; })),
    ...sfx.concat(gameVo).map(u => AU.preload([u]).then(() => prog++)),
    AU.load(AU.musUrl('title')).then(() => prog++),
  ]);
  loaded = true; loadedAt = TIME;
  // a first tap unlocks audio on phones
  loader.update = () => {
    if (!started && (inp.tap || new URLSearchParams(location.search).has('autostart'))) {
      started = true; AU.unlock(); go(Title);
    }
  };
  // debugging: ?step=N jumps into the story
  const q = new URLSearchParams(location.search);
  if (q.has('step')) { started = true; setMode(stepMode(+q.get('step'))); }
  if (q.has('game')) { started = true; FREE = true; setMode(GAMES[q.get('game')](() => go(() => Title('games')))); }
})();

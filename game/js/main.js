// main.js: loading, the main loop
'use strict';
(async function boot() {
  let prog = 0, total = 1, started = false, loaded = false, loadedAt = 0; const tq = TitlePic.look();
  const loader = {
    update() { },
    draw() {
      const day = tq.day; // while it is still spring behind the title, the first page is a light one
      rect(0, 0, W, H, day ? '#f4eee2' : '#0b0907');
      if (loaded) { ctx.save(); ctx.globalAlpha = clamp((TIME - loadedAt) * .4, 0, 1) * (day ? .6 : .3); drawScene('title_now', TIME * .5, { at: TIME }); ctx.restore(); }
      if (day && loaded) { const g = ctx.createLinearGradient(0, H / 2 - 70, 0, H / 2 + 74), k = .62 * clamp((TIME - loadedAt) * .4, 0, 1); g.addColorStop(0, 'rgba(255,250,242,0)'); g.addColorStop(.35, `rgba(255,250,242,${k})`); g.addColorStop(.7, `rgba(255,250,242,${k})`); g.addColorStop(1, 'rgba(255,250,242,0)'); ctx.fillStyle = g; ctx.fillRect(0, H / 2 - 70, W, 144); }
      txt('Things Not Spoken Of', W / 2, H / 2 - 18, { align: 'center', size: 20, italic: true, color: day ? '#7d1f3f' : INK, shadow: false });
      rect(W / 2 - 50, H / 2, 100, 1, day ? 'rgba(181,83,110,.25)' : 'rgba(201,164,106,.25)');
      rect(W / 2 - 50, H / 2, 100 * prog / total, 1, day ? '#b5536e' : GOLD);
      if (loaded) txt('Tap to begin', W / 2, H / 2 + 30, { align: 'center', size: 16, sc: true, color: day ? '#8a2f4c' : GOLD, a: .5 + .5 * Math.sin(TIME * 4), shadow: false });
      else txt(day ? 'The curtains are being drawn back...' : 'A candle is being lit...', W / 2, H / 2 + 24, { align: 'center', size: 12, italic: true, color: day ? '#8d6670' : DIM, shadow: false });
      drawPost({ vig: 1 - tq.b });
    }
  };
  MODE = loader;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; TIME += dt;
    try {
      if (OVER) { if (OVER.update) OVER.update(dt); } else MODE.update(dt);
      beginFrame(); clipFrame();
      if (OVER) { // what is behind the panel is seen, and waits
        const { tap, down, rel, hit } = inp; inp.tap = inp.down = inp.rel = false; inp.hit = {}; const p = OVER; MODE.draw(0);
        Object.assign(inp, { tap, down, rel, hit }); if (OVER === p) p.draw(dt);
      } else MODE.draw(dt);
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
  const cut = (ch, im) => [''].concat(DATA.vis.map(v => '_' + v)).forEach((v, i) => { // a strip: the portrait, then the five mouths
    const c = document.createElement('canvas'), h = c.width = c.height = im.height; c.getContext('2d').drawImage(im, -i * h, 0); IMG['port/' + ch + v] = c;
  });
  const gameVo = Object.keys(DATA.script.game_lines || {}).filter(k => DATA.vo[k]).map(k => AU.voUrl(k));
  const sfx = DATA.sfx.map(AU.sfxUrl);
  total = imgs.length + DATA.ports.length + sfx.length + gameVo.length + 1;
  await Promise.all([
    ...imgs.map(([k, u]) => (LIVE[k] ? loadPainting(u) : loadImage(u)).then(im => { if (im) IMG[k] = im; prog++; })),
    ...DATA.ports.map(ch => loadImage(`assets/port/${ch}.png`).then(im => { if (im) cut(ch, im); prog++; })),
    ...sfx.concat(gameVo).map(u => AU.preload([u]).then(() => prog++)),
    AU.load(AU.musUrl(tq.s < 14 ? 'longbourn' : 'title')).then(() => prog++),
  ]);
  TitlePic.set(); loaded = true; loadedAt = TIME;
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

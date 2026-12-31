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
  // a picture that did not come, though it was asked for three times: asked for again until it does. Whatever cannot be drawn without it waits, and there is a way out
  const LOST = new Map(), seek = () => { for (const [k, f] of [...LOST]) f().then(im => { if (im) LOST.delete(k); }); };
  setInterval(() => { if (LOST.size) seek(); }, 5000); addEventListener('online', seek);
  const lostWait = held => { let t = 0, n = LOST.size; return lostWait.me = {
    update(dt) { t += dt; n = Math.max(n, LOST.size); if (LOST.size < n) { inp.grace = .4; MODE = held; } },
    draw() { rect(0, 0, W, H, '#0b0907'); txt('A candle is being lit...', W / 2, H / 2 - 12, { align: 'center', size: 14, italic: true, color: INK });
      if (t > 4) { txt('It is a long time coming.', W / 2, H / 2 + 8, { align: 'center', size: 12.5, italic: true, color: '#d0c2a4' }); if (button({ x: 38, y: H / 2 + 26, w: W - 76, h: 32 }, 'TO THE TITLE', { size: 12 })) { AU.stopVoice(); go(() => Title()); } } drawPost(); },
  }; };
  let last = performance.now(), amiss = 0; // how many frames together have gone wrong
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
      amiss = 0;
    } catch (e) { if (window.reportError) reportError(e); else console.error(e); // loudly, so that every test hears of it
      for (let i = 0; i < 30; i++) ctx.restore(); // whatever was half drawn
      if (++amiss > 20 && LOST.size && MODE !== lostWait.me) { amiss = 0; OVER = null; MODE = lostWait(MODE); }
      if (amiss === 90 && window.__G && __G.state === 'play') try { ctx.restore(); __G.fail('Something had been spilt. Nobody mentioned it.'); } catch (e2) { console.error(e2); } } // and nobody is shut up in a game that has stopped
    fxUpdate(dt); inputEndFrame(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame); const page = document.getElementById('first'); if (page) page.remove(); // the words that stood there while this was on its way
  // a game waits if the player looks away
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (MODE.pause) MODE.pause(); AU.AC.suspend(); } else if (AU.used) AU.unlock(); });

  try { await document.fonts.load('10px Fell'); await document.fonts.load('italic 10px Fell'); await document.fonts.load('10px FellSC'); } catch (e) { }
  const imgs = [];
  for (const n of DATA.scenes.concat(DATA.sprites)) imgs.push([n, `assets/img/${n}.png`]);
  const cut = (ch, im) => [''].concat(DATA.vis.map(v => '_' + v)).forEach((v, i) => { // a strip: the portrait, then the five mouths
    const c = document.createElement('canvas'), h = c.width = c.height = im.height; c.getContext('2d').drawImage(im, -i * h, 0); IMG['port/' + ch + v] = c;
  });
  const gamePacks = [...new Set(Object.keys(DATA.script.game_lines || {}).map(k => (DATA.pack[AU.voUrl(k)] || [])[0]).filter(Boolean))]; // what is said in the games: fetched, and unpacked when it is wanted
  const sfx = DATA.sfx.map(AU.sfxUrl);
  const thrice = async f => { for (let i = 0; i < 3; i++) { const im = await f(); if (im) return im; await new Promise(r => setTimeout(r, 400 + i * 1200)); } return null; }; // a phone may lose a picture on the way
  const fetchIt = (k, get, put) => { const f = () => get().then(im => { if (im) put(im); return im; }); return thrice(f).then(im => { if (!im) LOST.set(k, f); prog++; }); };
  const pic = ([k, u]) => fetchIt(k, () => LIVE[k] ? loadPainting(u) : loadImage(u), im => { IMG[k] = im; });
  const port = ch => fetchIt('port/' + ch, () => loadImage(`assets/port/${ch}.png`), im => cut(ch, im));
  const tune = AU.musUrl(tq.s < 14 ? 'longbourn' : 'title'), q = new URLSearchParams(location.search);
  if (typeof Stock !== 'undefined') { // the title and Chapter I, and the rest behind the player's back: stock.js
    const now = imgs.filter(([k]) => Stock.first(k)), ports = DATA.ports.filter(Stock.firstPort); total = now.length + ports.length;
    await Promise.all([...now.map(pic), ...ports.map(port)]);
    const rest = Stock.rest(imgs.filter(([k]) => !Stock.first(k)).map(x => () => pic(x)), DATA.ports.filter(c => !Stock.firstPort(c)).map(c => () => port(c)), [() => AU.preload(sfx), () => AU.load(tune)]);
    if (['step', 'game', 'autostart'].some(k => q.has(k)) && q.get('autostart') !== 'soon') await rest; // (the tests want everything)
  } else {
    total = imgs.length + DATA.ports.length + sfx.length + gamePacks.length + 1;
    await Promise.all([...imgs.map(pic), ...DATA.ports.map(port), ...sfx.map(u => AU.preload([u]).then(() => prog++)), ...gamePacks.map(n => AU.pack(n).catch(() => 0).then(() => prog++)), AU.load(tune).then(() => prog++)]);
  }
  TitlePic.set(); loaded = true; loadedAt = TIME;
  // a first tap unlocks audio on phones
  loader.update = () => {
    if (!started && (inp.tap || new URLSearchParams(location.search).has('autostart'))) {
      started = true; AU.unlock(); go(Title);
    }
  };
  // debugging: ?step=N jumps into the story
  if (PUBLIC) return;
  if (q.has('step')) { started = true; setMode(stepMode(+q.get('step'))); }
  if (q.has('game')) { started = true; FREE = true; setMode(GAMES[q.get('game')](() => go(() => Title('games')))); }
})();

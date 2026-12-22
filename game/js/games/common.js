// common.js: shared frame for mini-games (instructions, start, win, fail, retry)
'use strict';
// speak a mini-game line by its text (the recordings are in DATA.script.game_lines)
function sayLine(text) {
  const gl = DATA.script.game_lines || {};
  for (const k in gl) if (gl[k][1] === text && DATA.vo[k]) return AU.say(k);
  return null;
}
const GAMES = {};
const FAILS = {};

// cfg: {id, title, tips:[], music, amb, init(G), update(G,dt), draw(G), winText}
function MiniGame(cfg, onWin) {
  const G = { state: 'intro', t: 0, st: 0, composure: 1, cfg, msg: '' };
  G.win = (text) => { if (G.state !== 'play') return; G.state = 'win'; G.st = 0; G.msg = text || cfg.winText || ''; AU.sfx('ui_good', .7); };
  G.fail = (text) => {
    if (G.state !== 'play') return; G.state = 'lose'; G.st = 0; G.msg = text || 'She looked.';
    FAILS[cfg.id] = (FAILS[cfg.id] || 0) + 1; AU.sfx('sting', .8); AU.stopVoice();
    if (cfg.onFail) cfg.onFail(G);
  };
  cfg.init(G); window.__G = G; // for test bots
  if (cfg.music) AU.music(cfg.music);
  if (cfg.amb !== undefined) AU.ambience(cfg.amb);
  const M = {};
  M.update = dt => {
    G.st += dt;
    if (G.state === 'play') { G.t += dt; cfg.update(G, dt); if (G.composure <= 0) G.fail(cfg.composureFail); }
    else if (G.state === 'win' && G.st > (cfg.winHold || 2.6)) { G.state = 'out'; onWin(); }
    else if (cfg.idle) cfg.idle(G, dt);
  };
  M.draw = () => {
    cfg.draw(G);
    drawPost();
    drawPops(1 / 60);
    if (G.state === 'play' && cfg.composureBar !== false) meter(8, 12, 70, G.composure, 'Composure');
    if (G.state === 'intro') {
      rect(0, 0, W, H, '#000', .45);
      const lines = cfg.tips.flatMap(s => wrap(s, 168, { size: 9, italic: true }).concat(['']));
      const h = 46 + lines.length * 11 + 30;
      const y = Math.round(H / 2 - h / 2);
      box(14, y, W - 28, h);
      txt(cfg.title, W / 2, y + 20, { align: 'center', size: 12, sc: true, color: GOLD });
      lines.forEach((l, i) => txt(l, W / 2, y + 40 + i * 11, { align: 'center', size: 9, italic: true }));
      if (button({ x: W / 2 - 36, y: y + h - 30, w: 72, h: 20 }, 'BEGIN', { pulse: true, size: 10 }) && G.st > .6) {
        G.state = 'play'; G.st = 0; inp.grace = .45; if (cfg.start) cfg.start(G);
      }
    } else if (G.state === 'win') {
      const a = clamp(G.st * 2, 0, 1);
      rect(0, 0, W, H, '#000', .5 * a);
      const wl = wrap(G.msg, 180, { size: 12, italic: true });
      // a soft dark band, so the line reads over a light page too
      const bh = wl.length * 15 + 22, by = H / 2 - bh / 2 - 4;
      const bg = ctx.createLinearGradient(0, by, 0, by + bh); bg.addColorStop(0, 'rgba(8,6,4,0)'); bg.addColorStop(.25, 'rgba(8,6,4,.75)'); bg.addColorStop(.75, 'rgba(8,6,4,.75)'); bg.addColorStop(1, 'rgba(8,6,4,0)');
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = bg; ctx.fillRect(0, by, W, bh); ctx.restore();
      wl.forEach((l, i) => txt(l, W / 2, H / 2 - (wl.length - 1) * 7.5 + i * 15, { align: 'center', size: 12, italic: true, color: INK, a }));
    } else if (G.state === 'lose') {
      const a = clamp(G.st * 1.2, 0, 1);
      rect(0, 0, W, H, '#060403', .8 * a);
      const ml = wrap(G.msg, 180, { size: 12, italic: true });
      const lh = ml.length * 15 + 22, ly = H / 2 - 14 - (ml.length - 1) * 15 - 15;
      const lg = ctx.createLinearGradient(0, ly, 0, ly + lh); lg.addColorStop(0, 'rgba(6,4,3,0)'); lg.addColorStop(.25, 'rgba(6,4,3,.85)'); lg.addColorStop(.75, 'rgba(6,4,3,.85)'); lg.addColorStop(1, 'rgba(6,4,3,0)');
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = lg; ctx.fillRect(0, ly, W, lh); ctx.restore();
      ml.forEach((l, i) => txt(l, W / 2, H / 2 - 14 - (ml.length - 1 - i) * 15, { align: 'center', size: 12, italic: true, color: '#e8d9bd', a }));
      if (G.st > 1.2) {
        // fail softly: the story can always go on
        if (button({ x: W / 2 - 84, y: H / 2 + 6, w: 80, h: 20 }, 'TRY AGAIN', { size: 9 })) { setMode(GAMES[cfg.id](onWin)); }
        if (button({ x: W / 2 + 4, y: H / 2 + 6, w: 80, h: 20 }, 'GO ON', { size: 9, pulse: (FAILS[cfg.id] || 0) >= 2 })) { G.state = 'out'; onWin(); }
      }
    }
  };
  return M;
}
